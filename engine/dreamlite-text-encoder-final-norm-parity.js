/**
 * DreamLite Text Encoder Final Norm CPU/GPU Parity Audit
 * V1.0.0
 *
 * Independent CPU RMSNorm reference against saved Final Norm GPU output.
 * Reuses existing Layer 27 / text-final IndexedDB records and model weights.
 * Does not rerun transformer layers or modify checkpoints.
 */
(() => {
"use strict";

const VERSION = "1.0.0";
const DB_NAME = "dreamlite-layer-state-v1";
const STORE = "states";
const MODEL_PATH = "text_encoder/model.safetensors";
const HIDDEN = 2048;
const MAX_ABS_TOLERANCE = 1e-4;
const MAX_REL_TOLERANCE = 2e-3;

let running = false;

const $ = id => document.getElementById(id);

function assert(value, message) {
    if (!value) throw new Error(message);
}

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | FINAL NORM PARITY V" + VERSION +
        " | " + message;

    console.log("[DreamLite Final Norm Parity]", line);

    const box = $("dreamliteFinalNormParityLog");

    if (box) {
        box.textContent +=
            (box.textContent ? "\n" : "") + line;

        box.scrollTop = box.scrollHeight;
    }
}

function decodeBF16(raw) {
    assert(raw.byteLength % 2 === 0, "BF16 字节长度错误");

    const view = new DataView(
        raw.buffer,
        raw.byteOffset,
        raw.byteLength
    );

    const output = new Float32Array(raw.byteLength / 2);
    const bits = new Uint32Array(output.buffer);

    for (let i = 0; i < output.length; i++) {
        bits[i] = view.getUint16(i * 2, true) << 16;
    }

    return output;
}

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);

        request.onsuccess = () => resolve(request.result);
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

async function readConfig(runtime) {
    const file = runtime.findFile(
        "text_encoder/config.json"
    );

    assert(file, "找不到 Text Encoder config.json");

    const size = Number(
        file.actualSize || file.expectedSize || 0
    );

    assert(size > 0, "Config 文件大小错误");

    const reader = runtime.getReader(file);

    const bytes = await reader.read(0, size);

    const root = JSON.parse(
        new TextDecoder().decode(bytes)
    );

    return root.text_config || root;
}

function findNorm(header) {
    const names = [
        "model.language_model.norm.weight",
        "model.language_model.final_layernorm.weight",
        "model.language_model.final_layer_norm.weight",
        "model.language_model.model.norm.weight"
    ];

    for (const name of names) {
        const item = header[name];

        if (!item) continue;

        assert(
            item.dtype === "BF16",
            "Final Norm dtype 错误：" + item.dtype
        );

        assert(
            JSON.stringify(item.shape) ===
            JSON.stringify([HIDDEN]),
            "Final Norm Shape 错误"
        );

        return { name, item };
    }

    throw new Error("找不到 Final Norm 权重 Tensor");
}

async function readWeight(model, item) {
    const start =
        model.dataStart +
        Number(item.data_offsets[0]);

    const end =
        model.dataStart +
        Number(item.data_offsets[1]);

    assert(
        end - start === HIDDEN * 2,
        "Final Norm 权重字节长度错误"
    );

    const raw = await model.reader.read(
        start,
        end - start
    );

    const weight = decodeBF16(raw);

    assert(
        weight.length === HIDDEN,
        "Final Norm 权重长度错误"
    );

    for (const v of weight) {
        assert(
            Number.isFinite(v),
            "Final Norm 权重含非有限值"
        );
    }

    return weight;
}

/*
 * Independent CPU RMSNorm
 */
function cpuRMSNorm(input, weight, seq, epsilon) {
    const output = new Float32Array(input.length);

    for (let token = 0; token < seq; token++) {
        const base = token * HIDDEN;

        let sumSquares = 0;

        for (let j = 0; j < HIDDEN; j++) {
            const x = input[base + j];

            assert(
                Number.isFinite(x),
                "Layer 27 输入含 NaN/Infinity"
            );

            sumSquares += x * x;
        }

        const invRms = 1 / Math.sqrt(
            sumSquares / HIDDEN + epsilon
        );

        for (let j = 0; j < HIDDEN; j++) {
            output[base + j] =
                input[base + j] *
                invRms *
                weight[j];
        }
    }

    return output;
}

function stats(values) {
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;

    for (const v of values) {
        assert(
            Number.isFinite(v),
            "输出含 NaN/Infinity"
        );

        if (v < min) min = v;
        if (v > max) max = v;

        sum += v;
    }

    return {
        min,
        max,
        mean: sum / values.length
    };
}

