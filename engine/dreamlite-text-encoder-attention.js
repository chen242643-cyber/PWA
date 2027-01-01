/**
 * DreamLite Text Encoder Attention GPU
 * V0.2.2 + V55 DEBUG TRACE
 *
 * Qwen3-VL Layer 0 Attention:
 * - Real Embedding
 * - Input RMSNorm
 * - Q / K / V Projection
 * - Q / K RMSNorm
 * - Text Split-Half RoPE
 * - Causal GQA Attention
 * - O Projection
 * - Attention Residual
 *
 * V55:
 * - Expose exact GPU forward intermediates
 * - Expose real model weights
 * - No copies of large arrays
 *
 * Reuse existing Runtime / GPU / IndexedDB.
 * No API / No server / No model re-import.
 */

(() => {
"use strict";

const VERSION = "0.2.2";
const MODEL_PATH = "text_encoder/model.safetensors";

const HIDDEN = 2048;
const Q_HEADS = 16;
const KV_HEADS = 8;
const HEAD_DIM = 128;
const VOCAB_SIZE = 151936;
const MAX_TOKENS = 64;

let running = false;

const $ = id => document.getElementById(id);

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | ATTENTION GPU V" + VERSION + " | " +
        message;

    console.log("[DreamLite Attention]", line);

    for (const id of [
        "dreamliteAttentionLog",
        "dreamliteLog"
    ]) {
        const box = $(id);

        if (box) {
            box.textContent += "\n" + line;
            box.scrollTop = box.scrollHeight;
        }
    }
}

function countElements(shape) {
    return shape.reduce(
        (a, b) => a * Number(b),
        1
    );
}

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

    const output = new Float32Array(
        raw.byteLength / 2
    );

    const bits = new Uint32Array(output.buffer);

    for (let i = 0; i < output.length; i++) {
        bits[i] = view.getUint16(i * 2, true) << 16;
    }

    return output;
}

/* =========================================
   SAFETENSORS
========================================= */

function getTensor(model, name, expectedShape) {
    const item = model.header[name];

    assert(
        item,
        "找不到真实模型权重：" + name
    );

    assert(
        item.dtype === "BF16",
        "权重不是 BF16：" + name + " / " + item.dtype
    );

    if (expectedShape) {
        assert(
            JSON.stringify(item.shape) ===
            JSON.stringify(expectedShape),
            "权重 Shape 错误：" +
            name + " / " + JSON.stringify(item.shape)
        );
    }

    const elements = countElements(item.shape);

    const actualBytes =
        Number(item.data_offsets[1]) -
        Number(item.data_offsets[0]);

    assert(
        actualBytes === elements * 2,
        "权重字节长度错误：" + name
    );

    return {
        name,
        item,
        elements
    };
}

function optionalTensor(model, name, expectedShape) {
    if (!model.header[name]) return null;

    return getTensor(
        model,
        name,
        expectedShape
    );
}

async function readTensorRange(
    model,
    tensor,
    offset,
    length
) {
    assert(
        Number.isSafeInteger(offset) &&
        Number.isSafeInteger(length) &&
        offset >= 0 &&
        length > 0 &&
        offset + length <= tensor.elements,
        "Tensor 读取范围错误：" + tensor.name
    );

    const byteOffset =
        model.dataStart +
        Number(tensor.item.data_offsets[0]) +
        offset * 2;

    const raw = await model.reader.read(
        byteOffset,
        length * 2
    );

    assert(
        raw && raw.byteLength === length * 2,
        "权重读取长度不正确：" + tensor.name
    );

    return decodeBF16(raw);
}

async function readTensor(model, tensor) {
    return readTensorRange(
        model,
        tensor,
        0,
        tensor.elements
    );
}

async function readJSON(runtime, path) {
    const file = runtime.findFile(path);

    assert(
        file,
        "找不到配置文件：" + path
    );

    const size = Number(
        file.actualSize ||
        file.expectedSize ||
        0
    );

    assert(
        size > 0 && size < 5 * 1024 * 1024,
        "配置文件大小异常：" + path
    );

    const reader = runtime.getReader(file);

    assert(
        reader && typeof reader.read === "function",
        "配置文件读取器不可用：" + path
    );

    const bytes = await reader.read(0, size);

    return JSON.parse(
        new TextDecoder("utf-8").decode(bytes)
    );
}

/* =========================================
   NUMERIC DIAGNOSTICS
========================================= */

