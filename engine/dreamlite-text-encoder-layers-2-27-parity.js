/**
 * DreamLite Transformer Layers 2-27 Numerical Parity Audit
 * V1.0.0
 *
 * Independent CPU FP32 vs saved GPU checkpoints.
 * Resumable, one layer at a time.
 * Does not modify original GPU checkpoints.
 */

(() => {
"use strict";

const VERSION = "1.0.0";
const DB_NAME = "dreamlite-layer-state-v1";
const STORE = "states";
const MODEL_PATH = "text_encoder/model.safetensors";

const HIDDEN = 2048;
const INTERMEDIATE = 6144;
const Q_HEADS = 16;
const KV_HEADS = 8;
const HEAD_DIM = 128;

const FIRST_LAYER = 2;
const LAST_LAYER = 27;

const TILE_BYTES = 8 * 1024 * 1024;
const ABS_TOL = 0.025;
const REL_TOL = 0.003;

let running = false;

const $ = id => document.getElementById(id);
const pause = () => new Promise(resolve => setTimeout(resolve, 0));

function assert(ok, message) {
    if (!ok) throw new Error(message);
}

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | LAYER 2-27 PARITY V1.0.0 | " +
        message;

    console.log(line);

    const box = $("dreamlite227ParityLog");

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

function logFinal(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | FINAL NORM PARITY V1.0.0 | " +
        message;

    console.log(line);

    const box = $("dreamliteFinalNormParityLog");

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

/* =====================================
   INDEXEDDB
===================================== */

function openDB() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, 1);

        req.onsuccess = () => resolve(req.result);

        req.onerror = () =>
            reject(req.error || new Error("IndexedDB 打开失败"));

        req.onupgradeneeded = () => {
            const db = req.result;

            if (!db.objectStoreNames.contains(STORE)) {
                db.createObjectStore(
                    STORE,
                    { keyPath: "key" }
                );
            }
        };
    });
}

async function getRecord(key) {
    const db = await openDB();

    try {
        return await new Promise((resolve, reject) => {
            const tx = db.transaction(STORE, "readonly");
            const req = tx.objectStore(STORE).get(key);

            req.onsuccess = () =>
                resolve(req.result || null);

            req.onerror = () =>
                reject(req.error);
        });
    } finally {
        db.close();
    }
}

async function putRecord(record) {
    const db = await openDB();

    try {
        await new Promise((resolve, reject) => {
            const tx = db.transaction(STORE, "readwrite");

            tx.objectStore(STORE).put(record);

            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
            tx.onabort = () => reject(tx.error);
        });
    } finally {
        db.close();
    }
}

/* =====================================
   CHECKPOINT VALIDATION
===================================== */

function validateCheckpoint(record, layer) {
    assert(
        record,
        "缺少 Layer " + layer + " GPU 检查点"
    );

    assert(
        Number(record.layerIndex) === layer,
        "检查点层号错误：" + layer
    );

    assert(
        record.hiddenStates instanceof ArrayBuffer,
        "Layer " + layer + " 数据不是 ArrayBuffer"
    );

    const seq = Number(record.sequenceLength);

    assert(
        Number.isInteger(seq) &&
        seq > 0 &&
        seq <= 16,
        "Layer " + layer + " Token 数量异常"
    );

    assert(
        Number(record.hiddenSize) === HIDDEN,
        "Layer " + layer + " Hidden Size 错误"
    );

    assert(
        record.hiddenStates.byteLength ===
        seq * HIDDEN * 4,
        "Layer " + layer + " 字节长度错误"
    );

    assert(
        Array.isArray(record.tokenIds) &&
        record.tokenIds.length === seq,
        "Layer " + layer + " Token IDs 不匹配"
    );

    const values = new Float32Array(
        record.hiddenStates.slice(0)
    );

    let nonzero = 0;

    for (const x of values) {
        assert(
            Number.isFinite(x),
            "Layer " + layer + " 检查点有 NaN/Infinity"
        );

        if (x !== 0) nonzero++;
    }

    assert(
        nonzero > 0,
        "Layer " + layer + " 检查点全零"
    );

    return {
        sequenceLength: seq,
        hiddenStates: values,
        tokenIds: record.tokenIds.slice(),
        prompt: record.prompt || ""
    };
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

    const out = new Float32Array(
        raw.byteLength / 2
    );

    const bits = new Uint32Array(out.buffer);

    for (let i = 0; i < out.length; i++) {
        bits[i] =
            view.getUint16(i * 2, true) << 16;
    }

    return out;
}

