(() => {
"use strict";

const VERSION = "1.0.4";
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

    assert(invalid === 0, name + " 含 NaN / Infinity");

    return {
        length: data.length,
        invalid,
        nonZero,
        min,
        max,
        mean: valid ? sum / valid : NaN
    };
}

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
                    score += q[qBase + d] * k[kBase + d];
                }

                score *= scale;
                scores[t] = score;

                if (score > maximum) maximum = score;
            }

            let denominator = 0;

            for (let t = 0; t <= token; t++) {
                scores[t] = Math.exp(scores[t] - maximum);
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
        throw new Error(name + " CPU/GPU Shape 不一致");
    }

    let maxAbsDiff = 0;
    let sumSquares = 0;

    for (let i = 0; i < cpu.length; i++) {
        const diff = Math.abs(cpu[i] - gpu[i]);

        if (diff > maxAbsDiff) maxAbsDiff = diff;

        sumSquares += diff * diff;
    }

    const rmse = Math.sqrt(sumSquares / cpu.length);

    log(
        "DIAG | " + name +
        " CPU/GPU | maxAbsDiff=" +
        maxAbsDiff +
        " | RMSE=" + rmse
    );

    return { maxAbsDiff, rmse };
}

/* =========================================================
   IndexedDB
   ========================================================= */

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);

        request.onsuccess = () => resolve(request.result);

        request.onerror = () => {
            reject(request.error || new Error("IndexedDB 打开失败"));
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
            const tx = db.transaction([STORE_NAME], "readonly");

            const request = tx
                .objectStore(STORE_NAME)
                .get(key);

            request.onsuccess = () => {
                resolve(request.result || null);
            };

            request.onerror = () => reject(request.error);
        });
    } finally {
        db.close();
    }
}

async function putRecord(record) {
    const db = await openDB();

    try {
        await new Promise((resolve, reject) => {
            const tx = db.transaction([STORE_NAME], "readwrite");

            tx.objectStore(STORE_NAME).put(record);

            tx.oncomplete = resolve;

            tx.onerror = () => {
                reject(tx.error || new Error("检查点保存失败"));
            };

            tx.onabort = () => {
                reject(tx.error || new Error("检查点保存事务中止"));
            };
        });
    } finally {
        db.close();
    }
}

/*
 * 注意：
 * 本版本不再提供自动删除检查点的函数。
 * 不会因为发现断层或损坏而删除任何已有记录。
 */

/* =========================================================
   Checkpoint Validation
   ========================================================= */

function validateCheckpoint(record, expectedLayer) {
    assert(record, "缺少 Layer " + expectedLayer + " 检查点");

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
        record.hiddenStates.byteLength === seq * HIDDEN * 4,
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

    const values = new Float32Array(record.hiddenStates);

    let nonZero = 0;

    for (let i = 0; i < values.length; i++) {
        assert(
            Number.isFinite(values[i]),
            "检查点包含 NaN 或 Infinity"
        );

        if (values[i] !== 0) nonZero++;
    }

    assert(nonZero > 0, "检查点输出全部为零");

    return {
        sequenceLength: seq,
        hiddenStates: values,
        tokenIds: record.tokenIds.slice(),
        prompt: record.prompt || "",
        ropeType: record.ropeType || "Text-only Split-Half"
    };
}

/* =========================================================
   Read-only Recovery Inspection
   ========================================================= */