function checkFinite(name, data) {
    let invalid = 0;
    let nonZero = 0;
    let zero = 0;

    let min = Infinity;
    let max = -Infinity;
    let sum = 0;

    for (const value of data) {
        if (!Number.isFinite(value)) {
            invalid++;
            continue;
        }

        if (value !== 0) nonZero++;
        else zero++;

        min = Math.min(min, value);
        max = Math.max(max, value);
        sum += value;
    }

    const valid = data.length - invalid;

    const mean = valid > 0
        ? sum / valid
        : NaN;

    log(
        "DIAG | " + name +
        " | length=" + data.length +
        " | invalid=" + invalid +
        " | nonZero=" + nonZero +
        " | zero=" + zero +
        " | min=" + min +
        " | max=" + max +
        " | mean=" + mean
    );

    assert(
        invalid === 0,
        name + " 出现 NaN / Infinity"
    );

    assert(
        nonZero > 0,
        name + " 输出全部为零"
    );

    return {
        length: data.length,
        invalid,
        nonZero,
        zero,
        min,
        max,
        mean
    };
}

/* =========================================
   GPU BUFFER
========================================= */

function makeParams(values, floatIndexes = []) {
    const buffer = new ArrayBuffer(
        values.length * 4
    );

    const view = new DataView(buffer);

    for (let i = 0; i < values.length; i++) {
        if (floatIndexes.includes(i)) {
            view.setFloat32(
                i * 4,
                Number(values[i]),
                true
            );
        } else {
            view.setUint32(
                i * 4,
                Number(values[i]),
                true
            );
        }
    }

    return new Uint8Array(buffer);
}

function createStorageBuffer(
    device,
    data,
    label
) {
    const size = Math.max(
        4,
        Math.ceil(data.byteLength / 4) * 4
    );

    assert(
        size <= device.limits.maxBufferSize,
        "GPU Buffer 超出限制：" + label
    );

    assert(
        size <= device.limits.maxStorageBufferBindingSize,
        "GPU Storage Binding 超出限制：" + label
    );

    const buffer = device.createBuffer({
        size,
        usage:
            GPUBufferUsage.STORAGE |
            GPUBufferUsage.COPY_DST,
        label
    });

    if (data.byteLength > 0) {
        device.queue.writeBuffer(
            buffer,
            0,
            data
        );
    }

    return buffer;
}

function createEmptyStorageBuffer(
    device,
    size,
    label
) {
    assert(
        size > 0 &&
        size <= device.limits.maxBufferSize,
        "GPU Output Buffer 大小错误：" + label
    );

    assert(
        size <= device.limits.maxStorageBufferBindingSize,
        "GPU Output Storage 超限：" + label
    );

    return device.createBuffer({
        size,
        usage:
            GPUBufferUsage.STORAGE |
            GPUBufferUsage.COPY_SRC,
        label
    });
}

/* =========================================
   GENERIC GPU COMPUTE
========================================= */

async function runKernel(
    device,
    name,
    shader,
    inputs,
    outputLength,
    params,
    dispatchCount
) {
    const resources = [];

    try {
        const inputBuffers = inputs.map(
            (data, index) => {
                const buffer = createStorageBuffer(
                    device,
                    data,
                    name + " Input " + index
                );

                resources.push(buffer);

                return buffer;
            }
        );

        const outputBuffer = createEmptyStorageBuffer(
            device,
            outputLength * 4,
            name + " Output"
        );

        resources.push(outputBuffer);

        const paramsBuffer = device.createBuffer({
            size: Math.max(
                16,
                Math.ceil(params.byteLength / 16) * 16
            ),
            usage:
                GPUBufferUsage.UNIFORM |
                GPUBufferUsage.COPY_DST,
            label: name + " Uniform Params"
        });

        device.queue.writeBuffer(
            paramsBuffer,
            0,
            params
        );

        resources.push(paramsBuffer);

        const readBuffer = device.createBuffer({
            size: outputLength * 4,
            usage:
                GPUBufferUsage.COPY_DST |
                GPUBufferUsage.MAP_READ,
            label: name + " Readback"
        });

        resources.push(readBuffer);

        const module = device.createShaderModule({
            code: shader
        });

        const pipeline = device.createComputePipeline({
            layout: "auto",
            compute: {
                module,
                entryPoint: "main"
            }
        });

        const entries = [];

        inputBuffers.forEach((buffer, index) => {
            entries.push({
                binding: index,
                resource: { buffer }
            });
        });

        entries.push({
            binding: inputBuffers.length,
            resource: {
                buffer: outputBuffer
            }
        });

        entries.push({
            binding: inputBuffers.length + 1,
            resource: {
                buffer: paramsBuffer
            }
        });

        const bindGroup = device.createBindGroup({
            layout: pipeline.getBindGroupLayout(0),
            entries
        });

        const encoder = device.createCommandEncoder();

        const pass = encoder.beginComputePass();

        pass.setPipeline(pipeline);
        pass.setBindGroup(0, bindGroup);
        pass.dispatchWorkgroups(dispatchCount);
        pass.end();

        encoder.copyBufferToBuffer(
            outputBuffer,
            0,
            readBuffer,
            0,
            outputLength * 4
        );

        device.queue.submit([
            encoder.finish()
        ]);

        await device.queue.onSubmittedWorkDone();

        await readBuffer.mapAsync(
            GPUMapMode.READ
        );

        const result = new Float32Array(
            readBuffer.getMappedRange().slice(0)
        );

        readBuffer.unmap();

        checkFinite(name, result);

        log("PASS | " + name + " GPU Dispatch");
        log("PASS | " + name + " GPU Readback");

        return result;

    } finally {
        for (const resource of resources) {
            try {
                resource.destroy();
            } catch (_) {}
        }
    }
}

