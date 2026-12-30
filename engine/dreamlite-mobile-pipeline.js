/**
 * DreamLite Mobile Pipeline
 * Official pipeline orchestration + FlowMatch Euler scheduler.
 *
 * Model storage: existing dreamlite-chunk-store-v1
 * Inference: local WebGPU only
 *
 * IMPORTANT:
 * This is the pipeline orchestration layer.
 * Real Qwen3-VL, DreamLite UNet and AutoencoderTiny GPU kernels
 * must be connected before image generation can run.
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
    encoderBlockOutChannels: [64, 64, 64, 64],
    decoderBlockOutChannels: [64, 64, 64, 64],
    upsamplingScalingFactor: 2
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


/* Dynamic resolution shift */

export function calculateShift(
  imageSeqLen,
  config = DREAMLITE_CONFIG.scheduler
) {
  const m =
    (config.maxShift - config.baseShift) /
    (config.maxImageSeqLen - config.baseImageSeqLen);

  const b = config.baseShift - m * config.baseImageSeqLen;

  return imageSeqLen * m + b;
}


/* FlowMatch Euler scheduler */

function exponentialTimeShift(mu, sigma, t) {
  const e = Math.exp(mu);

  return e / (
    e + Math.pow(1 / t - 1, sigma)
  );
}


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
  }

  setTimesteps(steps, mu) {
    const c = this.config;

    if (!Number.isInteger(steps) || steps < 1) {
      throw new Error("采样步数无效");
    }

    if (c.useDynamicShifting && !Number.isFinite(mu)) {
      throw new Error("动态时间偏移缺少 mu");
    }

    const raw = [];

    for (let i = 0; i < steps; i++) {
      const t = steps === 1
        ? 1
        : 1 - (
            i / (steps - 1)
          ) * (
            1 - 1 / c.numTrainTimesteps
          );

      raw.push(t);
    }

    let sigmas;

    if (c.useDynamicShifting) {
      sigmas = raw.map(t =>
        c.timeShiftType === "exponential"
          ? exponentialTimeShift(mu, 1, t)
          : (mu * t) / (1 + (mu - 1) * t)
      );
    } else {
      sigmas = raw.map(t =>
        c.shift * t / (1 + (c.shift - 1) * t)
      );
    }

    if (c.invertSigmas) {
      sigmas = sigmas.map(x => 1 - x);
      this.sigmas = [...sigmas, 1];
    } else {
      this.sigmas = [...sigmas, 0];
    }

    this.timesteps = sigmas.map(
      x => x * c.numTrainTimesteps
    );

    this.stepIndex = 0;

    return {
      timesteps: [...this.timesteps],
      sigmas: [...this.sigmas],
      mu
    };
  }

  step(modelOutput, sample, index = this.stepIndex) {
    const sigma = this.sigmas[index];
    const nextSigma = this.sigmas[index + 1];

    if (!Number.isFinite(sigma) ||
        !Number.isFinite(nextSigma)) {
      throw new Error("Scheduler sigma 索引无效");
    }

    if (modelOutput.length !== sample.length) {
      throw new Error("UNet 输出与 latent 长度不一致");
    }

    const result = new Float32Array(sample.length);

    const delta = nextSigma - sigma;

    for (let i = 0; i < sample.length; i++) {
      result[i] = sample[i] + delta * modelOutput[i];
    }

    this.stepIndex = index + 1;

    return result;
  }
}


/* DreamLite Mobile pipeline */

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

    if (width % 8 || height % 8) {
      throw new Error("图片尺寸必须是 8 的倍数");
    }

    const scale = 8;

    const latentWidth = width / scale;
    const latentHeight = height / scale;

    const latentLength =
      4 * latentWidth * latentHeight;

    const random = this.createRandom(seed);

    const latents = new Float32Array(latentLength);

    // Deterministic Gaussian noise
    for (let i = 0; i < latentLength; i += 2) {
      const u1 = Math.max(random(), 1e-7);
      const u2 = random();

      const mag = Math.sqrt(-2 * Math.log(u1));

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
      this.scheduler.setTimesteps(steps, mu);

    // Official Qwen3-VL text prompt format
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

    // Text-to-image uses zero image latent.
    const imageLatents =
      new Float32Array(latentLength);

    let modelInput =
      await this.backend.concatLatents(
        latents,
        imageLatents,
        latentHeight,
        latentWidth
      );

    // Four-step distilled denoising loop
    for (let i = 0; i < schedule.timesteps.length; i++) {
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

      // Official pipeline keeps the noise half
      // and discards the image-conditioning half.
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

      if (onProgress) {
        onProgress({
          step: i + 1,
          total: schedule.timesteps.length
        });
      }

      if (i + 1 < schedule.timesteps.length) {
        modelInput =
          await this.backend.concatLatents(
            latents,
            imageLatents,
            latentHeight,
            latentWidth
          );
      }
    }

    const decoded =
      await this.backend.vae.decode(
        Float32Array.from(
          latents,
          x =>
            x /
            this.config.vae.scalingFactor +
            this.config.vae.shiftFactor
        ),
        { width, height }
      );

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


// Browser debug interface
if (typeof window !== "undefined") {
  window.DreamLitePipelineModule = {
    DREAMLITE_CONFIG,
    calculateShift,
    FlowMatchEulerDiscreteScheduler,
    DreamLiteMobilePipeline
  };
}