async function run() {
    if (running) {
        throw new Error("Final Norm Parity 正在执行");
    }

    running = true;

    const button = $("dreamliteFinalNormParityRun");

    if (button) button.disabled = true;

    const box = $("dreamliteFinalNormParityLog");

    if (box) box.textContent = "";

    try {
        log("========== FINAL NORM CPU/GPU PARITY START ==========");

        const runtime =
            window.DreamLiteLocal?.runtime;

        assert(
            runtime?.status === "ready" &&
            runtime.device,
            "DreamLite Runtime / GPU 尚未就绪"
        );

        log("PASS | Reuse Existing Runtime / GPU");

        const inputRecord = await readRecord("layer-27");
        const gpuRecord = await readRecord("text-final");

        assert(
            inputRecord,
            "缺少 layer-27 IndexedDB 输入"
        );

        assert(
            gpuRecord,
            "缺少 text-final GPU 输出；先运行 Final Norm GPU V1.0.1"
        );

        assert(
            inputRecord.hiddenStates instanceof ArrayBuffer,
            "Layer 27 Hidden States 格式错误"
        );

        assert(
            gpuRecord.hiddenStates instanceof ArrayBuffer,
            "text-final Hidden States 格式错误"
        );

        const seq = Number(inputRecord.sequenceLength);

        assert(
            Number.isInteger(seq) &&
            seq > 0 &&
            seq <= 16,
            "Layer 27 token 数量异常：" + seq
        );

        assert(
            Number(inputRecord.hiddenSize) === HIDDEN &&
            Number(gpuRecord.hiddenSize) === HIDDEN,
            "Hidden Size 不匹配"
        );

        assert(
            Number(gpuRecord.sequenceLength) === seq,
            "GPU 输出与 Layer 27 的 sequenceLength 不一致"
        );

        assert(
            inputRecord.hiddenStates.byteLength ===
            seq * HIDDEN * 4,
            "Layer 27 输入字节长度错误"
        );

        assert(
            gpuRecord.hiddenStates.byteLength ===
            seq * HIDDEN * 4,
            "text-final GPU 输出字节长度错误"
        );

        log("PASS | IndexedDB Layer 27 Input / text-final GPU Output");
        log("PASS | Tensor Shape [" + seq + "," + HIDDEN + "]");

        const config = await readConfig(runtime);

        assert(
            Number(config.hidden_size) === HIDDEN,
            "Text Encoder hidden_size 不匹配"
        );

        const epsilon = Number(
            config.rms_norm_eps || 1e-6
        );

        assert(
            Number.isFinite(epsilon) && epsilon > 0,
            "RMSNorm epsilon 无效"
        );

        assert(
            Number(gpuRecord.epsilon) === epsilon,
            "GPU 输出记录的 epsilon 与模型 config 不一致"
        );

        log("PASS | Config epsilon = " + epsilon);

        const model = await runtime.readHeader(
            MODEL_PATH
        );

        assert(
            model.tensorCount === 625,
            "Safetensors Tensor 数量异常：" + model.tensorCount
        );

        const norm = findNorm(model.header);

        const weight = await readWeight(
            model,
            norm.item
        );

        log(
            "PASS | Real BF16 Final Norm Weight | " +
            norm.name
        );

        const input = new Float32Array(
            inputRecord.hiddenStates.slice(0)
        );

        const gpu = new Float32Array(
            gpuRecord.hiddenStates.slice(0)
        );

        assert(
            input.length === gpu.length &&
            input.length === seq * HIDDEN,
            "CPU/GPU 数组长度不一致"
        );

        log("========== INDEPENDENT CPU RMSNORM REFERENCE ==========");

        const cpu = cpuRMSNorm(
            input,
            weight,
            seq,
            epsilon
        );

        const cpuStats = stats(cpu);
        const gpuStats = stats(gpu);

        log("PASS | Independent CPU Final RMSNorm");

        log(
            "CPU STATS | min=" + cpuStats.min +
            " | max=" + cpuStats.max +
            " | mean=" + cpuStats.mean
        );

        log(
            "GPU STATS | min=" + gpuStats.min +
            " | max=" + gpuStats.max +
            " | mean=" + gpuStats.mean
        );

        let pass = 0;
        let fail = 0;
        let maxAbs = 0;
        let maxRel = 0;
        let sumSq = 0;

        const absErrors = [];

        for (let i = 0; i < cpu.length; i++) {
            const abs = Math.abs(cpu[i] - gpu[i]);

            const rel =
                abs / Math.max(Math.abs(cpu[i]), 1e-6);

            if (abs > maxAbs) maxAbs = abs;
            if (rel > maxRel) maxRel = rel;

            sumSq += abs * abs;

            absErrors.push(abs);

            if (
                abs <= MAX_ABS_TOLERANCE ||
                rel <= MAX_REL_TOLERANCE
            ) {
                pass++;
            } else {
                fail++;
            }
        }

        absErrors.sort((a, b) => a - b);

        const p99 = absErrors[
            Math.min(
                absErrors.length - 1,
                Math.floor(absErrors.length * 0.99)
            )
        ];

        const rmse = Math.sqrt(
            sumSq / cpu.length
        );

        log("========== GPU / CPU NUMERICAL PARITY ==========");

        log("PARITY | Elements = " + cpu.length);
        log("PARITY | PASS = " + pass);
        log("PARITY | FAIL = " + fail);
        log("PARITY | Max Abs Error = " + maxAbs);
        log("PARITY | Max Rel Error = " + maxRel);
        log("PARITY | RMSE = " + rmse);
        log("PARITY | P99 Abs Error = " + p99);

        log(
            "TOLERANCE | abs <= " +
            MAX_ABS_TOLERANCE +
            " OR rel <= " +
            MAX_REL_TOLERANCE
        );

        const ok = fail === 0;

        if (ok) {
            log("PASS | Final Norm GPU / CPU Numerical Parity");

            gpuRecord.numericalParityVerified = true;
            gpuRecord.parityAuditVersion = VERSION;
            gpuRecord.parityVerifiedAt =
                new Date().toISOString();

            gpuRecord.parityMetrics = {
                elements: cpu.length,
                pass,
                fail,
                maxAbs,
                maxRel,
                rmse,
                p99,
                maxAbsTolerance: MAX_ABS_TOLERANCE,
                maxRelTolerance: MAX_REL_TOLERANCE
            };

            const db = await openDB();

            try {
                await new Promise((resolve, reject) => {
                    const tx = db.transaction(
                        STORE,
                        "readwrite"
                    );

                    tx.objectStore(STORE).put(gpuRecord);

                    tx.oncomplete = resolve;
                    tx.onerror = () => reject(tx.error);
                    tx.onabort = () => reject(tx.error);
                });
            } finally {
                db.close();
            }

            log("PASS | Parity Result Saved to Existing text-final Record");

        } else {
            log("FAIL | Final Norm GPU / CPU Numerical Parity");
            log("INFO | 未改写 text-final 原始 GPU 输出记录");
        }

        log("FINAL NORM CPU REFERENCE = " + (ok ? "PASS" : "FAIL"));
        log("FINAL NORM GPU / CPU PARITY = " + (ok ? "PASS" : "FAIL"));

        log(
            "TEXT ENCODER FULL FORWARD = " +
            (ok ? "PARTIAL: FINAL NORM VERIFIED" : "false")
        );

        log("IMAGE GENERATION READY = false");

        log("========== FINAL NORM CPU/GPU PARITY COMPLETE ==========");

        window.DreamLiteFinalNormParityResult = {
            success: ok,
            pass,
            fail,
            maxAbs,
            maxRel,
            rmse,
            p99,
            sequenceLength: seq,
            hiddenSize: HIDDEN,
            numericalParityVerified: ok,
            imageGenerationReady: false
        };

        return window.DreamLiteFinalNormParityResult;

    } catch (error) {
        log(
            "FATAL | " +
            (error.stack || error.message || String(error))
        );

        window.DreamLiteFinalNormParityResult = {
            success: false,
            error: error.message || String(error),
            numericalParityVerified: false,
            imageGenerationReady: false
        };

        throw error;

    } finally {
        running = false;

        if (button) button.disabled = false;
    }
}

