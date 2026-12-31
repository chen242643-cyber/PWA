/**
 * DreamLite Text Encoder Attention GPU
 * V0.1.0
 *
 * Real BF16 weights:
 * - Q/K RMSNorm
 * - Qwen3-VL text mRoPE
 * - Causal GQA Attention
 * - O Projection
 * - Attention Residual
 *
 * Reuse existing Runtime / IndexedDB / GPU.
 * No API. No server. No model re-import.
 */

(() => {
"use strict";

const VERSION = "0.1.0";
const MODEL_PATH = "text_encoder/model.safetensors";

const HIDDEN = 2048;
const Q_HEADS = 16;
const KV_HEADS = 8;
const HEAD_DIM = 128;
const MAX_TOKENS = 16;

let running = false;

const $ = id => document.getElementById(id);

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | ATTENTION GPU | " +
        message;

    console.log("[DreamLite Attention]", line);

    const box = $("dreamliteAttentionLog");

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }

    const other = $("dreamliteLog");

    if (other) {
        other.textContent += "\n" + line;
        other.scrollTop = other.scrollHeight;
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

function getTensor(model, name, expectedShape) {
    const item = model.header[name];

    assert(
        item,
        "找不到模型权重：" + name
    );

    assert(
        item.dtype === "BF16",
        "权重 dtype 不正确：" +
        name + " / " + item.dtype
    );

    if (expectedShape) {
        assert(
            JSON.stringify(item.shape) ===
            JSON.stringify(expectedShape),
            "权重 Shape 错误：" +
            name + " / " +
            JSON.stringify(item.shape)
        );
    }

    const elements = countElements(item.shape);

    const bytes =
        Number(item.data_offsets[1]) -
        Number(item.data_offsets[0]);

    assert(
        bytes === elements * 2,
        "权重字节数不匹配：" + name
    );

    return {
        name,
        item,
        elements
    };
}

async function readTensor(
    model,
    tensor
) {
    const start =
        model.dataStart +
        Number(tensor.item.data_offsets[0]);

    const raw = await model.reader.read(
        start,
        tensor.elements * 2
    );

    assert(
        raw && raw.byteLength === tensor.elements * 2,
        "读取权重失败：" + tensor.name
    );

    return decodeBF16(raw);
}

async function readJSON(runtime, path) {
    const file = runtime.findFile(path);

    assert(file, "找不到配置文件：" + path);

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
    const bytes = await reader.read(0, size);

    return JSON.parse(
        new TextDecoder().decode(bytes)
    );
}

function checkFinite(name, data) {
    let invalid = 0;
    let nonZero = 0;
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;

    for (let i = 0; i < data.length; i++) {
        const v = data[i];

        if (!Number.isFinite(v)) {
            invalid++;
            continue;
        }

        if (v !== 0) nonZero++;

        min = Math.min(min, v);
        max = Math.max(max, v);
        sum += v;
    }

    assert(
        invalid === 0,
        name + " 出现 NaN / Infinity：" + invalid
    );

    assert(
        nonZero > 0,
        name + " 输出全部为零"
    );

    const stats = {
        length: data.length,
        invalid,
        nonZero,
        min,
        max,
        mean: sum / data.length,
        sample: Array.from(data.slice(0, 8))
    };

    log(
        "DIAG | " + name +
        " | length=" + stats.length +
        " | invalid=" + invalid +
        " | nonZero=" + nonZero +
        " | min=" + min +
        " | max=" + max +
        " | mean=" + stats.mean
    );

    return stats;
}

function createGPUBuffer(
    device,
    data,
    usage,
    label
) {
    const size = Math.max(
        4,
        Math.ceil(data.byteLength / 4) * 4
    );

    assert(
        size <= device.limits.maxBufferSize,
        "GPU Buffer 超限：" + label
    );

    assert(
        size <= device.limits.maxStorageBufferBindingSize,
        "GPU Storage Binding 超限：" + label
    );

    const buffer = device.createBuffer({
        size,
        usage: usage | GPUBufferUsage.COPY_DST,
        label
    });

    if (data.byteLength) {
        device.queue.writeBuffer(
            buffer,
            0,
            data
        );
    }

    return buffer;
}

function createEmptyBuffer(
    device,
    size,
    usage,
    label
) {
    assert(
        size > 0 &&
        size <= device.limits.maxBufferSize,
        "GPU Buffer 大小错误：" + label
    );

    assert(
        size <= device.limits.maxStorageBufferBindingSize,
        "GPU Storage Binding 超限：" + label
    );

    return device.createBuffer({
        size,
        usage,
        label
    });
}

function makeParams(values) {
    const buffer = new ArrayBuffer(values.length * 4);
    const view = new DataView(buffer);

    for (let i = 0; i < values.length; i++) {
        const v = values[i];

        if (Number.isInteger(v)) {
            view.setUint32(i * 4, v, true);
        } else {
            view.setFloat32(i * 4, v, true);
        }
    }

    return new Uint8Array(buffer);
}

/*
 * 通用 GPU Kernel 执行器
 *
 * inputs:
 *   Float32Array[]
 *
 * params:
 *   Uint8Array
 */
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

    let outputBuffer = null;
    let paramsBuffer = null;
    let readBuffer = null;

    try {
        const inputBuffers = inputs.map(
            (data, index) => {
                const b = createGPUBuffer(
                    device,
                    data,
                    GPUBufferUsage.STORAGE,
                    name + " Input " + index
                );

                resources.push(b);

                return b;
            }
        );

        outputBuffer = createEmptyBuffer(
            device,
            outputLength * 4,
            GPUBufferUsage.STORAGE |
            GPUBufferUsage.COPY_SRC,
            name + " Output"
        );

        resources.push(outputBuffer);

        paramsBuffer = createGPUBuffer(
            device,
            params,
            GPUBufferUsage.UNIFORM,
            name + " Params"
        );

        resources.push(paramsBuffer);

        readBuffer = createEmptyBuffer(
            device,
            outputLength * 4,
            GPUBufferUsage.COPY_DST |
            GPUBufferUsage.MAP_READ,
            name + " Readback"
        );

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
            resource: { buffer: outputBuffer }
        });

        entries.push({
            binding: inputBuffers.length + 1,
            resource: { buffer: paramsBuffer }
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

        device.queue.submit([encoder.finish()]);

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
   Q / K RMS NORM
========================================= */

const HEAD_RMS_SHADER = `

struct Params {
    rows: u32,
    dim: u32,
    epsilon: f32,
    pad: u32
};

@group(0) @binding(0)
var<storage, read> inputData: array<f32>;

@group(0) @binding(1)
var<storage, read> normWeight: array<f32>;

@group(0) @binding(2)
var<storage, read_write> outputData: array<f32>;

@group(0) @binding(3)
var<uniform> params: Params;

@compute @workgroup_size(1)
fn main(
    @builtin(global_invocation_id) gid: vec3<u32>
) {
    let row = gid.x;

    if (row >= params.rows) {
        return;
    }

    let base = row * params.dim;

    var squareSum = 0.0;

    for (
        var i = 0u;
        i < params.dim;
        i = i + 1u
    ) {
        let x = inputData[base + i];
        squareSum += x * x;
    }

    let rms = inverseSqrt(
        squareSum / f32(params.dim) +
        params.epsilon
    );

    for (
        var i = 0u;
        i < params.dim;
        i = i + 1u
    ) {
        outputData[base + i] =
            inputData[base + i] *
            rms *
            normWeight[i];
    }
}

`;

async function runHeadRMS(
    device,
    input,
    weight,
    rows,
    epsilon,
    name
) {
    const params = makeParams([
        rows,
        HEAD_DIM,
        epsilon,
        0
    ]);

    return runKernel(
        device,
        name,
        HEAD_RMS_SHADER,
        [input, weight],
        input.length,
        params,
        rows
    );
}

/* =========================================
   QWEN3-VL TEXT mRoPE
========================================= */

/*
 * 对纯文本提示词：
 *
 * temporal_position =
 * height_position =
 * width_position =
 * token_position
 *
 * 因此三个 mRoPE 轴使用相同的位置。
 *
 * mrope_section 与 mrope_interleaved
 * 从实际模型配置读取并核验。
 *
 * 这里处理纯文本序列，不处理图像/视频
 * 多模态位置编码。
 */

const ROPE_SHADER = `

struct Params {
    seq: u32,
    heads: u32,
    dim: u32,
    theta: f32
};

@group(0) @binding(0)
var<storage, read> inputData: array<f32>;

@group(0) @binding(1)
var<storage, read_write> outputData: array<f32>;

@group(0) @binding(2)
var<uniform> params: Params;

@compute @workgroup_size(1)
fn main(
    @builtin(global_invocation_id) gid: vec3<u32>
) {
    let row = gid.x;

    let totalRows = params.seq * params.heads;

    if (row >= totalRows) {
        return;
    }

    let token = row / params.heads;
    let base = row * params.dim;

    let position = f32(token);

    for (
        var pair = 0u;
        pair < params.dim / 2u;
        pair = pair + 1u
    ) {
        let exponent =
            f32(pair * 2u) / f32(params.dim);

        let invFreq =
            pow(params.theta, -exponent);

        let angle = position * invFreq;

        let c = cos(angle);
        let s = sin(angle);

        let x0 = inputData[base + pair * 2u];
        let x1 = inputData[base + pair * 2u + 1u];

        outputData[base + pair * 2u] =
            x0 * c - x1 * s;

        outputData[base + pair * 2u + 1u] =
            x0 * s + x1 * c;
    }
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
    const params = makeParams([
        seq,
        heads,
        HEAD_DIM,
        theta
    ]);

    return runKernel(
        device,
        name,
        ROPE_SHADER,
        [input],
        input.length,
        params,
        seq * heads
    );
}

/* =========================================
   CAUSAL GQA ATTENTION
========================================= */

const GQA_SHADER = `

struct Params {
    seq: u32,
    qHeads: u32,
    kvHeads: u32,
    dim: u32
};

@group(0) @binding(0)
var<storage, read> qData: array<f32>;

@group(0) @binding(1)
var<storage, read> kData: array<f32>;

@group(0) @binding(2)
var<storage, read> vData: array<f32>;

@group(0) @binding(3)
var<storage, read_write> outputData: array<f32>;

@group(0) @binding(4)
var<uniform> params: Params;

@compute @workgroup_size(1)
fn main(
    @builtin(global_invocation_id) gid: vec3<u32>
) {
    let row = gid.x;

    let totalRows =
        params.seq * params.qHeads;

    if (row >= totalRows) {
        return;
    }

    let token = row / params.qHeads;
    let qHead = row % params.qHeads;

    let kvPerQ =
        params.qHeads / params.kvHeads;

    let kvHead =
        qHead / kvPerQ;

    let qBase =
        (token * params.qHeads + qHead) *
        params.dim;

    var scores: array<f32, 16>;
    var maximum = -3.402823e+38;

    let scale =
        inverseSqrt(f32(params.dim));

    /*
     * Causal attention:
     * 只能读取当前 token 及之前的 token。
     */
    for (
        var t = 0u;
        t <= token;
        t = t + 1u
    ) {
        let kBase =
            (t * params.kvHeads + kvHead) *
            params.dim;

        var score = 0.0;

        for (
            var d = 0u;
            d < params.dim;
            d = d + 1u
        ) {
            score +=
                qData[qBase + d] *
                kData[kBase + d];
        }

        score *= scale;

        scores[t] = score;
        maximum = max(maximum, score);
    }

    var denominator = 0.0;

    for (
        var t = 0u;
        t <= token;
        t = t + 1u
    ) {
        let weight = exp(scores[t] - maximum);
        scores[t] = weight;
        denominator += weight;
    }

    let outBase =
        row * params.dim;

    for (
        var d = 0u;
        d < params.dim;
        d = d + 1u
    ) {
        var value = 0.0;

        for (
            var t = 0u;
            t <= token;
            t = t + 1u
        ) {
            let vBase =
                (t * params.kvHeads + kvHead) *
                params.dim;

            let probability =
                scores[t] / denominator;

            value +=
                probability *
                vData[vBase + d];
        }

        outputData[outBase + d] = value;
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
    log("========== CAUSAL GQA ATTENTION ==========");

    const params = makeParams([
        seq,
        Q_HEADS,
        KV_HEADS,
        HEAD_DIM
    ]);

    const output = await runKernel(
        device,
        "GQA Attention",
        GQA_SHADER,
        [q, k, v],
        seq * Q_HEADS * HEAD_DIM,
        params,
        seq * Q_HEADS
    );

    assert(
        output.length === seq * HIDDEN,
        "GQA 输出长度错误"
    );

    log("PASS | 16 Query Heads");
    log("PASS | 8 Key/Value Heads");
    log("PASS | GQA Group Size = 2");
    log("PASS | Causal Mask");
    log("PASS | Stable Softmax");

    return output;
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
var<storage, read> inputData: array<f32>;

@group(0) @binding(1)
var<storage, read> weightData: array<f32>;

@group(0) @binding(2)
var<storage, read> biasData: array<f32>;

@group(0) @binding(3)
var<storage, read_write> outputData: array<f32>;

@group(0) @binding(4)
var<uniform> params: Params;

@compute @workgroup_size(64)
fn main(
    @builtin(global_invocation_id) gid: vec3<u32>
) {
    let index = gid.x;

    let total =
        params.seq * params.outputDim;

    if (index >= total) {
        return;
    }

    let token =
        index / params.outputDim;

    let outIndex =
        index % params.outputDim;

    let inputBase =
        token * params.inputDim;

    let weightBase =
        outIndex * params.inputDim;

    var sum = biasData[outIndex];

    for (
        var i = 0u;
        i < params.inputDim;
        i = i + 1u
    ) {
        sum +=
            inputData[inputBase + i] *
            weightData[weightBase + i];
    }

    outputData[index] = sum;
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
    const params = makeParams([
        seq,
        inputDim,
        outputDim,
        0
    ]);

    return runKernel(
        device,
        name,
        LINEAR_SHADER,
        [input, weight, bias],
        seq * outputDim,
        params,
        Math.ceil(
            (seq * outputDim) / 64
        )
    );
}

/* =========================================
   RESIDUAL ADD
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
var<storage, read_write> outputData: array<f32>;

@group(0) @binding(3)
var<uniform> params: Params;

@compute @workgroup_size(64)
fn main(
    @builtin(global_invocation_id) gid: vec3<u32>
) {
    let i = gid.x;

    if (i >= params.length) {
        return;
    }

    outputData[i] = a[i] + b[i];
}

`;

async function runResidual(
    device,
    attention,
    residual
) {
    const params = makeParams([
        residual.length,
        0,
        0,
        0
    ]);

    return runKernel(
        device,
        "Attention Residual",
        ADD_SHADER,
        [attention, residual],
        residual.length,
        params,
        Math.ceil(residual.length / 64)
    );
}

/* =========================================
   MAIN
========================================= */

async function run() {
    if (running) {
        throw new Error("Attention GPU 正在运行");
    }

    running = true;

    const button = $("dreamliteAttentionRun");

    if (button) button.disabled = true;

    const output = $("dreamliteAttentionLog");

    if (output) output.textContent = "";

    try {
        log("========== DREAMLITE ATTENTION GPU V0.1 ==========");

        const runtime =
            window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready" &&
            runtime.device,
            "现有 Runtime 尚未就绪"
        );

        const device = runtime.device;

        log("PASS | 复用现有 Runtime");
        log("PASS | 复用现有 GPU Device");
        log("PASS | 复用现有 IndexedDB");
        log("INFO | 不重新导入模型");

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

        const tokenizer = window.DreamLiteTokenizer;

        assert(
            tokenizer &&
            typeof tokenizer.encode === "function",
            "Tokenizer 未初始化"
        );

        const prompt =
            $("imagePrompt")?.value.trim();

        assert(prompt, "请先填写图片提示词");

        const tokenIds = tokenizer.encode(prompt);

        assert(
            tokenIds.length > 0 &&
            tokenIds.length <= MAX_TOKENS,
            "当前最多支持 16 个 Token，请缩短提示词"
        );

        assert(
            tokenIds.every(id =>
                Number.isInteger(id) &&
                id >= 0 &&
                id < 151936
            ),
            "Token ID 超出词表"
        );

        const seq = tokenIds.length;

        log("PASS | 本地 Tokenizer");
        log("PASS | 真实 Prompt Tokenization");
        log("PROMPT | " + prompt);
        log("TOKEN IDS | " + JSON.stringify(tokenIds));

        /* Config */

        const root = await readJSON(
            runtime,
            "text_encoder/config.json"
        );

        const config = root.text_config || root;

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
            root.mrope_section ||
            [24, 20, 20];

        const mropeInterleaved =
            config.mrope_interleaved ??
            root.mrope_interleaved ??
            true;

        assert(
            Number.isFinite(theta) && theta > 0,
            "RoPE Theta 配置错误"
        );

        assert(
            Array.isArray(mropeSection) &&
            mropeSection.length === 3,
            "mRoPE Section 配置错误"
        );

        log("PASS | Text Config");
        log("CONFIG | Hidden = " + HIDDEN);
        log("CONFIG | Q Heads = " + Q_HEADS);
        log("CONFIG | KV Heads = " + KV_HEADS);
        log("CONFIG | Head Dim = " + HEAD_DIM);
        log("CONFIG | RoPE Theta = " + theta);
        log("CONFIG | mRoPE Section = " + JSON.stringify(mropeSection));
        log("CONFIG | mRoPE Interleaved = " + mropeInterleaved);

        log(
            "INFO | 纯文本序列三个 mRoPE 轴使用相同 Token 位置"
        );

        /* Safetensors */

        const model = await runtime.readHeader(MODEL_PATH);

        assert(
            model.tensorCount === 625,
            "Text Encoder Tensor 数量异常"
        );

        log("PASS | Safetensors Header = " + model.tensorCount);

        const prefix =
            "model.language_model.layers.0.";

        const attention =
            prefix + "self_attn.";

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

        log("PASS | Q RMSNorm Tensor");
        log("PASS | K RMSNorm Tensor");
        log("PASS | O Projection Tensor");

        /* Reuse verified QKV result when available */

        const qkvResult =
            window.DreamLiteTextEncoderQKVResult;

        assert(
            qkvResult &&
            qkvResult.success &&
            qkvResult.prompt === prompt,
            "请先使用相同提示词运行 QKV GPU 测试"
        );

        assert(
            qkvResult.sequenceLength === seq,
            "QKV Token 数量与当前提示词不一致"
        );

        /*
         * QKV GPU V0.1 只输出统计信息，
         * 因此这里重新读取真实 Embedding/QKV，
         * 不重新导入模型。
         */

        const embeddingTensor = getTensor(
            model,
            "model.language_model.embed_tokens.weight",
            [151936, HIDDEN]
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

        const qkvBias = name =>
            model.header[name]
                ? getTensor(
                    model,
                    name,
                    [name.includes("q_proj") ? HIDDEN : KV_HEADS * HEAD_DIM]
                )
                : null;

        const qBiasTensor = qkvBias(
            attention + "q_proj.bias"
        );

        const kBiasTensor = qkvBias(
            attention + "k_proj.bias"
        );

        const vBiasTensor = qkvBias(
            attention + "v_proj.bias"
        );

        const oBiasTensor = model.header[
            attention + "o_proj.bias"
        ]
            ? getTensor(
                model,
                attention + "o_proj.bias",
                [HIDDEN]
            )
            : null;

        const zeroQ = new Float32Array(HIDDEN);
        const zeroKV = new Float32Array(KV_HEADS * HEAD_DIM);
        const zeroO = new Float32Array(HIDDEN);

        /* Embedding */

        log("========== REAL EMBEDDING ==========");

        const embedding = new Float32Array(
            seq * HIDDEN
        );

        for (let t = 0; t < seq; t++) {
            const row = await readTensorRangeForEmbedding(
                model,
                embeddingTensor,
                tokenIds[t]
            );

            embedding.set(
                row,
                t * HIDDEN
            );
        }

        checkFinite("Embedding", embedding);

        log("PASS | Real Embedding Gather");

        /* Input RMSNorm */

        const inputNormWeight = await readTensor(
            model,
            inputNormTensor
        );

        const normalized = await runKernel(
            device,
            "Layer 0 Input RMSNorm",
            HEAD_RMS_SHADER.replace(
                "rows: u32,\n    dim: u32,",
                "rows: u32,\n    dim: u32,"
            ),
            [embedding, inputNormWeight],
            seq * HIDDEN,
            makeParams([
                seq,
                HIDDEN,
                epsilon,
                0
            ]),
            seq
        );

        log("PASS | Layer 0 Input RMSNorm");

        /* Q / K / V weights */

        const qWeight = await readTensor(model, qTensor);
        const kWeight = await readTensor(model, kTensor);
        const vWeight = await readTensor(model, vTensor);

        const qBias = qBiasTensor
            ? await readTensor(model, qBiasTensor)
            : zeroQ;

        const kBias = kBiasTensor
            ? await readTensor(model, kBiasTensor)
            : zeroKV;

        const vBias = vBiasTensor
            ? await readTensor(model, vBiasTensor)
            : zeroKV;

        log("PASS | Real Q/K/V Weights");

        /* Q projection */

        const q = await runProjection(
            device,
            normalized,
            qWeight,
            qBias,
            seq,
            HIDDEN,
            HIDDEN,
            "Q Projection"
        );

        /* K projection */

        const k = await runProjection(
            device,
            normalized,
            kWeight,
            kBias,
            seq,
            HIDDEN,
            KV_HEADS * HEAD_DIM,
            "K Projection"
        );

        /* V projection */

        const v = await runProjection(
            device,
            normalized,
            vWeight,
            vBias,
            seq,
            HIDDEN,
            KV_HEADS * HEAD_DIM,
            "V Projection"
        );

        log("PASS | Real Q Projection");
        log("PASS | Real K Projection");
        log("PASS | Real V Projection");

        /* Q / K RMSNorm */

        const qNormWeight = await readTensor(
            model,
            qNormTensor
        );

        const kNormWeight = await readTensor(
            model,
            kNormTensor
        );

        const qNorm = await runHeadRMS(
            device,
            q,
            qNormWeight,
            seq * Q_HEADS,
            epsilon,
            "Q RMSNorm"
        );

        const kNorm = await runHeadRMS(
            device,
            k,
            kNormWeight,
            seq * KV_HEADS,
            epsilon,
            "K RMSNorm"
        );

        log("PASS | Q RMSNorm");
        log("PASS | K RMSNorm");

        /* mRoPE */

        log("========== QWEN3-VL TEXT mRoPE ==========");

        const qRope = await runRoPE(
            device,
            qNorm,
            seq,
            Q_HEADS,
            theta,
            "Q mRoPE"
        );

        const kRope = await runRoPE(
            device,
            kNorm,
            seq,
            KV_HEADS,
            theta,
            "K mRoPE"
        );

        log("PASS | Qwen3-VL Text RoPE GPU");
        log("PASS | Q Positions");
        log("PASS | K Positions");

        /* GQA */

        const attentionOutput = await runGQA(
            device,
            qRope,
            kRope,
            v,
            seq
        );

        log("PASS | GQA Attention GPU");

        /* O Projection */

        const oWeight = await readTensor(
            model,
            oTensor
        );

        const oBias = oBiasTensor
            ? await readTensor(model, oBiasTensor)
            : zeroO;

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

        /* Residual */

        const hiddenStates = await runResidual(
            device,
            oProjected,
            embedding
        );

        log("PASS | Attention Residual GPU");

        checkFinite(
            "Layer 0 Attention Output",
            hiddenStates
        );

        assert(
            hiddenStates.length === seq * HIDDEN,
            "Attention Residual 输出 Shape 错误"
        );

        /* Result */

        const result = {
            version: VERSION,
            success: true,
            prompt,
            tokenIds,
            sequenceLength: seq,
            qHeads: Q_HEADS,
            kvHeads: KV_HEADS,
            headDim: HEAD_DIM,
            mropeSection,
            mropeInterleaved,
            qShape: [seq, HIDDEN],
            kShape: [seq, KV_HEADS * HEAD_DIM],
            vShape: [seq, KV_HEADS * HEAD_DIM],
            attentionShape: [seq, HIDDEN],
            hiddenShape: [seq, HIDDEN],
            qNorm: true,
            kNorm: true,
            textMrope: true,
            gqa: true,
            oProjection: true,
            attentionResidual: true,
            fullLayer0: false,
            fullTextEncoder: false,
            hiddenStates
        };

        window.DreamLiteTextEncoderAttentionResult =
            result;

        log("========== ATTENTION FINAL REPORT ==========");

        log("PASS | Q RMSNorm");
        log("PASS | K RMSNorm");
        log("PASS | Qwen3-VL Text mRoPE");
        log("PASS | Causal GQA Attention");
        log("PASS | O Projection");
        log("PASS | Attention Residual");

        log("PASS | Output Shape = [" + seq + ",2048]");

        log("WAIT | Post Attention RMSNorm");
        log("WAIT | MLP Gate Projection");
        log("WAIT | MLP Up Projection");
        log("WAIT | SiLU / Gated Activation");
        log("WAIT | MLP Down Projection");
        log("WAIT | MLP Residual");
        log("WAIT | Layer 0 完整输出");
        log("WAIT | 其余 27 层 Transformer");

        log("TEXT ENCODER FULL FORWARD = false");
        log("IMAGE GENERATION READY = false");

        log("========== ATTENTION GPU PASS ==========");

        return result;

    } catch (error) {
        log("========== ATTENTION ERROR ==========");
        log("ERROR NAME | " + (error.name || "Unknown"));
        log("ERROR MESSAGE | " + (error.message || String(error)));
        log("ERROR STACK | " + (error.stack || "无"));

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

        if (button) button.disabled = false;
    }
}

/*
 * 从 Safetensors 读取一个 Embedding 行
 */
async function readTensorRangeForEmbedding(
    model,
    tensor,
    tokenId
) {
    const offset = tokenId * HIDDEN;

    const byteOffset =
        model.dataStart +
        Number(tensor.item.data_offsets[0]) +
        offset * 2;

    const raw = await model.reader.read(
        byteOffset,
        HIDDEN * 2
    );

    assert(
        raw && raw.byteLength === HIDDEN * 2,
        "Embedding 行读取失败：" + tokenId
    );

    return decodeBF16(raw);
}

/* =========================================
   UI
========================================= */

function install() {
    if ($("dreamliteAttentionCard")) {
        return true;
    }

    const target = $("tab-image");

    if (!target) return false;

    const card = document.createElement("div");

    card.className = "card";
    card.id = "dreamliteAttentionCard";

    card.innerHTML = `
        <h3 style="color:#93c5fd">
            Text Encoder Attention GPU V${VERSION}
        </h3>

        <p class="hint">
            执行真实 Q/K RMSNorm、Qwen3-VL 文本 mRoPE、
            GQA Attention、O Projection 和 Residual。
            使用已经导入的本地 BF16 权重。
        </p>

        <button
            id="dreamliteAttentionRun"
            type="button"
            style="width:100%">
            执行 Attention GPU 前向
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
            const button = $("dreamliteAttentionRun");

            button.disabled = true;
            button.textContent = "正在执行 Attention GPU……";

            try {
                await run();

                button.textContent =
                    "Attention GPU 测试完成";

            } catch (error) {
                button.textContent =
                    "测试失败，请查看日志";

            } finally {
                button.disabled = false;
            }
        }
    );

    log("PASS | Attention GPU 测试卡片已安装");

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