/* =========================================
   RMS NORM
========================================= */

const RMS_SHADER = `
struct Params {
    rows: u32,
    dim: u32,
    epsilon: f32,
    pad: u32
};

@group(0) @binding(0)
var<storage, read> x: array<f32>;

@group(0) @binding(1)
var<storage, read> w: array<f32>;

@group(0) @binding(2)
var<storage, read_write> y: array<f32>;

@group(0) @binding(3)
var<uniform> p: Params;

@compute @workgroup_size(1)
fn main(
    @builtin(global_invocation_id) gid: vec3<u32>
) {
    let row = gid.x;

    if (row >= p.rows) {
        return;
    }

    let base = row * p.dim;

    var squareSum = 0.0;

    for (
        var i = 0u;
        i < p.dim;
        i = i + 1u
    ) {
        let value = x[base + i];
        squareSum += value * value;
    }

    let inverseRms = inverseSqrt(
        squareSum / f32(p.dim) + p.epsilon
    );

    for (
        var i = 0u;
        i < p.dim;
        i = i + 1u
    ) {
        y[base + i] =
            x[base + i] *
            inverseRms *
            w[i];
    }
}
`;

async function runRMS(
    device,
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

    return runKernel(
        device,
        name,
        RMS_SHADER,
        [
            input,
            weight
        ],
        input.length,
        makeParams(
            [rows, dim, epsilon, 0],
            [2]
        ),
        rows
    );
}

/* =========================================
   LINEAR PROJECTION
========================================= */

const LINEAR_SHADER = `
struct Params {
    seq: u32,
    inputDim: u32,
    outputDim: u32,
    pad: u32
};

@group(0) @binding(0)
var<storage, read> x: array<f32>;

@group(0) @binding(1)
var<storage, read> w: array<f32>;

@group(0) @binding(2)
var<storage, read> b: array<f32>;

@group(0) @binding(3)
var<storage, read_write> y: array<f32>;

@group(0) @binding(4)
var<uniform> p: Params;

@compute @workgroup_size(64)
fn main(
    @builtin(global_invocation_id) gid: vec3<u32>
) {
    let index = gid.x;
    let total = p.seq * p.outputDim;

    if (index >= total) {
        return;
    }

    let token = index / p.outputDim;
    let outputIndex = index % p.outputDim;

    let inputBase = token * p.inputDim;
    let weightBase = outputIndex * p.inputDim;

    var sum = b[outputIndex];

    for (
        var i = 0u;
        i < p.inputDim;
        i = i + 1u
    ) {
        sum +=
            x[inputBase + i] *
            w[weightBase + i];
    }

    y[index] = sum;
}
`;

async function runProjection(
    device,
    input,
    weight,
    bias,
    seq,
    inputDim,
    outputDim,
    name
) {
    assert(
        input.length === seq * inputDim,
        name + " 输入长度错误"
    );

    assert(
        weight.length === inputDim * outputDim,
        name + " 权重长度错误"
    );

    assert(
        bias.length === outputDim,
        name + " Bias 长度错误"
    );

    return runKernel(
        device,
        name,
        LINEAR_SHADER,
        [
            input,
            weight,
            bias
        ],
        seq * outputDim,
        makeParams([
            seq,
            inputDim,
            outputDim,
            0
        ]),
        Math.ceil(
            seq * outputDim / 64
        )
    );
}

/* =========================================
   TEXT ROPE
========================================= */

