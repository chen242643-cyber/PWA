/**
 * DreamLite Model Inventory
 * V1.1.0
 * Local IndexedDB only
 *
 * Fix:
 * 1. Recognize merges.txt.txt
 * 2. Recognize merges.txt
 * 3. Inspect tokenizer.json BPE merges
 * 4. Reuse existing Runtime
 * 5. Never modify model files
 */

(() => {
  "use strict";

  const VERSION = "1.1.0";
  const $ = id => document.getElementById(id);

  let running = false;

  function log(message) {
    const line =
      new Date().toLocaleTimeString() +
      " | INVENTORY | " +
      message;

    console.log("[DreamLite]", line);

    const output = $("dreamliteInventoryLog");

    if (output) {
      output.textContent += "\n" + line;
      output.scrollTop = output.scrollHeight;
    }
  }

  function assert(condition, message) {
    if (!condition) {
      throw new Error(message);
    }
  }

  function findFirst(runtime, paths) {
    for (const path of paths) {
      const file = runtime.findFile(path);

      if (file) {
        return {
          path,
          file
        };
      }
    }

    return null;
  }

  async function readJSON(
    runtime,
    path,
    maxSize = 20 * 1024 * 1024
  ) {
    const file = runtime.findFile(path);

    if (!file) return null;

    const size = Number(
      file.actualSize ||
      file.expectedSize ||
      0
    );

    if (!size || size > maxSize) {
      throw new Error(
        "JSON 文件大小异常：" + path
      );
    }

    const reader = runtime.getReader(file);

    const bytes = await reader.read(0, size);

    return JSON.parse(
      new TextDecoder("utf-8").decode(bytes)
    );
  }

  async function run() {
    if (running) return;

    running = true;

    const output = $("dreamliteInventoryLog");

    if (output) {
      output.textContent = "开始检查……";
    }

    try {
      const local = window.DreamLiteLocal;
      const runtime = local?.runtime;

      assert(
        runtime &&
        runtime.status === "ready",
        "请先连接 DreamLite Local Runtime"
      );

      log(
        "========== MODEL INVENTORY V1.1 =========="
      );

      log("PASS | 复用现有 IndexedDB");
      log("PASS | 复用现有 GPU Runtime");
      log("PASS | 不重新导入模型");
      log("PASS | 不修改原始模型文件");

      /*
       * 1. 本地文件清单
       */

      const manifest = runtime.getModelManifest();

      assert(
        Array.isArray(manifest) &&
        manifest.length > 0,
        "模型文件清单为空"
      );

      log("========== LOCAL FILES ==========");
      log("文件总数：" + manifest.length);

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
       * 2. Tokenizer 文件检查
       */

      log("========== TOKENIZER INVENTORY ==========");

      const tokenizerPaths = [
        "tokenizer/tokenizer.json",
        "tokenizer/vocab.json",
        "tokenizer/merges.txt",
        "tokenizer/merges.txt.txt",
        "tokenizer/tokenizer.model",
        "tokenizer/spiece.model",
        "tokenizer/added_tokens.json",
        "tokenizer/special_tokens_map.json",
        "tokenizer/tokenizer_config.json"
      ];

      const tokenizerFiles = [];

      for (const path of tokenizerPaths) {
        const file = runtime.findFile(path);

        if (file) {
          const size = Number(
            file.actualSize ||
            file.expectedSize ||
            0
          );

          tokenizerFiles.push({
            path,
            size
          });

          log(
            "PASS | " +
            path +
            " | " +
            size +
            " bytes"
          );
        } else {
          log("MISSING | " + path);
        }
      }

      /*
       * 3. 自动识别 merges 文件
       */

      log("========== BPE MERGES CHECK ==========");

      const mergesFile = findFirst(runtime, [
        "tokenizer/merges.txt",
        "tokenizer/merges.txt.txt"
      ]);

      let hasMerges = false;
      let mergesActualPath = null;
      let mergesSize = 0;

      if (mergesFile) {
        hasMerges = true;
        mergesActualPath = mergesFile.path;

        mergesSize = Number(
          mergesFile.file.actualSize ||
          mergesFile.file.expectedSize ||
          0
        );

        log(
          "PASS | BPE MERGES 文件已找到 | " +
          mergesActualPath
        );

        log(
          "MERGES SIZE | " +
          mergesSize +
          " bytes"
        );

        if (
          mergesActualPath.endsWith(
            "merges.txt.txt"
          )
        ) {
          log(
            "INFO | 双扩展名识别成功，按 merges.txt 有效文件处理"
          );
        }
      } else {
        log("FAIL | 外部 BPE merges 文件未找到");
      }

      /*
       * 4. 检查 tokenizer.json
       */

      log(
        "========== TOKENIZER JSON STRUCTURE =========="
      );

      const tokenizerJSON = await readJSON(
        runtime,
        "tokenizer/tokenizer.json"
      );

      let embeddedMerges = 0;
      let embeddedVocab = 0;
      let tokenizerModelType = "UNKNOWN";

      if (tokenizerJSON) {
        const model = tokenizerJSON.model || {};

        tokenizerModelType =
          model.type || "UNKNOWN";

        embeddedVocab = Object.keys(
          model.vocab || {}
        ).length;

        embeddedMerges = Array.isArray(
          model.merges
        )
          ? model.merges.length
          : 0;

        log("PASS | tokenizer.json 已解析");

        log(
          "TOKENIZER MODEL TYPE | " +
          tokenizerModelType
        );

        log(
          "EMBEDDED VOCAB COUNT | " +
          embeddedVocab
        );

        log(
          "EMBEDDED MERGES COUNT | " +
          embeddedMerges
        );

        if (embeddedMerges > 0) {
          log(
            "PASS | tokenizer.json 内含 BPE merges"
          );
        } else if (hasMerges) {
          log(
            "INFO | 使用外部 merges 文件"
          );
        } else {
          log(
            "WARN | 尚未确认 BPE merges 数据"
          );
        }
      } else {
        log(
          "MISSING | tokenizer/tokenizer.json"
        );
      }

      /*
       * 5. Tokenizer Config
       */

      const tokenizerConfig = await readJSON(
        runtime,
        "tokenizer/tokenizer_config.json"
      );

      if (tokenizerConfig) {
        log(
          "TOKENIZER CLASS | " +
          tokenizerConfig.tokenizer_class
        );

        log(
          "TOKENIZER MAX LENGTH | " +
          tokenizerConfig.model_max_length
        );

        log(
          "TOKENIZER ADD BOS | " +
          tokenizerConfig.add_bos_token
        );
      } else {
        log(
          "MISSING | tokenizer/tokenizer_config.json"
        );
      }

      /*
       * 6. UNet 配置
       */

      log("========== UNET CONFIG ==========");

      const unetConfig = await readJSON(
        runtime,
        "unet/config.json"
      );

      if (unetConfig) {
        const fields = [
          "_class_name",
          "in_channels",
          "out_channels",
          "cross_attention_dim",
          "attention_head_dim",
          "block_out_channels",
          "sample_size",
          "layers_per_block",
          "norm_num_groups",
          "transformer_layers_per_block"
        ];

        for (const key of fields) {
          if (unetConfig[key] !== undefined) {
            log(
              "UNET CONFIG | " +
              key +
              " = " +
              JSON.stringify(unetConfig[key])
            );
          }
        }

        log("PASS | UNet config.json 已读取");
      } else {
        log("MISSING | unet/config.json");
      }

      /*
       * 7. Scheduler 配置
       */

      log("========== SCHEDULER CONFIG ==========");

      const schedulerConfig = await readJSON(
        runtime,
        "scheduler/scheduler_config.json"
      );

      if (schedulerConfig) {
        for (
          const key of Object.keys(schedulerConfig)
        ) {
          log(
            "SCHEDULER | " +
            key +
            " = " +
            JSON.stringify(schedulerConfig[key])
          );
        }

        log(
          "PASS | Scheduler 配置已读取"
        );
      } else {
        log(
          "MISSING | scheduler/scheduler_config.json"
        );
      }

      /*
       * 8. 汇总
       */

      const hasTokenizerJSON =
        !!runtime.findFile(
          "tokenizer/tokenizer.json"
        );

      const hasVocab =
        !!runtime.findFile(
          "tokenizer/vocab.json"
        );

      const hasTokenizerConfig =
        !!runtime.findFile(
          "tokenizer/tokenizer_config.json"
        );

      const tokenizerReady =
        hasTokenizerJSON &&
        hasVocab &&
        hasTokenizerConfig &&
        (
          embeddedMerges > 0 ||
          hasMerges
        );

      log("========== FINAL RESULT ==========");

      log(
        "TOKENIZER JSON | " +
        (hasTokenizerJSON
          ? "AVAILABLE"
          : "MISSING")
      );

      log(
        "VOCAB JSON | " +
        (hasVocab
          ? "AVAILABLE"
          : "MISSING")
      );

      log(
        "MERGES FILE | " +
        (hasMerges
          ? "AVAILABLE"
          : "MISSING")
      );

      log(
        "MERGES ACTUAL PATH | " +
        (mergesActualPath || "NONE")
      );

      log(
        "EMBEDDED MERGES | " +
        (embeddedMerges > 0
          ? "AVAILABLE"
          : "NOT CONFIRMED")
      );

      log(
        "TOKENIZER CONFIG | " +
        (hasTokenizerConfig
          ? "AVAILABLE"
          : "MISSING")
      );

      log(
        "TOKENIZER STRUCTURE | " +
        (tokenizerReady
          ? "PASS"
          : "INCOMPLETE")
      );

      log(
        "UNET CONFIG | " +
        (unetConfig
          ? "AVAILABLE"
          : "MISSING")
      );

      log(
        "SCHEDULER CONFIG | " +
        (schedulerConfig
          ? "AVAILABLE"
          : "MISSING")
      );

      const result = {
        version: VERSION,
        success: true,
        fileCount: manifest.length,
        tokenizerFiles,
        hasTokenizerJSON,
        hasVocab,
        hasMerges,
        mergesActualPath,
        mergesSize,
        embeddedMerges,
        embeddedVocab,
        tokenizerModelType,
        tokenizerReady,
        unetConfig,
        schedulerConfig
      };

      window.DreamLiteModelInventoryResult =
        result;

      log("INVENTORY COMPLETE");

      return result;

    } catch (error) {
      log("FAIL | " + error.message);

      console.error(error);

      throw error;

    } finally {
      running = false;
    }
  }

  /*
   * 安装检查面板
   */

  function install() {
    const tab = $("tab-image");

    if (!tab) return false;

    if ($("dreamliteInventoryCard")) {
      return true;
    }

    const card = document.createElement("div");

    card.id = "dreamliteInventoryCard";
    card.className = "card";

    card.innerHTML = `
      <h3 style="color:#93c5fd">
        DreamLite 模型完整清单检查 V1.1
      </h3>

      <div class="hint">
        检查 Tokenizer、BPE Merges、UNet 和 Scheduler。
        复用现有本地模型，不重新导入。
      </div>

      <button
        id="dreamliteInventoryButton"
        type="button"
        style="
          width:100%;
          padding:12px;
          margin-top:10px;
          background:#2563eb;
          color:white;
          border:0;
          border-radius:10px;
          font-weight:600;
        "
      >
        执行检查
      </button>

      <pre
        id="dreamliteInventoryLog"
        style="
          white-space:pre-wrap;
          overflow-wrap:anywhere;
          max-height:420px;
          overflow:auto;
          background:#090d18;
          color:#cbd5e1;
          padding:10px;
          border-radius:8px;
          font-size:11px;
          margin-top:10px;
        "
      >等待检查……</pre>
    `;

    tab.appendChild(card);

    $("dreamliteInventoryButton")
      .addEventListener(
        "click",
        async event => {
          const button = event.currentTarget;

          button.disabled = true;
          button.textContent =
            "正在读取本地模型……";

          try {
            await run();

            button.textContent = "检查完成";

          } catch (error) {
            button.textContent = "检查失败";

          } finally {
            button.disabled = false;
          }
        }
      );

    return true;
  }

  function boot() {
    if (install()) return;

    const observer = new MutationObserver(() => {
      if (install()) {
        observer.disconnect();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    setTimeout(
      () => observer.disconnect(),
      30000
    );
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

  window.DreamLiteModelInventory = {
    version: VERSION,
    run
  };

})();