/* =====================================
   MODEL TENSORS
===================================== */

function tensorInfo(model, name, shape, optional) {
    const item = model.header[name];

    if (!item && optional) {
        return null;
    }

    assert(
        item,
        "缺少模型权重：" + name
    );

    assert(
        item.dtype === "BF16",
        "权重不是 BF16：" + name
    );

    assert(
        JSON.stringify(item.shape) ===
        JSON.stringify(shape),
        "权重 Shape 错误：" + name
    );

    const count = shape.reduce(
        (a, b) => a * b,
        1
    );

    assert(
        Array.isArray(item.data_offsets) &&
        item.data_offsets.length === 2,
        "Tensor offsets 无效：" + name
    );

    assert(
        Number(item.data_offsets[1]) -
        Number(item.data_offsets[0]) === count * 2,
        "Tensor 字节长度错误：" + name
    );

    return {
        name,
        item,
        elements: count
    };
}

async function readWeight(model, info) {
    const output = new Float32Array(
        info.elements
    );

    const tileElements = TILE_BYTES / 2;

    const start =
        Number(model.dataStart) +
        Number(info.item.data_offsets[0]);

    assert(
        Number.isSafeInteger(start) &&
        start >= 0,
        "权重起始偏移无效：" + info.name
    );

    for (
        let offset = 0;
        offset < info.elements;
        offset += tileElements
    ) {
        const length = Math.min(
            tileElements,
            info.elements - offset
        );

        const raw = await model.reader.read(
            start + offset * 2,
            length * 2
        );

        assert(
            raw && raw.byteLength === length * 2,
            "权重分块读取错误：" + info.name
        );

        output.set(
            decodeBF16(raw),
            offset
        );

        await pause();
    }

    for (const x of output) {
        assert(
            Number.isFinite(x),
            "权重包含非有限值：" + info.name
        );
    }

    log("PASS | BF16 Weight Read | " + info.name);

    return output;
}

function checkArray(name, data) {
    let nonzero = 0;

    for (const x of data) {
        assert(
            Number.isFinite(x),
            name + " 包含 NaN/Infinity"
        );

        if (x !== 0) nonzero++;
    }

    assert(
        nonzero > 0,
        name + " 全部为零"
    );
}

/* =====================================
   CPU RMS NORM
===================================== */