const ROPE_SHADER = `
struct Params {
    seq: u32,
    heads: u32,
    dim: u32,
    theta: f32
};

@group(0) @binding(0)
var<storage, read> x: array<f32>;

@group(0) @binding(1)
var<storage, read_write> y: array<f32>;

@group(0) @binding(2)
var<uniform> p: Params;

@compute @workgroup_size(64)
fn main(
    @builtin(global_invocation_id) gid: vec3<u32>
) {
    let index = gid.x;

    let halfDim = p.dim / 2u;

    let total =
        p.seq * p.heads * halfDim;

    if (index >= total) {
        return;
    }

    let pair = index % halfDim;
    let row = index / halfDim;
    let token = row / p.heads;

    let base = row * p.dim;

    let exponent =
        f32(pair * 2u) / f32(p.dim);

    let invFreq =
        pow(p.theta, -exponent);

    let angle =
        f32(token) * invFreq;

    let c = cos(angle);
    let s = sin(angle);

    let a = x[base + pair];
    let b = x[base + pair + halfDim];

    y[base + pair] =
        a * c - b * s;

    y[base + pair + halfDim] =
        b * c + a * s;
}
`;

async function runRoPE(
    device,
    input,
    seq,
    heads,
    theta,
    name
) {
    assert(
        input.length === seq * heads * HEAD_DIM,
        name + " 输入 Shape 错误"
    );

    return runKernel(
        device,
        name,
        ROPE_SHADER,
        [input],
        input.length,
        makeParams(
            [
                seq,
                heads,
                HEAD_DIM,
                theta
            ],
            [3]
        ),
        Math.ceil(
            seq * heads * (HEAD_DIM / 2) / 64
        )
    );
}

/* =========================================
   CAUSAL GROUPED QUERY ATTENTION
========================================= */

const GQA_SHADER = `
struct Params {
    seq: u32,
    qHeads: u32,
    kvHeads: u32,
    dim: u32
};

@group(0) @binding(0)
var<storage, read> q: array<f32>;

@group(0) @binding(1)
var<storage, read> k: array<f32>;

@group(0) @binding(2)
var<storage, read> v: array<f32>;

@group(0) @binding(3)
var<storage, read_write> y: array<f32>;

@group(0) @binding(4)
var<uniform> p: Params;

@compute @workgroup_size(1)
fn main(
    @builtin(global_invocation_id) gid: vec3<u32>
) {
    let row = gid.x;

    let totalRows =
        p.seq * p.qHeads;

    if (row >= totalRows) {
        return;
    }

    let token = row / p.qHeads;
    let qHead = row % p.qHeads;

    let groups =
        p.qHeads / p.kvHeads;

    let kvHead =
        qHead / groups;

    let qBase =
        row * p.dim;

    var scores: array<f32, 64>;

    var maximum = -3.402823e+38;

    let scale =
        inverseSqrt(f32(p.dim));

    for (
        var t = 0u;
        t <= token;
        t = t + 1u
    ) {
        let kBase =
            (t * p.kvHeads + kvHead) * p.dim;

        var score = 0.0;

        for (
            var d = 0u;
            d < p.dim;
            d = d + 1u
        ) {
            score +=
                q[qBase + d] *
                k[kBase + d];
        }

        score *= scale;

        scores[t] = score;

        maximum = max(
            maximum,
            score
        );
    }

    var denominator = 0.0;

    for (
        var t = 0u;
        t <= token;
        t = t + 1u
    ) {
        let value = exp(
            scores[t] - maximum
        );

        scores[t] = value;

        denominator += value;
    }

    let outBase =
        row * p.dim;

    for (
        var d = 0u;
        d < p.dim;
        d = d + 1u
    ) {
        var value = 0.0;

        for (
            var t = 0u;
            t <= token;
            t = t + 1u
        ) {
            let vBase =
                (t * p.kvHeads + kvHead) * p.dim;

            value +=
                (scores[t] / denominator) *
                v[vBase + d];
        }

        y[outBase + d] = value;
    }
}
`;

async function runGQA(
    device,
    q,
    k,
    v,
    seq
) {
    assert(
        seq >= 1 && seq <= MAX_TOKENS,
        "GQA 当前支持 1–64 Token，当前：" + seq
    );

    const output = await runKernel(
        device,
        "Causal GQA Attention",
        GQA_SHADER,
        [
            q,
            k,
            v
        ],
        seq * HIDDEN,
        makeParams([
            seq,
            Q_HEADS,
            KV_HEADS,
            HEAD_DIM
        ]),
        seq * Q_HEADS
    );

    log("PASS | Query Heads = 16");
    log("PASS | Key/Value Heads = 8");
    log("PASS | GQA Group Size = 2");
    log("PASS | Causal Attention");

    return output;
}

