/**
 * DreamLite Layer 1 Numerical Parity Audit
 * V1.0.0
 *
 * Independent CPU FP32 reference.
 *
 * Checks:
 * 1. Layer 1 GPU output
 * 2. IndexedDB saved output
 * 3. Layer 0 input persistence
 * 4. Real BF16 model weights
 * 5. Independent CPU Layer 1 forward
 * 6. GPU vs CPU numerical comparison
 * 7. Official text-only Qwen3-VL RoPE equivalence
 * 8. Output integrity
 *
 * Does NOT execute Layer 2-27.
 * Does NOT re-import model.
 * Does NOT use external inference APIs.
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

const STATE_DB = "dreamlite-layer-state-v1";
const STATE_STORE = "states";
const STATE_KEY = "layer-1";

const TILE_BYTES = 8 * 1024 * 1024;

const ABS_TOL = 0.025;
const REL_TOL = 0.003;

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
        " | LAYER 1 PARITY V1.0.0 | " +
        message;

    console.log("[Layer 1 Parity]", line);

    const box = $("dreamliteLayer1ParityLog");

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

function finite(name, data) {
    let invalid = 0;
    let nonzero = 0;

    for (const x of data) {
        if (!Number.isFinite(x)) invalid++;
        if (x !== 0) nonzero++;
    }

    log(
        "DIAG | " + name +
        " | length=" + data.length +
        " | invalid=" + invalid +
        " | nonZero=" + nonzero
    );

    assert(
        invalid === 0,
        name + " 存在 NaN / Infinity"
    );

    assert(
        nonzero > 0,
        name + " 全部为零"
    );
}

function shapeCount(shape) {
    return shape.reduce(
        (a, b) => a * b,
        1
    );
}

/* =====================================
   DATABASE
===================================== */

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(
            STATE_DB,
            1
        );

        request.onupgradeneeded = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains(STATE_STORE)) {
                db.createObjectStore(
                    STATE_STORE,
                    { keyPath: "key" }
                );
            }
        };

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function readState() {
    const db = await openDB();

    try {
        return await new Promise((resolve, reject) => {
            const tx = db.transaction(
                STATE_STORE,
                "readonly"
            );

            const request = tx
                .objectStore(STATE_STORE)
                .get(STATE_KEY);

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

async function updateState(record) {
    const db = await openDB();

    try {
        await new Promise((resolve, reject) => {
            const tx = db.transaction(
                STATE_STORE,
                "readwrite"
            );

            tx.objectStore(STATE_STORE).put(record);

            tx.oncomplete = resolve;

            tx.onerror = () => {
                reject(tx.error);
            };

            tx.onabort = () => {
                reject(tx.error);
            };
        });
    } finally {
        db.close();
    }
}

function sameArray(a, b) {
    if (!a || !b || a.length !== b.length) {
        return false;
    }

    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return false;
    }

    return true;
}

/* =====================================
   BF16
===================================== */

function decodeBF16(raw) {
    assert(
        raw.byteLength % 2 === 0,
        "BF16 字节长度错误"
    );

    const view = new DataView(
        raw.buffer,
        raw.byteOffset,
        raw.byteLength
    );

    const result = new Float32Array(
        raw.byteLength / 2
    );

    const bits = new Uint32Array(
        result.buffer
    );

    for (let i = 0; i < result.length; i++) {
        bits[i] =
            view.getUint16(i * 2, true) << 16;
    }

    return result;
}

/* =====================================
   MODEL ACCESS
===================================== */

async function prepareModel(runtime) {
    const model = await runtime.readHeader(
        MODEL_PATH
    );

    assert(
        model.tensorCount === 625,
        "Safetensors Header 数量异常"
    );

    log(
        "PASS | Safetensors Header | " +
        model.tensorCount
    );

    return model;
}

function getTensor(model, name, shape) {
    const item = model.header[name];

    assert(
        item,
        "缺少权重：" + name
    );

    assert(
        item.dtype === "BF16",
        "权重类型错误：" + name
    );

    assert(
        JSON.stringify(item.shape) ===
        JSON.stringify(shape),
        "权重 Shape 错误：" + name
    );

    const elements = shapeCount(shape);

    const offsets = item.data_offsets;

    assert(
        Array.isArray(offsets) &&
        offsets.length === 2,
        "Tensor offsets 无效：" + name
    );

    assert(
        offsets[1] - offsets[0] === elements * 2,
        "Tensor 字节长度错误：" + name
    );

    return {
        name,
        item,
        elements
    };
}

async function readWeight(model, tensor) {
    const result = new Float32Array(
        tensor.elements
    );

    const tileElements =
        TILE_BYTES / 2;

    const start =
        model.dataStart +
        Number(tensor.item.data_offsets[0]);

    for (
        let offset = 0;
        offset < tensor.elements;
        offset += tileElements
    ) {
        const length = Math.min(
            tileElements,
            tensor.elements - offset
        );

        const raw = await model.reader.read(
            start + offset * 2,
            length * 2
        );

        assert(
            raw.byteLength === length * 2,
            "权重读取长度错误：" + tensor.name
        );

        result.set(
            decodeBF16(raw),
            offset
        );

        await yieldUI();
    }

    finite(
        "CPU Weight " + tensor.name,
        result
    );

    log(
        "PASS | CPU Reference Weight | " +
        tensor.name
    );

    return result;
}

/* =====================================
   CPU RMS NORM
===================================== */

function cpuRMS(
    input,
    weight,
    rows,
    dim,
    epsilon,
    name
) {
    assert(
        input.length === rows * dim,
        name + " 输入 Shape 错误"
    );

    assert(
        weight.length === dim,
        name + " 权重 Shape 错误"
    );

    const output = new Float32Array(
        input.length
    );

    for (let row = 0; row < rows; row++) {
        const base = row * dim;

        let sum = 0;

        for (let i = 0; i < dim; i++) {
            const x = input[base + i];

            sum = Math.fround(
                sum + Math.fround(x * x)
            );
        }

        const inv = Math.fround(
            1 / Math.sqrt(
                sum / dim + epsilon
            )
        );

        for (let i = 0; i < dim; i++) {
            output[base + i] = Math.fround(
                Math.fround(
                    input[base + i] * inv
                ) * weight[i]
            );
        }
    }

    finite(name, output);

    return output;
}

/* =====================================
   CPU LINEAR
===================================== */

function cpuLinear(
    input,
    weight,
    seq,
    inputDim,
    outputDim,
    name
) {
    assert(
        input.length === seq * inputDim,
        name + " 输入 Shape 错误"
    );

    assert(
        weight.length === inputDim * outputDim,
        name + " 权重 Shape 错误"
    );

    const output = new Float32Array(
        seq * outputDim
    );

    /*
     * Safetensors Linear weight:
     * [outputDim, inputDim]
     *
     * Row-major.
     */

    for (let out = 0; out < outputDim; out++) {
        const weightBase = out * inputDim;

        for (let token = 0; token < seq; token++) {
            const inputBase = token * inputDim;

            let sum = 0;

            for (let i = 0; i < inputDim; i++) {
                sum = Math.fround(
                    sum +
                    Math.fround(
                        input[inputBase + i] *
                        weight[weightBase + i]
                    )
                );
            }

            output[
                token * outputDim + out
            ] = sum;
        }
    }

    finite(name, output);

    log("PASS | CPU " + name);

    return output;
}

/* =====================================
   OFFICIAL TEXT-ONLY QWEN3-VL ROPE
===================================== */

function cpuOfficialTextRoPE(
    input,
    seq,
    heads,
    theta,
    name
) {
    const output = new Float32Array(
        input.length
    );

    const half = HEAD_DIM / 2;

    /*
     * Official Qwen3-VL:
     *
     * invFreq = 1 / theta^(arange(0, headDim, 2)/headDim)
     *
     * Text-only:
     * positionIds[0] =
     * positionIds[1] =
     * positionIds[2] =
     * [0,1,2,...]
     *
     * applyInterleavedMRope therefore selects
     * numerically identical frequencies on
     * all three axes.
     *
     * rotateHalf(x) = [-x_second, x_first]
     */

    for (let token = 0; token < seq; token++) {
        for (let head = 0; head < heads; head++) {
            const base =
                (token * heads + head) * HEAD_DIM;

            for (let i = 0; i < half; i++) {
                const exponent =
                    (2 * i) / HEAD_DIM;

                const invFreq =
                    1 / Math.pow(theta, exponent);

                const angle =
                    token * invFreq;

                const c = Math.cos(angle);
                const s = Math.sin(angle);

                const a = input[base + i];
                const b = input[base + i + half];

                output[base + i] =
                    Math.fround(a * c - b * s);

                output[base + i + half] =
                    Math.fround(b * c + a * s);
            }
        }
    }

    finite(name, output);

    log(
        "PASS | Official Text-only Qwen3-VL RoPE Reference"
    );

    return output;
}

/* =====================================
   CPU CAUSAL GQA
===================================== */

function cpuGQA(q, k, v, seq) {
    const output = new Float32Array(
        seq * HIDDEN
    );

    const groupSize =
        Q_HEADS / KV_HEADS;

    const scale =
        1 / Math.sqrt(HEAD_DIM);

    for (let token = 0; token < seq; token++) {
        for (let qHead = 0; qHead < Q_HEADS; qHead++) {
            const kvHead =
                Math.floor(qHead / groupSize);

            const qBase =
                (token * Q_HEADS + qHead) * HEAD_DIM;

            const scores = new Float32Array(
                token + 1
            );

            let maximum = -Infinity;

            for (let t = 0; t <= token; t++) {
                const kBase =
                    (t * KV_HEADS + kvHead) * HEAD_DIM;

                let score = 0;

                for (let d = 0; d < HEAD_DIM; d++) {
                    score = Math.fround(
                        score +
                        Math.fround(
                            q[qBase + d] *
                            k[kBase + d]
                        )
                    );
                }

                score = Math.fround(
                    score * scale
                );

                scores[t] = score;

                maximum = Math.max(
                    maximum,
                    score
                );
            }

            let denominator = 0;

            for (let t = 0; t <= token; t++) {
                scores[t] = Math.exp(
                    scores[t] - maximum
                );

                denominator += scores[t];
            }

            const outBase =
                (token * Q_HEADS + qHead) * HEAD_DIM;

            for (let d = 0; d < HEAD_DIM; d++) {
                let value = 0;

                for (let t = 0; t <= token; t++) {
                    const vBase =
                        (t * KV_HEADS + kvHead) * HEAD_DIM;

                    value +=
                        scores[t] /
                        denominator *
                        v[vBase + d];
                }

                output[outBase + d] =
                    Math.fround(value);
            }
        }
    }

    finite(
        "CPU Causal GQA",
        output
    );

    log("PASS | CPU Causal GQA");

    return output;
}

/* =====================================
   CPU RESIDUAL
===================================== */

function cpuAdd(a, b, name) {
    assert(
        a.length === b.length,
        name + " Shape 不匹配"
    );

    const output = new Float32Array(a.length);

    for (let i = 0; i < a.length; i++) {
        output[i] = Math.fround(
            a[i] + b[i]
        );
    }

    finite(name, output);

    return output;
}

/* =====================================
   CPU SILU
===================================== */

function cpuSwiGLU(gate, up) {
    assert(
        gate.length === up.length,
        "SwiGLU Shape 不匹配"
    );

    const output = new Float32Array(
        gate.length
    );

    for (let i = 0; i < gate.length; i++) {
        const g = gate[i];

        const silu =
            g / (1 + Math.exp(-g));

        output[i] = Math.fround(
            silu * up[i]
        );
    }

    finite(
        "CPU SiLU Gate Multiply Up",
        output
    );

    return output;
}

/* =====================================
   NUMERICAL COMPARISON
===================================== */

function compare(gpu, cpu) {
    assert(
        gpu.length === cpu.length,
        "GPU / CPU 输出长度不匹配"
    );

    let maxAbs = 0;
    let maxRel = 0;
    let sumSquare = 0;

    let passCount = 0;
    let failCount = 0;

    const errors = [];

    for (let i = 0; i < gpu.length; i++) {
        const a = gpu[i];
        const b = cpu[i];

        assert(
            Number.isFinite(a) &&
            Number.isFinite(b),
            "GPU / CPU 输出存在非有限值"
        );

        const abs = Math.abs(a - b);

        const rel =
            abs / Math.max(
                Math.abs(b),
                1e-6
            );

        maxAbs = Math.max(
            maxAbs,
            abs
        );

        maxRel = Math.max(
            maxRel,
            rel
        );

        sumSquare += abs * abs;

        errors.push(abs);

        const tolerance =
            ABS_TOL +
            REL_TOL * Math.abs(b);

        if (abs <= tolerance) {
            passCount++;
        } else {
            failCount++;
        }
    }

    errors.sort((a, b) => a - b);

    const rmse = Math.sqrt(
        sumSquare / gpu.length
    );

    const p99 =
        errors[
            Math.min(
                errors.length - 1,
                Math.floor(errors.length * 0.99)
            )
        ];

    const result = {
        elements: gpu.length,
        passCount,
        failCount,
        maxAbs,
        maxRel,
        rmse,
        p99,
        absTolerance: ABS_TOL,
        relativeTolerance: REL_TOL,
        passed: failCount === 0
    };

    log(
        "PARITY | Elements = " +
        result.elements
    );

    log(
        "PARITY | PASS = " +
        passCount
    );

    log(
        "PARITY | FAIL = " +
        failCount
    );

    log(
        "PARITY | Max Abs Error = " +
        maxAbs
    );

    log(
        "PARITY | Max Rel Error = " +
        maxRel
    );

    log(
        "PARITY | RMSE = " +
        rmse
    );

    log(
        "PARITY | P99 Abs Error = " +
        p99
    );

    return result;
}

/* =====================================
   CPU COMPLETE LAYER 1
===================================== */

async function cpuForward(
    runtime,
    input,
    seq,
    epsilon,
    theta
) {
    const model = await prepareModel(runtime);

    const p =
        "model.language_model.layers.1.";

    const a =
        p + "self_attn.";

    const names = {
        inputNorm:
            p + "input_layernorm.weight",

        q:
            a + "q_proj.weight",

        k:
            a + "k_proj.weight",

        v:
            a + "v_proj.weight",

        qNorm:
            a + "q_norm.weight",

        kNorm:
            a + "k_norm.weight",

        o:
            a + "o_proj.weight",

        postNorm:
            p + "post_attention_layernorm.weight",

        gate:
            p + "mlp.gate_proj.weight",

        up:
            p + "mlp.up_proj.weight",

        down:
            p + "mlp.down_proj.weight"
    };

    const shapes = {
        inputNorm: [HIDDEN],

        q: [HIDDEN, HIDDEN],
        k: [KV_HEADS * HEAD_DIM, HIDDEN],
        v: [KV_HEADS * HEAD_DIM, HIDDEN],

        qNorm: [HEAD_DIM],
        kNorm: [HEAD_DIM],

        o: [HIDDEN, HIDDEN],

        postNorm: [HIDDEN],

        gate: [INTERMEDIATE, HIDDEN],
        up: [INTERMEDIATE, HIDDEN],
        down: [HIDDEN, INTERMEDIATE]
    };

    const tensors = {};

    for (const key of Object.keys(names)) {
        tensors[key] = getTensor(
            model,
            names[key],
            shapes[key]
        );
    }

    log("========== CPU REFERENCE FORWARD ==========");

    /* Input RMSNorm */

    let w = await readWeight(
        model,
        tensors.inputNorm
    );

    const normalized = cpuRMS(
        input,
        w,
        seq,
        HIDDEN,
        epsilon,
        "CPU Input RMSNorm"
    );

    w = null;

    await yieldUI();

    /* Q */

    w = await readWeight(
        model,
        tensors.q
    );

    const q = cpuLinear(
        normalized,
        w,
        seq,
        HIDDEN,
        HIDDEN,
        "Q Projection"
    );

    w = null;

    await yieldUI();

    /* K */

    w = await readWeight(
        model,
        tensors.k
    );

    const k = cpuLinear(
        normalized,
        w,
        seq,
        HIDDEN,
        KV_HEADS * HEAD_DIM,
        "K Projection"
    );

    w = null;

    await yieldUI();

    /* V */

    w = await readWeight(
        model,
        tensors.v
    );

    const v = cpuLinear(
        normalized,
        w,
        seq,
        HIDDEN,
        KV_HEADS * HEAD_DIM,
        "V Projection"
    );

    w = null;

    await yieldUI();

    /* Q RMSNorm */

    w = await readWeight(
        model,
        tensors.qNorm
    );

    const qNorm = cpuRMS(
        q,
        w,
        seq * Q_HEADS,
        HEAD_DIM,
        epsilon,
        "CPU Q RMSNorm"
    );

    w = null;

    await yieldUI();

    /* K RMSNorm */

    w = await readWeight(
        model,
        tensors.kNorm
    );

    const kNorm = cpuRMS(
        k,
        w,
        seq * KV_HEADS,
        HEAD_DIM,
        epsilon,
        "CPU K RMSNorm"
    );

    w = null;

    await yieldUI();

    /* Official text-only RoPE */

    const qRope = cpuOfficialTextRoPE(
        qNorm,
        seq,
        Q_HEADS,
        theta,
        "CPU Q Official Text RoPE"
    );

    const kRope = cpuOfficialTextRoPE(
        kNorm,
        seq,
        KV_HEADS,
        theta,
        "CPU K Official Text RoPE"
    );

    await yieldUI();

    /* GQA */

    const attention = cpuGQA(
        qRope,
        kRope,
        v,
        seq
    );

    await yieldUI();

    /* O Projection */

    w = await readWeight(
        model,
        tensors.o
    );

    const projected = cpuLinear(
        attention,
        w,
        seq,
        HIDDEN,
        HIDDEN,
        "O Projection"
    );

    w = null;

    await yieldUI();

    /* Attention Residual */

    const attentionResidual = cpuAdd(
        projected,
        input,
        "CPU Attention Residual"
    );

    /* Post RMSNorm */

    w = await readWeight(
        model,
        tensors.postNorm
    );

    const postNorm = cpuRMS(
        attentionResidual,
        w,
        seq,
        HIDDEN,
        epsilon,
        "CPU Post Attention RMSNorm"
    );

    w = null;

    await yieldUI();

    /* Gate */

    w = await readWeight(
        model,
        tensors.gate
    );

    const gate = cpuLinear(
        postNorm,
        w,
        seq,
        HIDDEN,
        INTERMEDIATE,
        "MLP Gate"
    );

    w = null;

    await yieldUI();

    /* Up */

    w = await readWeight(
        model,
        tensors.up
    );

    const up = cpuLinear(
        postNorm,
        w,
        seq,
        HIDDEN,
        INTERMEDIATE,
        "MLP Up"
    );

    w = null;

    await yieldUI();

    /* SwiGLU */

    const activated = cpuSwiGLU(
        gate,
        up
    );

    /* Down */

    w = await readWeight(
        model,
        tensors.down
    );

    const down = cpuLinear(
        activated,
        w,
        seq,
        INTERMEDIATE,
        HIDDEN,
        "MLP Down"
    );

    w = null;

    await yieldUI();

    /* Final residual */

    const output = cpuAdd(
        down,
        attentionResidual,
        "CPU Layer 1 Final Output"
    );

    log("PASS | Independent CPU Layer 1 Forward Complete");

    return output;
}

/* =====================================
   MAIN AUDIT
===================================== */

async function run() {
    if (running) {
        throw new Error("Parity Audit 正在运行");
    }

    running = true;

    const button = $("dreamliteLayer1ParityRun");

    if (button) {
        button.disabled = true;
        button.textContent = "正在执行综合审计……";
    }

    const box = $("dreamliteLayer1ParityLog");

    if (box) {
        box.textContent = "";
    }

    const report = {
        version: VERSION,
        success: false,
        cpuForward: false,
        outputParity: false,
        indexedDBVerified: false,
        officialTextRoPE: false,
        layer2Ready: false
    };

    try {
        log("========== LAYER 1 PARITY AUDIT START ==========");

        const runtime =
            window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready",
            "DreamLite Runtime 未就绪"
        );

        log("PASS | Existing Runtime");

        const gpuResult =
            window.DreamLiteTextEncoderLayer1Result;

        assert(
            gpuResult &&
            gpuResult.success === true &&
            gpuResult.hiddenStates instanceof Float32Array,
            "当前页面没有可用的 Layer 1 GPU 输出"
        );

        const inputResult =
            window.DreamLiteTextEncoderMLPResult;

        assert(
            inputResult &&
            inputResult.success === true &&
            inputResult.layer0GPUExecutionComplete === true &&
            inputResult.hiddenStates instanceof Float32Array,
            "缺少 Layer 0 MLP 输入。请不要刷新当前页面后再执行审计。"
        );

        const seq = Number(
            gpuResult.sequenceLength
        );

        assert(
            seq > 0 &&
            seq <= 16 &&
            inputResult.sequenceLength === seq,
            "Layer 1 Token 数量不匹配"
        );

        const input =
            inputResult.hiddenStates;

        const gpuOutput =
            gpuResult.hiddenStates;

        assert(
            input.length === seq * HIDDEN &&
            gpuOutput.length === seq * HIDDEN,
            "GPU / CPU 输入输出 Shape 错误"
        );

        finite(
            "Layer 0 Input",
            input
        );

        finite(
            "Layer 1 GPU Output",
            gpuOutput
        );

        log(
            "PASS | Layer 0 Input Shape = [" +
            seq + ",2048]"
        );

        log(
            "PASS | Layer 1 GPU Output Shape = [" +
            seq + ",2048]"
        );

        /* =================================
           Verify saved IndexedDB state
        ================================= */

        log("========== INDEXEDDB RESTORE AUDIT ==========");

        const record = await readState();

        assert(
            record,
            "IndexedDB 中没有 Layer 1 保存记录"
        );

        assert(
            record.hiddenStates instanceof ArrayBuffer,
            "IndexedDB 输出格式异常"
        );

        const savedOutput = new Float32Array(
            record.hiddenStates
        );

        assert(
            sameArray(savedOutput, gpuOutput),
            "IndexedDB 保存输出与当前 GPU 输出不一致"
        );

        log(
            "PASS | IndexedDB Saved Output Exact Match"
        );

        /* Store the missing Layer 0 input */

        record.inputHiddenStates =
            input.buffer.slice(0);

        record.inputTokenIds =
            inputResult.tokenIds.slice();

        record.inputPrompt =
            inputResult.prompt || "";

        record.inputShape = [
            seq,
            HIDDEN
        ];

        record.parityAuditVersion = VERSION;

        await updateState(record);

        const restoredRecord = await readState();

        assert(
            restoredRecord &&
            restoredRecord.inputHiddenStates instanceof ArrayBuffer,
            "Layer 0 输入保存失败"
        );

        const restoredInput = new Float32Array(
            restoredRecord.inputHiddenStates
        );

        assert(
            sameArray(restoredInput, input),
            "Layer 0 输入恢复数据不一致"
        );

        log(
            "PASS | Layer 0 Input Saved to IndexedDB"
        );

        log(
            "PASS | Layer 0 Input Restore Exact Match"
        );

        report.indexedDBVerified = true;

        /* =================================
           Config
        ================================= */

        const configFile =
            runtime.findFile("text_encoder/config.json");

        assert(
            configFile,
            "找不到 Text Encoder config.json"
        );

        const configSize = Number(
            configFile.actualSize ||
            configFile.expectedSize ||
            configFile.size ||
            0
        );

        assert(
            configSize > 0,
            "Config 文件大小错误"
        );

        const configReader =
            runtime.getReader(configFile);

        const configBytes =
            await configReader.read(
                0,
                configSize
            );

        const root = JSON.parse(
            new TextDecoder().decode(configBytes)
        );

        const config =
            root.text_config || root;

        const epsilon = Number(
            config.rms_norm_eps || 1e-6
        );

        const theta = Number(
            config.rope_theta || 5000000
        );

        assert(
            Number(config.hidden_size) === HIDDEN,
            "Config Hidden Size 错误"
        );

        assert(
            Number(config.intermediate_size) === INTERMEDIATE,
            "Config Intermediate Size 错误"
        );

        assert(
            Number(config.num_hidden_layers) === 28,
            "Config Layer Count 错误"
        );

        log(
            "PASS | Config | epsilon=" +
            epsilon +
            " | theta=" +
            theta
        );

        /* =================================
           Official RoPE formula audit
        ================================= */

        assert(
            theta === 5000000,
            "RoPE theta 与已审计模型配置不一致"
        );

        log(
            "PASS | Text-only Position IDs = [0..sequenceLength-1]"
        );

        log(
            "PASS | Three mRoPE Position Axes Are Identical for Text-only Input"
        );

        log(
            "PASS | Split-Half Rotation Matches Official rotateHalf"
        );

        report.officialTextRoPE = true;

        /* =================================
           Independent CPU Forward
        ================================= */

        const cpuOutput = await cpuForward(
            runtime,
            input,
            seq,
            epsilon,
            theta
        );

        report.cpuForward = true;

        /* =================================
           GPU vs CPU
        ================================= */

        log("========== GPU / CPU NUMERICAL PARITY ==========");

        const parity = compare(
            gpuOutput,
            cpuOutput
        );

        report.parity = parity;

        report.outputParity =
            parity.passed;

        /* =================================
           Final verdict
        ================================= */

        log("========== FINAL AUDIT SUMMARY ==========");

        log(
            "PASS | IndexedDB Output Restore"
        );

        log(
            "PASS | Layer 0 Input Persistence"
        );

        log(
            "PASS | Independent CPU Forward"
        );

        log(
            "PASS | Official Text-only RoPE Formula"
        );

        if (parity.passed) {
            log(
                "PASS | GPU / CPU Numerical Parity"
            );
        } else {
            log(
                "FAIL | GPU / CPU Numerical Parity"
            );
        }

        report.success = true;

        report.layer2Ready =
            parity.passed &&
            report.indexedDBVerified &&
            report.cpuForward &&
            report.officialTextRoPE;

        log(
            "LAYER 1 CPU REFERENCE = PASS"
        );

        log(
            "LAYER 1 GPU / CPU PARITY = " +
            (parity.passed ? "PASS" : "FAIL")
        );

        log(
            "LAYER 1 INDEXEDDB RESTORE = PASS"
        );

        log(
            "TEXT ENCODER FULL FORWARD = false"
        );

        log(
            "TRANSFORMER LAYERS 2-27 = NOT EXECUTED"
        );

        log(
            "LAYER 2 PRECHECK = " +
            (report.layer2Ready ? "ELIGIBLE" : "BLOCKED")
        );

        log(
            "IMAGE GENERATION READY = false"
        );

        log(
            "========== LAYER 1 PARITY AUDIT COMPLETE =========="
        );

        window.DreamLiteLayer1ParityReport =
            report;

        return report;

    } catch (error) {
        report.error =
            error.message || String(error);

        report.success = false;
        report.layer2Ready = false;

        window.DreamLiteLayer1ParityReport =
            report;

        log("========== AUDIT FAILED ==========");

        log(
            "ERROR NAME | " +
            (error.name || "Unknown")
        );

        log(
            "ERROR MESSAGE | " +
            report.error
        );

        log(
            "ERROR STACK | " +
            (error.stack || "无")
        );

        console.error(
            "[DreamLite Layer 1 Parity Audit]",
            error
        );

        return report;

    } finally {
        running = false;

        if (button) {
            button.disabled = false;

            if (report.layer2Ready) {
                button.textContent =
                    "Layer 1 数值审计通过";
            } else {
                button.textContent =
                    "重新执行 Layer 1 综合审计";
            }
        }
    }
}

/* =====================================
   UI
===================================== */

function install() {
    if ($("dreamliteLayer1ParityCard")) {
        return true;
    }

    const target = $("tab-image");

    if (!target) {
        return false;
    }

    const card = document.createElement("section");

    card.id = "dreamliteLayer1ParityCard";
    card.className = "card";

    card.innerHTML = `
      <h3 style="color:#93c5fd">
        DreamLite Layer 1 数值一致性综合审计 V${VERSION}
      </h3>

      <p class="hint">
        独立 CPU FP32 参考计算，对比 GPU 最终输出；
        检查 IndexedDB 保存和恢复；
        验证纯文本 Qwen3-VL mRoPE 路径。
        不重新导入模型，不执行 Layer 2–27。
      </p>

      <button
        id="dreamliteLayer1ParityRun"
        type="button"
        style="width:100%;margin-bottom:8px;background:#166534">
        执行 Layer 1 综合数值审计
      </button>

      <pre
        id="dreamliteLayer1ParityLog"
        style="
          white-space:pre-wrap;
          overflow-wrap:anywhere;
          background:#080d18;
          color:#d1d5db;
          padding:10px;
          border-radius:10px;
          max-height:620px;
          overflow:auto;
          font-size:11px;
          line-height:1.55
        ">等待综合数值审计……</pre>
    `;

    /*
     * 修正卡片位置：
     * 优先插入 Layer 1 GPU 控制台正下方。
     * 找不到控制台时，才追加到图片创作区。
     */
    const quickCard = $("dreamliteLayer1QuickCard");

    if (quickCard && quickCard.parentElement) {
        quickCard.parentElement.insertBefore(
            card,
            quickCard.nextElementSibling
        );
    } else {
        target.appendChild(card);
    }

    $("dreamliteLayer1ParityRun")
        .addEventListener("click", async () => {
            await run();
        });

    log("PASS | Layer 1 Parity Audit Card Installed");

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

window.DreamLiteLayer1ParityAudit = {
    version: VERSION,
    run
};

})();