async function cpuRMS(
    input,
    weight,
    rows,
    dim,
    epsilon,
    label
) {
    assert(
        input.length === rows * dim &&
        weight.length === dim,
        label + " Shape 错误"
    );

    const output = new Float32Array(
        input.length
    );

    for (let row = 0; row < rows; row++) {
        const base = row * dim;

        let sum = 0;

        for (let i = 0; i < dim; i++) {
            sum = Math.fround(
                sum +
                Math.fround(
                    input[base + i] *
                    input[base + i]
                )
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

        if ((row & 31) === 0) {
            await pause();
        }
    }

    checkArray(label, output);

    return output;
}

/* =====================================
   CPU LINEAR
===================================== */

async function cpuLinear(
    input,
    weight,
    bias,
    seq,
    inDim,
    outDim,
    label
) {
    assert(
        input.length === seq * inDim,
        label + " 输入 Shape 错误"
    );

    assert(
        weight.length === inDim * outDim,
        label + " 权重 Shape 错误"
    );

    assert(
        !bias || bias.length === outDim,
        label + " Bias Shape 错误"
    );

    const output = new Float32Array(
        seq * outDim
    );

    for (let out = 0; out < outDim; out++) {
        const wb = out * inDim;

        for (let token = 0; token < seq; token++) {
            const ib = token * inDim;

            let sum = 0;

            for (let i = 0; i < inDim; i++) {
                sum = Math.fround(
                    sum +
                    Math.fround(
                        input[ib + i] *
                        weight[wb + i]
                    )
                );
            }

            output[token * outDim + out] =
                Math.fround(
                    sum + (bias ? bias[out] : 0)
                );
        }

        if ((out & 31) === 0) {
            await pause();
        }
    }

    checkArray(label, output);

    return output;
}

/* =====================================
   CPU TEXT ROPE
===================================== */

async function cpuRoPE(
    input,
    seq,
    heads,
    theta,
    label
) {
    const output = new Float32Array(
        input.length
    );

    const half = HEAD_DIM / 2;

    for (let token = 0; token < seq; token++) {
        for (let head = 0; head < heads; head++) {
            const base =
                (token * heads + head) * HEAD_DIM;

            for (let i = 0; i < half; i++) {
                const inv =
                    1 / Math.pow(
                        theta,
                        (2 * i) / HEAD_DIM
                    );

                const angle = token * inv;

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

        await pause();
    }

    checkArray(label, output);

    return output;
}

/* =====================================
   CPU CAUSAL GQA
===================================== */

async function cpuGQA(q, k, v, seq) {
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
                    const vb =
                        (t * KV_HEADS + kvHead) * HEAD_DIM;

                    value +=
                        scores[t] /
                        denominator *
                        v[vb + d];
                }

                output[outBase + d] =
                    Math.fround(value);
            }
        }

        await pause();
    }

    checkArray("CPU Causal GQA", output);

    return output;
}

/* =====================================
   CPU RESIDUAL
===================================== */

async function cpuAdd(a, b, label) {
    assert(
        a.length === b.length,
        label + " Shape 不匹配"
    );

    const out = new Float32Array(a.length);

    for (let i = 0; i < a.length; i++) {
        out[i] = Math.fround(a[i] + b[i]);

        if ((i & 65535) === 0) {
            await pause();
        }
    }

    checkArray(label, out);

    return out;
}

/* =====================================
   CPU SWIGLU
===================================== */

async function cpuSwiGLU(gate, up) {
    assert(
        gate.length === up.length,
        "SwiGLU Shape 不匹配"
    );

    const out = new Float32Array(gate.length);

    for (let i = 0; i < gate.length; i++) {
        const g = gate[i];

        out[i] = Math.fround(
            (g / (1 + Math.exp(-g))) * up[i]
        );

        if ((i & 65535) === 0) {
            await pause();
        }
    }

    checkArray("CPU SwiGLU", out);

    return out;
}

/* =====================================
   NUMERICAL COMPARISON
===================================== */

async function compare(gpu, cpu) {
    assert(
        gpu.length === cpu.length,
        "GPU/CPU 输出长度不匹配"
    );

    let maxAbs = 0;
    let maxRel = 0;
    let sumSquare = 0;
    let pass = 0;
    let fail = 0;

    const errors = new Float32Array(gpu.length);

    for (let i = 0; i < gpu.length; i++) {
        const a = gpu[i];
        const b = cpu[i];

        assert(
            Number.isFinite(a) &&
            Number.isFinite(b),
            "GPU/CPU 输出含非有限值"
        );

        const abs = Math.abs(a - b);

        const rel =
            abs / Math.max(Math.abs(b), 1e-6);

        if (abs > maxAbs) maxAbs = abs;
        if (rel > maxRel) maxRel = rel;

        sumSquare += abs * abs;
        errors[i] = abs;

        if (abs <= ABS_TOL + REL_TOL * Math.abs(b)) {
            pass++;
        } else {
            fail++;
        }

        if ((i & 131071) === 0) {
            await pause();
        }
    }

    errors.sort();

    const result = {
        elements: gpu.length,
        passCount: pass,
        failCount: fail,
        maxAbs,
        maxRel,
        rmse: Math.sqrt(sumSquare / gpu.length),
        p99: errors[
            Math.min(
                errors.length - 1,
                Math.floor(errors.length * 0.99)
            )
        ],
        absTolerance: ABS_TOL,
        relativeTolerance: REL_TOL,
        passed: fail === 0
    };

    log(
        "PARITY | Elements=" + result.elements +
        " | PASS=" + pass +
        " | FAIL=" + fail +
        " | MaxAbs=" + maxAbs +
        " | MaxRel=" + maxRel +
        " | RMSE=" + result.rmse +
        " | P99=" + result.p99
    );

    return result;
}