function createCard() {
    const card = document.createElement("section");

    card.id = "dreamliteFinalNormParityCard";
    card.className = "card";
    card.style.borderColor = "#0ea5e9";

    const title = document.createElement("h3");

    title.textContent =
        "Final Norm CPU/GPU Parity V" + VERSION;

    title.style.color = "#7dd3fc";

    const desc = document.createElement("p");

    desc.className = "hint";

    desc.textContent =
        "独立 CPU RMSNorm 参考计算，对比已保存的 text-final GPU 输出。只读 Layer 27 输入和真实 BF16 权重，不重新运行任何 Transformer 层，不清除检查点。";

    const button = document.createElement("button");

    button.id = "dreamliteFinalNormParityRun";
    button.type = "button";
    button.textContent = "运行 Final Norm CPU/GPU Parity";
    button.style.width = "100%";
    button.style.background = "#075985";

    const logBox = document.createElement("pre");

    logBox.id = "dreamliteFinalNormParityLog";
    logBox.textContent = "等待执行……";
    logBox.style.whiteSpace = "pre-wrap";
    logBox.style.overflowWrap = "anywhere";
    logBox.style.background = "#080d18";
    logBox.style.color = "#d1d5db";
    logBox.style.padding = "10px";
    logBox.style.borderRadius = "10px";
    logBox.style.maxHeight = "420px";
    logBox.style.overflow = "auto";
    logBox.style.fontSize = "11px";
    logBox.style.lineHeight = "1.55";

    button.addEventListener("click", async () => {
        try {
            await run();
        } catch (error) {
            console.error(
                "[DreamLite Final Norm Parity]",
                error
            );
        }
    });

    card.append(title, desc, button, logBox);

    return card;
}

function install() {
    const target = $("tab-image");

    if (!target) return false;

    if (!$("dreamliteFinalNormParityCard")) {
        const card = createCard();

        const finalCard = $("dreamliteFinalNormCard");

        if (
            finalCard &&
            finalCard.parentElement === target
        ) {
            finalCard.insertAdjacentElement(
                "afterend",
                card
            );
        } else {
            target.insertBefore(
                card,
                target.firstElementChild
            );
        }

        log("PASS | Final Norm CPU/GPU Parity Card Installed");
    }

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

window.DreamLiteFinalNormParity = {
    version: VERSION,
    run,
    install
};

})();