/* =========================================
   RESIDUAL
========================================= */

const ADD_SHADER = `
struct Params {
    length: u32,
    pad0: u32,
    pad1: u32,
    pad2: u32
};

@group(0) @binding(0)
var<storage, read> a: array<f32>;

@group(0) @binding(1)
var<storage, read> b: array<f32>;

@group(0) @binding(2)
var<storage, read_write> y: array<f32>;

@group(0) @binding(3)
var<uniform> p: Params;

@compute @workgroup_size(64)
fn main(
    @builtin(global_invocation_id) gid: vec3<u32>
) {
    let index = gid.x;

    if (index >= p.length) {
        return;
    }

    y[index] = a[index] + b[index];
}
`;

async function runResidual(
    device,
    a,
    b
) {
    assert(
        a.length === b.length,
        "Residual Shape 不一致"
    );

    return runKernel(
        device,
        "Attention Residual",
        ADD_SHADER,
        [
            a,
            b
        ],
        a.length,
        makeParams([
            a.length,
            0,
            0,
            0
        ]),
        Math.ceil(a.length / 64)
    );
}

/* =========================================
   MAIN
========================================= */

async function run() {
    if (running) {
        throw new Error(
            "Attention GPU 正在运行"
        );
    }

    running = true;

    const button = $("dreamliteAttentionRun");
    const output = $("dreamliteAttentionLog");

    if (button) button.disabled = true;
    if (output) output.textContent = "";

    try {
        log("========== DREAMLITE ATTENTION GPU V" + VERSION + " ==========");

        const runtime =
            window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready" &&
            runtime.device,
            "现有 Runtime 尚未就绪，请先连接本地模型"
        );

        const device = runtime.device;

        log("PASS | 复用现有 Runtime");
        log("PASS | 复用现有 GPU Device");
        log("PASS | 复用现有 IndexedDB");
        log("PASS | 不重新导入模型");

        log(
            "GPU MAX BUFFER | " +
            device.limits.maxBufferSize
        );

        log(
            "GPU MAX STORAGE | " +
            device.limits.maxStorageBufferBindingSize
        );

        /* Tokenizer */

        assert(
            window.DreamLiteTokenizerLoader &&
            typeof window.DreamLiteTokenizerLoader.initialize === "function",
            "Tokenizer Loader 未加载"
        );

        await window.DreamLiteTokenizerLoader.initialize();

        const tokenizer =
            window.DreamLiteTokenizer;

        assert(
            tokenizer &&
            typeof tokenizer.encode === "function",
            "Tokenizer 尚未初始化"
        );

        const prompt =
            $("imagePrompt")?.value.trim();

        assert(
            prompt,
            "请先填写图片提示词"
        );

        const tokenIds = Array.from(
            tokenizer.encode(prompt)
        );

        assert(
            tokenIds.length > 0 &&
            tokenIds.length <= MAX_TOKENS,
            "当前测试支持 1–64 Token。当前 Token 数：" +
            tokenIds.length
        );

        assert(
            tokenIds.every(id =>
                Number.isInteger(id) &&
                id >= 0 &&
                id < VOCAB_SIZE
            ),
            "Token ID 超出词表范围"
        );

        const seq = tokenIds.length;

        log("PASS | Real Prompt Tokenization");
        log("PROMPT | " + prompt);
        log("TOKEN COUNT | " + seq);
        log("TOKEN IDS | " + JSON.stringify(tokenIds));

        /* Config */

        const root = await readJSON(
            runtime,
            "text_encoder/config.json"
        );

        const config =
            root.text_config || root;

        assert(
            Number(config.hidden_size) === HIDDEN,
            "Hidden Size 不匹配"
        );

        assert(
            Number(config.num_attention_heads) === Q_HEADS,
            "Q Heads 不匹配"
        );

        assert(
            Number(config.num_key_value_heads) === KV_HEADS,
            "KV Heads 不匹配"
        );

        const epsilon = Number(
            config.rms_norm_eps || 1e-6
        );

        const theta = Number(
            config.rope_theta || 5000000
        );

        const mropeSection =
            config.mrope_section ||
            config.rope_scaling?.mrope_section ||
            root.mrope_section ||
            [24, 20, 20];

        assert(
            Array.isArray(mropeSection) &&
            mropeSection.length === 3 &&
            mropeSection.reduce(
                (a, b) => a + Number(b),
                0
            ) === 64,
            "mRoPE Section 配置不符合 Head Dim"
        );

        assert(
            Number.isFinite(theta) && theta > 0,
            "RoPE Theta 错误"
        );

        log("PASS | Text Config");
        log("CONFIG | Hidden = " + HIDDEN);
        log("CONFIG | Q Heads = " + Q_HEADS);
        log("CONFIG | KV Heads = " + KV_HEADS);
        log("CONFIG | Head Dim = " + HEAD_DIM);
        log("CONFIG | RMSNorm epsilon = " + epsilon);
        log("CONFIG | RoPE Theta = " + theta);
        log(
            "CONFIG | mRoPE Section = " +
            JSON.stringify(mropeSection)
        );

        log("INFO | 当前执行 Text-only RoPE 路径");

        /* Safetensors */

        const model = await runtime.readHeader(
            MODEL_PATH
        );

        assert(
            model.tensorCount === 625,
            "Text Encoder Tensor 数量异常"
        );

        log(
            "PASS | Safetensors Header = " +
            model.tensorCount
        );

        const prefix =
            "model.language_model.layers.0.";

        const attention =
            prefix + "self_attn.";

        const embeddingTensor = getTensor(
            model,
            "model.language_model.embed_tokens.weight",
            [VOCAB_SIZE, HIDDEN]
        );

        const inputNormTensor = getTensor(
            model,
            prefix + "input_layernorm.weight",
            [HIDDEN]
        );

        const qTensor = getTensor(
            model,
            attention + "q_proj.weight",
            [HIDDEN, HIDDEN]
        );

        const kTensor = getTensor(
            model,
            attention + "k_proj.weight",
            [KV_HEADS * HEAD_DIM, HIDDEN]
        );

        const vTensor = getTensor(
            model,
            attention + "v_proj.weight",
            [KV_HEADS * HEAD_DIM, HIDDEN]
        );

        const qNormTensor = getTensor(
            model,
            attention + "q_norm.weight",
            [HEAD_DIM]
        );

        const kNormTensor = getTensor(
            model,
            attention + "k_norm.weight",
            [HEAD_DIM]
        );

        const oTensor = getTensor(
            model,
            attention + "o_proj.weight",
            [HIDDEN, HIDDEN]
        );

        const qBiasTensor = optionalTensor(
            model,
            attention + "q_proj.bias",
            [HIDDEN]
        );

        const kBiasTensor = optionalTensor(
            model,
            attention + "k_proj.bias",
            [KV_HEADS * HEAD_DIM]
        );

        const vBiasTensor = optionalTensor(
            model,
            attention + "v_proj.bias",
            [KV_HEADS * HEAD_DIM]
        );

        const oBiasTensor = optionalTensor(
            model,
            attention + "o_proj.bias",
            [HIDDEN]
        );

        log("PASS | Embedding Tensor");
        log("PASS | Input RMSNorm Tensor");
        log("PASS | Q/K/V Projection Tensor");
        log("PASS | Q/K RMSNorm Tensor");
        log("PASS | O Projection Tensor");

        /* Embedding Gather */

        const embedding = new Float32Array(
            seq * HIDDEN
        );

        const rowCache = new Map();

        for (let t = 0; t < seq; t++) {
            let row = rowCache.get(tokenIds[t]);

            if (!row) {
                const start =
                    tokenIds[t] * HIDDEN;

                row = await readTensorRange(
                    model,
                    embeddingTensor,
                    start,
                    HIDDEN
                );

                rowCache.set(
                    tokenIds[t],
                    row
                );
            }

            embedding.set(
                row,
                t * HIDDEN
            );

            log(
                "PASS | Embedding " +
                (t + 1) + "/" + seq
            );
        }

        checkFinite(
            "Real Embedding",
            embedding
        );

        /* Input RMSNorm */

        const inputNormWeight = await readTensor(
            model,
            inputNormTensor
        );

        const inputNorm = await runRMS(
            device,
            embedding,
            inputNormWeight,
            seq,
            HIDDEN,
            epsilon,
            "Input RMSNorm"
        );

        /* Read QKV weights */

        log("========== LOAD REAL QKV WEIGHTS ==========");

        const qWeight = await readTensor(
            model,
            qTensor
        );

        const kWeight = await readTensor(
            model,
            kTensor
        );

        const vWeight = await readTensor(
            model,
            vTensor
        );

        const qBias = qBiasTensor
            ? await readTensor(model, qBiasTensor)
            : new Float32Array(HIDDEN);

        const kBias = kBiasTensor
            ? await readTensor(model, kBiasTensor)
            : new Float32Array(KV_HEADS * HEAD_DIM);

        const vBias = vBiasTensor
            ? await readTensor(model, vBiasTensor)
            : new Float32Array(KV_HEADS * HEAD_DIM);

        log("PASS | Q/K/V Real Weights");

        log(
            "INFO | Q Bias = " +
            Boolean(qBiasTensor)
        );

        log(
            "INFO | K Bias = " +
            Boolean(kBiasTensor)
        );

        log(
            "INFO | V Bias = " +
            Boolean(vBiasTensor)
        );

        /* QKV Projection */

        const q = await runProjection(
            device,
            inputNorm,
            qWeight,
            qBias,
            seq,
            HIDDEN,
            HIDDEN,
            "Q Projection"
        );

        const k = await runProjection(
            device,
            inputNorm,
            kWeight,
            kBias,
            seq,
            HIDDEN,
            KV_HEADS * HEAD_DIM,
            "K Projection"
        );

        const v = await runProjection(
            device,
            inputNorm,
            vWeight,
            vBias,
            seq,
            HIDDEN,
            KV_HEADS * HEAD_DIM,
            "V Projection"
        );

        log("PASS | Q Projection GPU");
        log("PASS | K Projection GPU");
        log("PASS | V Projection GPU");

        /* Q/K RMSNorm */

        const qNormWeight = await readTensor(
            model,
            qNormTensor
        );

        const kNormWeight = await readTensor(
            model,
            kNormTensor
        );

        const qNorm = await runRMS(
            device,
            q,
            qNormWeight,
            seq * Q_HEADS,
            HEAD_DIM,
            epsilon,
            "Q RMSNorm"
        );

        const kNorm = await runRMS(
            device,
            k,
            kNormWeight,
            seq * KV_HEADS,
            HEAD_DIM,
            epsilon,
            "K RMSNorm"
        );

        log("PASS | Q RMSNorm");
        log("PASS | K RMSNorm");

        /* RoPE */

        const qRope = await runRoPE(
            device,
            qNorm,
            seq,
            Q_HEADS,
            theta,
            "Qwen3-VL Q RoPE"
        );

        const kRope = await runRoPE(
            device,
            kNorm,
            seq,
            KV_HEADS,
            theta,
            "Qwen3-VL K RoPE"
        );

        log("PASS | Qwen3-VL Text Split-Half RoPE");

        /* GQA */

        const attentionOutput = await runGQA(
            device,
            qRope,
            kRope,
            v,
            seq
        );

        /* O Projection */

        const oWeight = await readTensor(
            model,
            oTensor
        );

        const oBias = oBiasTensor
            ? await readTensor(model, oBiasTensor)
            : new Float32Array(HIDDEN);

        const oProjected = await runProjection(
            device,
            attentionOutput,
            oWeight,
            oBias,
            seq,
            HIDDEN,
            HIDDEN,
            "O Projection"
        );

        log("PASS | O Projection GPU");

        /* Attention Residual */

        const hiddenStates = await runResidual(
            device,
            oProjected,
            embedding
        );

        const stats = checkFinite(
            "Attention Residual Output",
            hiddenStates
        );

        assert(
            hiddenStates.length === seq * HIDDEN,
            "Attention 输出 Shape 错误"
        );

        const result = {
            version: VERSION,
            success: true,

            prompt,
            tokenIds,
            sequenceLength: seq,

            qHeads: Q_HEADS,
            kvHeads: KV_HEADS,
            headDim: HEAD_DIM,

            qShape: [seq, HIDDEN],
            kShape: [seq, KV_HEADS * HEAD_DIM],
            vShape: [seq, KV_HEADS * HEAD_DIM],

            attentionShape: [seq, HIDDEN],
            hiddenShape: [seq, HIDDEN],

            inputRMSNorm: true,
            qRMSNorm: true,
            kRMSNorm: true,

            textRoPE: true,
            ropeType: "Qwen3-VL split-half text path",

            gqa: true,
            oProjection: true,
            attentionResidual: true,

            outputStats: stats,

            /*
             * V55 DEBUG TRACE
             *
             * 这里保存的是本次真实 GPU 前向使用的数组引用。
             * 不复制大型权重，不重新读取模型。
             *
             * 后续 CPU/GPU parity audit 可以直接读取这些数据。
             */
            debug: {
                epsilon,
                theta,

                embedding,
                inputNorm,
                inputNormWeight,

                q,
                k,
                v,

                qBias,
                kBias,
                vBias,

                qWeight,
                kWeight,
                vWeight,

                qNorm,
                kNorm,
                qNormWeight,
                kNormWeight,

                qRope,
                kRope,

                attentionOutput,

                oProjected,
                oWeight,
                oBias
            },

            hiddenStates,

            fullLayer0: false,
            fullTextEncoder: false
        };

        window.DreamLiteTextEncoderAttentionResult =
            result;

        log("PASS | V55 Debug Trace Export");
        log("DEBUG | Real Embedding = available");
        log("DEBUG | Input RMSNorm = available");
        log("DEBUG | Q/K/V = available");
        log("DEBUG | Q/K RMSNorm = available");
        log("DEBUG | Q/K RoPE = available");
        log("DEBUG | GQA Output = available");
        log("DEBUG | O Projection = available");
        log("DEBUG | Real Weights = available");

        log("========== ATTENTION FINAL REPORT ==========");

        log("PASS | Real Prompt Tokenization");
        log("PASS | Real Embedding Gather");
        log("PASS | Input RMSNorm GPU");
        log("PASS | Q/K/V Projection GPU");
        log("PASS | Q RMSNorm GPU");
        log("PASS | K RMSNorm GPU");
        log("PASS | Text Split-Half RoPE GPU");
        log("PASS | Causal GQA Attention GPU");
        log("PASS | O Projection GPU");
        log("PASS | Attention Residual GPU");

        log(
            "PASS | Output Shape = [" +
            seq + ",2048]"
        );

        log("WAIT | Post Attention RMSNorm");
        log("WAIT | MLP Gate / Up / Down");
        log("WAIT | MLP Residual");
        log("WAIT | Layer 0 完整输出");
        log("WAIT | 其余 27 层 Transformer");

        log("TEXT ENCODER FULL FORWARD = false");
        log("IMAGE GENERATION READY = false");

        log("========== ATTENTION GPU V" + VERSION + " PASS ==========");

        return result;

    } catch (error) {
        log("========== ATTENTION ERROR ==========");

        log(
            "ERROR NAME | " +
            (error.name || "Unknown")
        );

        log(
            "ERROR MESSAGE | " +
            (error.message || String(error))
        );

        log(
            "ERROR STACK | " +
            (error.stack || "无")
        );

        console.error(
            "[DreamLite Attention Error]",
            error
        );

        window.DreamLiteTextEncoderAttentionResult = {
            version: VERSION,
            success: false,
            error: error.message || String(error)
        };

        throw error;

    } finally {
        running = false;

        if (button) {
            button.disabled = false;
        }
    }
}