/* =====================================
   CONFIG
===================================== */

async function readConfig(runtime) {
    const file = runtime.findFile(
        "text_encoder/config.json"
    );

    assert(file, "找不到 text_encoder/config.json");

    const size = Number(
        file.actualSize ||
        file.expectedSize ||
        file.size ||
        0
    );

    assert(
        size > 0 && size < 5 * 1024 * 1024,
        "Config 文件大小异常"
    );

    const bytes = await runtime.getReader(file).read(0, size);

    const root = JSON.parse(
        new TextDecoder("utf-8").decode(bytes)
    );

    const config = root.text_config || root;

    assert(Number(config.hidden_size) === HIDDEN, "hidden_size 错误");
    assert(Number(config.intermediate_size) === INTERMEDIATE, "intermediate_size 错误");
    assert(Number(config.num_hidden_layers) === 28, "num_hidden_layers 错误");
    assert(Number(config.num_attention_heads) === Q_HEADS, "Q Heads 错误");
    assert(Number(config.num_key_value_heads) === KV_HEADS, "KV Heads 错误");

    return {
        epsilon: Number(config.rms_norm_eps || 1e-6),
        theta: Number(config.rope_theta || 5000000)
    };
}

/* =====================================
   LAYER TENSOR MAP
===================================== */

function buildNames(layer, model) {
    const p =
        "model.language_model.layers." +
        layer + ".";

    const a = p + "self_attn.";

    const definitions = {
        inputNorm: [p + "input_layernorm.weight", [HIDDEN]],
        q: [a + "q_proj.weight", [HIDDEN, HIDDEN]],
        k: [a + "k_proj.weight", [1024, HIDDEN]],
        v: [a + "v_proj.weight", [1024, HIDDEN]],
        qNorm: [a + "q_norm.weight", [HEAD_DIM]],
        kNorm: [a + "k_norm.weight", [HEAD_DIM]],
        o: [a + "o_proj.weight", [HIDDEN, HIDDEN]],
        postNorm: [p + "post_attention_layernorm.weight", [HIDDEN]],
        gate: [p + "mlp.gate_proj.weight", [INTERMEDIATE, HIDDEN]],
        up: [p + "mlp.up_proj.weight", [INTERMEDIATE, HIDDEN]],
        down: [p + "mlp.down_proj.weight", [HIDDEN, INTERMEDIATE]]
    };

    const tensors = {};

    for (const key of Object.keys(definitions)) {
        tensors[key] = tensorInfo(
            model,
            definitions[key][0],
            definitions[key][1],
            false
        );
    }

    const biasDefs = {
        qBias: [a + "q_proj.bias", [HIDDEN]],
        kBias: [a + "k_proj.bias", [1024]],
        vBias: [a + "v_proj.bias", [1024]],
        oBias: [a + "o_proj.bias", [HIDDEN]]
    };

    for (const key of Object.keys(biasDefs)) {
        tensors[key] = tensorInfo(
            model,
            biasDefs[key][0],
            biasDefs[key][1],
            true
        );
    }

    return tensors;
}

async function maybeRead(model, info, length) {
    if (!info) return null;

    const value = await readWeight(model, info);

    assert(
        value.length === length,
        "Bias 长度错误：" + info.name
    );

    return value;
}

/* =====================================
   COMPLETE CPU TRANSFORMER LAYER
===================================== */

