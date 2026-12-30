/**
 * DreamLite Mobile Pipeline
 * Scheduler corrected against official Diffusers implementation.
 *
 * Local only. No API. No server inference.
 *
 * NOTE:
 * This file is the orchestration layer.
 * It does NOT yet implement the real Text Encoder,
 * DreamLite UNet GPU backend, or AutoencoderTiny decoder.
 */

export const DREAMLITE_CONFIG = Object.freeze({
  text: {
    hiddenSize: 2048,
    layers: 28,
    heads: 16,
    kvHeads: 8,
    headDim: 128,
    intermediateSize: 6144,
    rmsNormEps: 1e-6,
    ropeTheta: 5000000,
    vocabSize: 151936,
    promptPrefixDrop: 34
  },

  unet: {
    inChannels: 4,
    outChannels: 4,
    encoderHiddenSize: 2048,
    crossAttentionDim: 2304,
    encoderProjection: "text_proj_rms",
    blockOutChannels: [256, 512, 896],
    attentionHeadDim: [4, 8, 14],
    transformerLayersPerBlock: [1, 2, 4],
    normEps: 1e-5,
    normGroups: 32,
    numKvHeads: 1,
    qkNorm: "rms_norm"
  },

  vae: {
    latentChannels: 4,
    scalingFactor: 1,
    shiftFactor: 0,

    // These channel lists must be checked against
    // the actual local VAE config before decoder implementation.
    encoderBlockOutChannels: [64, 64, 64, 64],
    decoderBlockOutChannels: [64, 64, 64, 64]
  },

  scheduler: {
    numTrainTimesteps: 1000,
    shift: 3,
    useDynamicShifting: true,
    baseImageSeqLen: 256,
    maxImageSeqLen: 4096,
    baseShift: 0.5,
    maxShift: 1.15,
    timeShiftType: "exponential",
    invertSigmas: false
  },

  pipeline: {
    defaultSteps: 4,
    defaultWidth: 1024,
    defaultHeight: 1024,
    vaeScaleFactor: 8,
    guidanceEnabled: false,

    promptPrefix: "[Generate]: ",

    promptTemplate:
      "<|im_start|>system\n" +
      "Describe the image by detailing the color, shape, size, texture, " +
      "quantity, text, spatial relationships of the objects and background:" +
      "<|im_end|>\n" +
      "<|im_start|>user\n{}<|im_end|>\n" +
      "<|im_start|>assistant\n"
  }
});


/* -------------------------------------------------------
   Resolution-dependent shift
------------------------------------------------------- */

export function calculateShift(
  imageSeqLen,
  config = DREAMLITE_CONFIG.scheduler
) {
  if (!Number.isFinite(imageSeqLen) || imageSeqLen <= 0) {
    throw new Error("imageSeqLen 无效");
  }

  const m =
    (config.maxShift - config.baseShift) /
    (config.maxImageSeqLen - config.baseImageSeqLen);

  const b =
    config.baseShift -
    m * config.baseImageSeqLen;

  return imageSeqLen * m + b;
}


/* -------------------------------------------------------
   Official FlowMatch exponential time shift
------------------------------------------------------- */

function exponentialTimeShift(mu, sigma, t) {
  const e = Math.exp(mu);

  return e / (
    e + Math.pow(1 / t - 1, sigma)
  );
}


/* -------------------------------------------------------
   FlowMatch Euler Scheduler

   Official sequence:
   1. Default sigmas = linspace(1, 1 / steps, steps)
   2. Apply dynamic time shift
   3. timesteps = shifted sigmas * 1000
   4. Append terminal sigma 0
   5. Euler update:
      prev = sample + (sigma_next - sigma) * model_output
------------------------------------------------------- */

export class FlowMatchEulerDiscreteScheduler {
  constructor(config = {}) {
    this.config = {
      ...DREAMLITE_CONFIG.scheduler,
      ...config
    };

    this.timesteps = [];
    this.sigmas = [];
    this.stepIndex = 0;
    this.order = 1;
    this.numInferenceSteps = 0;
  }

