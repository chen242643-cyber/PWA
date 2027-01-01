/**
 * DreamLite Transformer Layer Runner 2-27
 * Version 1.0.2 + GQA INPUT / CPU REFERENCE / GPU RETRY
 *
 * K RMSNorm diagnostics retained.
 * MLP residual inputs / CPU reference / GPU output diagnostics added.
 * One GPU retry on all-zero residual readback.
 * CPU is diagnostic only; never accepted as GPU output.
 */

(() => {
"use strict";

const VERSION = "1.0.2";
const FIRST_LAYER = 2;
const LAST_LAYER = 27;

const DB_NAME = "dreamlite-layer-state-v1";
const STORE_NAME = "states";

const HIDDEN = 2048;
const INTERMEDIATE = 6144;
const MAX_TOKENS = 16;

let running = false;
let stopRequested = false;

const $ = id => document.getElementById(id);

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function waitFrame() {
    return new Promise(resolve => setTimeout(resolve, 0));
}

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | DREAMLITE LAYER 2-27 | " +
        message;

    console.log(line);

    const box = $("dreamlite227RunnerLog");

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

/* =====================================
   SAFE READ-ONLY ARRAY DIAGNOSTICS
===================================== */

function logArrayStats(name, data) {
    assert(
        data instanceof Float32Array,
        name + " 诊断输入不是 Float32Array"
    );

    let invalid = 0;
    let nonZero = 0;
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;

    for (let i = 0; i < data.length; i++) {
        const value = data[i];

        if (!Number.isFinite(value)) {
            invalid++;
            continue;
        }

        if (value !== 0) nonZero++;
        if (value < min) min = value;
        if (value > max) max = value;

        sum += value;
    }

    const valid = data.length - invalid;

    log(
        "DIAG | " + name +
        " | length=" + data.length +
        " | invalid=" + invalid +
        " | nonZero=" + nonZero +
        " | min=" + min +
        " | max=" + max +
        " | mean=" + (valid ? sum / valid : NaN)
    );

    assert(
        invalid === 0,
        name + " 含 NaN / Infinity"
    );

    return {
        length: data.length,
        invalid,
        nonZero,
        min,
        max,
        mean: valid ? sum / valid : NaN
    };
}

/* =====================================
   CPU CAUSAL GQA REFERENCE
   DIAGNOSTIC ONLY
===================================== */

function computeCpuGQA(q, k, v, seq) {
    const Q_HEADS = 16;
    const KV_HEADS = 8;
    const HEAD_DIM = 128;
    const GROUPS = Q_HEADS / KV_HEADS;

    const expectedQ = seq * Q_HEADS * HEAD_DIM;
    const expectedKV = seq * KV_HEADS * HEAD_DIM;

    if (
        !(q instanceof Float32Array) ||
        !(k instanceof Float32Array) ||
        !(v instanceof Float32Array)
    ) {
        throw new Error("GQA Q/K/V 输入类型错误");
    }

    if (
        q.length !== expectedQ ||
        k.length !== expectedKV ||
        v.length !== expectedKV
    ) {
        throw new Error(
            "GQA Q/K/V 输入长度错误 | q=" +
            q.length +
            " k=" + k.length +
            " v=" + v.length
        );
    }

    const output = new Float32Array(seq * HIDDEN);
    const scale = 1 / Math.sqrt(HEAD_DIM);

    for (let token = 0; token < seq; token++) {
        for (let qHead = 0; qHead < Q_HEADS; qHead++) {
            const kvHead = Math.floor(qHead / GROUPS);

            const qBase =
                (token * Q_HEADS + qHead) * HEAD_DIM;

            const scores = new Float64Array(token + 1);

            let maximum = -Infinity;

            for (let t = 0; t <= token; t++) {
                const kBase =
                    (t * KV_HEADS + kvHead) * HEAD_DIM;

                let score = 0;

                for (let d = 0; d < HEAD_DIM; d++) {
                    score +=
                        q[qBase + d] *
                        k[kBase + d];
                }

                score *= scale;

                scores[t] = score;

                if (score > maximum) {
                    maximum = score;
                }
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
                        (scores[t] / denominator) *
                        v[vBase + d];
                }

                output[outBase + d] = value;
            }
        }
    }

    return output;
}

function compareGQA(cpu, gpu, name) {
    if (cpu.length !== gpu.length) {
        throw new Error(
            name + " CPU/GPU Shape 不一致"
        );
    }

    let maxAbsDiff = 0;
    let sumSquares = 0;

    for (let i = 0; i < cpu.length; i++) {
        const diff = Math.abs(cpu[i] - gpu[i]);

        if (diff > maxAbsDiff) {
            maxAbsDiff = diff;
        }

        sumSquares += diff * diff;
    }

    const rmse = Math.sqrt(
        sumSquares / cpu.length
    );

    log(
        "DIAG | " + name +
        " CPU/GPU | maxAbsDiff=" +
        maxAbsDiff +
        " | RMSE=" +
        rmse
    );

    return {
        maxAbsDiff,
        rmse
    };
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
            reject(
                request.error ||
                new Error("IndexedDB 打开失败")
            );
        };

        request.onupgradeneeded = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(
                    STORE_NAME,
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
            const tx = db.transaction(
                [STORE_NAME],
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

async function putRecord(record) {
    const db = await openDB();

    try {
        await new Promise((resolve, reject) => {
            const tx = db.transaction(
                [STORE_NAME],
                "readwrite"
            );

            tx.objectStore(STORE_NAME).put(record);

            tx.oncomplete = resolve;

            tx.onerror = () => {
                reject(
                    tx.error ||
                    new Error("检查点保存失败")
                );
            };

            tx.onabort = () => {
                reject(
                    tx.error ||
                    new Error("检查点保存事务中止")
                );
            };
        });
    } finally {
        db.close();
    }
}

async function deleteFromLayer(layerIndex) {
    const db = await openDB();

    try {
        await new Promise((resolve, reject) => {
            const tx = db.transaction(
                [STORE_NAME],
                "readwrite"
            );

            const store = tx.objectStore(STORE_NAME);

            for (
                let i = layerIndex;
                i <= LAST_LAYER;
                i++
            ) {
                store.delete("layer-" + i);
            }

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

/* =====================================
   CHECKPOINT VALIDATION
===================================== */

function validateCheckpoint(record, expectedLayer) {
    assert(
        record,
        "缺少 Layer " + expectedLayer + " 检查点"
    );

    assert(
        Number(record.layerIndex) === expectedLayer,
        "检查点层号错误"
    );

    assert(
        record.hiddenStates instanceof ArrayBuffer,
        "Hidden States 必须是 ArrayBuffer"
    );

    assert(
        Number(record.hiddenSize) === HIDDEN,
        "Hidden Size 错误"
    );

    const seq = Number(record.sequenceLength);

    assert(
        Number.isInteger(seq) &&
        seq > 0 &&
        seq <= MAX_TOKENS,
        "Token 数量必须在 1–16"
    );

    assert(
        record.hiddenStates.byteLength ===
        seq * HIDDEN * 4,
        "检查点字节长度错误"
    );

    assert(
        Array.isArray(record.tokenIds) &&
        record.tokenIds.length === seq,
        "Token IDs 数量不匹配"
    );

    if (Array.isArray(record.outputShape)) {
        assert(
            record.outputShape[0] === seq &&
            record.outputShape[1] === HIDDEN,
            "Output Shape 错误"
        );
    }

    const values = new Float32Array(
        record.hiddenStates
    );

    let nonZero = 0;

    for (let i = 0; i < values.length; i++) {
        assert(
            Number.isFinite(values[i]),
            "检查点包含 NaN 或 Infinity"
        );

        if (values[i] !== 0) nonZero++;
    }

    assert(
        nonZero > 0,
        "检查点输出全部为零"
    );

    return {
        sequenceLength: seq,
        hiddenStates: values,
        tokenIds: record.tokenIds.slice(),
        prompt: record.prompt || "",
        ropeType: record.ropeType ||
            "Text-only Split-Half"
    };
}

/* =====================================
   CONTINUOUS CHECKPOINT CHAIN
===================================== */

async function inspectCheckpointChain() {
    const firstRecord = await getRecord("layer-1");

    const first = validateCheckpoint(
        firstRecord,
        1
    );

    let highest = 1;
    let previous = first;

    for (
        let layer = FIRST_LAYER;
        layer <= LAST_LAYER;
        layer++
    ) {
        const record = await getRecord(
            "layer-" + layer
        );

        if (!record) {
            log(
                "INFO | Layer " +
                layer +
                " 检查点不存在"
            );

            break;
        }

        try {
            const current = validateCheckpoint(
                record,
                layer
            );

            assert(
                current.sequenceLength ===
                first.sequenceLength,
                "Token 数量与 Layer 1 不一致"
            );

            assert(
                JSON.stringify(current.tokenIds) ===
                JSON.stringify(first.tokenIds),
                "Token IDs 与 Layer 1 不一致"
            );

            highest = layer;
            previous = current;

        } catch (error) {
            log(
                "WARN | Layer " +
                layer +
                " 检查点损坏：" +
                error.message
            );

            await deleteFromLayer(layer);

            log(
                "PASS | 已清理该层及后续旧检查点"
            );

            break;
        }
    }

    if (highest < LAST_LAYER) {
        const nextRecord = await getRecord(
            "layer-" + (highest + 1)
        );

        if (!nextRecord) {
            let staleFound = false;

            for (
                let i = highest + 2;
                i <= LAST_LAYER;
                i++
            ) {
                if (await getRecord("layer-" + i)) {
                    staleFound = true;
                    break;
                }
            }

            if (staleFound) {
                await deleteFromLayer(highest + 1);

                log(
                    "PASS | 已清理不连续的旧检查点"
                );
            }
        }
    }

    return {
        first,
        highest,
        previous
    };
}

/* =====================================
   REAL MODEL TENSOR MAP
===================================== */

function buildTensorMap(model, layer, kernel) {
    const prefix =
        "model.language_model.layers." +
        layer +
        ".";

    const attention =
        prefix + "self_attn.";

    const required = [
        [prefix + "input_layernorm.weight", [HIDDEN]],

        [attention + "q_proj.weight", [HIDDEN, HIDDEN]],

        [attention + "k_proj.weight", [1024, HIDDEN]],

        [attention + "v_proj.weight", [1024, HIDDEN]],

        [attention + "q_norm.weight", [128]],

        [attention + "k_norm.weight", [128]],

        [attention + "o_proj.weight", [HIDDEN, HIDDEN]],

        [prefix + "post_attention_layernorm.weight", [HIDDEN]],

        [prefix + "mlp.gate_proj.weight", [INTERMEDIATE, HIDDEN]],

        [prefix + "mlp.up_proj.weight", [INTERMEDIATE, HIDDEN]],

        [prefix + "mlp.down_proj.weight", [HIDDEN, INTERMEDIATE]]
    ];

    const tensors = {};

    for (const [name, shape] of required) {
        tensors[name] = kernel.tensorInfo(
            model,
            name,
            shape
        );
    }

    const optional = [
        [attention + "q_proj.bias", [HIDDEN]],
        [attention + "k_proj.bias", [1024]],
        [attention + "v_proj.bias", [1024]],
        [attention + "o_proj.bias", [HIDDEN]]
    ];

    for (const [name, shape] of optional) {
        tensors[name] = kernel.tensorInfo(
            model,
            name,
            shape,
            true
        );
    }

    return {
        prefix,
        attention,
        tensors
    };
}

/* =====================================
   SINGLE TRANSFORMER LAYER
===================================== */

async function executeLayer(
    layer,
    input,
    settings,
    model,
    kernel
) {
    const seq = input.sequenceLength;

    const residualInput = input.hiddenStates;

    const device =
        window.DreamLiteLocal.runtime.device;

    const {
        prefix,
        attention,
        tensors
    } = buildTensorMap(
        model,
        layer,
        kernel
    );

    const label = "Layer " + layer + " ";

    const read = async name => {
        return kernel.readTensor(
            model,
            tensors[name]
        );
    };

    const readBias = async (name, size) => {
        return kernel.readOptionalBias(
            model,
            tensors[name],
            size
        );
    };

    log("========== " + label + "START ==========");

    log(
        "PASS | Previous Hidden States | [" +
        seq +
        ",2048]"
    );

    /* 1. Input RMSNorm */

    let weight = await read(
        prefix + "input_layernorm.weight"
    );

    const normalized = await kernel.runRMS(
        device,
        residualInput,
        weight,
        seq,
        HIDDEN,
        settings.epsilon,
        label + "Input RMSNorm"
    );

    weight = null;

    /* 2. Q Projection */

    weight = await read(
        attention + "q_proj.weight"
    );

    let bias = await readBias(
        attention + "q_proj.bias",
        HIDDEN
    );

    const q = await kernel.runLinear(
        device,
        normalized,
        weight,
        bias,
        seq,
        HIDDEN,
        HIDDEN,
        label + "Q Projection"
    );

    weight = null;
    bias = null;

    /* 3. K Projection */

    weight = await read(
        attention + "k_proj.weight"
    );

    bias = await readBias(
        attention + "k_proj.bias",
        1024
    );

    const k = await kernel.runLinear(
        device,
        normalized,
        weight,
        bias,
        seq,
        HIDDEN,
        1024,
        label + "K Projection"
    );

    weight = null;
    bias = null;

    /* 4. V Projection */

    weight = await read(
        attention + "v_proj.weight"
    );

    bias = await readBias(
        attention + "v_proj.bias",
        1024
    );

    const v = await kernel.runLinear(
        device,
        normalized,
        weight,
        bias,
        seq,
        HIDDEN,
        1024,
        label + "V Projection"
    );

    weight = null;
    bias = null;

    /* 5. Q RMSNorm */

    weight = await read(
        attention + "q_norm.weight"
    );

    const qNorm = await kernel.runRMS(
        device,
        q,
        weight,
        seq * 16,
        128,
        settings.epsilon,
        label + "Q RMSNorm"
    );

    weight = null;

    /* 6. K RMSNorm - DIAGNOSTIC */

    weight = await read(
        attention + "k_norm.weight"
    );

    logArrayStats(
        label + "K RMSNorm Input (K Projection)",
        k
    );

    logArrayStats(
        label + "K RMSNorm Weight",
        weight
    );

    assert(
        k.length === seq * 8 * 128,
        label + "K RMSNorm Input Shape 错误"
    );

    assert(
        weight.length === 128,
        label + "K RMSNorm Weight Shape 错误"
    );

    const kNorm = await kernel.runRMS(
        device,
        k,
        weight,
        seq * 8,
        128,
        settings.epsilon,
        label + "K RMSNorm"
    );

    logArrayStats(
        label + "K RMSNorm GPU Output",
        kNorm
    );

    weight = null;

    /* 7. Text RoPE */

    const qRope = await kernel.runRoPE(
        device,
        qNorm,
        seq,
        16,
        settings.theta,
        label + "Q Text RoPE"
    );

    const kRope = await kernel.runRoPE(
        device,
        kNorm,
        seq,
        8,
        settings.theta,
        label + "K Text RoPE"
    );

    /* 8. Causal GQA - INPUT / CPU REFERENCE / GPU DIAGNOSTIC */

    log(
        "INFO | " + label +
        "Causal GQA | seq=" + seq +
        " | qHeads=16 | kvHeads=8 | headDim=128"
    );

    logArrayStats(
        label + "GQA Q Text RoPE",
        qRope
    );

    logArrayStats(
        label + "GQA K Text RoPE",
        kRope
    );

    logArrayStats(
        label + "GQA V Projection",
        v
    );

    const cpuGQAOutput = computeCpuGQA(
        qRope,
        kRope,
        v,
        seq
    );

    logArrayStats(
        label + "GQA CPU Reference Output",
        cpuGQAOutput
    );

    let attentionOutput;

    try {
        attentionOutput = await kernel.runGQA(
            device,
            qRope,
            kRope,
            v,
            seq
        );

    } catch (firstGqaError) {
        if (
            !String(
                firstGqaError && firstGqaError.message ||
                firstGqaError
            ).includes("输出全部为零")
        ) {
            throw firstGqaError;
        }

        log(
            "WARN | " + label +
            "Causal GQA 首次 GPU 输出全部为零；仅重试一次 GPU"
        );

        await waitFrame();

        try {
            attentionOutput = await kernel.runGQA(
                device,
                qRope,
                kRope,
                v,
                seq
            );

        } catch (retryGqaError) {
            log(
                "FATAL | " + label +
                "Causal GQA GPU 重试仍失败 | " +
                String(
                    retryGqaError && retryGqaError.message ||
                    retryGqaError
                )
            );

            log(
                "DIAG | " + label +
                "CPU GQA 已计算但不会替代 GPU 输出或写入检查点"
            );

            throw retryGqaError;
        }
    }

    logArrayStats(
        label + "GQA GPU Output",
        attentionOutput
    );

    const gqaComparison = compareGQA(
        cpuGQAOutput,
        attentionOutput,
        label + "Causal GQA"
    );

    log(
        "PASS | " + label +
        "Causal GQA GPU Forward | maxAbsDiff=" +
        gqaComparison.maxAbsDiff
    );

    /* 9. O Projection */

    weight = await read(
        attention + "o_proj.weight"
    );

    bias = await readBias(
        attention + "o_proj.bias",
        HIDDEN
    );

    const projected = await kernel.runLinear(
        device,
        attentionOutput,
        weight,
        bias,
        seq,
        HIDDEN,
        HIDDEN,
        label + "O Projection"
    );

    weight = null;
    bias = null;

    /* 10. Attention Residual */

    const attentionResidual =
        await kernel.runResidual(
            device,
            projected,
            residualInput,
            label + "Attention Residual"
        );

    /* 11. Post Attention RMSNorm */

    weight = await read(
        prefix + "post_attention_layernorm.weight"
    );

    const postNormalized = await kernel.runRMS(
        device,
        attentionResidual,
        weight,
        seq,
        HIDDEN,
        settings.epsilon,
        label + "Post Attention RMSNorm"
    );

    weight = null;

    /* 12. MLP Gate */

    weight = await read(
        prefix + "mlp.gate_proj.weight"
    );

    const gate = await kernel.runLinear(
        device,
        postNormalized,
        weight,
        new Float32Array(INTERMEDIATE),
        seq,
        HIDDEN,
        INTERMEDIATE,
        label + "MLP Gate"
    );

    weight = null;

    /* 13. MLP Up */

    weight = await read(
        prefix + "mlp.up_proj.weight"
    );

    const up = await kernel.runLinear(
        device,
        postNormalized,
        weight,
        new Float32Array(INTERMEDIATE),
        seq,
        HIDDEN,
        INTERMEDIATE,
        label + "MLP Up"
    );

    weight = null;

    /* 14. SiLU Gate * Up */

    const activated = await kernel.runSwiGLU(
        device,
        gate,
        up
    );

    /* 15. MLP Down */

    weight = await read(
        prefix + "mlp.down_proj.weight"
    );

    const down = await kernel.runLinear(
        device,
        activated,
        weight,
        new Float32Array(HIDDEN),
        seq,
        INTERMEDIATE,
        HIDDEN,
        label + "MLP Down"
    );

    weight = null;

    /* 16. MLP Residual - DIAGNOSTIC + GPU RETRY */

    logArrayStats(
        label + "MLP Gate",
        gate
    );

    logArrayStats(
        label + "MLP Up",
        up
    );

    logArrayStats(
        label + "MLP SiLU Gate*Up",
        activated
    );

    logArrayStats(
        label + "MLP Down Projection",
        down
    );

    logArrayStats(
        label + "MLP Residual Input (Attention Residual)",
        attentionResidual
    );

    assert(
        down.length === seq * HIDDEN &&
        attentionResidual.length === seq * HIDDEN,
        label + "MLP Residual 输入 Shape 错误"
    );

    // CPU 仅作独立诊断；最终输出必须来自 GPU。
    const cpuResidual = new Float32Array(down.length);

    for (let i = 0; i < down.length; i++) {
        cpuResidual[i] =
            down[i] + attentionResidual[i];
    }

    logArrayStats(
        label + "MLP Residual CPU Reference",
        cpuResidual
    );

    let output;

    try {
        output = await kernel.runResidual(
            device,
            down,
            attentionResidual,
            label + "MLP Residual"
        );

    } catch (firstError) {
        const message = String(
            firstError && firstError.message
                ? firstError.message
                : firstError
        );

        if (!message.includes("输出全部为零")) {
            throw firstError;
        }

        log(
            "WARN | " + label +
            "MLP Residual 首次 GPU 输出全零；保留输入并重试一次 GPU Dispatch"
        );

        await waitFrame();

        try {
            output = await kernel.runResidual(
                device,
                down,
                attentionResidual,
                label + "MLP Residual Retry"
            );

            log(
                "PASS | " + label +
                "MLP Residual GPU Retry 成功"
            );

        } catch (retryError) {
            const retryMessage = String(
                retryError && retryError.message
                    ? retryError.message
                    : retryError
            );

            log(
                "DIAG | " + label +
                "MLP Residual GPU Retry 失败 | " +
                retryMessage
            );

            throw new Error(
                label +
                "MLP Residual GPU 首次与重试均失败；CPU Reference 仅用于诊断，未替代 GPU。原始错误：" +
                message +
                "；重试错误：" +
                retryMessage
            );
        }
    }

    assert(
        output.length === seq * HIDDEN,
        label + "最终输出 Shape 错误"
    );

    logArrayStats(
        label + "MLP Residual GPU Output",
        output
    );

    let residualMaxAbsDiff = 0;
    let residualSquaredError = 0;

    for (let i = 0; i < output.length; i++) {
        const diff = Math.abs(
            output[i] - cpuResidual[i]
        );

        if (diff > residualMaxAbsDiff) {
            residualMaxAbsDiff = diff;
        }

        residualSquaredError += diff * diff;
    }

    const residualRMSE = Math.sqrt(
        residualSquaredError /
        Math.max(1, output.length)
    );

    log(
        "DIAG | " + label +
        "MLP Residual GPU/CPU | maxAbsDiff=" +
        residualMaxAbsDiff +
        " | RMSE=" +
        residualRMSE
    );

    const stats = kernel.checkFinite(
        label + " Final Hidden States",
        output
    );

    log(
        "PASS | Layer " +
        layer +
        " GPU Forward"
    );

    return {
        version: VERSION,
        success: true,
        layerIndex: layer,
        prompt: input.prompt || "",
        tokenIds: input.tokenIds.slice(),
        sequenceLength: seq,
        hiddenSize: HIDDEN,
        outputShape: [
            seq,
            HIDDEN
        ],
        outputStats: stats,
        hiddenStates: output,
        ropeType: "Text-only Split-Half",
        numericalParityVerified: false,
        fullTextEncoder: false,
        imageGenerationReady: false
    };
}

/* =====================================
   SAVE AND VERIFY CHECKPOINT
===================================== */

async function saveCheckpoint(result) {
    const buffer = result.hiddenStates.buffer.slice(
        result.hiddenStates.byteOffset,
        result.hiddenStates.byteOffset +
        result.hiddenStates.byteLength
    );

    const record = {
        key: "layer-" + result.layerIndex,
        version: VERSION,
        layerIndex: result.layerIndex,
        sequenceLength: result.sequenceLength,
        hiddenSize: HIDDEN,
        outputShape: result.outputShape,
        tokenIds: result.tokenIds.slice(),
        prompt: result.prompt || "",
        ropeType: result.ropeType,
        numericalParityVerified: false,
        savedAt: new Date().toISOString(),
        hiddenStates: buffer
    };

    await putRecord(record);

    const saved = await getRecord(
        "layer-" + result.layerIndex
    );

    const verified = validateCheckpoint(
        saved,
        result.layerIndex
    );

    assert(
        verified.hiddenStates.length ===
        result.hiddenStates.length,
        "检查点回读长度不匹配"
    );

    log(
        "PASS | Layer " +
        result.layerIndex +
        " IndexedDB 保存"
    );

    log(
        "PASS | Layer " +
        result.layerIndex +
        " 检查点回读验证"
    );
}

/* =====================================
   MAIN RUNNER
===================================== */

async function run() {
    if (running) {
        throw new Error("Layer Runner 正在运行");
    }

    running = true;
    stopRequested = false;

    const startButton = $(
        "dreamlite227RunnerStart"
    );

    const stopButton = $(
        "dreamlite227RunnerStop"
    );

    const box = $(
        "dreamlite227RunnerLog"
    );

    if (box) {
        box.textContent = "";
    }

    if (startButton) {
        startButton.disabled = true;
    }

    if (stopButton) {
        stopButton.disabled = false;
    }

    const report = {
        version: VERSION,
        success: false,
        executedLayers: [],
        resumedAfterLayer: 1,
        lastCompletedLayer: 1,
        failedLayer: null,
        allTransformerLayersExecuted: false,
        fullTextEncoder: false,
        numericalParityVerified: false,
        imageGenerationReady: false
    };

    try {
        log(
            "========== LAYER 2-27 GPU RUN START =========="
        );

        const runtime =
            window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready" &&
            runtime.device,
            "DreamLite Runtime / GPU 尚未就绪"
        );

        log("PASS | 复用现有 Runtime");
        log("PASS | 复用现有 GPU Device");
        log("PASS | 不重新导入模型");

        const kernel =
            window.DreamLiteLayerKernel;

        assert(
            kernel &&
            typeof kernel.runLinear === "function" &&
            typeof kernel.runRMS === "function" &&
            typeof kernel.runGQA === "function",
            "Layer 1 GPU Kernel API 尚未安装"
        );

        assert(
            runtime.device.limits.maxBufferSize >=
            8 * 1024 * 1024,
            "GPU maxBufferSize 不满足8MiB分块要求"
        );

        assert(
            runtime.device.limits.maxStorageBufferBindingSize >=
            8 * 1024 * 1024,
            "GPU Storage Binding 限额不足"
        );

        const settings = await kernel.readConfig(
            runtime
        );

        assert(
            settings.epsilon === 0.000001,
            "RMSNorm epsilon 配置不匹配"
        );

        assert(
            settings.theta === 5000000,
            "RoPE theta 配置不匹配"
        );

        log("PASS | Text Encoder Config");

        const model = await runtime.readHeader(
            kernel.constants.MODEL_PATH
        );

        assert(
            model &&
            model.header &&
            model.tensorCount === 625,
            "Text Encoder Safetensors Header 错误"
        );

        log("PASS | Safetensors Header | 625 tensors");

        const progress =
            await inspectCheckpointChain();

        let input = progress.previous;

        let layer = progress.highest + 1;

        report.resumedAfterLayer =
            progress.highest;

        report.lastCompletedLayer =
            progress.highest;

        log(
            "PASS | 连续检查点截至 Layer " +
            progress.highest
        );

        if (layer > LAST_LAYER) {
            report.success = true;
            report.allTransformerLayersExecuted = true;

            log(
                "PASS | Layer 2-27 检查点已经全部存在"
            );

            log(
                "INFO | 仍需完成后续 Text Encoder / Pipeline 验证"
            );

            window.DreamLiteLayerRunner227Result =
                report;

            return report;
        }

        for (
            ;
            layer <= LAST_LAYER;
            layer++
        ) {
            if (stopRequested) {
                log("STOPPED | 安全暂停");
                break;
            }

            await waitFrame();

            report.currentLayer = layer;

            log(
                "========== START LAYER " +
                layer +
                " / 27 =========="
            );

            const result = await executeLayer(
                layer,
                input,
                settings,
                model,
                kernel
            );

            await saveCheckpoint(result);

            report.executedLayers.push(layer);

            report.lastCompletedLayer = layer;

            input = {
                sequenceLength: result.sequenceLength,
                hiddenStates: result.hiddenStates,
                tokenIds: result.tokenIds,
                prompt: result.prompt,
                ropeType: result.ropeType
            };

            window.DreamLiteTextEncoderLayerResult =
                result;

            window.DreamLiteTextEncoderLayerRunnerResult =
                result;

            log(
                "PASS | Layer " +
                layer +
                " GPU EXECUTION COMPLETE"
            );

            log(
                "PASS | Layer " +
                layer +
                " CHECKPOINT SAVED"
            );
        }

        report.success =
            report.lastCompletedLayer === LAST_LAYER;

        report.allTransformerLayersExecuted =
            report.success;

        report.fullTextEncoder = false;
        report.numericalParityVerified = false;
        report.imageGenerationReady = false;

        log("========== FINAL SUMMARY ==========");

        log(
            "EXECUTED THIS RUN | " +
            report.executedLayers.length
        );

        log(
            "LAST COMPLETED LAYER | " +
            report.lastCompletedLayer
        );

        log(
            "TRANSFORMER LAYERS 2-27 | " +
            (
                report.success
                    ? "PASS"
                    : "INCOMPLETE"
            )
        );

        log("NUMERICAL PARITY | NOT VERIFIED");
        log("FULL TEXT ENCODER | NOT YET VERIFIED");
        log("IMAGE GENERATION READY = false");

        window.DreamLiteLayerRunner227Result =
            report;

        return report;

    } catch (error) {
        report.failedLayer =
            report.currentLayer || null;

        report.error =
            error.message || String(error);

        log("FATAL | " + report.error);

        console.error(
            "[DreamLite Layer Runner]",
            error
        );

        window.DreamLiteLayerRunner227Result =
            report;

        return report;

    } finally {
        running = false;

        if (startButton) {
            startButton.disabled = false;
        }

        if (stopButton) {
            stopButton.disabled = true;
        }
    }
}

/* =====================================
   SAFE STOP
===================================== */

function requestStop() {
    if (!running) return;

    stopRequested = true;

    log(
        "INFO | 已请求暂停，当前层保存后停止"
    );
}

/* =====================================
   UI
===================================== */

function installCard() {
    if ($("dreamlite227RunnerCard")) {
        return true;
    }

    const target = $("tab-image");

    if (!target) {
        return false;
    }

    const card = document.createElement("section");

    card.id = "dreamlite227RunnerCard";
    card.className = "card";

    card.innerHTML = `
        <h3 style="color:#a7f3d0">
            DreamLite Layer 2–27 GPU 执行器
        </h3>

        <p class="hint">
            使用真实模型权重执行 Transformer Layer 2–27。
            每层执行完成后保存并回读 IndexedDB。
            支持安全暂停和断点恢复。
            不重新导入模型。
            最大支持16个Token。
        </p>

        <p class="hint">
            当前 RoPE 路径为 Text-only Split-Half。
            Numerical Parity 尚未验证。
            已增加 K RMSNorm、MLP Residual 和 GQA 诊断。
        </p>

        <div class="row">
            <button
                id="dreamlite227RunnerStart"
                type="button"
                style="background:#166534"
            >
                继续执行 / 恢复
            </button>

            <button
                id="dreamlite227RunnerStop"
                type="button"
                class="secondary"
                disabled
            >
                安全暂停
            </button>
        </div>

        <pre
            id="dreamlite227RunnerLog"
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
            "
        >等待执行……</pre>
    `;

    target.appendChild(card);

    $("dreamlite227RunnerStart")
        .addEventListener("click", run);

    $("dreamlite227RunnerStop")
        .addEventListener("click", requestStop);

    log("PASS | Layer 2-27 Runner Card Installed");

    return true;
}

/* =====================================
   BOOT
===================================== */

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

/* Public API */

window.DreamLiteLayerRunner227 = {
    version: VERSION,
    run,
    requestStop
};

})();