async function cpuLayer(
    layer,
    input,
    seq,
    settings,
    model
) {
    const t = buildNames(layer, model);

    const read = key =>
        readWeight(model, t[key]);

    const readBias = (key, len) =>
        maybeRead(model, t[key], len);

    const prefix = "CPU Layer " + layer + " ";

    log(
        "========== " + prefix +
        "FORWARD START =========="
    );

    let w = await read("inputNorm");

    const normalized = await cpuRMS(
        input,
        w,
        seq,
        HIDDEN,
        settings.epsilon,
        prefix + "Input RMSNorm"
    );

    w = null;

    w = await read("q");

    let b = await readBias("qBias", HIDDEN);

    const q = await cpuLinear(
        normalized,
        w,
        b,
        seq,
        HIDDEN,
        HIDDEN,
        prefix + "Q Projection"
    );

    w = null;
    b = null;

    w = await read("k");

    b = await readBias("kBias", 1024);

    const k = await cpuLinear(
        normalized,
        w,
        b,
        seq,
        HIDDEN,
        1024,
        prefix + "K Projection"
    );

    w = null;
    b = null;

    w = await read("v");

    b = await readBias("vBias", 1024);

    const v = await cpuLinear(
        normalized,
        w,
        b,
        seq,
        HIDDEN,
        1024,
        prefix + "V Projection"
    );

    w = null;
    b = null;

    w = await read("qNorm");

    const qn = await cpuRMS(
        q,
        w,
        seq * Q_HEADS,
        HEAD_DIM,
        settings.epsilon,
        prefix + "Q RMSNorm"
    );

    w = null;

    w = await read("kNorm");

    const kn = await cpuRMS(
        k,
        w,
        seq * KV_HEADS,
        HEAD_DIM,
        settings.epsilon,
        prefix + "K RMSNorm"
    );

    w = null;

    const qr = await cpuRoPE(
        qn,
        seq,
        Q_HEADS,
        settings.theta,
        prefix + "Q RoPE"
    );

    const kr = await cpuRoPE(
        kn,
        seq,
        KV_HEADS,
        settings.theta,
        prefix + "K RoPE"
    );

    const attn = await cpuGQA(
        qr,
        kr,
        v,
        seq
    );

    w = await read("o");

    b = await readBias("oBias", HIDDEN);

    const projected = await cpuLinear(
        attn,
        w,
        b,
        seq,
        HIDDEN,
        HIDDEN,
        prefix + "O Projection"
    );

    w = null;
    b = null;

    const attentionResidual = await cpuAdd(
        projected,
        input,
        prefix + "Attention Residual"
    );

    w = await read("postNorm");

    const post = await cpuRMS(
        attentionResidual,
        w,
        seq,
        HIDDEN,
        settings.epsilon,
        prefix + "Post Attention RMSNorm"
    );

    w = null;

    w = await read("gate");

    const gate = await cpuLinear(
        post,
        w,
        null,
        seq,
        HIDDEN,
        INTERMEDIATE,
        prefix + "MLP Gate"
    );

    w = null;

    w = await read("up");

    const up = await cpuLinear(
        post,
        w,
        null,
        seq,
        HIDDEN,
        INTERMEDIATE,
        prefix + "MLP Up"
    );

    w = null;

    const activated = await cpuSwiGLU(
        gate,
        up
    );

    w = await read("down");

    const down = await cpuLinear(
        activated,
        w,
        null,
        seq,
        INTERMEDIATE,
        HIDDEN,
        prefix + "MLP Down"
    );

    w = null;

    const output = await cpuAdd(
        down,
        attentionResidual,
        prefix + "MLP Residual"
    );

    log(
        "PASS | " + prefix +
        "CPU Reference Forward"
    );

    return output;
}

/* =====================================
   LAYER 2-27 AUDIT
===================================== */

