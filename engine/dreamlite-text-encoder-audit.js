/**
 * DreamLite Text Encoder Structure Audit V1.0
 * Local IndexedDB only.
 * No API, no server, no model re-import.
 */
(() => {
  "use strict";

  const VERSION = "1.0.0";
  const $ = id => document.getElementById(id);

  function append(message) {
    const line =
      new Date().toLocaleTimeString() +
      " | TEXT AUDIT | " + message;

    const output = $("dreamlitePipelineLog");

    if (output) {
      output.textContent += "\n" + line;
      output.scrollTop = output.scrollHeight;
    }

    console.log("[DreamLite Text Audit]", message);
  }

  function pathOf(file) {
    return String(
      file.relativePath ||
      file.path ||
      file.name ||
      ""
    ).replace(/\\/g, "/").replace(/^\/+/, "");
  }

  function findFile(runtime, suffix) {
    return runtime.files.find(file =>
      pathOf(file).endsWith(suffix)
    ) || null;
  }

  function byteSize(file) {
    return Number(
      file.actualSize ||
      file.expectedSize ||
      file.size ||
      0
    );
  }

  async function readJSON(runtime, suffix) {
    const file = findFile(runtime, suffix);

    if (!file) {
      append("NOT FOUND | " + suffix);
      return null;
    }

    const size = byteSize(file);

    if (!size || size > 32 * 1024 * 1024) {
      append(
        "SKIP | " + suffix +
        " | 文件大小异常或超过32MB：" + size
      );
      return null;
    }

    const bytes = await runtime.getReader(file).read(
      0,
      size
    );

    const value = JSON.parse(
      new TextDecoder("utf-8").decode(bytes)
    );

    append(
      "PASS | JSON读取：" +
      pathOf(file) +
      " (" + size + " bytes)"
    );

    append(
      "JSON KEYS | " +
      suffix +
      " | " +
      Object.keys(value || {}).join(", ")
    );

    const important = [
      "model_type",
      "architectures",
      "hidden_size",
      "intermediate_size",
      "num_hidden_layers",
      "num_attention_heads",
      "num_key_value_heads",
      "head_dim",
      "vocab_size",
      "max_position_embeddings",
      "rope_theta",
      "rms_norm_eps",
      "layer_norm_eps",
      "tie_word_embeddings",
      "bos_token_id",
      "eos_token_id",
      "pad_token_id",
      "model_max_length",
      "tokenizer_class",
      "chat_template"
    ];

    for (const key of important) {
      if (
        Object.prototype.hasOwnProperty.call(
          value,
          key
        )
      ) {
        append(
          "CONFIG | " +
          key +
          " = " +
          JSON.stringify(value[key])
        );
      }
    }

    return value;
  }

  function shapeText(shape) {
    return "[" +
      (Array.isArray(shape) ? shape.join(",") : "?") +
      "]";
  }

  async function run() {
    const local = window.DreamLiteLocal;
    const runtime = local && local.runtime;

    if (!runtime || runtime.status !== "ready") {
      throw new Error(
        "请先连接 DreamLite 本地模型，确保 Runtime 为 ready"
      );
    }

    append(
      "========== DREAMLITE TEXT ENCODER AUDIT V" +
      VERSION +
      " =========="
    );

    append(
      "PASS | 复用现有 Runtime，不重新初始化、不重新导入模型"
    );

    append("本地文件数：" + runtime.files.length);

    // 输出 Text Encoder、Tokenizer、Processor 文件清单
    const candidates = runtime.files.map(pathOf);

    for (const path of candidates.filter(path =>
      /(^|\/)(text_encoder|tokenizer|processor)\//i.test(path) ||
      /tokenizer|vocab|merges|special_tokens/i.test(path)
    )) {
      append("LOCAL FILE | " + path);
    }

    // 读取真实配置文件
    const jsonPaths = [
      "text_encoder/config.json",
      "text_encoder/generation_config.json",
      "tokenizer/tokenizer_config.json",
      "tokenizer/special_tokens_map.json",
      "tokenizer/tokenizer.json",
      "tokenizer/config.json",
      "processor/preprocessor_config.json",
      "processor/processor_config.json"
    ];

    for (const suffix of jsonPaths) {
      try {
        await readJSON(runtime, suffix);
      } catch (error) {
        append(
          "JSON ERROR | " +
          suffix +
          " | " +
          error.message
        );
      }
    }

    // 查找真实 Safetensors 文件
    const weightSuffixes = [
      "text_encoder/model.safetensors",
      "text_encoder/model.safetensors.index.json",
      "text_encoder/diffusion_pytorch_model.safetensors"
    ];

    let weightFile = null;

    for (const suffix of weightSuffixes) {
      weightFile = findFile(runtime, suffix);
      if (weightFile) break;
    }

    if (!weightFile) {
      const possible = runtime.files.filter(file =>
        /text_encoder\/.*\.safetensors$/i.test(pathOf(file))
      );

      if (possible.length === 1) {
        weightFile = possible[0];
      }
    }

    if (
      !weightFile ||
      !/\.safetensors$/i.test(pathOf(weightFile))
    ) {
      throw new Error(
        "没有找到 Text Encoder Safetensors 权重，请检查 LOCAL FILE 清单"
      );
    }

    append("WEIGHT FILE | " + pathOf(weightFile));

    append(
      "WEIGHT SIZE | " +
      byteSize(weightFile) +
      " bytes"
    );

    // 读取真实权重 Header，不加载整个模型
    const model = await runtime.readHeader(
      pathOf(weightFile)
    );

    const entries = Object.entries(model.header)
      .filter(([name]) => name !== "__metadata__");

    let elements = 0;
    let bytes = 0;

    const dtypes = {};
    const dimensions = {};
    const samples = [];

    for (const [name, item] of entries) {
      const shape = item.shape || [];

      const count = shape.reduce(
        (a, b) => a * Number(b),
        1
      );

      const byteLength =
        Number(item.data_offsets?.[1]) -
        Number(item.data_offsets?.[0]);

      elements += count;
      bytes += byteLength;

      const dtype = item.dtype || "UNKNOWN";

      dtypes[dtype] =
        (dtypes[dtype] || 0) + 1;

      const rank = String(shape.length);

      dimensions[rank] =
        (dimensions[rank] || 0) + 1;

      samples.push({
        name,
        dtype,
        shape,
        byteLength
      });
    }

    append("PASS | Safetensors Header 读取");

    append("Tensor 数量 | " + entries.length);

    append("Header 长度 | " + model.headerLength);

    append("Tensor 元素总数 | " + elements);

    append("Tensor 数据字节 | " + bytes);

    append("Dtype 统计 | " + JSON.stringify(dtypes));

    append(
      "Tensor Rank 统计 | " +
      JSON.stringify(dimensions)
    );

    // 统计层级命名
    const prefixes = {};

    for (const item of samples) {
      const match = item.name.match(
        /^((?:model\.)?(?:layers|encoder\.layers|transformer\.h|blk)\.\d+)/
      );

      const prefix = match
        ? match[1]
        : item.name.split(".").slice(0, 2).join(".");

      prefixes[prefix] =
        (prefixes[prefix] || 0) + 1;
    }

    append(
      "命名分组 | " +
      Object.entries(prefixes)
        .slice(0, 100)
        .map(([k, v]) => k + ":" + v)
        .join(" ; ")
    );

    // 输出全部 Tensor 名称和形状
    append("========== TENSOR SHAPES BEGIN ==========");

    for (const item of samples) {
      append(
        "TENSOR | " +
        item.name +
        " | " +
        item.dtype +
        " | " +
        shapeText(item.shape) +
        " | " +
        item.byteLength +
        " bytes"
      );
    }

    append("========== TENSOR SHAPES END ==========");

    const result = {
      version: VERSION,
      file: pathOf(weightFile),
      fileSize: byteSize(weightFile),
      headerLength: model.headerLength,
      tensorCount: entries.length,
      totalElements: elements,
      tensorBytes: bytes,
      dtypes,
      dimensions,
      tensors: samples
    };

    window.DreamLiteTextEncoderAuditResult = result;

    append("PASS | Text Encoder 结构审计完成");

    append(
      "WAIT | 尚未执行 Text Encoder GPU 前向"
    );

    append(
      "NEXT | 根据真实配置和 Tensor 形状确定网络结构，禁止猜测"
    );

    return result;
  }

  function install() {
    const card = $("dreamlitePipelineCard");

    if (!card || $("dreamliteTextAuditButton")) {
      return !!card;
    }

    const button = document.createElement("button");

    button.id = "dreamliteTextAuditButton";
    button.type = "button";
    button.textContent = "读取 Text Encoder 真实结构";

    button.style.cssText =
      "width:100%;margin:0 0 10px;background:#7c3aed;color:#fff";

    const copy = document.createElement("button");

    copy.id = "dreamliteTextAuditCopy";
    copy.type = "button";
    copy.textContent = "复制 Text Encoder 审计日志";
    copy.className = "secondary";

    copy.style.cssText =
      "width:100%;margin:0 0 10px";

    button.addEventListener("click", async () => {
      button.disabled = true;
      button.textContent = "正在读取真实权重结构……";

      try {
        await run();
        button.textContent = "审计完成：可以复制日志";
      } catch (error) {
        append("FAIL | " + error.message);
        button.textContent = "重新执行 Text Encoder 结构审计";
      } finally {
        button.disabled = false;
      }
    });

    copy.addEventListener("click", async () => {
      const output = $("dreamlitePipelineLog");

      if (!output) return;

      try {
        await navigator.clipboard.writeText(
          output.textContent
        );

        copy.textContent = "已复制";
      } catch (_) {
        const range = document.createRange();

        range.selectNodeContents(output);

        const selection = window.getSelection();

        selection.removeAllRanges();
        selection.addRange(range);

        copy.textContent = "请长按日志选择并复制";
      }

      setTimeout(() => {
        copy.textContent = "复制 Text Encoder 审计日志";
      }, 2200);
    });

    const anchor = $("dreamlitePipelineConnect");

    if (anchor && anchor.parentNode) {
      anchor.after(button);
      button.after(copy);
    } else {
      card.append(button, copy);
    }

    return true;
  }

  const observer = new MutationObserver(() => {
    if (install()) {
      observer.disconnect();
    }
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  if (document.readyState !== "loading") {
    install();
  } else {
    document.addEventListener(
      "DOMContentLoaded",
      install,
      { once: true }
    );
  }

  window.DreamLiteTextEncoderAudit = {
    version: VERSION,
    run
  };
})();
