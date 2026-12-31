/**
 * DreamLite Text Encoder 26 Layer Runner
 * V1.0.0
 *
 * 从已保存的 Layer 1 输出开始，连续执行 Layer 2-27。
 * 复用现有 Layer 1 GPU 运算核心。
 * 不重新导入模型。
 * 每层独立保存 IndexedDB checkpoint。
 * 支持中断后继续。
 *
 * 注意：
 * 本模块不代表完整 Text Encoder 数值 parity 已验证。
 */

(() => {
"use strict";

const VERSION = "1.0.0";

const SOURCE =
    "./engine/dreamlite-text-encoder-layers.js";

const DB_NAME = "dreamlite-layer-state-v1";
const STORE_NAME = "states";

const HIDDEN = 2048;
const FIRST_LAYER = 1;
const LAST_LAYER = 27;

let running = false;

const $ = id => document.getElementById(id);

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | 26 LAYER RUNNER V" + VERSION +
        " | " + message;

    console.log("[DreamLite 26 Layer Runner]", line);

    const box = $("dreamlite26LayerLog");

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

function yieldUI() {
    return new Promise(resolve =>
        setTimeout(resolve, 0)
    );
}

/* =====================================
   INDEXEDDB
===================================== */

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(
            DB_NAME,
            1
        );

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function readRecord(key) {
    const db = await openDB();

    try {
        return await new Promise((resolve, reject) => {
            const tx = db.transaction(
                STORE_NAME,
                "readonly"
            );

            const request = tx
                .objectStore(STORE_NAME)
                .get(key);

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

async function readAllRecords() {
    const db = await openDB();

    try {
        return await new Promise((resolve, reject) => {
            const tx = db.transaction(
                STORE_NAME,
                "readonly"
            );

            const request = tx
                .objectStore(STORE_NAME)
                .getAll();

            request.onsuccess = () => {
                resolve(request.result || []);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    } finally {
        db.close();
    }
}

function validateRecord(record, expectedLayer) {
    assert(
        record,
        "缺少 Layer " + expectedLayer + " 检查点"
    );

    assert(
        Number(record.layerIndex) === expectedLayer,
        "检查点层编号不匹配"
    );

    assert(
        record.hiddenStates instanceof ArrayBuffer,
        "检查点 Hidden States 格式错误"
    );

    assert(
        Number.isInteger(record.sequenceLength) &&
        record.sequenceLength > 0 &&
        record.sequenceLength <= 16,
        "检查点 Token 数量错误"
    );

    assert(
        record.hiddenStates.byteLength ===
        record.sequenceLength * HIDDEN * 4,
        "检查点 Hidden States 长度错误"
    );

    const values = new Float32Array(
        record.hiddenStates
    );

    let nonzero = 0;

    for (const value of values) {
        assert(
            Number.isFinite(value),
            "检查点含 NaN / Infinity"
        );

        if (value !== 0) nonzero++;
    }

    assert(
        nonzero > 0,
        "检查点输出全部为零"
    );

    return {
        hiddenStates: values,
        sequenceLength: record.sequenceLength,
        tokenIds: record.tokenIds,
        prompt: record.prompt || "",
        ropeType: record.ropeType || ""
    };
}

/* =====================================
   FIND RESUME POINT
===================================== */

async function findResumePoint() {
    const records = await readAllRecords();

    const map = new Map();

    for (const record of records) {
        if (
            record &&
            typeof record.key === "string" &&
            record.key.startsWith("layer-")
        ) {
            map.set(record.key, record);
        }
    }

    const layer1 = map.get("layer-1");

    assert(
        layer1,
        "找不到已保存的 Layer 1 输出，请先完成 Layer 1"
    );

    validateRecord(layer1, 1);

    let last = 1;

    for (let layer = 2; layer <= LAST_LAYER; layer++) {
        const record = map.get("layer-" + layer);

        if (!record) break;

        try {
            validateRecord(record, layer);
            last = layer;
        } catch (_) {
            break;
        }
    }

    return {
        lastCompleted: last,
        nextLayer: last + 1,
        layer1
    };
}

/* =====================================
   SOURCE TRANSFORM
===================================== */

async function fetchOriginalEngine() {
    const response = await fetch(
        SOURCE + "?runner=" + Date.now(),
        {
            cache: "no-store",
            credentials: "same-origin"
        }
    );

    assert(
        response.ok,
        "无法读取现有 Layer GPU 引擎：" +
        response.status
    );

    const source = await response.text();

    assert(
        source.includes("async function run()"),
        "现有 Layer GPU 引擎版本不兼容"
    );

    assert(
        source.includes('const STATE_KEY = "layer-1";'),
        "Layer State Key 结构与预期不一致"
    );

    assert(
        source.includes(
            "window.DreamLiteTextEncoderMLPResult"
        ),
        "无法定位 Layer 1 输入接口"
    );

    return source;
}

function replaceRequired(source, pattern, replacement, label) {
    const updated = source.replace(
        pattern,
        replacement
    );

    assert(
        updated !== source,
        "引擎转换失败：" + label
    );

    return updated;
}

function buildLayerEngine(originalSource, layerIndex, input) {
    let source = originalSource;

    /* Layer 独立保存编号 */
    source = replaceRequired(
        source,
        'const STATE_KEY = "layer-1";',
        'const STATE_KEY = "layer-' + layerIndex + '";',
        "STATE_KEY"
    );

    /* 所有权重路径必须对应当前层 */
    source = source.replaceAll(
        "model.language_model.layers.1.",
        "model.language_model.layers." + layerIndex + "."
    );

    assert(
        source.includes(
            "model.language_model.layers." + layerIndex + "."
        ),
        "Layer " + layerIndex + " 权重路径转换失败"
    );

    /* 保存的层编号 */
    source = source.replaceAll(
        "layerIndex: 1",
        "layerIndex: " + layerIndex
    );

    /* 替换 Layer 0 固定输入 */
    source = replaceRequired(
        source,
        /const first\s*=\s*window\.DreamLiteTextEncoderMLPResult;/,
        "const first = window.__DreamLite26Input;",
        "INPUT_SOURCE"
    );

    /* 将 Layer 0 专用检查改为通用前一层输入检查 */
    source = replaceRequired(
        source,
        /assert\(\s*first\s*&&\s*first\.success === true\s*&&\s*first\.layer0GPUExecutionComplete === true,\s*"请先成功取得 Layer 0 MLP 输出"\s*\);/,
        `assert(
        first &&
        first.success === true &&
        first.continuationInput === true,
        "前一层输入无效"
    );`,
        "INPUT_VALIDATION"
    );

    /*
     * 新 Function 使用独立词法作用域。
     * 保留原 GPU 运算函数，不复制或重写数学内核。
     */
    const inputObject = {
        success: true,
        continuationInput: true,
        hiddenStates: input.hiddenStates,
        sequenceLength: input.sequenceLength,
        tokenIds: input.tokenIds,
        prompt: input.prompt || ""
    };

    window.__DreamLite26Input = inputObject;

    return source;
}

/* =====================================
   RUN ONE LAYER
===================================== */

async function executeOneLayer(
    originalSource,
    layerIndex,
    input
) {
    log("");
    log("====================================");
    log("START LAYER " + layerIndex);
    log("====================================");

    const transformed = buildLayerEngine(
        originalSource,
        layerIndex,
        input
    );

    /*
     * 每次使用独立 Function 作用域，
     * 避免 const / let 重复声明冲突。
     */
    const execute = new Function(transformed);

    execute();

    await yieldUI();

    const api = window.DreamLiteTextEncoderLayers;

    assert(
        api &&
        typeof api.run === "function",
        "Layer GPU 执行接口未安装"
    );

    const result = await api.run();

    assert(
        result &&
        result.success === true,
        "Layer " + layerIndex + " GPU 执行失败"
    );

    assert(
        Number(result.layerIndex) === layerIndex,
        "GPU 返回的层编号不正确"
    );

    assert(
        result.hiddenStates instanceof Float32Array,
        "Layer " + layerIndex + " 输出类型错误"
    );

    assert(
        result.hiddenStates.length ===
        input.sequenceLength * HIDDEN,
        "Layer " + layerIndex + " 输出 Shape 错误"
    );

    assert(
        result.savedToIndexedDB === true,
        "Layer " + layerIndex + " 保存检查点失败"
    );

    /* 再从 IndexedDB 读回验证 */
    const saved = await readRecord(
        "layer-" + layerIndex
    );

    const restored = validateRecord(
        saved,
        layerIndex
    );

    assert(
        restored.hiddenStates.length ===
        result.hiddenStates.length,
        "Layer " + layerIndex + " 保存后长度不一致"
    );

    log(
        "PASS | Layer " + layerIndex +
        " GPU Execution"
    );

    log(
        "PASS | Layer " + layerIndex +
        " IndexedDB Checkpoint"
    );

    log(
        "PASS | Output Shape [" +
        input.sequenceLength + ",2048]"
    );

    return {
        hiddenStates: restored.hiddenStates,
        sequenceLength: restored.sequenceLength,
        tokenIds: restored.tokenIds,
        prompt: restored.prompt
    };
}

/* =====================================
   COMPLETE RUNNER
===================================== */

async function runAll() {
    if (running) {
        log("WARN | 已有任务正在运行");
        return;
    }

    running = true;

    const button = $("dreamlite26LayerStart");

    if (button) {
        button.disabled = true;
        button.textContent = "正在执行 Layer 2–27……";
    }

    const box = $("dreamlite26LayerLog");

    if (box) box.textContent = "";

    try {
        log("========== DREAMLITE 26 LAYER RUNNER ==========");

        assert(
            window.DreamLiteLocal?.runtime?.status === "ready",
            "DreamLite Runtime 尚未就绪"
        );

        assert(
            window.DreamLiteLocal.runtime.device,
            "WebGPU Device 不存在"
        );

        log("PASS | Reuse Existing Runtime");
        log("PASS | Reuse Existing GPU Device");
        log("PASS | Reuse Existing IndexedDB");
        log("INFO | 不重新导入模型");

        const resume = await findResumePoint();

        log(
            "PASS | Layer 1 Output Checkpoint"
        );

        log(
            "RESUME | Last Completed Layer = " +
            resume.lastCompleted
        );

        if (resume.lastCompleted === LAST_LAYER) {
            log("PASS | Layer 2–27 已全部存在有效检查点");
            log("TEXT ENCODER GPU LAYERS = COMPLETE");
            log("NUMERICAL PARITY FOR LAYERS 2–27 = NOT VERIFIED");
            log("IMAGE GENERATION READY = false");
            return;
        }

        const originalSource =
            await fetchOriginalEngine();

        log("PASS | Existing GPU Engine Loaded");
        log("PASS | Generic Layer Engine Preparation");

        let input = validateRecord(
            resume.lastCompleted === 1
                ? resume.layer1
                : await readRecord(
                    "layer-" + resume.lastCompleted
                ),
            resume.lastCompleted
        );

        let completed = resume.lastCompleted;

        for (
            let layer = resume.nextLayer;
            layer <= LAST_LAYER;
            layer++
        ) {
            log("");
            log(
                "PROGRESS | " +
                (layer - 1) + "/27 -> " +
                layer + "/27"
            );

            input = await executeOneLayer(
                originalSource,
                layer,
                input
            );

            completed = layer;

            log(
                "PROGRESS | COMPLETED " +
                completed + "/27"
            );

            /*
             * 给 Safari 时间处理 UI 和 IndexedDB。
             * 每层的 GPU Buffer 已由原引擎释放。
             */
            await yieldUI();
        }

        log("");
        log("========== FINAL SUMMARY ==========");

        log("PASS | Layer 1–27 Checkpoints Exist");
        log("PASS | Layer 2–27 GPU Execution Returned");
        log("PASS | Every Layer Output Restored From IndexedDB");

        log(
            "LAST COMPLETED LAYER = " + completed
        );

        log(
            "TEXT ENCODER GPU LAYERS = COMPLETE"
        );

        log(
            "NUMERICAL PARITY FOR LAYERS 2–27 = NOT VERIFIED"
        );

        log(
            "TEXT ENCODER FULL FORWARD = NOT YET CERTIFIED"
        );

        log(
            "IMAGE GENERATION READY = false"
        );

        window.DreamLite26LayerRunnerResult = {
            success: true,
            firstLayer: FIRST_LAYER,
            lastLayer: LAST_LAYER,
            completedLayer: completed,
            checkpoints: true,
            numericalParityVerified: false,
            imageGenerationReady: false,
            completedAt: new Date().toISOString()
        };

        log("========== RUNNER COMPLETE ==========");

    } catch (error) {
        log("========== RUNNER STOPPED ==========");

        log(
            "ERROR | " +
            (error.message || String(error))
        );

        log(
            "INFO | 已完成层的 IndexedDB 检查点会保留"
        );

        log(
            "INFO | 再次启动会从最后一个连续有效检查点继续"
        );

        window.DreamLite26LayerRunnerResult = {
            success: false,
            error: error.message || String(error),
            stoppedAt: new Date().toISOString()
        };

        console.error(
            "[DreamLite 26 Layer Runner]",
            error
        );

    } finally {
        running = false;

        if (button) {
            button.disabled = false;
            button.textContent = "继续执行 Layer 2–27";
        }

        delete window.__DreamLite26Input;
    }
}

/* =====================================
   UI
===================================== */

function installCard() {
    if ($("dreamlite26LayerCard")) {
        return true;
    }

    const target = $("tab-image");

    if (!target) return false;

    const card = document.createElement("section");

    card.id = "dreamlite26LayerCard";
    card.className = "card";

    card.innerHTML = `
      <h3 style="color:#93c5fd">
        DreamLite Transformer Layers 2–27
      </h3>

      <p class="hint">
        连续执行剩余 26 层。
        复用已导入模型和 GPU。
        每层保存 IndexedDB 检查点。
        中断后可继续。
      </p>

      <button
        id="dreamlite26LayerStart"
        type="button"
        style="width:100%;margin-bottom:10px;background:#166534">
        开始执行 Layer 2–27
      </button>

      <pre
        id="dreamlite26LayerLog"
        style="
          white-space:pre-wrap;
          overflow-wrap:anywhere;
          background:#080d18;
          color:#d1d5db;
          padding:10px;
          border-radius:10px;
          max-height:560px;
          overflow:auto;
          font-size:11px;
          line-height:1.55
        ">等待执行……</pre>
    `;

    target.appendChild(card);

    $("dreamlite26LayerStart")
        .addEventListener("click", runAll);

    log("PASS | 26 Layer Runner Card Installed");

    return true;
}

function boot() {
    if (installCard()) return;

    const observer = new MutationObserver(() => {
        if (installCard()) {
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

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        boot,
        { once: true }
    );
} else {
    boot();
}

window.DreamLite26LayerRunner = {
    version: VERSION,
    run: runAll
};

})();