async function runLayers() {
    assert(
        !running,
        "Layer 2-27 Parity Audit 正在运行"
    );

    running = true;

    const button = $("dreamlite227ParityRun");

    if (button) button.disabled = true;

    const box = $("dreamlite227ParityLog");

    if (box) box.textContent = "";

    const report = {
        version: VERSION,
        success: false,
        checkedLayers: [],
        failedLayer: null,
        numericalParityVerified: false
    };

    try {
        log(
            "========== LAYER 2-27 NUMERICAL PARITY START =========="
        );

        const runtime =
            window.DreamLiteLocal &&
            window.DreamLiteLocal.runtime;

        assert(
            runtime &&
            runtime.status === "ready" &&
            runtime.device,
            "现有 Runtime/GPU 未就绪"
        );

        log("PASS | Reuse Existing Runtime / GPU");

        const settings = await readConfig(runtime);

        assert(
            settings.epsilon > 0 &&
            settings.theta > 0,
            "Config 参数无效"
        );

        log("PASS | Text Encoder Config");

        const model = await runtime.readHeader(
            MODEL_PATH
        );

        assert(
            model &&
            model.header &&
            model.tensorCount === 625,
            "Safetensors Header 错误"
        );

        log("PASS | Safetensors Header | 625 tensors");

        const first = validateCheckpoint(
            await getRecord("layer-1"),
            1
        );

        const seq = first.sequenceLength;
        const tokenIds = JSON.stringify(first.tokenIds);

        let startLayer = FIRST_LAYER;

        for (
            let layer = FIRST_LAYER;
            layer <= LAST_LAYER;
            layer++
        ) {
            const audit = await getRecord(
                "parity-" + layer
            );

            if (
                !audit ||
                audit.version !== VERSION ||
                audit.status !== "PASS"
            ) {
                startLayer = layer;
                break;
            }

            startLayer = layer + 1;
        }

        log(
            "INFO | Resume from Layer " +
            startLayer
        );

        for (
            let layer = FIRST_LAYER;
            layer <= LAST_LAYER;
            layer++
        ) {
            const prevRecord = await getRecord(
                "layer-" + (layer - 1)
            );

            const gpuRecord = await getRecord(
                "layer-" + layer
            );

            const prev = validateCheckpoint(
                prevRecord,
                layer - 1
            );

            const current = validateCheckpoint(
                gpuRecord,
                layer
            );

            assert(
                prev.sequenceLength === seq &&
                current.sequenceLength === seq,
                "Layer " + layer + " Token 数量不一致"
            );

            assert(
                JSON.stringify(prev.tokenIds) === tokenIds &&
                JSON.stringify(current.tokenIds) === tokenIds,
                "Layer " + layer + " Token IDs 不一致"
            );

            const existing = await getRecord(
                "parity-" + layer
            );

            if (
                layer < startLayer &&
                existing &&
                existing.status === "PASS" &&
                existing.version === VERSION
            ) {
                log(
                    "SKIP | Layer " + layer +
                    " 已有本版本 PASS 记录"
                );

                report.checkedLayers.push(layer);
                continue;
            }

            report.currentLayer = layer;

            log(
                "========== AUDIT LAYER " +
                layer + " / 27 =========="
            );

            log(
                "PASS | GPU Checkpoint Input [" +
                seq + ",2048]"
            );

            log(
                "PASS | GPU Checkpoint Output [" +
                seq + ",2048]"
            );

            const cpuOutput = await cpuLayer(
                layer,
                prev.hiddenStates,
                seq,
                settings,
                model
            );

            const parity = await compare(
                current.hiddenStates,
                cpuOutput
            );

            const auditRecord = {
                key: "parity-" + layer,
                version: VERSION,
                layerIndex: layer,
                sequenceLength: seq,
                tokenIds: prev.tokenIds.slice(),
                status: parity.passed ? "PASS" : "FAIL",
                parity,
                checkedAt: new Date().toISOString(),
                inputSource:
                    "saved-gpu-checkpoint-layer-" +
                    (layer - 1),
                outputSource:
                    "saved-gpu-checkpoint-layer-" +
                    layer,
                method:
                    "independent CPU FP32 per-layer reference"
            };

            await putRecord(auditRecord);

            if (!parity.passed) {
                report.failedLayer = layer;
                report.error =
                    "Layer " + layer +
                    " CPU/GPU 数值一致性失败";

                log(
                    "FAIL | Layer " +
                    layer +
                    " Numerical Parity"
                );

                break;
            }

            report.checkedLayers.push(layer);

            log(
                "PASS | Layer " +
                layer +
                " Numerical Parity"
            );

            await pause();
        }

        report.success =
            report.failedLayer === null &&
            report.checkedLayers.length === 26;

        report.numericalParityVerified =
            report.success;

        log("========== LAYER 2-27 PARITY SUMMARY ==========");

        log(
            "CHECKED LAYERS | " +
            report.checkedLayers.length +
            " / 26"
        );

        log(
            "NUMERICAL PARITY | " +
            (report.success ? "PASS" : "INCOMPLETE / FAIL")
        );

        log(
            "NOTE | 每层使用已保存的上一层 GPU 检查点作为输入，验证该层 CPU/GPU 算子一致性；不等同于从 Layer 1 起独立 CPU 端到端传播。"
        );

        window.DreamLiteLayer227ParityReport = report;

        return report;

    } catch (error) {
        report.error =
            error.message || String(error);

        report.failedLayer =
            report.currentLayer || report.failedLayer;

        log("FATAL | " + report.error);

        console.error(
            "[DreamLite Layer 2-27 Parity]",
            error
        );

        window.DreamLiteLayer227ParityReport = report;

        return report;

    } finally {
        running = false;

        if (button) button.disabled = false;
    }
}