  setTimesteps(steps, mu, customSigmas = null) {
    const c = this.config;

    if (!Number.isInteger(steps) || steps < 1) {
      throw new Error("采样步数必须是正整数");
    }

    if (
      c.useDynamicShifting &&
      !Number.isFinite(mu)
    ) {
      throw new Error("动态时间偏移缺少有效 mu");
    }

    let rawSigmas;

    if (customSigmas !== null) {
      if (
        !Array.isArray(customSigmas) ||
        customSigmas.length !== steps
      ) {
        throw new Error("自定义 Sigma 数量与步数不一致");
      }

      rawSigmas = customSigmas.map(Number);
    } else {
      // Official DreamLite Mobile default:
      // np.linspace(1.0, 1 / num_inference_steps, steps)
      rawSigmas = Array.from(
        { length: steps },
        (_, i) => {
          if (steps === 1) return 1;

          return (
            1 +
            (1 / steps - 1) *
            (i / (steps - 1))
          );
        }
      );
    }

    for (const value of rawSigmas) {
      if (
        !Number.isFinite(value) ||
        value < 0 ||
        value > 1
      ) {
        throw new Error("原始 Sigma 数值超出范围");
      }
    }

    let shiftedSigmas;

    if (c.useDynamicShifting) {
      if (c.timeShiftType === "exponential") {
        shiftedSigmas = rawSigmas.map(
          value =>
            exponentialTimeShift(mu, 1.0, value)
        );
      } else {
        throw new Error(
          "当前只实现官方配置使用的 exponential time shift"
        );
      }
    } else {
      shiftedSigmas = rawSigmas.map(
        value =>
          c.shift * value /
          (1 + (c.shift - 1) * value)
      );
    }

    if (c.invertSigmas) {
      shiftedSigmas =
        shiftedSigmas.map(value => 1 - value);

      this.sigmas = [
        ...shiftedSigmas,
        1
      ];
    } else {
      this.sigmas = [
        ...shiftedSigmas,
        0
      ];
    }

    // Official scheduler converts shifted sigmas to timesteps.
    this.timesteps = shiftedSigmas.map(
      value => value * c.numTrainTimesteps
    );

    this.stepIndex = 0;
    this.numInferenceSteps = steps;

    return {
      timesteps: [...this.timesteps],
      sigmas: [...this.sigmas],
      rawSigmas: [...rawSigmas],
      mu
    };
  }

  step(modelOutput, sample, index = this.stepIndex) {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= this.numInferenceSteps
    ) {
      throw new Error("Scheduler step 索引无效");
    }

    if (
      !modelOutput ||
      !sample ||
      modelOutput.length !== sample.length
    ) {
      throw new Error("UNet 输出与 latent 长度不一致");
    }

    const sigma = this.sigmas[index];
    const nextSigma = this.sigmas[index + 1];

    if (
      !Number.isFinite(sigma) ||
      !Number.isFinite(nextSigma)
    ) {
      throw new Error("Scheduler Sigma 无效");
    }

    const delta = nextSigma - sigma;
    const result = new Float32Array(sample.length);

    for (let i = 0; i < sample.length; i++) {
      result[i] =
        sample[i] +
        delta * modelOutput[i];
    }

    this.stepIndex = index + 1;

    return result;
  }

  reset() {
    this.timesteps = [];
    this.sigmas = [];
    this.stepIndex = 0;
    this.numInferenceSteps = 0;
  }
}


/* -------------------------------------------------------
   DreamLite Mobile Pipeline
------------------------------------------------------- */

export class DreamLiteMobilePipeline {
  constructor({
    runtime,
    backend,
    schedulerConfig
  } = {}) {
    this.runtime = runtime || null;
    this.backend = backend || {};

    this.scheduler =
      new FlowMatchEulerDiscreteScheduler(
        schedulerConfig
      );

    this.config = DREAMLITE_CONFIG;
  }

  getReadiness() {
    const checks = {
      runtime: !!this.runtime,

      textEncoder:
        typeof this.backend.textEncoder?.encodePrompt ===
        "function",

      unet:
        typeof this.backend.unet?.forward ===
        "function",

      vae:
        typeof this.backend.vae?.decode ===
        "function",

      concatLatents:
        typeof this.backend.concatLatents ===
        "function",

      cropNoisePrediction:
        typeof this.backend.cropNoisePrediction ===
        "function"
    };

    const missing = Object.keys(checks).filter(
      key => !checks[key]
    );

    return {
      ready: missing.length === 0,
      checks,
      missing
    };
  }

