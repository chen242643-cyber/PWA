/**
 * DreamLite Transformer Layers 2-27
 * PREFLIGHT V1.0.0
 *
 * Audit all 26 remaining transformer layers.
 *
 * Checks:
 * - Existing DreamLite Runtime
 * - Existing GPU Device
 * - Existing model IndexedDB
 * - Layer 1 checkpoint
 * - All required BF16 tensors for layers 2-27
 * - Tensor shapes and offsets
 * - GPU buffer limits
 *
 * Does NOT execute transformer forward.
 * Does NOT re-import model.
 * Does NOT modify existing Layer 1 state.
 */

(() => {
"use strict";

const VERSION = "1.0.0";

const MODEL_PATH = "text_encoder/model.safetensors";

const HIDDEN = 2048;
const INTERMEDIATE = 6144;
const Q_HEADS = 16;
const KV_HEADS = 8;
const HEAD_DIM = 128;

const FIRST_LAYER = 2;
const LAST_LAYER = 27;

const STATE_DB = "dreamlite-layer-state-v1";
const STATE_STORE = "states";

let running = false;

const $ = id => document.getElementById(id);

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | LAYERS 2-27 PREFLIGHT V" +
        VERSION + " | " + message;

    console.log("[DreamLite Layers 2-27]", line);

    const box = $("dreamlite227Log");

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

function yieldUI() {
    return new Promise(resolve =>
        setTimeout(resolve, 0)
    );
}

function elementCount(shape) {
    return shape.reduce(
        (a, b) => a * Number(b),
        1
    );
}

/* =====================================
   INDEXEDDB
===================================== */

function openStateDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(
            STATE_DB,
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

async function readLayer1Checkpoint() {
    const db = await openStateDB();

    try {
        return await new Promise((resolve, reject) => {
            const tx = db.transaction(
                [STATE_STORE],
                "readonly"
            );

            const request = tx
                .objectStore(STATE_STORE)
                .get("layer-1");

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

/* =====================================
   CHECKPOINT VALIDATION
===================================== */

function validateLayer1(record) {
    assert(
        record,
        "没有找到 Layer 1 IndexedDB 检查点"
    );

    assert(
        Number(record.layerIndex) === 1,
        "Layer 1 检查点编号错误"
    );

    assert(
        record.hiddenStates instanceof ArrayBuffer,
        "Layer 1 Hidden States 不是 ArrayBuffer"
    );

    assert(
        Number(record.hiddenSize) === HIDDEN,
        "Layer 1 Hidden Size 不正确"
    );

    const seq = Number(record.sequenceLength);

    assert(
        Number.isInteger(seq) &&
        seq > 0 &&
        seq <= 16,
        "Layer 1 Token 数量不正确"
    );

    assert(
        record.hiddenStates.byteLength ===
        seq * HIDDEN * 4,
        "Layer 1 Hidden States 字节长度错误"
    );

    const values = new Float32Array(
        record.hiddenStates
    );

    let invalid = 0;
    let nonzero = 0;

    for (const value of values) {
        if (!Number.isFinite(value)) {
            invalid++;
        }

        if (value !== 0) {
            nonzero++;
        }
    }

    assert(
        invalid === 0,
        "Layer 1 检查点包含 NaN 或 Infinity"
    );

    assert(
        nonzero > 0,
        "Layer 1 检查点全部为零"
    );

    assert(
        Array.isArray(record.tokenIds) &&
        record.tokenIds.length === seq,
        "Layer 1 Token IDs 不匹配"
    );

    return {
        sequenceLength: seq,
        hiddenSize: HIDDEN,
        tokenCount: record.tokenIds.length,
        savedAt: record.savedAt,
        tokenIds: record.tokenIds,
        prompt: record.prompt || ""
    };
}

/* =====================================
   TENSOR VALIDATION
===================================== */

function validateTensor(
    model,
    name,
    expectedShape
) {
    const item = model.header[name];

    assert(
        item,
        "缺少 Tensor: " + name
    );

    assert(
        item.dtype === "BF16",
        "Tensor dtype 错误: " +
        name + " / " + item.dtype
    );

    assert(
        JSON.stringify(item.shape) ===
        JSON.stringify(expectedShape),
        "Tensor Shape 错误: " +
        name +
        " / 实际=" +
        JSON.stringify(item.shape) +
        " / 预期=" +
        JSON.stringify(expectedShape)
    );

    const elements = elementCount(
        expectedShape
    );

    const start = Number(
        item.data_offsets?.[0]
    );

    const end = Number(
        item.data_offsets?.[1]
    );

    assert(
        Number.isSafeInteger(start) &&
        Number.isSafeInteger(end) &&
        start >= 0 &&
        end > start,
        "Tensor 数据偏移错误: " + name
    );

    assert(
        end - start === elements * 2,
        "Tensor BF16 字节长度错误: " + name
    );

    return {
        name,
        dtype: item.dtype,
        shape: item.shape,
        elements,
        bytes: end - start,
        start,
        end
    };
}

/* =====================================
   REQUIRED TENSORS
===================================== */

function buildRequiredTensors(layerIndex) {
    const prefix =
        "model.language_model.layers." +
        layerIndex + ".";

    const attention =
        prefix + "self_attn.";

    return [
        [
            prefix + "input_layernorm.weight",
            [HIDDEN]
        ],

        [
            attention + "q_proj.weight",
            [HIDDEN, HIDDEN]
        ],

        [
            attention + "k_proj.weight",
            [KV_HEADS * HEAD_DIM, HIDDEN]
        ],

        [
            attention + "v_proj.weight",
            [KV_HEADS * HEAD_DIM, HIDDEN]
        ],

        [
            attention + "q_norm.weight",
            [HEAD_DIM]
        ],

        [
            attention + "k_norm.weight",
            [HEAD_DIM]
        ],

        [
            attention + "o_proj.weight",
            [HIDDEN, HIDDEN]
        ],

        [
            prefix + "post_attention_layernorm.weight",
            [HIDDEN]
        ],

        [
            prefix + "mlp.gate_proj.weight",
            [INTERMEDIATE, HIDDEN]
        ],

        [
            prefix + "mlp.up_proj.weight",
            [INTERMEDIATE, HIDDEN]
        ],

        [
            prefix + "mlp.down_proj.weight",
            [HIDDEN, INTERMEDIATE]
        ]
    ];
}

/* =====================================
   OPTIONAL BIAS
===================================== */

function inspectOptionalBias(model, layerIndex) {
    const prefix =
        "model.language_model.layers." +
        layerIndex + ".self_attn.";

    const list = [
        [prefix + "q_proj.bias", [HIDDEN]],
        [prefix + "k_proj.bias", [KV_HEADS * HEAD_DIM]],
        [prefix + "v_proj.bias", [KV_HEADS * HEAD_DIM]],
        [prefix + "o_proj.bias", [HIDDEN]]
    ];

    let present = 0;
    let absent = 0;

    for (const [name, shape] of list) {
        const item = model.header[name];

        if (!item) {
            absent++;
            continue;
        }

        assert(
            item.dtype === "BF16",
            "Optional Bias dtype 错误: " + name
        );

        assert(
            JSON.stringify(item.shape) ===
            JSON.stringify(shape),
            "Optional Bias Shape 错误: " + name
        );

        present++;
    }

    return {
        present,
        absent
    };
}

/* =====================================
   MAIN PREFLIGHT
===================================== */

async function run() {
    if (running) {
        throw new Error("26层预检正在执行");
    }

    running = true;

    const button = $("dreamlite227Start");

    if (button) {
        button.disabled = true;
        button.textContent = "正在检查26层……";
    }

    const box = $("dreamlite227Log");

    if (box) {
        box.textContent = "";
    }

    const report = {
        version: VERSION,
        success: false,
        executed: false,
        firstLayer: FIRST_LAYER,
        lastLayer: LAST_LAYER,
        totalLayers: LAST_LAYER - FIRST_LAYER + 1,
        passedLayers: [],
        failedLayers: [],
        totalRequiredTensors: 0,
        gpuForwardExecuted: false,
        fullTextEncoder: false,
        imageGenerationReady: false
    };

    try {
        log("========== PREFLIGHT START ==========");

        /* Runtime */

        const runtime =
            window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready" &&
            runtime.device,
            "DreamLite Runtime 尚未就绪"
        );

        const device = runtime.device;

        log("PASS | Existing Runtime");
        log("PASS | Existing GPU Device");
        log("PASS | Existing Model IndexedDB");
        log("INFO | 不重新导入模型");

        log(
            "GPU MAX BUFFER | " +
            device.limits.maxBufferSize
        );

        log(
            "GPU MAX STORAGE | " +
            device.limits.maxStorageBufferBindingSize
        );

        /* Layer 1 checkpoint */

        log("========== LAYER 1 CHECKPOINT ==========");

        const record =
            await readLayer1Checkpoint();

        const checkpoint =
            validateLayer1(record);

        report.layer1Checkpoint = checkpoint;

        log("PASS | Layer 1 IndexedDB Checkpoint");

        log(
            "PASS | Input Shape [" +
            checkpoint.sequenceLength +
            "," + HIDDEN + "]"
        );

        log(
            "PASS | Token IDs | " +
            checkpoint.tokenCount
        );

        /* Model Header */

        log("========== MODEL HEADER ==========");

        const model = await runtime.readHeader(
            MODEL_PATH
        );

        assert(
            model &&
            model.header &&
            model.tensorCount === 625,
            "Text Encoder Safetensors Header 异常"
        );

        log(
            "PASS | Safetensors Header | " +
            model.tensorCount + " tensors"
        );

        /* All layers */

        log("========== LAYERS 2-27 ==========");

        for (
            let layer = FIRST_LAYER;
            layer <= LAST_LAYER;
            layer++
        ) {
            await yieldUI();

            log(
                "---------- LAYER " +
                layer + " ----------"
            );

            try {
                const required =
                    buildRequiredTensors(layer);

                const checked = [];

                for (const [name, shape] of required) {
                    const info = validateTensor(
                        model,
                        name,
                        shape
                    );

                    checked.push(info);
                }

                const bias =
                    inspectOptionalBias(
                        model,
                        layer
                    );

                assert(
                    checked.length === 11,
                    "必需 Tensor 数量异常"
                );

                report.totalRequiredTensors +=
                    checked.length;

                report.passedLayers.push({
                    layerIndex: layer,
                    requiredTensorCount: checked.length,
                    optionalBias: bias,
                    tensors: checked.map(t => ({
                        name: t.name,
                        shape: t.shape,
                        dtype: t.dtype,
                        bytes: t.bytes
                    }))
                });

                log(
                    "PASS | 11 Required Tensors"
                );

                log(
                    "PASS | BF16 / Shape / Offsets"
                );

                log(
                    "INFO | Optional Bias Present=" +
                    bias.present +
                    " Absent=" +
                    bias.absent
                );

                log(
                    "LAYER " + layer +
                    " PREFLIGHT = PASS"
                );

            } catch (error) {
                report.failedLayers.push({
                    layerIndex: layer,
                    error: error.message
                });

                log(
                    "FAIL | Layer " +
                    layer + " | " +
                    error.message
                );
            }
        }

        /* Summary */

        const passed =
            report.passedLayers.length;

        const failed =
            report.failedLayers.length;

        report.success =
            failed === 0 &&
            passed === 26;

        report.finishedAt =
            new Date().toISOString();

        window.DreamLiteLayers227PreflightResult =
            report;

        log("========== FINAL SUMMARY ==========");

        log(
            "PASS LAYERS | " + passed + " / 26"
        );

        log(
            "FAILED LAYERS | " + failed
        );

        log(
            "REQUIRED TENSORS | " +
            report.totalRequiredTensors
        );

        if (report.success) {
            log(
                "LAYERS 2-27 STRUCTURE = PASS"
            );
        } else {
            log(
                "LAYERS 2-27 STRUCTURE = FAIL"
            );
        }

        log(
            "GPU FORWARD = NOT EXECUTED"
        );

        log(
            "CPU/GPU PARITY = NOT EXECUTED"
        );

        log(
            "TEXT ENCODER FULL FORWARD = false"
        );

        log(
            "IMAGE GENERATION READY = false"
        );

        log("========== PREFLIGHT COMPLETE ==========");

        return report;

    } catch (error) {
        report.error = error.message;

        window.DreamLiteLayers227PreflightResult =
            report;

        log("FATAL ERROR | " + error.message);

        return report;

    } finally {
        running = false;

        if (button) {
            button.disabled = false;
            button.textContent = "检查 Layer 2–27";
        }
    }
}

/* =====================================
   UI
===================================== */

function installCard() {
    if ($("dreamlite227Card")) {
        return true;
    }

    const target = $("tab-image");

    if (!target) {
        return false;
    }

    const card = document.createElement("section");

    card.id = "dreamlite227Card";
    card.className = "card";

    card.innerHTML = `
      <h3 style="color:#93c5fd">
        DreamLite Transformer Layers 2–27
      </h3>

      <p class="hint">
        一次检查剩余26层真实模型权重。
        不重新导入模型。
        不修改 Layer 1 检查点。
        本模块只进行结构预检，不执行GPU前向。
      </p>

      <button
        id="dreamlite227Start"
        type="button"
        style="
          width:100%;
          margin-bottom:10px;
          background:#166534;
        ">
        检查 Layer 2–27
      </button>

      <pre
        id="dreamlite227Log"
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
          line-height:1.55;
        ">等待检查……</pre>
    `;

    target.appendChild(card);

    $("dreamlite227Start")
        .addEventListener("click", run);

    log("PASS | Preflight Card Installed");

    return true;
}

function boot() {
    if (installCard()) {
        return;
    }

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

window.DreamLiteLayers227Preflight = {
    version: VERSION,
    run
};

})();
