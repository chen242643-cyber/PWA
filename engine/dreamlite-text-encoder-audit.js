/**
 * DreamLite Text Encoder Deep Audit
 * V1.2.0
 *
 * 修复：
 * 1. 兼容 Pipeline Card 和 Local Card
 * 2. 自动安装 Text Encoder 审计按钮
 * 3. 同时向多个日志区域输出
 * 4. 复用现有 WebGPU Runtime
 * 5. 不重新导入模型
 * 6. 不重新初始化 IndexedDB
 * 7. 不调用在线 API
 */

(() => {
  "use strict";

  const VERSION = "1.2.0";

  const $ = id => document.getElementById(id);

  const IMPORTANT_FILES = [
    "text_encoder/config.json",
    "text_encoder/generation_config.json",
    "tokenizer/tokenizer_config.json",
    "tokenizer/special_tokens_map.json",
    "processor/preprocessor_config.json"
  ];

  let auditRunning = false;

  function log(message) {
    const line =
      new Date().toLocaleTimeString() +
      " | TEXT DEEP AUDIT | " +
      message;

    console.log("[DreamLite]", message);

    const outputs = [
      $("dreamlitePipelineLog"),
      $("dreamliteLog"),
      $("dreamliteLocalLog")
    ].filter(Boolean);

    for (const output of new Set(outputs)) {
      output.textContent += "\n" + line;
      output.scrollTop = output.scrollHeight;
    }
  }

  function pathOf(file) {
    return String(
      file.relativePath ||
      file.path ||
      file.name ||
      ""
    )
      .replace(/\\/g, "/")
      .replace(/^\/+/, "");
  }

  function findFile(runtime, suffix) {
    if (!runtime || !Array.isArray(runtime.files)) {
      return null;
    }

    return runtime.files.find(file =>
      pathOf(file).endsWith(suffix)
    ) || null;
  }

  function fileSize(file) {
    return Number(
      file.actualSize ||
      file.expectedSize ||
      file.size ||
      0
    );
  }

  function findWeightFile(runtime) {
    return (
      findFile(
        runtime,
        "text_encoder/model.safetensors"
      ) ||
      runtime.files.find(file =>
        /text_encoder\/.*\.safetensors$/i.test(
          pathOf(file)
        )
      )
    );
  }

  async function readJSON(runtime, suffix) {
    const file = findFile(runtime, suffix);

    if (!file) {
      log("NOT FOUND | " + suffix);
      return null;
    }

    const size = fileSize(file);

    if (!size || size > 32 * 1024 * 1024) {
      log(
        "SKIP | JSON 文件大小异常：" +
        suffix +
        " | " +
        size
      );

      return null;
    }

    const reader = runtime.getReader(file);

    const bytes = await reader.read(0, size);

    const json = JSON.parse(
      new TextDecoder().decode(bytes)
    );

    log(
      "PASS | JSON | " +
      suffix +
      " | " +
      size +
      " bytes"
    );

    return json;
  }

  function printObject(title, value) {
    log("========== " + title + " ==========");

    if (!value || typeof value !== "object") {
      log("NOT AVAILABLE");
      return;
    }

    for (const [key, item] of Object.entries(value)) {
      log(
        "CONFIG | " +
        key +
        " = " +
        JSON.stringify(item)
      );
    }
  }

  function tensorShape(item) {
    return "[" + (item.shape || []).join(",") + "]";
  }

  function tensorElements(shape) {
    return shape.reduce(
      (a, b) => a * Number(b),
      1
    );
  }

  function classifyTensor(name) {
    if (/embed_tokens\.weight/.test(name)) {
      return "TOKEN_EMBEDDING";
    }

    if (/lm_head\.weight/.test(name)) {
      return "LM_HEAD";
    }

    if (/input_layernorm/.test(name)) {
      return "INPUT_NORM";
    }

    if (/post_attention_layernorm/.test(name)) {
      return "POST_ATTENTION_NORM";
    }

    if (/self_attn\.q_proj/.test(name)) {
      return "ATTENTION_QUERY";
    }

    if (/self_attn\.k_proj/.test(name)) {
      return "ATTENTION_KEY";
    }

    if (/self_attn\.v_proj/.test(name)) {
      return "ATTENTION_VALUE";
    }

    if (/self_attn\.o_proj/.test(name)) {
      return "ATTENTION_OUTPUT";
    }

    if (/mlp\.gate_proj/.test(name)) {
      return "MLP_GATE";
    }

    if (/mlp\.up_proj/.test(name)) {
      return "MLP_UP";
    }

    if (/mlp\.down_proj/.test(name)) {
      return "MLP_DOWN";
    }

    if (/norm\.weight/.test(name)) {
      return "FINAL_NORM";
    }

    return null;
  }

  function inspectLanguageTensors(header) {
    const entries = Object.entries(header)
      .filter(([name]) => name !== "__metadata__");

    const language = entries.filter(([name]) =>
      name.startsWith("model.language_model.")
    );

    const visual = entries.filter(([name]) =>
      name.startsWith("model.visual.")
    );

    log("========== TENSOR GROUPS ==========");

    log("ALL TENSORS | " + entries.length);
    log("LANGUAGE TENSORS | " + language.length);
    log("VISUAL TENSORS | " + visual.length);

    const layerMap = new Map();

    for (const [name, item] of language) {
      const match = name.match(
        /^model\.language_model\.layers\.(\d+)\./
      );

      if (!match) continue;

      const index = Number(match[1]);

      if (!layerMap.has(index)) {
        layerMap.set(index, []);
      }

      layerMap.get(index).push({
        name,
        shape: item.shape || [],
        dtype: item.dtype
      });
    }

    const layerIndexes = [...layerMap.keys()]
      .sort((a, b) => a - b);

    log("LANGUAGE LAYER COUNT | " + layerIndexes.length);

    log(
      "LANGUAGE LAYER INDEXES | " +
      layerIndexes.join(",")
    );

    if (layerIndexes.length !== 28) {
      log("WARN | 语言模型层数不是预期的28层");
    }

    const sampleIndexes = [0, 1, 13, 26, 27];

    for (const index of sampleIndexes) {
      const tensors = layerMap.get(index);

      if (!tensors) {
        log("MISSING LAYER | " + index);
        continue;
      }

      log(
        "========== LANGUAGE LAYER " +
        index +
        " =========="
      );

      for (const item of tensors) {
        const type = classifyTensor(item.name);

        if (!type) continue;

        log(
          "LAYER TENSOR | " +
          type +
          " | " +
          item.name +
          " | " +
          item.dtype +
          " | " +
          tensorShape(item)
        );
      }
    }

    log("========== GLOBAL LANGUAGE TENSORS ==========");

    for (const [name, item] of language) {
      if (name.includes(".layers.")) continue;

      log(
        "GLOBAL TENSOR | " +
        name +
        " | " +
        item.dtype +
        " | " +
        tensorShape(item)
      );
    }

    log("========== VISUAL TENSOR SAMPLE ==========");

    for (const [name, item] of visual.slice(0, 12)) {
      log(
        "VISUAL TENSOR | " +
        name +
        " | " +
        item.dtype +
        " | " +
        tensorShape(item)
      );
    }

    const dtypeCounts = {};
    let totalElements = 0;

    for (const [name, item] of language) {
      const dtype = item.dtype || "UNKNOWN";

      dtypeCounts[dtype] =
        (dtypeCounts[dtype] || 0) + 1;

      totalElements += tensorElements(
        item.shape || []
      );
    }

    log(
      "LANGUAGE DTYPE COUNTS | " +
      JSON.stringify(dtypeCounts)
    );

    log("LANGUAGE ELEMENTS | " + totalElements);

    return {
      total: entries.length,
      language: language.length,
      visual: visual.length,
      layers: layerIndexes,
      dtypeCounts,
      totalElements
    };
  }

  async function run() {
    if (auditRunning) {
      throw new Error("审计正在运行，请勿重复点击");
    }

    auditRunning = true;

    try {
      const runtime =
        window.DreamLiteLocal?.runtime;

      if (
        !runtime ||
        runtime.status !== "ready"
      ) {
        throw new Error(
          "请先连接现有 DreamLite Runtime"
        );
      }

      if (!runtime.device) {
        throw new Error("WebGPU Device 不存在");
      }

      log(
        "========== DREAMLITE TEXT DEEP AUDIT V" +
        VERSION +
        " =========="
      );

      log("PASS | 复用现有 Runtime");
      log("PASS | 不重新导入模型");
      log("PASS | 不重新初始化 IndexedDB");

      log(
        "LOCAL FILES | " +
        runtime.files.length
      );

      const configs = {};

      for (const suffix of IMPORTANT_FILES) {
        try {
          configs[suffix] = await readJSON(
            runtime,
            suffix
          );
        } catch (error) {
          log(
            "CONFIG ERROR | " +
            suffix +
            " | " +
            error.message
          );
        }
      }

      const root = configs[
        "text_encoder/config.json"
      ];

      if (!root) {
        throw new Error(
          "text_encoder/config.json 不存在或读取失败"
        );
      }

      log("ROOT MODEL TYPE | " + root.model_type);

      log(
        "ROOT ARCHITECTURES | " +
        JSON.stringify(root.architectures)
      );

      printObject("TEXT CONFIG", root.text_config);
      printObject("VISION CONFIG", root.vision_config);

      printObject(
        "GENERATION CONFIG",
        configs["text_encoder/generation_config.json"]
      );

      printObject(
        "TOKENIZER CONFIG",
        configs["tokenizer/tokenizer_config.json"]
      );

      printObject(
        "SPECIAL TOKENS",
        configs["tokenizer/special_tokens_map.json"]
      );

      printObject(
        "PROCESSOR CONFIG",
        configs["processor/preprocessor_config.json"]
      );

      const weightFile = findWeightFile(runtime);

      if (!weightFile) {
        throw new Error(
          "没有找到 Text Encoder Safetensors"
        );
      }

      log("WEIGHT FILE | " + pathOf(weightFile));
      log("WEIGHT SIZE | " + fileSize(weightFile));

      const model = await runtime.readHeader(
        pathOf(weightFile)
      );

      log("PASS | Safetensors Header");
      log("HEADER LENGTH | " + model.headerLength);
      log("TENSOR COUNT | " + model.tensorCount);

      const tensorReport = inspectLanguageTensors(
        model.header
      );

      const text = root.text_config || {};

      const checks = {
        modelType:
          root.model_type === "qwen3_vl",

        hiddenSize:
          Number(text.hidden_size) === 2048,

        vocabSize:
          Number(text.vocab_size) === 151936,

        layers:
          Number(text.num_hidden_layers) === 28,

        attentionHeads:
          Number(text.num_attention_heads) === 16,

        kvHeads:
          Number(text.num_key_value_heads) === 8,

        intermediateSize:
          Number(text.intermediate_size) === 6144,

        languageLayerCount:
          tensorReport.layers.length === 28
      };

      log("========== ARCHITECTURE CHECKS ==========");

      for (const [name, passed] of Object.entries(checks)) {
        log(
          (passed ? "PASS" : "WAIT") +
          " | " +
          name
        );
      }

      const allPassed = Object.values(checks)
        .every(Boolean);

      const result = {
        version: VERSION,
        rootConfig: root,
        textConfig: root.text_config || null,
        visionConfig: root.vision_config || null,

        generationConfig:
          configs["text_encoder/generation_config.json"],

        tokenizerConfig:
          configs["tokenizer/tokenizer_config.json"],

        specialTokens:
          configs["tokenizer/special_tokens_map.json"],

        processorConfig:
          configs["processor/preprocessor_config.json"],

        tensorReport,
        checks,
        architectureAuditPassed: allPassed,

        gpuForwardExecuted: false,
        unetForwardExecuted: false,
        imageGenerationReady: false
      };

      window.DreamLiteTextEncoderAuditResult = result;

      log("========== FINAL RESULT ==========");

      log(
        "ARCHITECTURE AUDIT | " +
        (allPassed ? "PASS" : "INCOMPLETE")
      );

      log("TEXT ENCODER GPU FORWARD | NOT EXECUTED");
      log("UNET GPU FORWARD | NOT EXECUTED");
      log("FULL IMAGE GENERATION | NOT READY");

      log(
        "NEXT | 根据真实配置实现 Text Encoder GPU 前向"
      );

      return result;

    } finally {
      auditRunning = false;
    }
  }

  function install() {
    const card =
      $("dreamlitePipelineCard") ||
      $("dreamliteLocalCard");

    if (!card) return false;

    if ($("dreamliteTextDeepAuditButton")) {
      return true;
    }

    const button = document.createElement("button");

    button.id = "dreamliteTextDeepAuditButton";
    button.type = "button";

    button.textContent =
      "执行 Text Encoder 完整结构核验 V1.2";

    button.style.cssText = `
      width:100%;
      margin:0 0 10px;
      padding:12px;
      background:#7c3aed;
      color:#fff;
      border:0;
      border-radius:10px;
      font-size:14px;
      font-weight:600;
    `;

    button.addEventListener("click", async () => {
      button.disabled = true;

      button.textContent =
        "正在读取真实配置和权重结构……";

      try {
        await run();

        button.textContent =
          "完整结构核验完成";

      } catch (error) {
        log("FAIL | " + error.message);

        button.textContent =
          "核验失败，查看日志";
      }

      button.disabled = false;
    });

    const anchor =
      $("dreamlitePipelineConnect") ||
      $("dreamliteConnect");

    if (anchor && anchor.parentNode === card) {
      anchor.after(button);
    } else {
      card.appendChild(button);
    }

    log("PASS | Text Encoder 审计按钮已安装");

    return true;
  }

  function boot() {
    if (install()) return;

    const observer = new MutationObserver(() => {
      if (install()) {
        observer.disconnect();
      }
    });

    observer.observe(
      document.documentElement,
      {
        childList: true,
        subtree: true
      }
    );

    setTimeout(() => {
      observer.disconnect();

      if (!$("dreamliteTextDeepAuditButton")) {
        console.warn(
          "[DreamLite] 未找到 Pipeline 或 Local 面板，审计按钮未安装"
        );
      }
    }, 30000);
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

  window.DreamLiteTextEncoderAudit = {
    version: VERSION,
    run,
    install
  };

})();