/* =====================================
   FINAL NORM CPU/GPU AUDIT
===================================== */

async function runFinalNormAudit() {
    assert(
        !running,
        "Parity Audit 正在运行"
    );

    running = true;

    const button = $("dreamliteFinalNormParityRun");

    if (button) button.disabled = true;

    const box = $("dreamliteFinalNormParityLog");

    if (box) box.textContent = "";

    const report = {
        version: VERSION,
        success: false,
        numericalParityVerified: false
    };

    try {
        logFinal(
            "========== FINAL NORM CPU/GPU PARITY START =========="
        );

        const runtime =
            window.DreamLiteLocal &&
            window.DreamLiteLocal.runtime;

        assert(
            runtime &&
            runtime.status === "ready" &&
            runtime.device,
            "Runtime/GPU 未就绪"
        );

        const source = validateCheckpoint(
            await getRecord("layer-27"),
            27
        );

        const finalRecord = await getRecord(
            "text-final"
        );

        assert(
            finalRecord &&
            finalRecord.hiddenStates instanceof ArrayBuffer,
            "缺少 text-final GPU 输出；请先运行现有 Final Norm GPU 按钮"
        );

        assert(
            Number(finalRecord.sequenceLength) ===
            source.sequenceLength,
            "Final Norm Token 数量不匹配"
        );

        const gpu = new Float32Array(
            finalRecord.hiddenStates.slice(0)
        );

        assert(
            gpu.length === source.hiddenStates.length,
            "Final Norm GPU 输出长度不匹配"
        );

        const file = runtime.findFile(
            "text_encoder/config.json"
        );

        assert(file, "缺少 config.json");

        const size = Number(
            file.actualSize ||
            file.expectedSize ||
            file.size ||
            0
        );

        const configRoot = JSON.parse(
            new TextDecoder("utf-8").decode(
                await runtime.getReader(file).read(0, size)
            )
        );

        const config =
            configRoot.text_config || configRoot;

        const epsilon = Number(
            config.rms_norm_eps || 1e-6
        );

        const model = await runtime.readHeader(
            MODEL_PATH
        );

        assert(
            model && model.tensorCount === 625,
            "Safetensors Header 错误"
        );

        const candidates = [
            "model.language_model.norm.weight",
            "model.language_model.final_layernorm.weight",
            "model.language_model.final_layer_norm.weight",
            "model.language_model.model.norm.weight"
        ];

        let info = null;

        for (const name of candidates) {
            if (model.header[name]) {
                info = tensorInfo(
                    model,
                    name,
                    [HIDDEN],
                    false
                );

                break;
            }
        }

        assert(
            info,
            "找不到 Final Norm 权重"
        );

        const weight = await readWeight(
            model,
            info
        );

        const cpu = await cpuRMS(
            source.hiddenStates,
            weight,
            source.sequenceLength,
            HIDDEN,
            epsilon,
            "CPU Final Norm"
        );

        const parity = await compare(
            gpu,
            cpu
        );

        report.finalNormTensor = info.name;
        report.parity = parity;
        report.success = parity.passed;
        report.numericalParityVerified = parity.passed;
        report.sequenceLength = source.sequenceLength;
        report.outputShape = [source.sequenceLength, HIDDEN];

        logFinal(
            "FINAL NORM GPU/CPU PARITY | " +
            (parity.passed ? "PASS" : "FAIL")
        );

        logFinal(
            "FINAL NORM NUMERICAL VERIFICATION | " +
            (parity.passed ? "PASS" : "FAIL")
        );

        window.DreamLiteFinalNormParityReport = report;

        return report;

    } catch (error) {
        report.error =
            error.message || String(error);

        logFinal("FATAL | " + report.error);

        window.DreamLiteFinalNormParityReport = report;

        return report;

    } finally {
        running = false;

        if (button) button.disabled = false;
    }
}

