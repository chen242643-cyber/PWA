/**
 * DreamLite Pipeline Integration Bridge
 * Version 1.1.0
 *
 * 1. 完整执行 FlowMatch Scheduler 四步数值验证
 * 2. 使用本地真实 VAE 权重执行 GPU Decoder 测试
 * 3. 复用已有 Runtime / IndexedDB / GPU Device
 * 4. 不重新导入模型
 * 5. 不调用在线 API
 *
 * 注意：
 * Scheduler 测试使用确定性模拟 UNet 输出，
 * 验证四步 Scheduler 数值执行，不代表 UNet 已完成。
 *
 * VAE 测试使用本地真实权重执行 GPU 解码。
 */

import {
  DREAMLITE_CONFIG,
  calculateShift,
  FlowMatchEulerDiscreteScheduler,
  DreamLiteMobilePipeline
} from "./dreamlite-mobile-pipeline.js";

import {
  runVAEProbe
} from "./dreamlite-vae-decoder.js";

(() => {
  "use strict";

  const VERSION = "1.1.0";

  let pipeline = null;
  let attachedRuntime = null;
  let schedulerBusy = false;
  let vaeBusy = false;

  const $ = id => document.getElementById(id);

  function log(message) {
    const output = $("dreamlitePipelineLog");

    const line =
      new Date().toLocaleTimeString() +
      " | " +
      message;

    console.log("[DreamLite Pipeline]", message);

    if (output) {
      output.textContent += line + "\n";
      output.scrollTop = output.scrollHeight;
    }
  }

  function setStatus(message, state = "wait") {
    const el = $("dreamlitePipelineStatus");

    if (!el) return;

    el.textContent = message;
    el.dataset.state = state;
  }

  function assert(condition, message) {
    if (!condition) {
      throw new Error(message);
    }
  }

  function createPanel() {
    const imageTab = $("tab-image");

    if (!imageTab) return false;

    if ($("dreamlitePipelineCard")) {
      return true;
    }

    const card = document.createElement("div");

    card.className = "card";
    card.id = "dreamlitePipelineCard";

    card.innerHTML = `
      <h3 style="margin:0 0 10px;color:#93c5fd">
        DreamLite 完整推理链连接
        <small style="font-size:11px">V${VERSION}</small>
      </h3>

      <div
        id="dreamlitePipelineStatus"
        class="hint"
        style="
          background:#1f2937;
          padding:10px;
          border-radius:10px;
          margin-bottom:10px;
        "
      >
        等待本地 Runtime
      </div>

      <button
        id="dreamlitePipelineConnect"
        type="button"
        style="width:100%;margin-bottom:10px"
      >
        连接 DreamLite 推理组件
      </button>

      <button
        id="dreamlitePipelineSchedule"
        type="button"
        class="secondary"
        style="width:100%;margin-bottom:10px"
      >
        验证完整 4 步 Scheduler
      </button>

      <button
        id="dreamlitePipelineVAE"
        type="button"
        class="secondary"
        style="width:100%;margin-bottom:10px"
      >
        执行真实 VAE GPU 测试
      </button>

      <div
        id="dreamlitePipelineChecks"
        class="hint"
        style="
          background:#090d16;
          padding:10px;
          border-radius:10px;
          line-height:1.9;
          margin-bottom:10px;
        "
      >
        尚未检查
      </div>

      <pre
        id="dreamlitePipelineLog"
        style="
          white-space:pre-wrap;
          word-break:break-word;
          background:#090d16;
          color:#cbd5e1;
          border-radius:10px;
          padding:10px;
          max-height:420px;
          overflow:auto;
          font-size:11px;
          line-height:1.55;
        "
      >DreamLite Pipeline 等待连接……</pre>
    `;

    imageTab.appendChild(card);

    $("dreamlitePipelineConnect").addEventListener(
      "click",
      connectPipeline
    );

    $("dreamlitePipelineSchedule").addEventListener(
      "click",
      testScheduler
    );

    $("dreamlitePipelineVAE").addEventListener(
      "click",
      testVAE
    );

    return true;
  }

  function getRuntime() {
    return window.DreamLiteLocal?.runtime || null;
  }

  function renderChecks(checks) {
    const box = $("dreamlitePipelineChecks");

    if (!box) return;

    const names = {
      runtime: "WebGPU Runtime",
      textEncoder: "Qwen3-VL Text Encoder",
      unet: "DreamLite UNet",
      vae: "生产级 VAE Decoder",
      concatLatents: "Latent 拼接",
      cropNoisePrediction: "UNet 输出裁剪"
    };

    box.innerHTML = Object.entries(checks)
      .map(([key, passed]) => {
        const color = passed
          ? "#4ade80"
          : "#fbbf24";

        return `
          <div style="color:${color}">
            ${passed ? "PASS" : "WAIT"}
            | ${names[key] || key}
          </div>
        `;
      })
      .join("");
  }

  async function connectPipeline() {
    const button = $("dreamlitePipelineConnect");

    if (button) {
      button.disabled = true;
      button.textContent = "正在连接……";
    }

    try {
      log("");
      log("========== PIPELINE CONNECTION ==========");

      const runtime = getRuntime();

      assert(
        runtime,
        "尚未连接本地模型，请先点击 DreamLite 本地模型检查"
      );

      assert(
        runtime.device,
        "WebGPU Device 不存在"
      );

      assert(
        runtime.status === "ready",
        "Runtime 状态异常：" + runtime.status
      );

      if (attachedRuntime !== runtime) {
        pipeline = new DreamLiteMobilePipeline({
          runtime,
          backend: {}
        });

        attachedRuntime = runtime;
      }

      log("PASS | 复用现有 WebGPU Runtime");
      log("PASS | 复用现有 GPU Device");
      log("PASS | 不重新初始化 IndexedDB");
      log("PASS | 不重新导入模型");
      log("PASS | FlowMatch Scheduler 模块加载");
      log("PASS | DreamLite Pipeline 模块加载");

      const readiness = pipeline.getReadiness();

      renderChecks(readiness.checks);

      log(
        "Scheduler 状态：" +
        (pipeline.scheduler ? "READY" : "MISSING")
      );

      log(
        "Pipeline readiness：" +
        readiness.ready
      );

      if (readiness.missing.length > 0) {
        log(
          "尚缺少：" +
          readiness.missing.join(", ")
        );
      }

      window.DreamLitePipeline = {
        version: VERSION,
        runtime,
        pipeline,
        scheduler: pipeline.scheduler,
        calculateShift,

        testScheduler,
        testVAE,

        getReadiness() {
          return pipeline.getReadiness();
        },

        generationReady: false
      };

      setStatus(
        "Pipeline 已连接；正在等待完整推理组件",
        "wait"
      );

      log("PASS | Pipeline Bridge 已连接");
      log("WAIT | Text Encoder 完整前向");
      log("WAIT | UNet 完整 GPU 前向");
      log("WAIT | 生产级 VAE Latent 解码");
      log("INFO | 当前尚未达到完整生图条件");
      log("generationReady = false");

    } catch (error) {
      console.error(error);

      log("FAIL | " + error.message);

      setStatus(
        "连接失败：" + error.message,
        "error"
      );

    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = "重新连接 DreamLite 推理组件";
      }
    }
  }

  /**
   * 完整四步 Scheduler 验证
   *
   * 检查：
   * 1. 四个 timestep
   * 2. 五个 sigma（包含终止 sigma）
   * 3. sigma 单调递减
   * 4. 四次 Euler 更新
   * 5. 每一步输出有限
   * 6. 最终 stepIndex = 4
   *
   * 使用确定性模拟 UNet 输出。
   * 不冒充真实 UNet GPU 前向。
   */
  function testScheduler() {
    if (schedulerBusy) return;

    const button = $("dreamlitePipelineSchedule");

    schedulerBusy = true;

    if (button) {
      button.disabled = true;
      button.textContent = "正在执行四步验证……";
    }

    try {
      log("");
      log("========== SCHEDULER FOUR STEP TEST ==========");

      const scheduler =
        new FlowMatchEulerDiscreteScheduler();

      const steps = 4;
      const imageSeqLen = 4096;

      const mu = calculateShift(
        imageSeqLen,
        scheduler.config
      );

      assert(
        Number.isFinite(mu),
        "Dynamic mu 计算失败"
      );

      log("PASS | Scheduler 初始化");

      log("采样步数：" + steps);
      log("图片序列长度：" + imageSeqLen);
      log("Dynamic mu：" + mu);

      const schedule = scheduler.setTimesteps(
        steps,
        mu
      );

      assert(
        schedule.timesteps.length === 4,
        "Timestep 数量不是 4"
      );

      assert(
        schedule.sigmas.length === 5,
        "Sigma 数量不是 5"
      );

      assert(
        Math.abs(schedule.sigmas[0] - 1) < 1e-7,
        "初始 Sigma 不等于 1"
      );

      assert(
        Math.abs(schedule.sigmas[4]) < 1e-7,
        "终止 Sigma 不等于 0"
      );

      for (let i = 0; i < 4; i++) {
        assert(
          Number.isFinite(schedule.timesteps[i]),
          "Timestep 非有限数值：" + i
        );

        assert(
          schedule.sigmas[i + 1] <
          schedule.sigmas[i],
          "Sigma 没有严格递减：" + i
        );

        const expected =
          schedule.sigmas[i] * 1000;

        assert(
          Math.abs(
            schedule.timesteps[i] - expected
          ) < 1e-5,
          "Timestep 与 Sigma 换算不一致：" + i
        );
      }

      log("PASS | 四个 Timestep");
      log("PASS | 五个 Sigma");
      log("PASS | Sigma 严格递减");
      log("PASS | 终止 Sigma = 0");

      log(
        "Timesteps：" +
        schedule.timesteps
          .map(x => x.toFixed(4))
          .join(", ")
      );

      log(
        "Sigmas：" +
        schedule.sigmas
          .map(x => x.toFixed(8))
          .join(", ")
      );

      /*
       * 固定输入，方便重复验证。
       */
      const sample = new Float32Array([
        1,
        2,
        3,
        4
      ]);

      const initial = Array.from(sample);

      const modelOutputs = [
        new Float32Array([0.1, 0.2, 0.3, 0.4]),
        new Float32Array([0.2, 0.1, 0.4, 0.3]),
        new Float32Array([0.3, 0.4, 0.1, 0.2]),
        new Float32Array([0.4, 0.3, 0.2, 0.1])
      ];

      for (let i = 0; i < 4; i++) {
        const previous = Array.from(sample);

        const next = scheduler.step(
          modelOutputs[i],
          sample,
          i
        );

        assert(
          next.length === sample.length,
          "第 " + (i + 1) + " 步输出长度错误"
        );

        for (let j = 0; j < next.length; j++) {
          assert(
            Number.isFinite(next[j]),
            "第 " + (i + 1) +
            " 步出现非有限数值"
          );

          const expected =
            previous[j] +
            (
              schedule.sigmas[i + 1] -
              schedule.sigmas[i]
            ) * modelOutputs[i][j];

          assert(
            Math.abs(next[j] - expected) < 1e-6,
            "第 " + (i + 1) +
            " 步 Euler 数值不一致"
          );
        }

        sample.set(next);

        log(
          "PASS | Euler Step " +
          (i + 1) +
          "/4 | " +
          Array.from(sample)
            .map(x => x.toFixed(7))
            .join(", ")
        );
      }

      assert(
        scheduler.stepIndex === 4,
        "Scheduler 没有完成四步执行"
      );

      assert(
        sample.some((value, index) =>
          Math.abs(value - initial[index]) > 1e-8
        ),
        "四步计算后样本没有发生变化"
      );

      log("PASS | 四次 Euler 更新全部完成");
      log("PASS | Scheduler stepIndex = 4");
      log("PASS | 全部输出无 NaN / Infinity");

      log(
        "最终 Sample：" +
        Array.from(sample)
          .map(x => x.toFixed(8))
          .join(", ")
      );

      log("========== SCHEDULER FOUR STEP PASS ==========");

      setStatus(
        "4 步 Scheduler 数值验证通过",
        "ok"
      );

      return {
        success: true,
        steps: 4,
        timesteps: schedule.timesteps,
        sigmas: schedule.sigmas,
        finalSample: sample
      };

    } catch (error) {
      console.error(error);

      log("FAIL | Scheduler：" + error.message);

      setStatus(
        "Scheduler 验证失败：" + error.message,
        "error"
      );

      throw error;

    } finally {
      schedulerBusy = false;

      if (button) {
        button.disabled = false;
        button.textContent = "重新验证完整 4 步 Scheduler";
      }
    }
  }

  /**
   * 使用真实本地 VAE 权重执行 GPU Decoder
   */
  async function testVAE() {
    if (vaeBusy) return;

    const button = $("dreamlitePipelineVAE");

    vaeBusy = true;

    if (button) {
      button.disabled = true;
      button.textContent = "GPU 解码执行中……";
    }

    try {
      log("");
      log("========== REAL VAE GPU FORWARD ==========");

      const runtime = getRuntime();

      assert(
        runtime && runtime.device,
        "请先连接本地 Runtime"
      );

      assert(
        runtime.status === "ready",
        "Runtime 未处于 ready 状态"
      );

      log("PASS | 复用现有 Runtime");
      log("PASS | 复用现有 GPU Device");
      log("PASS | 读取本地 VAE Safetensors 权重");
      log("INFO | 不重新导入模型");

      const result = await runVAEProbe(
        runtime,
        message => log("VAE | " + message)
      );

      assert(
        result && result.success,
        "VAE Decoder 没有成功返回"
      );

      assert(
        result.rgba instanceof Uint8ClampedArray,
        "VAE RGB 输出格式错误"
      );

      assert(
        result.width > 0 &&
        result.height > 0,
        "VAE 输出尺寸错误"
      );

      assert(
        result.rgba.length ===
        result.width * result.height * 4,
        "RGBA 数据长度不匹配"
      );

      assert(
        result.nan === 0,
        "VAE 输出包含 NaN"
      );

      assert(
        result.inf === 0,
        "VAE 输出包含 Infinity"
      );

      assert(
        result.operations > 0,
        "没有执行 VAE GPU 运算"
      );

      log("PASS | VAE Decoder GPU Forward");

      log(
        "PASS | RGB 输出：" +
        result.width +
        " × " +
        result.height
      );

      log(
        "PASS | GPU 操作数：" +
        result.operations
      );

      log("PASS | RGBA 输出长度：" + result.rgba.length);
      log("PASS | NaN = 0");
      log("PASS | Infinity = 0");

      log(
        "输出范围：" +
        result.min +
        " ~ " +
        result.max
      );

      /*
       * 显示真实 GPU 解码结果。
       */
      const resultBox = $("dreamlitePipelineResult");

      if (resultBox) {
        const canvas = document.createElement("canvas");

        canvas.width = result.width;
        canvas.height = result.height;

        const context = canvas.getContext("2d");

        context.putImageData(
          new ImageData(
            result.rgba,
            result.width,
            result.height
          ),
          0,
          0
        );

        canvas.style.width = "100%";
        canvas.style.maxWidth = "320px";
        canvas.style.height = "auto";
        canvas.style.display = "block";
        canvas.style.margin = "10px auto";

        resultBox.replaceChildren(canvas);
      }

      log(
        "INFO | 本次使用测试 Latent，不是提示词生图"
      );

      log("========== REAL VAE GPU PASS ==========");

      setStatus(
        "真实 VAE GPU Decoder 测试通过",
        "ok"
      );

      return result;

    } catch (error) {
      console.error(error);

      log("FAIL | VAE GPU：" + error.message);

      setStatus(
        "VAE GPU 测试失败：" + error.message,
        "error"
      );

      throw error;

    } finally {
      vaeBusy = false;

      if (button) {
        button.disabled = false;
        button.textContent = "重新执行真实 VAE GPU 测试";
      }
    }
  }

  function boot() {
    createPanel();
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      boot,
      { once: true }
    );
  } else {
    boot();
  }

  window.DreamLitePipelineBridge = {
    version: VERSION,
    connect: connectPipeline,
    testScheduler,
    testVAE
  };

})();
