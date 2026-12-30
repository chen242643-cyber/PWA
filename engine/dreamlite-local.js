/**
 * DreamLite Local Bridge v1.3
 * VAE真实配置与权重结构审计
 *
 * Local only.
 * No API.
 * No server inference.
 *
 * Database: dreamlite-chunk-store-v1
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

  function assert(condition, message) {
    if (!condition) {
      throw new Error(message);
    }
  }

  function findManifestFile(suffix) {
    if (!runtime) return null;

    return runtime.files.find(file => {
      const path = String(
        file.relativePath ||
        file.path ||
        file.name ||
        ""
      ).replace(/\\/g, "/");

      return path.endsWith(suffix);
    }) || null;
  }

  /**
   * 从 IndexedDB 读取小型 JSON 配置。
   */
  async function readLocalJSON(path) {
    const file = runtime.findFile(path);

    assert(
      file,
      "找不到配置文件：" + path
    );

    const reader = runtime.getReader(file);

    const size = Number(
      file.actualSize ||
      file.expectedSize ||
      0
    );

    assert(
      size > 0 && size <= 5 * 1024 * 1024,
      "配置文件大小异常：" + size
    );

    const bytes = await reader.read(0, size);

    const source = new TextDecoder().decode(bytes);

    return JSON.parse(source);
  }

  /**
   * VAE真实配置和Safetensors权重结构检查。
   */
  async function auditVAE() {
    log("");
    log("========== VAE REAL STRUCTURE AUDIT ==========");

    const configPath = "vae/config.json";

    const weightPath =
      "vae/diffusion_pytorch_model.safetensors";

    /*
     * 1. 读取真实配置
     */
    log("读取 VAE config.json");

    const config = await readLocalJSON(configPath);

    const configFields = [
      "in_channels",
      "out_channels",
      "latent_channels",
      "encoder_block_out_channels",
      "decoder_block_out_channels",
      "num_encoder_blocks",
      "num_decoder_blocks",
      "upsampling_scaling_factor",
      "upsample_fn",
      "act_fn",
      "latent_magnitude",
      "latent_shift",
      "scaling_factor",
      "shift_factor",
      "force_upcast"
    ];

    for (const key of configFields) {
      if (config[key] !== undefined) {
        log(
          "CONFIG | " +
          key +
          " = " +
          JSON.stringify(config[key])
        );
      }
    }

    assert(
      Number.isInteger(config.latent_channels),
      "VAE latent_channels 缺失或无效"
    );

    assert(
      Array.isArray(config.decoder_block_out_channels),
      "decoder_block_out_channels 缺失"
    );

    assert(
      Array.isArray(config.num_decoder_blocks),
      "num_decoder_blocks 缺失"
    );

    assert(
      config.decoder_block_out_channels.length ===
      config.num_decoder_blocks.length,
      "VAE 解码器通道数与层数配置不匹配"
    );

    /*
     * 2. 读取真实 Safetensors Header
     */
    log("");
    log("读取 VAE Safetensors Header");

    const header = await runtime.readHeader(weightPath);

    log(
      "VAE Tensor 数量：" +
      header.tensorCount
    );

    log(
      "VAE Header 长度：" +
      header.headerLength
    );

    log(
      "VAE 文件大小：" +
      (
        header.file.actualSize ||
        header.file.expectedSize
      ) +
      " bytes"
    );

    /*
     * 3. 列出全部真实 Tensor
     */
    const tensorEntries = Object.entries(
      header.header
    ).filter(([name]) => name !== "__metadata__");

    const tensors = [];

    let totalElements = 0;
    let totalBytes = 0;

    for (const [name, item] of tensorEntries) {
      const shape = item.shape || [];

      const offsets = item.data_offsets || [];

      let elements = 1;

      for (const dim of shape) {
        assert(
          Number.isSafeInteger(dim) && dim >= 0,
          "Tensor Shape 错误：" + name
        );

        elements *= dim;
      }

      assert(
        Number.isSafeInteger(elements),
        "Tensor 元素数量异常：" + name
      );

      const byteLength =
        Number(offsets[1]) -
        Number(offsets[0]);

      assert(
        byteLength >= 0,
        "Tensor 数据偏移错误：" + name
      );

      const itemInfo = {
        name,
        dtype: item.dtype,
        shape,
        elements,
        byteLength,
        dataOffsets: offsets
      };

      tensors.push(itemInfo);

      totalElements += elements;
      totalBytes += byteLength;

      log(
        "TENSOR | " +
        name +
        " | " +
        item.dtype +
        " | [" +
        shape.join(", ") +
        "] | " +
        byteLength +
        " bytes"
      );
    }

    /*
     * 4. 检查权重总量
     */
    assert(
      tensors.length === header.tensorCount,
      "Tensor 清单数量不一致"
    );

    assert(
      tensors.length === 134,
      "VAE Tensor 数量与已知清单不一致：" +
      tensors.length
    );

    log("");
    log("PASS | VAE Tensor 清单完整");

    log(
      "总 Tensor 元素数：" +
      totalElements
    );

    log(
      "总 Tensor 数据字节：" +
      totalBytes
    );

    /*
     * 5. 按真实名称查找解码器关键权重
     */
    log("");
    log("========== DECODER WEIGHT GROUPS ==========");

    const groups = {
      decoderInput: [],
      decoderResidual: [],
      decoderUpsample: [],
      decoderOutput: [],
      other: []
    };

    for (const tensor of tensors) {
      const name = tensor.name.toLowerCase();

      if (
        name.includes("decoder") &&
        (
          name.includes("conv_in") ||
          name.includes("layers.0")
        )
      ) {
        groups.decoderInput.push(tensor);

      } else if (
        name.includes("decoder") &&
        (
          name.includes("upsample") ||
          name.includes("up_blocks")
        )
      ) {
        groups.decoderUpsample.push(tensor);

      } else if (
        name.includes("decoder") &&
        (
          name.includes("conv_out") ||
          name.includes("layers")
        )
      ) {
        groups.decoderResidual.push(tensor);

      } else {
        groups.other.push(tensor);
      }
    }

    for (const [groupName, items] of Object.entries(groups)) {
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
          " | [" +
          item.shape.join(", ") +
          "]"
        );
      }
    }

    /*
     * 6. 检查配置和权重的基本对应关系
     */
    const decoderNames = tensors
      .filter(item =>
        item.name.toLowerCase().includes("decoder")
      )
      .map(item => item.name);

    const encoderNames = tensors
      .filter(item =>
        item.name.toLowerCase().includes("encoder")
      )
      .map(item => item.name);

    log("");
    log(
      "Decoder Tensor 数量：" +
      decoderNames.length
    );

    log(
      "Encoder Tensor 数量：" +
      encoderNames.length
    );

    assert(
      decoderNames.length > 0,
      "没有发现 decoder 权重名称"
    );

    assert(
      encoderNames.length > 0,
      "没有发现 encoder 权重名称"
    );

    log("");
    log("PASS | VAE 配置读取");
    log("PASS | VAE 权重 Header");
    log("PASS | VAE 全部 Tensor 清单");
    log("PASS | Decoder 权重分组");

    log(
      "WAIT | 尚未执行 Decoder GPU 前向计算"
    );

    log(
      "========== VAE AUDIT COMPLETE =========="
    );

    return {
      success: true,
      config,
      tensorCount: tensors.length,
      totalElements,
      totalBytes,
      tensors,
      groups
    };
  }

  /**
   * 主连接与模型检查。
   */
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

    log("========== DREAMLITE LOCAL V1.3 ==========");

    setStatus("正在连接已保存的模型……");

    try {
      assert(
        window.isSecureContext,
        "需要 HTTPS 安全环境"
      );

      assert(
        navigator.gpu,
        "当前浏览器没有 WebGPU"
      );

      assert(
        window.indexedDB,
        "当前浏览器没有 IndexedDB"
      );

      runtime = new WebGPURuntime();

      const init = await runtime.init();

      log("PASS | IndexedDB：" + init.database);

      log("PASS | 文件记录：" + init.files);

      log("PASS | 分块记录：" + init.chunks);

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
        "模型库为空"
      );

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

      /*
       * 读取三大模型 Header
       */
      const paths = [
        "unet/diffusion_pytorch_model.safetensors",
        "text_encoder/model.safetensors",
        "vae/diffusion_pytorch_model.safetensors"
      ];

      const headers = {};

      for (const path of paths) {
        const file = runtime.findFile(path);

        assert(
          file,
          "找不到模型文件：" + path
        );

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

      /*
       * 验证 UNet 权重
       */
      const unetPath = paths[0];

      const unetHeader = headers[unetPath];

      assert(
        unetHeader.tensorCount === 1075,
        "UNet Tensor 数量异常"
      );

      const weight = await runtime.readTensor(
        unetPath,
        "conv_in.weight"
      );

      assert(
        weight.shape.join(",") === "256,4,3,3",
        "UNet conv_in.weight Shape 异常"
      );

      log(
        "PASS | UNet 真实权重读取 | " +
        weight.shape.join(" × ")
      );

      /*
       * WebGPU 计算检查
       */
      const gpu = await runtime.runComputeTest();

      assert(
        gpu.success,
        "WebGPU 实际计算测试失败"
      );

      log(
        "PASS | WebGPU 实际计算 | " +
        gpu.result.join(", ")
      );

      /*
       * VAE 真实结构检查
       */
      const vaeAudit = await auditVAE();

      /*
       * 保存检查结果
       */
      window.DreamLiteLocal = {
        runtime,
        manifest,
        headers,
        vaeAudit,
        generationReady: false,
        getLogs: () => lines.join("\n")
      };

      log("");
      log("========== LOCAL AUDIT SUMMARY ==========");

      log("PASS | IndexedDB 模型连接");

      log("PASS | UNet 权重读取");

      log("PASS | Text Encoder Header");

      log("PASS | VAE 配置和权重结构");

      log("PASS | WebGPU 计算");

      log(
        "WAIT | Text Encoder 完整推理"
      );

      log(
        "WAIT | DreamLite UNet 完整推理"
      );

      log(
        "WAIT | VAE Decoder GPU 前向计算"
      );

      log(
        "WAIT | 最终图片生成与输出"
      );

      setStatus(
        "模型结构检查成功；完整生图仍未接通",
        "warning"
      );

    } catch (error) {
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

        button.textContent = runtime
          ? "重新检查本地模型"
          : "重新连接本地模型";
      }
    }
  }

  /**
   * 原有面板。
   */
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
        复制完整模型审计日志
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
          max-height:380px;
          overflow:auto;
          font-size:11px;
          line-height:1.55;
        "
      >等待连接……</pre>

      <p class="hint">
        使用本机 IndexedDB 中已经保存的模型。
        本次检查包括 VAE 真实配置及全部权重结构。
        不会重新下载模型，也不会调用在线 API。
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

          setStatus("完整审计日志已复制", "ok");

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
        "本地模型已保存。" +
        "当前正在完善真实推理引擎，" +
        "尚不能输出生成图片。" +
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