async function inspectCheckpointChain() {
    log("RECOVERY | 开始只读检查 IndexedDB 检查点");
    log("RECOVERY | 不删除、不清空、不覆盖任何已有检查点");

    const firstRecord = await getRecord("layer-1");

    const first = validateCheckpoint(firstRecord, 1);

    let highest = 1;
    let previous = first;
    let firstProblem = null;

    const layerStatus = [{
        layer: 1,
        valid: true,
        status: "VALID"
    }];

    for (
        let layer = FIRST_LAYER;
        layer <= LAST_LAYER;
        layer++
    ) {
        const record = await getRecord("layer-" + layer);

        if (!record) {
            firstProblem = {
                layer,
                reason: "检查点不存在"
            };

            layerStatus.push({
                layer,
                valid: false,
                status: "MISSING"
            });

            log("INFO | Layer " + layer + " 检查点不存在");

            break;
        }

        try {
            const current = validateCheckpoint(record, layer);

            assert(
                current.sequenceLength === first.sequenceLength,
                "Token 数量与 Layer 1 不一致"
            );

            assert(
                JSON.stringify(current.tokenIds) ===
                JSON.stringify(first.tokenIds),
                "Token IDs 与 Layer 1 不一致"
            );

            highest = layer;
            previous = current;

            layerStatus.push({
                layer,
                valid: true,
                status: "VALID"
            });

            log("PASS | Layer " + layer + " 检查点有效");

        } catch (error) {
            firstProblem = {
                layer,
                reason: error.message
            };

            layerStatus.push({
                layer,
                valid: false,
                status: "INVALID",
                reason: error.message
            });

            log(
                "WARN | Layer " + layer +
                " 检查点无效：" + error.message
            );

            break;
        }
    }

    const completed = Math.max(0, highest - 1);

    const total = LAST_LAYER - FIRST_LAYER + 1;

    const pending = total - completed;

    const laterRecordsAfterGap = [];

    if (firstProblem) {
        for (
            let i = firstProblem.layer + 1;
            i <= LAST_LAYER;
            i++
        ) {
            const later = await getRecord("layer-" + i);

            if (later) {
                laterRecordsAfterGap.push(i);
            }
        }
    }

    return {
        first,
        highest,
        previous,
        completed,
        total,
        pending,
        firstProblem,
        layerStatus,
        laterRecordsAfterGap
    };
}

/* =========================================================
   Tensor Mapping
   ========================================================= */