/* =====================================
   UI
===================================== */

function install() {
    const target = $("tab-image");

    if (!target) return false;

    if (!$("dreamlite227ParityCard")) {
        const card = document.createElement("section");

        card.id = "dreamlite227ParityCard";
        card.className = "card";

        card.innerHTML =
            '<h3 style="color:#93c5fd">DreamLite Layer 2–27 全层数值一致性审计 V' +
            VERSION + '</h3>' +

            '<p class="hint">' +
            '逐层读取已保存的 GPU 检查点和真实 BF16 权重，' +
            '执行独立 CPU FP32 参考计算并比较。' +
            '支持中断后从未完成层恢复。' +
            '不重新导入模型，不修改原始 Layer 检查点。' +
            '</p>' +

            '<button id="dreamlite227ParityRun" type="button" style="width:100%;background:#1d4ed8">' +
            '① 执行 Layer 2–27 数值审计' +
            '</button>' +

            '<pre id="dreamlite227ParityLog" style="white-space:pre-wrap;overflow-wrap:anywhere;background:#080d18;color:#d1d5db;padding:10px;border-radius:10px;max-height:560px;overflow:auto;font-size:11px;line-height:1.55">' +
            '等待 Layer 2–27 数值审计……' +
            '</pre>';

        target.appendChild(card);

        $("dreamlite227ParityRun").addEventListener(
            "click",
            runLayers
        );
    }

    if (!$("dreamliteFinalNormParityCard")) {
        const card = document.createElement("section");

        card.id = "dreamliteFinalNormParityCard";
        card.className = "card";

        card.innerHTML =
            '<h3 style="color:#c4b5fd">DreamLite Final Norm CPU/GPU 审计 V' +
            VERSION + '</h3>' +

            '<p class="hint">' +
            '先运行现有 Final Norm GPU 按钮，生成 text-final 检查点；' +
            '再执行本项独立 CPU/GPU 数值比较。' +
            '</p>' +

            '<button id="dreamliteFinalNormParityRun" type="button" style="width:100%;background:#6d28d9">' +
            '② 执行 Final Norm 数值审计' +
            '</button>' +

            '<pre id="dreamliteFinalNormParityLog" style="white-space:pre-wrap;overflow-wrap:anywhere;background:#080d18;color:#d1d5db;padding:10px;border-radius:10px;max-height:420px;overflow:auto;font-size:11px;line-height:1.55">' +
            '等待 Final Norm 数值审计……' +
            '</pre>';

        target.appendChild(card);

        $("dreamliteFinalNormParityRun").addEventListener(
            "click",
            async () => {
                try {
                    await runFinalNormAudit();
                } catch (_) {}
            }
        );
    }

    return true;
}

/* =====================================
   BOOT
===================================== */

function boot() {
    if (install()) return;

    const observer = new MutationObserver(() => {
        if (install()) observer.disconnect();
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

/* =====================================
   PUBLIC API
===================================== */

window.DreamLiteLayer227ParityAudit = {
    version: VERSION,
    run: runLayers,
    runFinalNorm: runFinalNormAudit,
    install
};

})();
