/**
 * DreamLite Local Bridge v1.4
 * VAE REAL STRUCTURE AUDIT
 *
 * Local only.
 * No API.
 * No server inference.
 * Existing IndexedDB model data is reused.
 */

import { WebGPURuntime } from "./webgpu-runtime.js";

(() => {
  "use strict";

  const VERSION = "1.4.0";
  const EXPECTED_VAE_TENSORS = 134;

  let runtime = null;
  let busy = false;
  let auditResult = null;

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

  function assert(condition, message) {
    if (!condition) {
      throw new Error(message);
    }
  }

  function normalizePath(value) {
    return String(value || "")
      .replace(/\\/g, "/")
      .replace(/^\/+/, "");
  }

  function filePath(file) {
    return normalizePath(
      file.relativePath ||
      file.path ||
      file.name ||
      ""
    );
  }

  function findFile(path) {
    const target = normalizePath(path);

    return runtime.files.find(file =>
      filePath(file).endsWith(target)
    ) || null;
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes)) return "未知";

    if (bytes < 1024) {
      return bytes + " B";
    }

    if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(2) + " KB";
    }

    if (bytes < 1024 * 1024 * 1024) {
      return (bytes / 1024 / 1024).toFixed(2) + " MB";
    }

    return (bytes / 1024 / 1024 / 1024).toFixed(3) + " GB";
  }

  function safeProduct(shape) {
    let count = 1;

    for (const dimension of shape) {
      assert(
        Number.isSafeInteger(dimension) &&
        dimension >= 0,
        "Tensor Shape 存在非法维度"
      );

      count *= dimension;

      assert(
        Number.isSafeInteger(count),
        "Tensor 元素数量超过安全整数范围"
      );
    }

    return count;
  }

  /**
   * 读取本地 IndexedDB JSON
   */
  async function readLocalJSON(path) {
    const file = findFile(path);

    assert(
      file,
      "IndexedDB 找不到配置文件：" + path
    );

    const size = Number(
      file.actualSize ||
      file.expectedSize ||
      0
    );

    assert(
      size > 0 && size <= 5 * 1024 * 1024,
      "配置文件大小异常：" + size
    );

    const reader = runtime.getReader(file);

    const bytes = await reader.read(0, size);

    const source = new TextDecoder("utf-8")
      .decode(bytes);

    return JSON.parse(source);
  }

  /**
   * 输出配置全部字段
   */
  function printConfig(config) {
    log("");
    log("========== VAE CONFIGURATION ==========");

    for (const [key, value] of Object.entries(config)) {
      log(
        "CONFIG | " +
        key +
        " = " +
        JSON.stringify(value)
      );
    }
  }

  /**
   * 读取 VAE 真实权重结构
   */
  async function auditVAE() {
    log("");
    log("========== VAE REAL STRUCTURE AUDIT ==========");

    const configPath = "vae/config.json";

    const weightPath =
      "vae/diffusion_pytorch_model.safetensors";

    /*
     * STEP 1
     * 读取配置
     */
    log("STEP 1 | 读取本地 VAE config.json");

    const config = await readLocalJSON(configPath);

    printConfig(config);

    log("PASS | VAE config.json 读取成功");

    if (Number.isInteger(config.latent_channels)) {
      log(
        "PASS | latent_channels = " +
        config.latent_channels
      );
    } else {
      log(
        "WARN | 未找到标准 latent_channels 字段"
      );
    }

    if (Array.isArray(config.decoder_block_out_channels)) {
      log(
        "INFO | Decoder 通道配置 = " +
        JSON.stringify(config.decoder_block_out_channels)
      );
    }

    if (Array.isArray(config.num_decoder_blocks)) {
      log(
        "INFO | Decoder Block 配置 = " +
        JSON.stringify(config.num_decoder_blocks)
      );
    } else {
      log(
        "INFO | 配置中没有 num_decoder_blocks，继续读取权重"
      );
    }

    /*
     * STEP 2
     * Safetensors Header
     */
    log("");
    log("STEP 2 | 读取 VAE Safetensors Header");

    const header = await runtime.readHeader(weightPath);

    log(
      "VAE Tensor 数量 = " +
      header.tensorCount
    );

    log(
      "VAE Header 长度 = " +
      header.headerLength
    );

    const fileSize = Number(
      header.file.actualSize ||
      header.file.expectedSize ||
      0
    );

    log(
      "VAE 文件大小 = " +
      formatBytes(fileSize)
    );

    /*
     * STEP 3
     * Tensor 清单
     */
    log("");
    log("STEP 3 | 枚举全部真实 Tensor");

    const entries = Object.entries(header.header)
      .filter(([name]) => name !== "__metadata__");

    const tensors = [];

    let totalElements = 0;
    let totalBytes = 0;
    let invalidCount = 0;

    for (const [name, item] of entries) {
      try {
        const shape = item.shape || [];
        const offsets = item.data_offsets || [];

        assert(
          offsets.length === 2,
          "data_offsets 格式错误"
        );

        const elements = safeProduct(shape);

        const start = Number(offsets[0]);
        const end = Number(offsets[1]);

        const byteLength = end - start;

        assert(
          Number.isSafeInteger(start) &&
          Number.isSafeInteger(end) &&
          start >= 0 &&
          end >= start,
          "Tensor 数据偏移异常"
        );

        const tensor = {
          name,
          dtype: item.dtype || "UNKNOWN",
          shape,
          elements,
          byteLength,
          dataOffsets: offsets
        };

        tensors.push(tensor);

        totalElements += elements;
        totalBytes += byteLength;

        log(
          "TENSOR | " +
          name +
          " | " +
          tensor.dtype +
          " | [" +
          shape.join(", ") +
          "] | " +
          formatBytes(byteLength)
        );

      } catch (error) {
        invalidCount++;

        log(
          "TENSOR ERROR | " +
          name +
          " | " +
          error.message
        );
      }
    }

    log("");
    log(
      "Tensor 清单数量 = " +
      tensors.length
    );

    log(
      "Tensor 元素总数 = " +
      totalElements
    );

    log(
      "Tensor 数据总量 = " +
      formatBytes(totalBytes)
    );

    log(
      "Tensor 解析错误 = " +
      invalidCount
    );

    if (tensors.length === EXPECTED_VAE_TENSORS) {
      log(
        "PASS | VAE Tensor 数量与已知 134 个一致"
      );
    } else {
      log(
        "WARN | 预期 134 个，实际读取 " +
        tensors.length +
        " 个"
      );
    }

    assert(
      tensors.length > 0,
      "没有读取到任何 VAE Tensor"
    );

    assert(
      invalidCount === 0,
      "部分 Tensor 元数据解析失败"
    );

    /*
     * STEP 4
     * 自动分类
     */
    log("");
    log("STEP 4 | Decoder / Encoder 权重分类");

    const groups = {
      decoder: [],
      encoder: [],
      upsample: [],
      convolution: [],
      normalization: [],
      other: []
    };

    for (const tensor of tensors) {
      const name = tensor.name.toLowerCase();

      if (
        name.includes("upsample") ||
        name.includes("up_blocks") ||
        name.includes("upscale")
      ) {
        groups.upsample.push(tensor);

      } else if (
        name.includes("decoder")
      ) {
        groups.decoder.push(tensor);

      } else if (
        name.includes("encoder")
      ) {
        groups.encoder.push(tensor);

      } else if (
        name.includes("norm") ||
        name.includes("groupnorm")
      ) {
        groups.normalization.push(tensor);

      } else if (
        name.includes("conv")
      ) {
        groups.convolution.push(tensor);

      } else {
        groups.other.push(tensor);
      }
    }

    for (const [groupName, items] of Object.entries(groups)) {
      log("");
      log(
        "GROUP | " +
        groupName +
        " | " +
        items.length +
        " tensors"
      );

      for (const item of items) {
        log(
          "  " +
          item.name +
          " | " +
          item.dtype +
          " | [" +
          item.shape.join(", ") +
          "]"
        );
      }
    }

    /*
     * STEP 5
     * 关键结构统计
     */
    log("");
    log("STEP 5 | Decoder 结构检查");

    const decoderTensors = tensors.filter(item =>
      item.name.toLowerCase().includes("decoder")
    );

    const encoderTensors = tensors.filter(item =>
      item.name.toLowerCase().includes("encoder")
    );

    log(
      "Decoder 权重数量 = " +
      decoderTensors.length
    );

    log(
      "Encoder 权重数量 = " +
      encoderTensors.length
    );

    if (decoderTensors.length > 0) {
      log("PASS | 检测到 Decoder 权重");
    } else {
      log(
        "WARN | 权重名称中没有 decoder 字样，需根据完整名称分析"
      );
    }

    if (encoderTensors.length > 0) {
      log("PASS | 检测到 Encoder 权重");
    }

    /*
     * STEP 6
     * 权重数据范围核对
     */
    log("");
    log("STEP 6 | Tensor 文件偏移检查");

    const dataStart = header.dataStart;
    const dataEnd = fileSize;

    let offsetErrors = 0;

    for (const tensor of tensors) {
      const start =
        dataStart + tensor.dataOffsets[0];

      const end =
        dataStart + tensor.dataOffsets[1];

      if (
        start < dataStart ||
        end > dataEnd ||
        end < start
      ) {
        offsetErrors++;

        log(
          "FAIL | Tensor 偏移超出文件范围 | " +
          tensor.name
        );
      }
    }

    if (offsetErrors === 0) {
      log("PASS | 全部 Tensor 偏移位于文件范围内");
    }

    /*
     * 最终报告
     */
    log("");
    log("========== VAE AUDIT SUMMARY ==========");

    log("PASS | VAE 配置读取");

    log("PASS | Safetensors Header 解析");

    log(
      "PASS | Tensor 清单读取：" +
      tensors.length
    );

    log(
      "PASS | Tensor 数据偏移检查：" +
      (tensors.length - offsetErrors)
    );

    log(
      "INFO | Decoder 权重：" +
      decoderTensors.length
    );

    log(
      "INFO | Encoder 权重：" +
      encoderTensors.length
    );

    log(
      "WAIT | VAE Decoder GPU 前向计算"
    );

    log(
      "WAIT | 最终图片解码"
    );

    log(
      "========== VAE REAL STRUCTURE AUDIT COMPLETE =========="
    );

    return {
      success: true,
      config,
      tensorCount: tensors.length,
      totalElements,
      totalBytes,
      tensors,
      groups,
      decoderTensors,
      encoderTensors
    };
  }

  /**
   * 主连接检查
   */
  async function connect() {
    if (busy) return;

    busy = true;

    const button = $("dreamliteConnect");

    if (button) {
      button.disabled = true;
      button.textContent = "正在检查……";
    }

    lines.length = 0;

    log(
      "========== DREAMLITE LOCAL V" +
      VERSION +
      " =========="
    );

    setStatus("正在连接本地模型……");

    try {
      assert(
        window.isSecureContext,
        "需要 HTTPS 安全环境"
      );

      assert(
        navigator.gpu,
        "当前浏览器不支持 WebGPU"
      );

      assert(
        window.indexedDB,
        "当前浏览器不支持 IndexedDB"
      );

      /*
       * 初始化运行时
       */
      runtime = new WebGPURuntime();

      const init = await runtime.init();

      log("PASS | Secure Context");

      log("PASS | WebGPU API");

      log("PASS | IndexedDB");

      log("PASS | GPU Device");

      log(
        "模型文件：" +
        init.files
      );

      log(
        "模型分块：" +
        init.chunks
      );

      log(
        "GPU maxBufferSize：" +
        init.limits.maxBufferSize
      );

      log(
        "GPU maxStorageBufferBindingSize：" +
        init.limits.maxStorageBufferBindingSize
      );

      assert(
        init.files > 0 && init.chunks > 0,
        "本地模型库为空"
      );

      /*
       * 文件清单
       */
      const manifest = runtime.getModelManifest();

      log("");
      log("========== MODEL FILE MANIFEST ==========");

      for (const file of manifest) {
        log(
          "FILE | " +
          file.path +
          " | " +
          formatBytes(file.size)
        );
      }

      /*
       * 读取三大模型 Header
       */
      const modelPaths = [
        "unet/diffusion_pytorch_model.safetensors",
        "text_encoder/model.safetensors",
        "vae/diffusion_pytorch_model.safetensors"
      ];

      const headers = {};

      log("");
      log("========== MODEL HEADER CHECK ==========");

      for (const path of modelPaths) {
        const file = findFile(path);

        assert(
          file,
          "找不到模型文件：" + path
        );

        const header = await runtime.readHeader(path);

        headers[path] = header;

        log(
          "PASS | " +
          path +
          " | " +
          header.tensorCount +
          " tensors"
        );
      }

      /*
       * 检查 UNet 关键权重
       */
      log("");
      log("========== UNET REAL WEIGHT CHECK ==========");

      const unetPath = modelPaths[0];

      const unetWeight = await runtime.readTensor(
        unetPath,
        "conv_in.weight"
      );

      assert(
        unetWeight.shape.join(",") === "256,4,3,3",
        "UNet conv_in.weight Shape 不正确"
      );

      log(
        "PASS | UNet conv_in.weight | [" +
        unetWeight.shape.join(",") +
        "]"
      );

      /*
       * GPU 探针
       */
      log("");
      log("========== WEBGPU COMPUTE TEST ==========");

      const gpu = await runtime.runComputeTest();

      assert(
        gpu.success,
        "GPU 计算测试失败"
      );

      log(
        "PASS | GPU Compute | " +
        gpu.result.join(", ")
      );

      /*
       * VAE 审计
       */
      auditResult = await auditVAE();

      /*
       * 保存全局状态
       */
      window.DreamLiteLocal = {
        runtime,
        manifest,
        headers,
        vaeAudit: auditResult,

        generationReady: false,

        getLogs() {
          return lines.join("\n");
        },

        getVAEAudit() {
          return auditResult;
        }
      };

      /*
       * 最终状态
       */
      log("");
      log("========== DREAMLITE FINAL SUMMARY ==========");

      log("PASS | 本地模型连接");

      log("PASS | UNet 权重读取");

      log("PASS | Text Encoder Header");

      log("PASS | VAE 真实结构读取");

      log("PASS | WebGPU 计算探针");

      log("WAIT | Text Encoder 完整前向");

      log("WAIT | DreamLite 完整 UNet");

      log("WAIT | VAE Decoder GPU 前向");

      log("WAIT | Scheduler 完整采样");

      log("WAIT | 最终图片生成");

      log("");
      log("generationReady = false");

      setStatus(
        "VAE 结构检查完成；尚未接通完整生图",
        "warning"
      );

    } catch (error) {
      log("");
      log("FAIL | " + error.message);

      console.error(error);

      setStatus(
        "检查失败：" + error.message,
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
        button.textContent = "重新检查本地模型";
      }
    }
  }

  /**
   * 安装原页面面板
   */
  function installPanel() {
    const tab = $("tab-image");

    if (!tab) {
      console.warn(
        "[DreamLite] 找不到 #tab-image"
      );

      return;
    }

    if ($("dreamliteLocalCard")) {
      return;
    }

    const card = document.createElement("div");

    card.className = "card";
    card.id = "dreamliteLocalCard";

    card.innerHTML = `
      <h3 style="margin:0 0 10px;color:#93c5fd">
        DreamLite 本地 AI 引擎 V${VERSION}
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
        尚未连接本地模型
      </div>

      <button
        id="dreamliteConnect"
        type="button"
        style="width:100%;margin-bottom:10px"
      >
        检查本地模型与 VAE
      </button>

      <button
        id="dreamliteCopyLog"
        type="button"
        class="secondary"
        style="width:100%;margin-bottom:10px"
      >
        复制完整审计日志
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
          max-height:420px;
          overflow:auto;
          font-size:11px;
          line-height:1.55;
        "
      >等待检查……</pre>

      <p class="hint">
        使用已经保存在本机 IndexedDB 的模型。
        不会重新下载或导入模型。
        不调用在线 API。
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

          setStatus(
            "完整审计日志已复制",
            "ok"
          );

        } catch (error) {
          setStatus(
            "复制失败：" + error.message,
            "error"
          );
        }
      }
    );
  }

  /**
   * 禁止旧版在线生图接口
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
        "DreamLite 本地推理引擎仍在开发中。" +
        "目前尚未完成完整 UNet、Text Encoder 和 VAE。" +
        "不会调用在线生图 API。";
    }

    if (!runtime) {
      setStatus(
        "请先运行本地模型检查",
        "warning"
      );
    }
  };

  /**
   * 禁止旧版在线聊天接口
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
      "本地聊天推理模块尚未接通。" +
      "当前不会调用在线 API。";

    if (box) {
      box.appendChild(msg);
    }
  };

  /**
   * 页面启动
   */
  function boot() {
    installPanel();

    const badge = $("statusBadge");

    if (badge) {
      badge.textContent = "DreamLite 本地模式";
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
