/*
 * DreamLite Tokenizer Diagnostic V1.0.3
 * Auto-connect existing local Runtime
 * Reuse IndexedDB. No API. No model re-import.
 */
(() => {
"use strict";

const VERSION = "1.0.3";
const CARD_ID = "dreamliteGoldenTestCard";
const LOG_ID = "dreamliteGoldenTestLog";
const BUTTON_ID = "dreamliteGoldenTestButton";
const CONNECT_BUTTON_ID = "dreamliteConnect";
const CONNECT_STATUS_ID = "dreamliteStatus";
const RUNTIME_WAIT_MS = 180000;
const POLL_MS = 300;

const SPECIAL_REFERENCES = [
  ["<|endoftext|>",151643],
  ["<|im_start|>",151644],
  ["<|im_end|>",151645],
  ["<|object_ref_start|>",151646],
  ["<|object_ref_end|>",151647],
  ["<|box_start|>",151648],
  ["<|box_end|>",151649],
  ["<|quad_start|>",151650],
  ["<|quad_end|>",151651],
  ["<|vision_start|>",151652],
  ["<|vision_end|>",151653],
  ["<|vision_pad|>",151654],
  ["<|image_pad|>",151655],
  ["<|video_pad|>",151656]
];

let running = false;

function el(id) {
  return document.getElementById(id);
}

function log(message) {
  const line = new Date().toLocaleTimeString() +
    " | GOLDEN | " + String(message);

  console.log(line);

  const box = el(LOG_ID);
  if (box) {
    box.textContent +=
      (box.textContent ? "\n" : "") + line;
    box.scrollTop = box.scrollHeight;
  }
}

function runtimeInfo() {
  const local = window.DreamLiteLocal;
  const runtime = local && local.runtime;

  return {
    localExists: !!local,
    runtimeExists: !!runtime,
    status: runtime ? (runtime.status || "UNKNOWN") : "MISSING",
    generationReady: local ? !!local.generationReady : false
  };
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function ensureRuntime() {
  let info = runtimeInfo();

  if (info.runtimeExists) {
    log("PASS | 发现现有 DreamLite Runtime");
    log("Runtime STATUS | " + info.status);
    return window.DreamLiteLocal;
  }

  log("Runtime 尚未连接，启动现有本地连接流程");
  log("复用当前 IndexedDB，不重新导入模型");

  const connectButton = el(CONNECT_BUTTON_ID);

  if (!connectButton) {
    throw new Error(
      "找不到本地连接按钮。请确认 dreamlite-local.js 已加载。"
    );
  }

  if (!connectButton.disabled) {
    log("自动点击「检查本地模型与 VAE」");
    connectButton.click();
  } else {
    log("本地连接正在执行，等待当前连接完成");
  }

  const startedAt = Date.now();
  let lastStatus = "";

  while (Date.now() - startedAt < RUNTIME_WAIT_MS) {
    info = runtimeInfo();

    if (info.runtimeExists) {
      log("PASS | DreamLite Runtime 已连接");
      log("Runtime STATUS | " + info.status);
      return window.DreamLiteLocal;
    }

    const statusNode = el(CONNECT_STATUS_ID);
    const statusText = statusNode
      ? statusNode.textContent.trim()
      : "";

    if (statusText && statusText !== lastStatus) {
      lastStatus = statusText;
      log("连接状态 | " + statusText);
    }

    if (/检查失败|连接失败|不支持 WebGPU|本地模型库为空/.test(statusText)) {
      throw new Error("本地 Runtime 连接失败：" + statusText);
    }

    await wait(POLL_MS);
  }

  throw new Error(
    "等待 Runtime 超时。请查看图片页 DreamLite 本地引擎的完整日志。"
  );
}

async function getTokenizer() {
  if (
    window.DreamLiteTokenizer &&
    typeof window.DreamLiteTokenizer.encode === "function"
  ) {
    log("PASS | Tokenizer 已经初始化");
    return window.DreamLiteTokenizer;
  }

  await ensureRuntime();

  const loader = window.DreamLiteTokenizerLoader;

  if (!loader) {
    throw new Error(
      "DreamLiteTokenizerLoader 不存在，请检查 tokenizer.js 是否加载。"
    );
  }

  if (typeof loader.initialize !== "function") {
    throw new Error("Tokenizer Loader.initialize 不可调用。");
  }

  log("PASS | Tokenizer Loader 存在");
  log("开始初始化 Tokenizer");

  try {
    const result = await loader.initialize();

    log("PASS | Tokenizer Loader 初始化返回");

    if (result) {
      log("INITIALIZE RESULT | " + JSON.stringify(result));
    }
  } catch (error) {
    log("INITIALIZE ERROR NAME | " + (error.name || "Error"));
    log("INITIALIZE ERROR MESSAGE | " +
      (error.message || String(error)));

    if (error.stack) {
      log("INITIALIZE ERROR STACK |");
      log(error.stack);
    }

    throw error;
  }

  if (
    !window.DreamLiteTokenizer ||
    typeof window.DreamLiteTokenizer.encode !== "function"
  ) {
    throw new Error(
      "Loader 已返回，但 Tokenizer 全局对象不可用。"
    );
  }

  log("PASS | Tokenizer 初始化完成");
  return window.DreamLiteTokenizer;
}

function same(actual, expected) {
  return Array.isArray(actual) &&
    actual.length === expected.length &&
    actual.every((value, index) => value === expected[index]);
}

function createCard() {
  if (el(CARD_ID)) return;

  const parent =
    el("tab-settings") ||
    el("tab-image");

  if (!parent) return;

  const card = document.createElement("div");

  card.className = "card";
  card.id = CARD_ID;

  card.innerHTML = `
    <h3 style="color:#93c5fd;margin:0 0 10px">
      Tokenizer Diagnostic V${VERSION}
    </h3>

    <div class="hint">
      自动连接现有 DreamLite Runtime，再检查本地 Tokenizer。<br>
      复用 IndexedDB 中已导入的模型，不重新下载或导入。<br>
      不调用在线 API。
    </div>

    <button id="${BUTTON_ID}" type="button"
      style="margin-top:12px">
      自动连接并执行 Tokenizer 检查
    </button>

    <pre id="${LOG_ID}" style="
      white-space:pre-wrap;
      overflow-wrap:anywhere;
      max-height:520px;
      overflow:auto;
      font-size:12px;
      line-height:1.6;
      color:#d1d5db;
      margin-top:12px
    ">等待执行……</pre>
  `;

  parent.appendChild(card);
  el(BUTTON_ID).addEventListener("click", run);
}

async function run() {
  if (running) return;

  running = true;

  const button = el(BUTTON_ID);
  const output = el(LOG_ID);

  if (output) output.textContent = "";

  if (button) {
    button.disabled = true;
    button.textContent = "连接并检查中……";
  }

  let passed = 0;
  let failed = 0;

  try {
    log("========== TOKENIZER DIAGNOSTIC V" + VERSION + " ==========");
    log("检查本地 Runtime");

    const tokenizer = await getTokenizer();

    const info = typeof tokenizer.getInfo === "function"
      ? tokenizer.getInfo()
      : null;

    if (info) {
      log("TOKENIZER VERSION | " + info.version);
      log("VOCAB SIZE | " + info.vocabSize);
      log("MERGE COUNT | " + info.mergeCount);
      log("ADDED TOKENS | " + info.addedTokenCount);
      log("SPECIAL TOKENS | " + info.specialCount);
      log("BYTE LEVEL | " + info.byteLevel);
    }

    log("");
    log("========== SPECIAL TOKEN CHECK ==========");

    for (const [token, expected] of SPECIAL_REFERENCES) {
      try {
        const actual = tokenizer.encode(token);

        if (same(actual, [expected])) {
          passed++;
          log("PASS | " + token + " | ID=" + expected);
        } else {
          failed++;
          log(
            "FAIL | " + token +
            " | EXPECTED=" + expected +
            " | ACTUAL=" + JSON.stringify(actual)
          );
        }
      } catch (error) {
        failed++;
        log("FAIL | " + token + " | " +
          (error.message || String(error)));
      }
    }

    log("");
    log("========== BASIC ENCODING CHECK ==========");

    const samples = [
      "Hello",
      "Hello world!",
      "DreamLite local image generation",
      "你好，世界！",
      "柴犬",
      "こんにちは",
      "안녕하세요",
      "1234567890",
      "AI image generation",
      "café"
    ];

    for (const sample of samples) {
      try {
        const ids = tokenizer.encode(sample);

        if (Array.isArray(ids) && ids.length > 0) {
          passed++;
          log(
            "PASS | " + JSON.stringify(sample) +
            " | TOKEN COUNT=" + ids.length
          );
        } else {
          failed++;
          log("FAIL | " + JSON.stringify(sample) +
            " | EMPTY TOKEN RESULT");
        }
      } catch (error) {
        failed++;
        log("FAIL | " + JSON.stringify(sample) + " | " +
          (error.message || String(error)));
      }
    }

    log("");
    log("========== FINAL REPORT ==========");
    log("PASS COUNT | " + passed);
    log("FAIL COUNT | " + failed);
    log("SPECIAL TOKEN TESTS | " + SPECIAL_REFERENCES.length);
    log("BASIC ENCODING TESTS | " + samples.length);

    log("RESULT | " + (
      failed === 0
        ? "ALL AVAILABLE CHECKS PASSED"
        : "MISMATCH FOUND"
    ));

    log("INFO | 未执行独立 Hugging Face Golden Vector 对照");
    log("INFO | Special Token ID 依据当前 DreamLite 模型配置");
    log("INFO | 通过不代表完整 Hugging Face 兼容");
    log("INFO | 通过不代表 Text Encoder GPU 前向完成");
    log("========== TEST COMPLETE ==========");

  } catch (error) {
    log("");
    log("========== ERROR DETAILS ==========");
    log("ERROR NAME | " + (error.name || "Error"));
    log("ERROR MESSAGE | " + (error.message || String(error)));

    if (error.stack) {
      log("ERROR STACK |");
      log(error.stack);
    }

    log("RESULT | TEST DID NOT COMPLETE");

  } finally {
    running = false;

    if (button) {
      button.disabled = false;
      button.textContent = "重新执行 Tokenizer 检查";
    }
  }
}

function boot() {
  createCard();

  if (!el(CARD_ID)) {
    let count = 0;

    const timer = setInterval(() => {
      count++;
      createCard();

      if (el(CARD_ID) || count >= 30) {
        clearInterval(timer);
      }
    }, 250);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}

})();