/* =========================================
   UI
========================================= */

function install() {
    if ($("dreamliteAttentionCard")) {
        return true;
    }

    const target = $("tab-image");

    if (!target) {
        return false;
    }

    const card = document.createElement("div");

    card.className = "card";
    card.id = "dreamliteAttentionCard";

    card.innerHTML = `
        <h3 style="color:#93c5fd">
            Text Encoder Attention GPU V${VERSION}
        </h3>

        <p class="hint">
            Qwen3-VL Layer 0 Attention GPU 测试：
            真实 Embedding、Input RMSNorm、
            Q/K/V、Q/K RMSNorm、Text RoPE、
            Causal GQA、O Projection 和 Residual。
            支持最多 64 Token，复用本地模型，不重新导入。
            V55 Debug Trace 已启用。
        </p>

        <button
            id="dreamliteAttentionRun"
            type="button"
            style="width:100%">
            执行 Attention GPU V0.2.2
        </button>

        <pre
            id="dreamliteAttentionLog"
            style="
                white-space:pre-wrap;
                overflow-wrap:anywhere;
                background:#080d18;
                color:#d1d5db;
                padding:10px;
                border-radius:10px;
                max-height:460px;
                overflow:auto;
                font-size:11px;
                line-height:1.55
            ">等待执行……</pre>
    `;

    target.appendChild(card);

    $("dreamliteAttentionRun").addEventListener(
        "click",
        async () => {
            const btn = $("dreamliteAttentionRun");

            btn.disabled = true;
            btn.textContent = "正在执行 GPU 前向……";

            try {
                await run();

                btn.textContent =
                    "Attention GPU 测试完成";

            } catch (error) {
                btn.textContent =
                    "测试失败，请查看日志";

            } finally {
                btn.disabled = false;
            }
        }
    );

    log(
        "PASS | Attention GPU V" + VERSION + " 测试卡片已安装"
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

window.DreamLiteTextEncoderAttention = {
    version: VERSION,
    run
};

})();