function buildTensorMap(model, layer, kernel) {
    const prefix =
        "model.language_model.layers." +
        layer +
        ".";

    const attention = prefix + "self_attn.";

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
        tensors[name] = kernel.tensorInfo(model, name, shape);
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

/* =========================================================
   Memory Safe BF16 Weight Reader
   ========================================================= */

async function readTensorMemorySafe(model, tensor, name) {
    assert(tensor && tensor.elements > 0, "Tensor 信息无效：" + name);

    assert(
        model &&
        model.reader &&
        typeof model.reader.read === "function",
        "Safetensors Reader 不可用"
    );

    const output = new Float32Array(tensor.elements);
    const outputBits = new Uint32Array(output.buffer);

    const tileBytes = 4 * 1024 * 1024;
    const tileElements = tileBytes / 2;

    const dataStart =
        Number(model.dataStart) +
        Number(tensor.item.data_offsets[0]);

    assert(
        Number.isSafeInteger(dataStart) && dataStart >= 0,
        "Tensor 数据偏移无效：" + name
    );

    log(
        "WEIGHT READ SAFE | " + name +
        " | elements=" + tensor.elements +
        " | tileBytes=" + tileBytes
    );

    for (
        let offset = 0;
        offset < tensor.elements;
        offset += tileElements
    ) {
        const length = Math.min(
            tileElements,
            tensor.elements - offset
        );

        let raw = await model.reader.read(
            dataStart + offset * 2,
            length * 2
        );

        assert(
            raw && raw.byteLength === length * 2,
            "权重分块读取长度错误：" +
            name +
            " offset=" + offset
        );

        let view = new DataView(
            raw.buffer,
            raw.byteOffset,
            raw.byteLength
        );

        for (let i = 0; i < length; i++) {
            outputBits[offset + i] =
                view.getUint16(i * 2, true) << 16;
        }

        view = null;
        raw = null;

        if (offset + length < tensor.elements) {
            await waitFrame();
        }
    }

    log(
        "PASS | Low-Memory BF16 Weight Read | " +
        name +
        " | bytes=" + output.byteLength
    );

    return output;
}

/* =========================================================
   GPU Layer Execution
   ========================================================= */

async function executeLayer(
    layer,
    input,
    settings,
    model,
    kernel
) {
    const seq = input.sequenceLength;
    const residualInput = input.hiddenStates;

    const device = window.DreamLiteLocal.runtime.device;

    const {
        prefix,
        attention,
        tensors
    } = buildTensorMap(model, layer, kernel);

    const label = "Layer " + layer + " ";

    const read = async name =>
        readTensorMemorySafe(model, tensors[name], name);

    const readBias = async (name, size) => {
        if (!tensors[name]) return new Float32Array(size);

        const value = await readTensorMemorySafe(
            model,
            tensors[name],
            name
        );

        assert(value.length === size, "Optional Bias 长度错误：" + name);

        return value;
    };

    log("========== " + label + "START ==========");

    log(
        "PASS | Previous Hidden States | [" +
        seq +
        ",2048]"
    );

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

    weight = await read(attention + "q_proj.weight");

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

    weight = await read(attention + "k_proj.weight");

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

    weight = await read(attention + "v_proj.weight");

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

    weight = await read(attention + "q_norm.weight");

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

    weight = await read(attention + "k_norm.weight");

    logArrayStats(label + "K RMSNorm Input (K Projection)", k);
    logArrayStats(label + "K RMSNorm Weight", weight);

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

    logArrayStats(label + "K RMSNorm GPU Output", kNorm);

    weight = null;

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

    log(
        "INFO | " + label +
        "Causal GQA | seq=" + seq +
        " | qHeads=16 | kvHeads=8 | headDim=128"
    );

    logArrayStats(label + "GQA Q Text RoPE", qRope);
    logArrayStats(label + "GQA K Text RoPE", kRope);
    logArrayStats(label + "GQA V Projection", v);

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

    logArrayStats(label + "GQA GPU Output", attentionOutput);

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

    weight = await read(attention + "o_proj.weight");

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

    const attentionResidual = await kernel.runResidual(
        device,
        projected,
        residualInput,
        label + "Attention Residual"
    );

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

    weight = await read(prefix + "mlp.gate_proj.weight");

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

    await waitFrame();

    weight = await read(prefix + "mlp.up_proj.weight");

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

    await waitFrame();

    const activated = await kernel.runSwiGLU(
        device,
        gate,
        up
    );

    await waitFrame();

    weight = await read(prefix + "mlp.down_proj.weight");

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

    await waitFrame();

    logArrayStats(label + "MLP Gate", gate);
    logArrayStats(label + "MLP Up", up);
    logArrayStats(label + "MLP SiLU Gate*Up", activated);
    logArrayStats(label + "MLP Down Projection", down);
    logArrayStats(
        label + "MLP Residual Input (Attention Residual)",
        attentionResidual
    );

    assert(
        down.length === seq * HIDDEN &&
        attentionResidual.length === seq * HIDDEN,
        label + "MLP Residual 输入 Shape 错误"
    );

    const cpuResidual = new Float32Array(down.length);

    for (let i = 0; i < down.length; i++) {
        cpuResidual[i] = down[i] + attentionResidual[i];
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
            "MLP Residual 首次 GPU 输出全零；重试一次 GPU Dispatch"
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

    logArrayStats(label + "MLP Residual GPU Output", output);

    let residualMaxAbsDiff = 0;
    let residualSquaredError = 0;

    for (let i = 0; i < output.length; i++) {
        const diff = Math.abs(output[i] - cpuResidual[i]);

        if (diff > residualMaxAbsDiff) {
            residualMaxAbsDiff = diff;
        }

        residualSquaredError += diff * diff;
    }

    const residualRMSE = Math.sqrt(
        residualSquaredError / Math.max(1, output.length)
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

    log("PASS | Layer " + layer + " GPU Forward");

    return {
        version: VERSION,
        success: true,
        layerIndex: layer,
        prompt: input.prompt || "",
        tokenIds: input.tokenIds.slice(),
        sequenceLength: seq,
        hiddenSize: HIDDEN,
        outputShape: [seq, HIDDEN],
        outputStats: stats,
        hiddenStates: output,
        ropeType: "Text-only Split-Half",
        numericalParityVerified: false,
        fullTextEncoder: false,
        imageGenerationReady: false
    };
}

/* =========================================================
   Save Checkpoint
   ========================================================= */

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
        verified.hiddenStates.length === result.hiddenStates.length,
        "检查点回读长度不匹配"
    );

    log("PASS | Layer " + result.layerIndex + " IndexedDB 保存");
    log("PASS | Layer " + result.layerIndex + " 检查点回读验证");
}

/* =========================================================
   Five Recovery Status Items
   ========================================================= */

function showRecoveryStatus(progress, report, finalState) {
    const lines = [
        "1. Layer 1–27 检查点：" +
        (
            progress.completed === progress.total
                ? "全部有效"
                : "连续有效至 Layer " + progress.highest
        ),

        "2. 已完成：" +
        progress.completed +
        " / " +
        progress.total,

        "3. 待执行：" +
        progress.pending +
        " 层",

        "4. 本次执行：" +
        report.executedLayers.length +
        " 层",

        "5. 最终状态：" + finalState
    ];

    const box = $("dreamlite227RecoveryStatus");

    if (box) {
        box.textContent = lines.join("\n");
    }

    for (const line of lines) {
        log("RECOVERY STATUS | " + line);
    }
}

/* =========================================================
   Main Runner: Checkpoint First
   ========================================================= */

async function run() {
    if (running) {
        throw new Error("Layer Runner 正在运行");
    }

    running = true;
    stopRequested = false;

    const startButton = $("dreamlite227RunnerStart");
    const stopButton = $("dreamlite227RunnerStop");
    const box = $("dreamlite227RunnerLog");

    if (box) box.textContent = "";

    if (startButton) startButton.disabled = true;
    if (stopButton) stopButton.disabled = false;

    const report = {
        version: VERSION,
        success: false,
        executedLayers: [],
        resumedAfterLayer: 1,
        lastCompletedLayer: 1,
        completedLayers: 0,
        totalLayers: LAST_LAYER - FIRST_LAYER + 1,
        pendingLayers: LAST_LAYER - FIRST_LAYER + 1,
        failedLayer: null,
        allTransformerLayersExecuted: false,
        checkpointsRestored: false,
        fullTextEncoder: false,
        numericalParityVerified: false,
        imageGenerationReady: false
    };

    try {
        log("========== LAYER 2-27 GPU RECOVERY START ==========");

        /*
         * STEP 1
         * 先检查已有检查点。
         * 此阶段不启动 GPU、不读取模型权重。
         */

        log("STEP 1 | 只读检查 IndexedDB 检查点");

        const progress = await inspectCheckpointChain();

        report.resumedAfterLayer = progress.highest;
        report.lastCompletedLayer = progress.highest;
        report.completedLayers = progress.completed;
        report.pendingLayers = progress.pending;
        report.checkpointProblem = progress.firstProblem;
        report.laterRecordsAfterGap = progress.laterRecordsAfterGap;

        log(
            "PASS | 检查点核验完成 | " +
            progress.completed +
            "/" +
            progress.total
        );

        if (progress.laterRecordsAfterGap.length) {
            log(
                "WARN | 断层后的记录仍然保留，未删除：" +
                progress.laterRecordsAfterGap.join(", ")
            );
        }

        /*
         * STEP 2
         * 如果26层全部有效，直接结束。
         * 不启动 GPU，不重新计算。
         */

        if (progress.pending === 0) {
            report.success = true;
            report.checkpointsRestored = true;
            report.allTransformerLayersExecuted = true;
            report.lastCompletedLayer = LAST_LAYER;

            showRecoveryStatus(
                progress,
                report,
                "恢复完成，无需重新运行"
            );

            log("PASS | Layer 2–27 的 26 个检查点全部有效");
            log("PASS | 本次 GPU 执行 0 层");
            log("PASS | 不需要重新运行 Layer 2–27");
            log("PASS | 不需要重新导入模型");

            log(
                "INFO | Final Norm、Prompt Template、Pipeline 仍需按各自审计结果判断"
            );

            log("FULL TEXT ENCODER | NOT YET VERIFIED");
            log("IMAGE GENERATION READY = false");

            window.DreamLiteLayerRunner227Result = report;

            return report;
        }

        /*
         * STEP 3
         * 只有确实存在待执行层时才启动 Runtime。
         */

        showRecoveryStatus(
            progress,
            report,
            "存在待补层，准备检查运行环境"
        );

        log("STEP 2 | 检查 GPU Runtime");

        const runtime = window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready" &&
            runtime.device,
            "存在待执行层，但 DreamLite Runtime / GPU 尚未就绪；已有检查点未删除"
        );

        log("PASS | 复用现有 Runtime");
        log("PASS | 复用现有 GPU Device");
        log("PASS | 不重新导入模型");

        const kernel = window.DreamLiteLayerKernel;

        assert(
            kernel &&
            typeof kernel.runLinear === "function" &&
            typeof kernel.runRMS === "function" &&
            typeof kernel.runGQA === "function",
            "Layer GPU Kernel API 尚未安装"
        );

        assert(
            runtime.device.limits.maxBufferSize >= 8 * 1024 * 1024,
            "GPU maxBufferSize 不满足8MiB分块要求"
        );

        assert(
            runtime.device.limits.maxStorageBufferBindingSize >= 8 * 1024 * 1024,
            "GPU Storage Binding 限额不足"
        );

        const settings = await kernel.readConfig(runtime);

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

        /*
         * STEP 4
         * 从最后一个连续有效检查点的下一层开始。
         */

        let input = progress.previous;

        const firstPendingLayer = progress.highest + 1;

        log(
            "RECOVERY | 从 Layer " +
            firstPendingLayer +
            " 开始补跑"
        );

        for (
            let layer = firstPendingLayer;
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
            report.completedLayers = layer - 1;
            report.pendingLayers = LAST_LAYER - layer;

            input = {
                sequenceLength: result.sequenceLength,
                hiddenStates: result.hiddenStates,
                tokenIds: result.tokenIds,
                prompt: result.prompt,
                ropeType: result.ropeType
            };

            window.DreamLiteTextEncoderLayerResult = result;
            window.DreamLiteTextEncoderLayerRunnerResult = result;

            log("PASS | Layer " + layer + " GPU EXECUTION COMPLETE");
            log("PASS | Layer " + layer + " CHECKPOINT SAVED");
        }

        report.success =
            report.lastCompletedLayer === LAST_LAYER;

        report.allTransformerLayersExecuted = report.success;
        report.checkpointsRestored = report.success;

        const finalProgress = {
            completed: Math.max(
                0,
                report.lastCompletedLayer - 1
            ),

            total: report.totalLayers,

            pending: Math.max(
                0,
                LAST_LAYER - report.lastCompletedLayer
            ),

            highest: report.lastCompletedLayer
        };

        showRecoveryStatus(
            finalProgress,
            report,
            report.success
                ? "恢复完成"
                : "已暂停／仍有待执行层"
        );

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
            (report.success ? "PASS" : "INCOMPLETE")
        );

        log("NUMERICAL PARITY | NOT VERIFIED BY THIS RUN");
        log("FULL TEXT ENCODER | NOT YET VERIFIED");
        log("IMAGE GENERATION READY = false");

        window.DreamLiteLayerRunner227Result = report;

        return report;

    } catch (error) {
        report.failedLayer = report.currentLayer || null;
        report.error = error.message || String(error);

        log("FATAL | " + report.error);

        console.error(
            "[DreamLite Layer Runner]",
            error
        );

        const status = $("dreamlite227RecoveryStatus");

        if (status) {
            status.textContent =
                "恢复检查失败：" +
                report.error +
                "\n已有检查点没有被本执行器主动删除。";
        }

        window.DreamLiteLayerRunner227Result = report;

        return report;

    } finally {
        running = false;

        if (startButton) startButton.disabled = false;
        if (stopButton) stopButton.disabled = true;
    }
}

