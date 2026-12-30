/**
 * DreamLite Pipeline Integration Bridge
 * Version 1.0.0
 *
 * 连接：
 * 1. Existing WebGPU Runtime
 * 2. FlowMatch Euler Scheduler
 * 3. DreamLite Mobile Pipeline
 * 4. VAE GPU Decoder Probe
 *
 * 不重新初始化 Runtime。
 * 不重新导入模型。
 * 不调用在线 API。
 *
 * 注意：
 * Text Encoder 和 UNet 尚未实现完整前向。
 * 因此不会错误地报告 generationReady=true。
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

  const VERSION = "1.0.0";

  let pipeline = null;
  let attachedRuntime = null;

  const $ = id => document.getElementById(id);

  function log(message) {
    console.log("[DreamLite Pipeline]", message);

    const output = $("dreamlitePipelineLog");

    if (output) {
      output.textContent +=
        new Date().toLocaleTimeString() +
        " | " +
        message +
        "\n";

      output.scrollTop = output.scrollHeight;
    }
  }

  function setStatus(message, state = "wait") {
    const el = $("dreamlitePipelineStatus");

    if (!el) return;

    el.textContent = message;
    el.dataset.state = state;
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
        验证 4 步 Scheduler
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
          max-height:360px;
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
        const color = passed ? "#4ade80" : "#fbbf24";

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
      log("========== PIPELINE CONNECTION ==========");

      const runtime = getRuntime();

      if (!runtime) {
        throw new Error(
          "尚未连接本地模型，请先点击 DreamLite 本地模型检查"
        );
      }

      if (!runtime.device) {
        throw new Error("WebGPU Device 不存在");
      }

      if (runtime.status !== "ready") {
        throw new Error(
          "Runtime 状态异常：" + runtime.status
        );
      }

      if (attachedRuntime !== runtime) {
        pipeline = new DreamLiteMobilePipeline({
          runtime,
          backend: {}
        });

        attachedRuntime = runtime;
      }

      log("PASS | 复用现有 WebGPU Runtime");

      log("PASS | GPU Device");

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

        async testScheduler() {
          return testScheduler();
        },

        async testVAE() {
          return testVAE();
        },

        getReadiness() {
          return pipeline.getReadiness();
        },

        generationReady: false
      };

      setStatus(
        "Scheduler 已连接；完整生图组件仍在接入",
        "wait"
      );

      log("PASS | Pipeline Bridge 已连接");

      log("WAIT | Text Encoder 完整前向");

      log("WAIT | UNet 完整 GPU 前向");

      log("WAIT | 生产级 VAE Latent 解码");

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

  function testScheduler() {
    try {
      log("========== SCHEDULER TEST ==========");

      const scheduler = new FlowMatchEulerDiscreteScheduler();

      const imageSeqLen = 4096;

      const mu = calculateShift(imageSeqLen);

      const result = scheduler.setTimesteps(
        4,
        mu
      );

      log("PASS | Scheduler 初始化");

      log("图片序列长度：" + imageSeqLen);

      log("Dynamic mu：" + mu);

      log(
        "Timesteps：" +
        result.timesteps.map(x => x.toFixed(4)).join(", ")
      );

      log(
        "Sigmas：" +
        result.sigmas.map(x => x.toFixed(8)).join(", ")
      );

      const sample = new Float32Array([1, 2, 3, 4]);

      const noise = new Float32Array([0.1, 0.2, 0.3, 0.4]);

      const next = scheduler.step(
        noise,
        sample,
        0
      );

      if (
        next.length !== 4 ||
        !Array.from(next).every(Number.isFinite)
      ) {
        throw new Error("Scheduler Euler 输出异常");
      }

      log(
        "PASS | Euler Step：" +
        Array.from(next).map(x => x.toFixed(6)).join(", ")
      );

      log("PASS | Scheduler 4 步计算验证");

      return result;

    } catch (error) {
      log("FAIL | Scheduler：" + error.message);

      throw error;
    }
  }

  async function testVAE() {
    const button = $("dreamlitePipelineVAE");

    if (button) {
      button.disabled = true;
      button.textContent = "GPU 解码中……";
    }

    try {
      const runtime = getRuntime();

      if (!runtime || !runtime.device) {
        throw new Error("请先连接本地 Runtime");
      }

      if (runtime.status !== "ready") {
        throw new Error("Runtime 未处于 ready 状态");
      }

      log("========== VAE GPU FORWARD ==========");

      const result = await runVAEProbe(
        runtime,
        message => log("VAE | " + message)
      );

      if (
        !result.success ||
        !result.rgba ||
        result.nan !== 0 ||
        result.inf !== 0
      ) {
        throw new Error("VAE GPU 输出检查失败");
      }

      log("PASS | VAE Decoder GPU Forward");

      log(
        "PASS | RGB 输出：" +
        result.width +
        " × " +
        result.height
      );

      log("PASS | NaN = 0");

      log("PASS | Infinity = 0");

      setStatus(
        "VAE 测试通过；尚未完成完整生图",
        "ok"
      );

      return result;

    } catch (error) {
      log("FAIL | VAE：" + error.message);

      setStatus(
        "VAE 测试失败：" + error.message,
        "error"
      );

      throw error;

    } finally {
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
