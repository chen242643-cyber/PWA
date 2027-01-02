/**
 * DreamLite Full Text Encoder Orchestrator
 * V1.0.1
 *
 * Existing GPU modules are executed in their real order.
 * Maximum sequence length: 16 tokens.
 *
 * Existing checkpoints are archived before active records
 * are replaced. No model re-import.
 */
(() => {
  "use strict";

  const VERSION = "1.0.1";
  const DB_NAME = "dreamlite-layer-state-v1";
  const STORE = "states";
  const HIDDEN = 2048;
  const MAX_TOKENS = 16;

  let running = false;

  const $ = id => document.getElementById(id);

  function assert(ok, message) {
    if (!ok) throw new Error(message);
  }

  function log(message) {
    const box = $("dreamliteFullTextEncoderLog");

    const line =
      new Date().toLocaleTimeString() +
      " | TEXT FULL FORWARD V" +
      VERSION +
      " | " +
      message;

    console.log("[DreamLite Full Text Encoder]", line);

    if (box) {
      box.textContent += line + "\n";
      box.scrollTop = box.scrollHeight;
    }
  }

  /* =====================================
     INDEXEDDB
  ===================================== */

  function openDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME);

      request.onsuccess = () => {
        const db = request.result;

        if (!db.objectStoreNames.contains(STORE)) {
          db.close();

          reject(
            new Error("IndexedDB states store 不存在")
          );

          return;
        }

        resolve(db);
      };

      request.onerror = () => reject(request.error);
    });
  }

  async function readRecord(key) {
    const db = await openDB();

    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, "readonly");

        const request =
          tx.objectStore(STORE).get(key);

        request.onsuccess = () => {
          resolve(request.result || null);
        };

        request.onerror = () => {
          reject(request.error);
        };
      });

    } finally {
      db.close();
    }
  }

  /*
   * Archive old records before creating a new prompt chain.
   *
   * Old records are copied to:
   * archive-TIMESTAMP-layer-1
   * archive-TIMESTAMP-layer-2
   * ...
   *
   * Active keys are then replaced by the new prompt run.
   */

  async function archiveAndPrepareFreshChain() {
    const db = await openDB();

    const stamp =
      new Date().toISOString().replace(/[:.]/g, "-");

    const activeKeys = [];

    for (let i = 1; i <= 27; i++) {
      activeKeys.push("layer-" + i);
    }

    activeKeys.push("text-final");

    for (let i = 1; i <= 27; i++) {
      activeKeys.push("parity-" + i);
    }

    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, "readwrite");
        const store = tx.objectStore(STORE);

        let archived = 0;
        let absent = 0;

        for (const key of activeKeys) {
          const request = store.get(key);

          request.onsuccess = () => {
            const record = request.result;

            if (!record) {
              absent++;
              return;
            }

            const copy = Object.assign({}, record);

            copy.key =
              "archive-" + stamp + "-" + key;

            copy.archivedFrom = key;

            copy.archivedAt =
              new Date().toISOString();

            store.put(copy);

            store.delete(key);

            archived++;
          };

          request.onerror = () => {
            try {
              tx.abort();
            } catch (_) {}

            reject(request.error);
          };
        }

        tx.oncomplete = () => {
          resolve({
            archived,
            absent,
            stamp
          });
        };

        tx.onerror = () => reject(tx.error);

        tx.onabort = () => {
          reject(
            tx.error ||
            new Error("Checkpoint archive transaction aborted")
          );
        };
      });

    } finally {
      db.close();
    }
  }

  /* =====================================
     TOKENIZER PREFLIGHT
  ===================================== */

  async function getTokenIds(prompt) {
    const loader =
      window.DreamLiteTokenizerLoader;

    assert(
      loader &&
      typeof loader.initialize === "function",
      "Tokenizer Loader 未加载"
    );

    await loader.initialize();

    const tokenizer =
      window.DreamLiteTokenizer;

    assert(
      tokenizer &&
      typeof tokenizer.encode === "function",
      "Tokenizer 未初始化"
    );

    const ids = Array.from(
      tokenizer.encode(prompt)
    );

    assert(
      ids.length > 0,
      "Prompt Tokenization 结果为空"
    );

    assert(
      ids.length <= MAX_TOKENS,
      "当前完整 GPU 链最多支持 16 Token；本次为 " +
      ids.length +
      "。未开始执行，也未修改检查点。"
    );

    assert(
      ids.every(id =>
        Number.isInteger(id) &&
        id >= 0 &&
        id < 151936
      ),
      "Token ID 超出模型词表范围"
    );

    return ids;
  }

  /* =====================================
     FULL TEXT ENCODER FORWARD
  ===================================== */

  async function runPrompt(prompt) {
    if (running) {
      throw new Error(
        "Text Encoder 正在运行，请勿重复启动"
      );
    }

    running = true;

    const input = $("imagePrompt");

    const originalPrompt =
      input ? input.value : "";

    const cleanPrompt =
      String(prompt || "").trim();

    try {
      assert(
        cleanPrompt,
        "请先填写图片提示词"
      );

      const runtime =
        window.DreamLiteLocal &&
        window.DreamLiteLocal.runtime;

      assert(
        runtime &&
        runtime.status === "ready" &&
        runtime.device,
        "本地 Runtime / WebGPU 尚未就绪"
      );

      const ids =
        await getTokenIds(cleanPrompt);

      log("PASS | Existing Local Runtime / WebGPU");
      log("PASS | Tokenizer initialized");

      log("PROMPT TOKEN COUNT | " + ids.length);

      log("LIMIT | 16 tokens");

      log(
        "PROMPT TEMPLATE PARITY | WAIT"
      );

      /* Verify all existing APIs */

      const required = [
        [
          window.DreamLiteTextEncoderAttention,
          "run",
          "Layer 0 Attention"
        ],
        [
          window.DreamLiteTextEncoderMLP,
          "run",
          "Layer 0 MLP"
        ],
        [
          window.DreamLiteTextEncoderLayers,
          "run",
          "Layer 1 GPU"
        ],
        [
          window.DreamLiteLayerRunner227,
          "run",
          "Layer 2-27 GPU Runner"
        ],
        [
          window.DreamLiteTextEncoderFinalizer,
          "run",
          "Final Norm GPU"
        ]
      ];

      for (const item of required) {
        assert(
          item[0] &&
          typeof item[0][item[1]] === "function",
          item[2] + " 模块/API 未加载"
        );
      }

      if (input) {
        input.value = cleanPrompt;
      }

      /* Archive old checkpoints */

      log(
        "ARCHIVE | 正在归档当前活动检查点"
      );

      const archive =
        await archiveAndPrepareFreshChain();

      log(
        "PASS | IndexedDB 旧记录已归档 | records=" +
        archive.archived
      );

      log(
        "INFO | archive id=" + archive.stamp
      );

      log(
        "PASS | 原始模型导入数据未修改"
      );

      /* STEP 1 */

      log(
        "========== STEP 1 / 5 | LAYER 0 ATTENTION =========="
      );

      const attention =
        await window.DreamLiteTextEncoderAttention.run();

      assert(
        attention &&
        attention.success === true,
        "Layer 0 Attention GPU 执行失败"
      );

      assert(
        attention.sequenceLength === ids.length,
        "Attention Token 数与预检查不一致"
      );

      assert(
        attention.hiddenStates instanceof Float32Array &&
        attention.hiddenStates.length ===
        ids.length * HIDDEN,
        "Attention 输出 Shape / 类型错误"
      );

      log(
        "PASS | Layer 0 Attention | [" +
        ids.length +
        ",2048]"
      );

      /* STEP 2 */

      log(
        "========== STEP 2 / 5 | LAYER 0 MLP =========="
      );

      const mlp =
        await window.DreamLiteTextEncoderMLP.run();

      assert(
        mlp &&
        mlp.success === true &&
        mlp.layer0GPUExecutionComplete === true,
        "Layer 0 MLP GPU 执行失败"
      );

      assert(
        mlp.hiddenStates instanceof Float32Array &&
        mlp.hiddenStates.length ===
        ids.length * HIDDEN,
        "Layer 0 MLP 输出 Shape / 类型错误"
      );

      log(
        "PASS | Layer 0 MLP | [" +
        ids.length +
        ",2048]"
      );

      /* STEP 3 */

      log(
        "========== STEP 3 / 5 | LAYER 1 =========="
      );

      const layer1 =
        await window.DreamLiteTextEncoderLayers.run();

      assert(
        layer1 &&
        layer1.success === true &&
        layer1.layerIndex === 1,
        "Layer 1 GPU 执行失败"
      );

      log(
        "PASS | Layer 1 GPU"
      );

      /* STEP 4 */

      log(
        "========== STEP 4 / 5 | LAYERS 2-27 =========="
      );

      const layerRunner =
        window.DreamLiteLayerRunner227;

      assert(
        layerRunner &&
        typeof layerRunner.run === "function",
        "Layer 2-27 GPU Runner API 不可调用"
      );

      const runnerCard =
        $("dreamlite227RunnerCard");

      const runnerLogBox =
        $("dreamlite227RunnerLog");

      log(
        "RUNNER PREFLIGHT | API=READY" +
        " | CARD=" + (runnerCard ? "PRESENT" : "MISSING") +
        " | LOG=" + (runnerLogBox ? "PRESENT" : "MISSING")
      );

      log(
        "RUNNER CALL | 正在调用 Layer 2-27 GPU Runner；等待其返回"
      );

      const runnerStartedAt = Date.now();
      let lastRunnerLine = "";
      let heartbeatCount = 0;

      const runnerHeartbeat = setInterval(() => {
        heartbeatCount++;

        const currentBox =
          $("dreamlite227RunnerLog");

        let latestLine = "";

        if (currentBox && currentBox.textContent) {
          const runnerLines =
            currentBox.textContent.trim().split("\n");

          latestLine =
            runnerLines[runnerLines.length - 1] || "";
        }

        const runnerResult =
          window.DreamLiteLayerRunner227Result;

        const elapsedSeconds =
          Math.floor((Date.now() - runnerStartedAt) / 1000);

        if (latestLine && latestLine !== lastRunnerLine) {
          lastRunnerLine = latestLine;

          log(
            "RUNNER TRACE | " + latestLine
          );
        } else {
          log(
            "RUNNER HEARTBEAT | elapsed=" +
            elapsedSeconds +
            "s | heartbeat=" + heartbeatCount +
            " | " +
            (runnerResult
              ? "result=" + (runnerResult.success ? "SUCCESS" : "INCOMPLETE")
              : "Runner 尚未返回结果")
          );
        }
      }, 8000);

      let layers;

      try {
        layers = await Promise.resolve().then(() => {
          return layerRunner.run();
        });
      } catch (runnerError) {
        log(
          "RUNNER REJECTED | " +
          (runnerError.stack ||
            runnerError.message ||
            String(runnerError))
        );

        throw runnerError;
      } finally {
        clearInterval(runnerHeartbeat);
      }

      log(
        "RUNNER RETURNED | success=" +
        !!(layers && layers.success) +
        " | lastCompletedLayer=" +
        (layers && layers.lastCompletedLayer != null
          ? layers.lastCompletedLayer
          : "unknown") +
        " | executedLayers=" +
        (layers && Array.isArray(layers.executedLayers)
          ? layers.executedLayers.length
          : "unknown")
      );

      assert(
        layers &&
        layers.success === true &&
        layers.allTransformerLayersExecuted === true &&
        layers.lastCompletedLayer === 27,
        "Layer 2-27 未全部执行完成；请查看 RUNNER TRACE / Layer Runner 日志"
      );

      log(
        "PASS | Layer 2-27 GPU | 26 layers"
      );

      /* STEP 5 */

      log(
        "========== STEP 5 / 5 | FINAL RMSNORM =========="
      );

      const final =
        await window.DreamLiteTextEncoderFinalizer.run();

      assert(
        final &&
        final.success === true &&
        final.hiddenStates instanceof Float32Array,
        "Final Norm GPU 执行失败"
      );

      assert(
        final.hiddenStates.length ===
        ids.length * HIDDEN,
        "Final Norm 输出 Shape 错误"
      );

      /* Read back actual IndexedDB result */

      const current =
        await readRecord("text-final");

      assert(
        current &&
        current.hiddenStates instanceof ArrayBuffer,
        "Final Embeddings 未成功保存到 IndexedDB"
      );

      const saved =
        new Float32Array(
          current.hiddenStates.slice(0)
        );

      assert(
        saved.length === final.hiddenStates.length,
        "IndexedDB Final Embeddings 回读长度不匹配"
      );

      for (let i = 0; i < saved.length; i++) {
        assert(
          Number.isFinite(saved[i]),
          "Final Embeddings 含 NaN / Infinity"
        );

        assert(
          Math.abs(
            saved[i] - final.hiddenStates[i]
          ) <= 1e-6,
          "Final Embeddings IndexedDB 回读与 GPU 输出不一致"
        );
      }

      const result = {
        version: VERSION,
        success: true,

        prompt: cleanPrompt,

        tokenIds: ids,

        sequenceLength: ids.length,

        hiddenSize: HIDDEN,

        outputShape: [
          ids.length,
          HIDDEN
        ],

        embeddings: saved,

        attentionMask:
          new Float32Array(ids.length).fill(1),

        finalNormNumericalParityVerified:
          current.numericalParityVerified === true,

        promptTemplateParityVerified: false,

        fullTextEncoderForward: true,

        pipelineReady: false,

        imageGenerationReady: false,

        archiveId: archive.stamp
      };

      window.DreamLiteTextEncoderFullForwardResult =
        result;

      log(
        "PASS | Final Embeddings IndexedDB Restore"
      );

      log(
        "FINAL EMBEDDINGS SHAPE | [" +
        ids.length +
        ",2048]"
      );

      log(
        "FULL TEXT ENCODER GPU FORWARD | PASS"
      );

      log(
        "FINAL NORM NUMERICAL PARITY | " +
        (
          result.finalNormNumericalParityVerified
            ? "PASS"
            : "WAIT"
        )
      );

      log(
        "PROMPT TEMPLATE PARITY | WAIT"
      );

      log(
        "PIPELINE BACKEND CONNECTION | WAIT"
      );

      log(
        "IMAGE GENERATION READY = false"
      );

      return result;

    } catch (error) {
      log(
        "FATAL | " +
        (error.stack || error.message || String(error))
      );

      window.DreamLiteTextEncoderFullForwardResult = {
        version: VERSION,
        success: false,
        error: error.message || String(error),
        imageGenerationReady: false
      };

      throw error;

    } finally {
      if (input) {
        input.value = originalPrompt;
      }

      running = false;
    }
  }

  /* =====================================
     PIPELINE ADAPTER
     Template remains guarded until verified.
  ===================================== */

  async function encodePrompt(options = {}) {
    assert(
      !options.template,
      "Prompt Template Parity 尚未验证；暂不允许 Pipeline 使用未经验证的模板"
    );

    const text = String(options.text || "").trim();

    const result = await runPrompt(text);

    return {
      embeddings: result.embeddings,
      attentionMask: result.attentionMask,
      sequenceLength: result.sequenceLength,
      hiddenSize: result.hiddenSize,
      verified: result.fullTextEncoderForward,
      promptTemplateParityVerified: false
    };
  }

  window.DreamLiteTextEncoderBackend = {
    version: VERSION,
    encodePrompt,
    runPrompt
  };

  /* =====================================
     UI
  ===================================== */

  function install() {
    const target = $("tab-image");

    if (!target) return false;

    if ($("dreamliteFullTextEncoderCard")) {
      return true;
    }

    const card =
      document.createElement("section");

    card.className = "card";

    card.id =
      "dreamliteFullTextEncoderCard";

    card.style.borderColor = "#22c55e";

    const title =
      document.createElement("h3");

    title.textContent =
      "DreamLite 完整 Text Encoder GPU 前向 V" +
      VERSION;

    title.style.color = "#86efac";

    const note =
      document.createElement("p");

    note.className = "hint";

    note.textContent =
      "依次调用现有 Attention、MLP、Layer 1、Layer 2-27、Final Norm GPU 模块。" +
      "最多 16 Token。执行前会归档当前活动检查点，不重新导入模型。";

    const button =
      document.createElement("button");

    button.type = "button";

    button.id =
      "dreamliteFullTextEncoderRun";

    button.textContent =
      "运行完整 Text Encoder GPU 前向";

    button.style.width = "100%";

    button.style.background = "#166534";

    const logBox =
      document.createElement("pre");

    logBox.id =
      "dreamliteFullTextEncoderLog";

    logBox.textContent = "等待执行……";

    logBox.style.cssText =
      "white-space:pre-wrap;" +
      "overflow-wrap:anywhere;" +
      "background:#080d18;" +
      "color:#d1d5db;" +
      "padding:10px;" +
      "border-radius:10px;" +
      "max-height:520px;" +
      "overflow:auto;" +
      "font-size:11px;" +
      "line-height:1.55;" +
      "margin-top:10px";

    button.addEventListener(
      "click",
      async () => {
        button.disabled = true;

        button.textContent =
          "正在执行完整 Text Encoder……";

        try {
          const prompt =
            $("imagePrompt")
              ? $("imagePrompt").value
              : "";

          await runPrompt(prompt);

        } catch (error) {
          log(
            "RUN FAILED | " +
            (error.message || String(error))
          );

        } finally {
          button.disabled = false;

          button.textContent =
            "运行完整 Text Encoder GPU 前向";
        }
      }
    );

    card.appendChild(title);
    card.appendChild(note);
    card.appendChild(button);
    card.appendChild(logBox);

    target.appendChild(card);

    return true;
  }

  function boot() {
    if (install()) return;

    const observer =
      new MutationObserver(() => {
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

    setTimeout(
      () => observer.disconnect(),
      30000
    );
  }

  window.DreamLiteTextEncoderFullForward = {
    version: VERSION,
    runPrompt,
    encodePrompt,
    install,
    maxTokens: MAX_TOKENS
  };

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