/* =========================================================
   Stop
   ========================================================= */

function requestStop() {
    if (!running) return;

    stopRequested = true;

    log("INFO | 已请求暂停，当前层保存后停止");
}

/* =========================================================
   UI Card
   ========================================================= */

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
权重采用4MiB分块直接解码。
</p>

<p class="hint">
当前 RoPE 路径为 Text-only Split-Half。
Numerical Parity 尚未由本执行器重新验证。
已增加 K RMSNorm、MLP Residual 和 GQA 诊断。
</p>

<div
id="dreamlite227RecoveryStatus"
style="
white-space:pre-wrap;
background:#101827;
border:1px solid #334155;
border-radius:10px;
padding:12px;
margin:12px 0;
color:#d1fae5;
font-size:13px;
line-height:1.7;
"
>尚未检查检查点。点击“检查并恢复”后，将先只读核验已有数据。</div>

<div class="row">

<button
id="dreamlite227RunnerStart"
type="button"
style="background:#166534"
>
检查并恢复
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
>等待检查……</pre>
`;

    target.appendChild(card);

    $("dreamlite227RunnerStart")
        .addEventListener("click", run);

    $("dreamlite227RunnerStop")
        .addEventListener("click", requestStop);

    log("PASS | Layer 2-27 Runner Card Installed");

    return true;
}

/* =========================================================
   Boot
   ========================================================= */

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

window.DreamLiteLayerRunner227 = {
    version: VERSION,
    run,
    requestStop
};

})();
