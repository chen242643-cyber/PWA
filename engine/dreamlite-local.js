/**
 * DreamLite Local Bridge v1.2
 * Connects to existing IndexedDB model storage.
 *
 * Database: dreamlite-chunk-store-v1
 *
 * Current functions:
 * - IndexedDB model connection
 * - Model file verification
 * - Safetensors header inspection
 * - Real UNet weight reading
 * - WebGPU initialization and compute test
 *
 * Full image inference is not yet implemented.
 */

import { WebGPURuntime } from "./webgpu-runtime.js";

(() => {
  "use strict";

  let runtime = null;
  let busy = false;
  const lines = [];

  const $ = id => document.getElementById(id);

  function log(message) {
    const line =
      new Date().toLocaleTimeString() +
      " | " + message;

    lines.push(line);

    const output = $("dreamliteLog");

    if (output) {
      output.textContent = lines.join("\n");
      output.scrollTop = output.scrollHeight;
    }

    console.log("[DreamLite]", message);
  }

  function setStatus(message, type = "info") {
    const el = $("dreamliteStatus");

    if (el) {
      el.textContent = message;
      el.dataset.state = type;
    }
  }

  async function connect() {
    if (busy) return;

    if (runtime && runtime.status === "ready") {
      setStatus("本地模型库已连接", "ok");
      return;
    }

    busy = true;

    const button = $("dreamliteConnect");

    if (button) {
      button.disabled = true;
      button.textContent = "连接中……";
    }

    lines.length = 0;

    log("========== DREAMLITE LOCAL CHECK ==========");

    setStatus("正在连接已保存的模型……");

    try {
      if (!window.isSecureContext) {
        throw new Error("需要 HTTPS 安全环境");
      }

      if (!navigator.gpu) {
        throw new Error("此浏览器没有 WebGPU");
      }

      if (!window.indexedDB) {
        throw new Error("此浏览器没有 IndexedDB");
      }

      runtime = new WebGPURuntime();

      const init = await runtime.init();

      log("PASS | IndexedDB: " + init.database);
      log("PASS | 文件记录: " + init.files);
      log("PASS | 分块记录: " + init.chunks);

      log(
        "GPU maxBufferSize: " +
        init.limits.maxBufferSize
      );

      log(
        "GPU maxStorageBufferBindingSize: " +
        init.limits.maxStorageBufferBindingSize
      );

      if (!init.files || !init.chunks) {
        throw new Error(
          "模型库为空，或当前站点使用了另一个存储空间"
        );
      }

      const manifest = runtime.getModelManifest();

      for (const file of manifest) {
        log(
          "FILE | " +
          file.path +
          " | " +
          file.size +
          " bytes"
        );
      }

      const paths = [
        "unet/diffusion_pytorch_model.safetensors",
        "text_encoder/model.safetensors",
        "vae/diffusion_pytorch_model.safetensors"
      ];

      const headers = {};

      for (const path of paths) {
        const file = runtime.findFile(path);

        if (!file) {
          throw new Error("找不到模型文件：" + path);
        }

        const header = await runtime.readHeader(path);

        headers[path] = header;

        log(
          "PASS | Header | " +
          path +
          " | " +
          header.tensorCount +
          " tensors"
        );
      }

      const unet = headers[paths[0]];

      if (unet.tensorCount !== 1075) {
        throw new Error(
          "UNet Tensor 数量异常：" +
          unet.tensorCount
        );
      }

      const weight = await runtime.readTensor(
        paths[0],
        "conv_in.weight"
      );

      if (weight.shape.join(",") !== "256,4,3,3") {
        throw new Error(
          "conv_in.weight Shape 异常：" +
          weight.shape.join(",")
        );
      }

      log(
        "PASS | 真实 UNet 权重读取 | " +
        weight.shape.join(" × ")
      );

      log(
        "权重样本：" +
        Array.from(weight.data.slice(0, 6)).join(", ")
      );

      const gpu = await runtime.runComputeTest();

      if (!gpu.success) {
        throw new Error("WebGPU 计算测试失败");
      }

      log(
        "PASS | WebGPU 实际计算 | " +
        gpu.result.join(", ")
      );

      log("--------------------------------");

      log("PASS | 本地模型连接检查完成");

      log(
        "WAIT | 完整 Text Encoder / UNet / Scheduler / VAE 尚未接通"
      );

      setStatus(
        "模型库连接成功；完整生图引擎尚未完成",
        "warning"
      );

      window.DreamLiteLocal = {
        runtime,
        manifest,
        headers,
        generationReady: false,
        getLogs: () => lines.join("\n")
      };

    } catch (error) {
      log("FAIL | " + error.message);

      setStatus(
        "连接失败：" + error.message,
        "error"
      );

      if (runtime) {
        try {
          runtime.destroy();
        } catch (_) {}

        runtime = null;
      }

      window.DreamLiteLocal = null;

    } finally {
      busy = false;

      if (button) {
        button.disabled = false;

        button.textContent = runtime
          ? "重新检查本地模型"
          : "重新连接本地模型";
      }
    }
  }

  function installPanel() {
    const tab = $("tab-image");

    if (!tab || $("dreamliteLocalCard")) {
      return;
    }

    const card = document.createElement("div");

    card.className = "card";
    card.id = "dreamliteLocalCard";

    card.innerHTML = `
      <h3 style="margin:0 0 10px;color:#93c5fd">
        DreamLite 本地 AI 引擎
      </h3>

      <div
        id="dreamliteStatus"
        class="hint"
        style="
          padding:10px;
          background:#1f2937;
          border-radius:10px;
          margin-bottom:10px;
        "
      >
        尚未连接本地模型库
      </div>

      <button
        id="dreamliteConnect"
        type="button"
        style="width:100%;margin-bottom:10px"
      >
        连接已保存的 DreamLite 模型
      </button>

      <button
        id="dreamliteCopyLog"
        type="button"
        class="secondary"
        style="width:100%;margin-bottom:10px"
      >
        复制诊断日志
      </button>

      <pre
        id="dreamliteLog"
        style="
          white-space:pre-wrap;
          word-break:break-word;
          background:#090d16;
          color:#cbd5e1;
          border-radius:10px;
          padding:10px;
          max-height:300px;
          overflow:auto;
          font-size:11px;
          line-height:1.55;
        "
      >等待连接……</pre>

      <p class="hint">
        读取本机已经保存的 IndexedDB 模型，不需要重新下载。
        当前用于模型文件、权重和 GPU 验证。
        完整生图推理仍在开发中。
      </p>
    `;

    tab.appendChild(card);

    $("dreamliteConnect").addEventListener(
      "click",
      connect
    );

    $("dreamliteCopyLog").addEventListener(
      "click",
      async () => {
        try {
          await navigator.clipboard.writeText(
            lines.join("\n")
          );

          setStatus("诊断日志已复制", "ok");

        } catch (error) {
          setStatus(
            "复制失败：" + error.message,
            "error"
          );
        }
      }
    );
  }

  /*
   * 禁止旧版在线生图接口。
   * 不调用 Pollinations 或其他云端接口。
   */
  window.generateImage = async function () {
    const prompt = $("imagePrompt")?.value.trim();

    if (!prompt) {
      alert("请先填写图片提示词");
      return;
    }

    const box = $("imageResult");

    if (box) {
      box.textContent =
        "当前使用本地模式。" +
        "模型连接检查可以执行，但完整生图推理尚未完成。" +
        "不会调用在线生图 API。";
    }

    if (!runtime) {
      await connect();
    }
  };

  /*
   * 禁止旧版在线聊天接口。
   */
  window.sendChat = async function () {
    const input = $("chatInput");
    const text = input?.value.trim();

    if (!text) return;

    input.value = "";

    const box = $("messages");

    const msg = document.createElement("div");

    msg.className = "msg assistant";

    msg.textContent =
      "本地聊天推理模块尚未接入。" +
      "当前不会调用在线 API。";

    if (box) {
      box.appendChild(msg);
    }
  };

  function boot() {
    installPanel();

    const badge = $("statusBadge");

    if (badge) {
      badge.textContent = "DreamLite 本地模式";
    }

    const hint = document.querySelector(
      "#tab-image .card .hint"
    );

    if (hint) {
      hint.textContent =
        "本地模式：模型保存在本机 IndexedDB。";
    }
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

})();