  async generate({
    prompt,
    width = 1024,
    height = 1024,
    steps = 4,
    seed = 123456789,
    onProgress
  } = {}) {
    if (!String(prompt || "").trim()) {
      throw new Error("请先输入提示词");
    }

    const readiness = this.getReadiness();

    if (!readiness.ready) {
      throw new Error(
        "推理组件尚未全部接通，缺少：" +
        readiness.missing.join("、")
      );
    }

    if (
      width % 8 !== 0 ||
      height % 8 !== 0
    ) {
      throw new Error("图片尺寸必须是 8 的倍数");
    }

    if (!Number.isInteger(steps) || steps < 1) {
      throw new Error("采样步数无效");
    }

    const scale = 8;

    const latentWidth = width / scale;
    const latentHeight = height / scale;

    const latentLength =
      4 * latentWidth * latentHeight;

    const random = this.createRandom(seed);

    const latents =
      new Float32Array(latentLength);

    // Deterministic Gaussian noise.
    for (let i = 0; i < latentLength; i += 2) {
      const u1 = Math.max(random(), 1e-7);
      const u2 = random();

      const mag =
        Math.sqrt(-2 * Math.log(u1));

      latents[i] =
        mag * Math.cos(2 * Math.PI * u2);

      if (i + 1 < latentLength) {
        latents[i + 1] =
          mag * Math.sin(2 * Math.PI * u2);
      }
    }

    const imageSeqLen =
      latentHeight * latentWidth / 4;

    const mu = calculateShift(
      imageSeqLen,
      this.scheduler.config
    );

    const schedule =
      this.scheduler.setTimesteps(
        steps,
        mu
      );

    // Official generate mode prompt.
    const encoded =
      await this.backend.textEncoder.encodePrompt({
        text:
          this.config.pipeline.promptPrefix +
          prompt,

        template:
          this.config.pipeline.promptTemplate,

        dropPrefix:
          this.config.text.promptPrefixDrop,

        maxLength: 200
      });

    if (
      !encoded ||
      !encoded.embeddings ||
      !encoded.attentionMask
    ) {
      throw new Error("Text Encoder 返回数据不完整");
    }

    // Text-to-image uses zero image latents.
    const imageLatents =
      new Float32Array(latentLength);

    let modelInput = null;

    for (
      let i = 0;
      i < schedule.timesteps.length;
      i++
    ) {
      // Official pipeline concatenates on latent width dimension.
      modelInput =
        await this.backend.concatLatents(
          latents,
          imageLatents,
          latentHeight,
          latentWidth
        );

      const prediction =
        await this.backend.unet.forward({
          sample: modelInput,

          timestep: schedule.timesteps[i],

          encoderHiddenStates:
            encoded.embeddings,

          encoderAttentionMask:
            encoded.attentionMask,

          timeIds: [width, height]
        });

      const cropped =
        await this.backend.cropNoisePrediction(
          prediction,
          latentHeight,
          latentWidth
        );

      const next =
        this.scheduler.step(
          cropped,
          latents,
          i
        );

      latents.set(next);

      if (typeof onProgress === "function") {
        onProgress({
          step: i + 1,
          total: schedule.timesteps.length,
          timestep: schedule.timesteps[i],
          sigma: schedule.sigmas[i]
        });
      }
    }

    const decoded =
      await this.backend.vae.decode(
        Float32Array.from(
          latents,
          value =>
            value /
            this.config.vae.scalingFactor +
            this.config.vae.shiftFactor
        ),
        { width, height }
      );

    if (!decoded) {
      throw new Error("VAE 没有返回图片数据");
    }

    return decoded;
  }

  createRandom(seed) {
    let state = Number(seed) >>> 0;

    if (!state) state = 1;

    return () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;

      return (state >>> 0) / 4294967296;
    };
  }
}


/* -------------------------------------------------------
   Browser debug interface
------------------------------------------------------- */

if (typeof window !== "undefined") {
  window.DreamLitePipelineModule = {
    DREAMLITE_CONFIG,
    calculateShift,
    FlowMatchEulerDiscreteScheduler,
    DreamLiteMobilePipeline
  };
}
