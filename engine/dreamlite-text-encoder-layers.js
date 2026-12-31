/**
 * DreamLite Text Encoder Layer 1 GPU
 * V1.2.0
 *
 * Complete single-layer forward:
 * Input RMSNorm
 * Q/K/V Projection
 * Q/K RMSNorm
 * Text Split-Half RoPE
 * Causal GQA
 * O Projection
 * Attention Residual
 * Post Attention RMSNorm
 * MLP Gate / Up
 * SiLU(Gate) * Up
 * MLP Down
 * MLP Residual
 *
 * Reuse existing Runtime / GPU / Model IndexedDB.
 * Weight reading: 8 MiB tiles.
 * GPU buffers are released after each dispatch.
 *
 * Layer 2-27 are NOT executed.
 */

(() => {
"use strict";

const VERSION = "1.2.0";

const MODEL_PATH = "text_encoder/model.safetensors";
const CONFIG_PATH = "text_encoder/config.json";

const HIDDEN = 2048;
const INTERMEDIATE = 6144;

const Q_HEADS = 16;
const KV_HEADS = 8;
const HEAD_DIM = 128;

const MAX_TOKENS = 16;
const TILE_BYTES = 8 * 1024 * 1024;

const STATE_DB = "dreamlite-layer-state-v1";
const STATE_STORE = "states";
const STATE_KEY = "layer-1";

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
        " | LAYER 1 GPU V1.2.0 | " +
        message;

    console.log("[DreamLite Layer 1]", line);

    const box = $("dreamliteLayer1PreflightLog");

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

function count(shape) {
    return shape.reduce(
        (a, b) => a * Number(b),
        1
    );
}

function checkFinite(name, data) {
    let invalid = 0;
    let nonzero = 0;

    let min = Infinity;
    let max = -Infinity;
    let sum = 0;

    for (const value of data) {
        if (!Number.isFinite(value)) {
            invalid++;
            continue;
        }

        if (value !== 0) {
            nonzero++;
        }

        min = Math.min(min, value);
        max = Math.max(max, value);
        sum += value;
    }

    const valid = data.length - invalid;

    const mean = valid
        ? sum / valid
        : NaN;

    log(
        "DIAG | " + name +
        " | length=" + data.length +
        " | invalid=" + invalid +
        " | nonZero=" + nonzero +
        " | min=" + min +
        " | max=" + max +
        " | mean=" + mean
    );

    assert(
        invalid === 0,
        name + " 出现 NaN / Infinity"
    );

    assert(
        nonzero > 0,
        name + " 输出全部为零"
    );

    return {
        length: data.length,
        invalid,
        nonzero,
        min,
        max,
        mean
    };
}

/* =====================================
   CONFIG
===================================== */

async function readConfig(runtime) {
    const file = runtime.findFile(CONFIG_PATH);

    assert(file, "找不到 Text Encoder config.json");

    const size = Number(
        file.actualSize ||
        file.expectedSize ||
        file.size ||
        0
    );

    assert(
        size > 0 && size < 5 * 1024 * 1024,
        "Text Encoder config 文件大小异常"
    );

    const reader = runtime.getReader(file);

    const bytes = await reader.read(0, size);

    const root = JSON.parse(
        new TextDecoder("utf-8").decode(bytes)
    );

    const config = root.text_config || root;

    assert(
        Number(config.hidden_size) === HIDDEN,
        "hidden_size 不匹配"
    );

    assert(
        Number(config.intermediate_size) === INTERMEDIATE,
        "intermediate_size 不匹配"
    );

    assert(
        Number(config.num_hidden_layers) === 28,
        "num_hidden_layers 不匹配"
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

    assert(
        Number.isFinite(epsilon) && epsilon > 0,
        "RMSNorm epsilon 无效"
    );

    assert(
        Number.isFinite(theta) && theta > 0,
        "RoPE theta 无效"
    );

    return {
        root,
        config,
        epsilon,
        theta
    };
}

/* =====================================
   TENSOR METADATA
===================================== */

function tensorInfo(model, name, shape, optional = false) {
    const item = model.header[name];

    if (!item && optional) {
        log("INFO | Optional bias absent | " + name);
        return null;
    }

    assert(
        item,
        "缺少模型 Tensor：" + name
    );

    assert(
        item.dtype === "BF16",
        "Tensor 类型不是 BF16：" +
        name + " / " + item.dtype
    );

    assert(
        JSON.stringify(item.shape) ===
        JSON.stringify(shape),
        "Tensor Shape 错误：" +
        name +
        " / actual=" +
        JSON.stringify(item.shape) +
        " / expected=" +
        JSON.stringify(shape)
    );

    const elements = count(shape);

    const offsets = item.data_offsets;

    assert(
        Array.isArray(offsets) &&
        offsets.length === 2,
        "Tensor offsets 无效：" + name
    );

    const start = Number(offsets[0]);
    const end = Number(offsets[1]);

    assert(
        Number.isSafeInteger(start) &&
        Number.isSafeInteger(end) &&
        start >= 0 &&
        end > start,
        "Tensor offsets 非法：" + name
    );

    assert(
        end - start === elements * 2,
        "Tensor 字节长度错误：" + name
    );

    log(
        "PASS | Tensor | " +
        name +
        " | " +
        JSON.stringify(shape) +
        " | BF16"
    );

    return {
        name,
        item,
        elements,
        shape
    };
}

/* =====================================
   BF16 DECODER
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

    const output = new Float32Array(
        raw.byteLength / 2
    );

    const bits = new Uint32Array(
        output.buffer
    );

    for (let i = 0; i < output.length; i++) {
        bits[i] =
            view.getUint16(i * 2, true) << 16;
    }

    return output;
}

/* =====================================
   8 MiB TILED WEIGHT READER
===================================== */

async function readTensor(model, tensor) {
    assert(
        tensor &&
        tensor.elements > 0,
        "Tensor 信息无效"
    );

    const output = new Float32Array(
        tensor.elements
    );

    const rawTileElements =
        TILE_BYTES / 2;

    const dataStart =
        model.dataStart +
        Number(tensor.item.data_offsets[0]);

    let completed = 0;

    for (
        let offset = 0;
        offset < tensor.elements;
        offset += rawTileElements
    ) {
        const length = Math.min(
            rawTileElements,
            tensor.elements - offset
        );

        const raw = await model.reader.read(
            dataStart + offset * 2,
            length * 2
        );

        assert(
            raw.byteLength === length * 2,
            "权重分块读取长度错误：" + tensor.name
        );

        const decoded = decodeBF16(raw);

        output.set(decoded, offset);

        completed += length;

        log(
            "WEIGHT TILE | " +
            tensor.name +
            " | " +
            completed +
            "/" +
            tensor.elements
        );

        await new Promise(resolve =>
            setTimeout(resolve, 0)
        );
    }

    checkFinite(
        "Weight " + tensor.name,
        output
    );

    log(
        "PASS | 分块权重读取完成 | " +
        tensor.name
    );

    return output;
}

async function readOptionalBias(model, tensor, length) {
    if (!tensor) {
        return new Float32Array(length);
    }

    return readTensor(model, tensor);
}

/* =====================================
   GPU PARAMS
===================================== */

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

/* =====================================
   GPU COMPUTE ENGINE
===================================== */

async function executeKernel(
    device,
    name,
    shader,
    inputs,
    outputLength,
    params,
    dispatchCount
) {
    assert(
        outputLength > 0,
        name + " 输出长度无效"
    );

    const resources = [];

    try {
        const inputBuffers = inputs.map(
            (data, index) => {
                assert(
                    data instanceof Float32Array,
                    name + " 输入不是 Float32Array"
                );

                const size = Math.max(
                    4,
                    Math.ceil(data.byteLength / 4) * 4
                );

                assert(
                    size <= device.limits.maxBufferSize &&
                    size <= device.limits.maxStorageBufferBindingSize,
                    name + " 输入 GPU Buffer 超限"
                );

                const buffer = device.createBuffer({
                    size,
                    usage:
                        GPUBufferUsage.STORAGE |
                        GPUBufferUsage.COPY_DST,
                    label:
                        name + " Input " + index
                });

                device.queue.writeBuffer(
                    buffer,
                    0,
                    data
                );

                resources.push(buffer);

                return buffer;
            }
        );

        const outputBytes = outputLength * 4;

        assert(
            outputBytes <= device.limits.maxBufferSize &&
            outputBytes <= device.limits.maxStorageBufferBindingSize,
            name + " 输出 GPU Buffer 超限"
        );

        const outputBuffer = device.createBuffer({
            size: outputBytes,
            usage:
                GPUBufferUsage.STORAGE |
                GPUBufferUsage.COPY_SRC,
            label: name + " Output"
        });

        resources.push(outputBuffer);

        const uniformBuffer = device.createBuffer({
            size: Math.max(
                16,
                Math.ceil(params.byteLength / 16) * 16
            ),
            usage:
                GPUBufferUsage.UNIFORM |
                GPUBufferUsage.COPY_DST,
            label: name + " Uniform"
        });

        device.queue.writeBuffer(
            uniformBuffer,
            0,
            params
        );

        resources.push(uniformBuffer);

        const readBuffer = device.createBuffer({
            size: outputBytes,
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
                buffer: uniformBuffer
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
            outputBytes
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

/* =====================================
   RMS NORM
===================================== */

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

    return executeKernel(
        device,
        name,
        RMS_SHADER,
        [input, weight],
        input.length,
        makeParams(
            [rows, dim, epsilon, 0],
            [2]
        ),
        rows
    );
}

/* =====================================
   LINEAR PROJECTION
===================================== */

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
    let column = index % p.outputDim;

    let inputBase = token * p.inputDim;
    let weightBase = column * p.inputDim;

    var sum = b[column];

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

async function runLinear(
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
        name + " 输入 Shape 错误"
    );

    assert(
        weight.length === inputDim * outputDim,
        name + " 权重 Shape 错误"
    );

    assert(
        bias.length === outputDim,
        name + " Bias Shape 错误"
    );

    return executeKernel(
        device,
        name,
        LINEAR_SHADER,
        [input, weight, bias],
        seq * outputDim,
        makeParams([
            seq,
            inputDim,
            outputDim,
            0
        ]),
        Math.ceil(seq * outputDim / 64)
    );
}

/* =====================================
   TEXT SPLIT-HALF ROPE
===================================== */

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
    return executeKernel(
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

/* =====================================
   CAUSAL GQA
===================================== */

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

    var scores: array<f32, 16>;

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

async function runGQA(device, q, k, v, seq) {
    assert(
        seq <= MAX_TOKENS,
        "GQA 最多支持 16 Token"
    );

    return executeKernel(
        device,
        "Layer 1 Causal GQA",
        GQA_SHADER,
        [q, k, v],
        seq * HIDDEN,
        makeParams([
            seq,
            Q_HEADS,
            KV_HEADS,
            HEAD_DIM
        ]),
        seq * Q_HEADS
    );
}

/* =====================================
   RESIDUAL
===================================== */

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
    let i = gid.x;

    if (i >= p.length) {
        return;
    }

    y[i] = a[i] + b[i];
}
`;

async function runResidual(device, a, b, name) {
    assert(
        a.length === b.length,
        name + " Shape 不一致"
    );

    return executeKernel(
        device,
        name,
        ADD_SHADER,
        [a, b],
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

/* =====================================
   SILU GATE * UP
===================================== */

const SILU_SHADER = `
struct Params {
    length: u32,
    pad0: u32,
    pad1: u32,
    pad2: u32
};

@group(0) @binding(0)
var<storage, read> gate: array<f32>;

@group(0) @binding(1)
var<storage, read> up: array<f32>;

@group(0) @binding(2)
var<storage, read_write> y: array<f32>;

@group(0) @binding(3)
var<uniform> p: Params;

@compute @workgroup_size(64)
fn main(
    @builtin(global_invocation_id) gid: vec3<u32>
) {
    let i = gid.x;

    if (i >= p.length) {
        return;
    }

    let g = gate[i];

    let silu =
        g / (1.0 + exp(-g));

    y[i] = silu * up[i];
}
`;

async function runSwiGLU(device, gate, up) {
    assert(
        gate.length === up.length,
        "Gate / Up Shape 不一致"
    );

    return executeKernel(
        device,
        "Layer 1 SiLU Gate Multiply Up",
        SILU_SHADER,
        [gate, up],
        gate.length,
        makeParams([
            gate.length,
            0,
            0,
            0
        ]),
        Math.ceil(gate.length / 64)
    );
}

/* =====================================
   LAYER 1 PREFLIGHT
===================================== */

async function prepare() {
    const runtime = window.DreamLiteLocal?.runtime;

    assert(
        runtime &&
        runtime.status === "ready" &&
        runtime.device,
        "DreamLite Runtime 尚未就绪"
    );

    const device = runtime.device;

    assert(
        device.limits.maxBufferSize > 0 &&
        device.limits.maxStorageBufferBindingSize > 0,
        "无法读取 GPU 限额"
    );

    const first =
        window.DreamLiteTextEncoderMLPResult;

    assert(
        first &&
        first.success === true &&
        first.layer0GPUExecutionComplete === true,
        "请先成功取得 Layer 0 MLP 输出"
    );

    assert(
        first.hiddenStates instanceof Float32Array,
        "Layer 0 Hidden States 类型错误"
    );

    const seq = Number(first.sequenceLength);

    assert(
        Number.isInteger(seq) &&
        seq > 0 &&
        seq <= MAX_TOKENS,
        "Layer 0 Token 数量必须在 1–16"
    );

    assert(
        first.hiddenStates.length === seq * HIDDEN,
        "Layer 0 输出 Shape 错误"
    );

    assert(
        Array.isArray(first.tokenIds) &&
        first.tokenIds.length === seq,
        "Layer 0 Token IDs 不匹配"
    );

    checkFinite(
        "Layer 0 Input",
        first.hiddenStates
    );

    const settings = await readConfig(runtime);

    const model = await runtime.readHeader(
        MODEL_PATH
    );

    assert(
        model.tensorCount === 625,
        "Text Encoder Tensor 数量异常"
    );

    const p = "model.language_model.layers.1.";
    const a = p + "self_attn.";

    const required = [
        [p + "input_layernorm.weight", [HIDDEN]],

        [a + "q_proj.weight", [HIDDEN, HIDDEN]],
        [a + "k_proj.weight", [KV_HEADS * HEAD_DIM, HIDDEN]],
        [a + "v_proj.weight", [KV_HEADS * HEAD_DIM, HIDDEN]],

        [a + "q_norm.weight", [HEAD_DIM]],
        [a + "k_norm.weight", [HEAD_DIM]],

        [a + "o_proj.weight", [HIDDEN, HIDDEN]],

        [p + "post_attention_layernorm.weight", [HIDDEN]],

        [p + "mlp.gate_proj.weight", [INTERMEDIATE, HIDDEN]],
        [p + "mlp.up_proj.weight", [INTERMEDIATE, HIDDEN]],
        [p + "mlp.down_proj.weight", [HIDDEN, INTERMEDIATE]]
    ];

    const tensors = {};

    for (const [name, shape] of required) {
        tensors[name] = tensorInfo(
            model,
            name,
            shape
        );
    }

    const optional = [
        [a + "q_proj.bias", [HIDDEN]],
        [a + "k_proj.bias", [KV_HEADS * HEAD_DIM]],
        [a + "v_proj.bias", [KV_HEADS * HEAD_DIM]],
        [a + "o_proj.bias", [HIDDEN]]
    ];

    for (const [name, shape] of optional) {
        tensors[name] = tensorInfo(
            model,
            name,
            shape,
            true
        );
    }

    assert(
        TILE_BYTES <= device.limits.maxBufferSize &&
        TILE_BYTES <= device.limits.maxStorageBufferBindingSize,
        "8 MiB 分块超过 GPU 限额"
    );

    const maxWeight = Math.max(
        ...Object.values(tensors)
            .filter(Boolean)
            .map(t => t.elements * 2)
    );

    log("PASS | Runtime / GPU / IndexedDB");
    log("PASS | Layer 0 Input | [" + seq + ",2048]");
    log("PASS | Text Encoder Config");
    log("PASS | Safetensors Header | 625 tensors");
    log("PASS | Layer 1 Required Tensors | 11");
    log("PASS | Optional Bias Inspection");
    log("PASS | 8 MiB Weight Tile Limit");

    log(
        "INFO | 最大权重原始大小 | " +
        (maxWeight / 1024 / 1024).toFixed(2) +
        " MiB"
    );

    return {
        runtime,
        device,
        first,
        seq,
        settings,
        model,
        tensors
    };
}

async function runPreflight() {
    const report = {
        version: VERSION,
        success: false,
        weightsRead: false,
        gpuDispatch: false,
        layerExecuted: false,
        imageGenerationReady: false
    };

    try {
        log("========== LAYER 1 PREFLIGHT ==========");

        const prepared = await prepare();

        report.success = true;
        report.sequenceLength = prepared.seq;
        report.requiredTensorCount = 11;

        window.DreamLiteLayer1PreflightResult =
            report;

        log("LAYER 1 PREFLIGHT = PASS");
        log("LAYER 1 GPU EXECUTION = NOT EXECUTED");

    } catch (error) {
        report.error = error.message;

        window.DreamLiteLayer1PreflightResult =
            report;

        log("PREFLIGHT ERROR | " + error.message);
    }

    return report;
}

/* =====================================
   PERSISTENCE
===================================== */

function openStateDB() {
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
            reject(
                request.error ||
                new Error("Layer State DB 打开失败")
            );
        };
    });
}

async function saveLayerState(result) {
    const db = await openStateDB();

    try {
        await new Promise((resolve, reject) => {
            const transaction = db.transaction(
                [STATE_STORE],
                "readwrite"
            );

            transaction.objectStore(STATE_STORE).put({
                key: STATE_KEY,
                version: VERSION,
                layerIndex: 1,
                sequenceLength: result.sequenceLength,
                hiddenSize: HIDDEN,
                outputShape: result.outputShape,
                tokenIds: result.tokenIds,
                prompt: result.prompt || "",
                ropeType: result.ropeType,
                numericalParityVerified: false,
                savedAt: new Date().toISOString(),
                hiddenStates: result.hiddenStates.buffer.slice(0)
            });

            transaction.oncomplete = resolve;

            transaction.onerror = () => {
                reject(
                    transaction.error ||
                    new Error("Layer 1 保存失败")
                );
            };

            transaction.onabort = () => {
                reject(
                    transaction.error ||
                    new Error("Layer 1 保存事务中止")
                );
            };
        });

    } finally {
        db.close();
    }
}

async function loadSavedState() {
    const db = await openStateDB();

    try {
        const record = await new Promise((resolve, reject) => {
            const transaction = db.transaction(
                [STATE_STORE],
                "readonly"
            );

            const request = transaction
                .objectStore(STATE_STORE)
                .get(STATE_KEY);

            request.onsuccess = () => {
                resolve(request.result || null);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });

        if (!record) {
            throw new Error("尚无已保存的 Layer 1 输出");
        }

        const hiddenStates = new Float32Array(
            record.hiddenStates
        );

        const result = {
            version: record.version,
            success: true,
            layerIndex: 1,
            sequenceLength: record.sequenceLength,
            hiddenSize: record.hiddenSize,
            outputShape: record.outputShape,
            tokenIds: record.tokenIds,
            prompt: record.prompt,
            ropeType: record.ropeType,
            hiddenStates,
            savedAt: record.savedAt,
            numericalParityVerified: false,
            fullTextEncoder: false,
            imageGenerationReady: false,
            restoredFromIndexedDB: true
        };

        checkFinite(
            "Restored Layer 1 Output",
            hiddenStates
        );

        window.DreamLiteTextEncoderLayer1Result =
            result;

        log(
            "PASS | 已从独立 IndexedDB 恢复 Layer 1 输出"
        );

        log(
            "SAVED AT | " + record.savedAt
        );

        return result;

    } finally {
        db.close();
    }
}

/* =====================================
   COMPLETE LAYER 1 EXECUTION
===================================== */

async function run() {
    if (running) {
        throw new Error("Layer 1 GPU 正在运行");
    }

    running = true;

    const button = $("dreamliteLayer1Execute");

    if (button) {
        button.disabled = true;
        button.textContent = "正在执行 Layer 1……";
    }

    const box = $("dreamliteLayer1PreflightLog");

    if (box) box.textContent = "";

    const resultReport = {
        version: VERSION,
        success: false,
        layerIndex: 1,
        fullTextEncoder: false,
        imageGenerationReady: false
    };

    try {
        log("========== LAYER 1 GPU EXECUTION START ==========");

        const ctx = await prepare();

        const {
            device,
            first,
            seq,
            settings,
            model,
            tensors
        } = ctx;

        const epsilon = settings.epsilon;
        const theta = settings.theta;

        const prefix =
            "model.language_model.layers.1.";

        const attention =
            prefix + "self_attn.";

        const input = first.hiddenStates;

        log("PASS | Layer 0 MLP Output Connected");
        log("PASS | Reuse Existing GPU Device");
        log("PASS | Reuse Existing Model IndexedDB");
        log("INFO | 不重新导入模型");

        /* ---------------------------------
           1. Input RMSNorm
        --------------------------------- */

        log("========== LAYER 1 INPUT RMSNORM ==========");

        let inputNormWeight = await readTensor(
            model,
            tensors[prefix + "input_layernorm.weight"]
        );

        const normalized = await runRMS(
            device,
            input,
            inputNormWeight,
            seq,
            HIDDEN,
            epsilon,
            "Layer 1 Input RMSNorm"
        );

        inputNormWeight = null;

        /* ---------------------------------
           2. Q Projection
        --------------------------------- */

        log("========== LAYER 1 Q PROJECTION ==========");

        let qWeight = await readTensor(
            model,
            tensors[attention + "q_proj.weight"]
        );

        let qBias = await readOptionalBias(
            model,
            tensors[attention + "q_proj.bias"],
            HIDDEN
        );

        const q = await runLinear(
            device,
            normalized,
            qWeight,
            qBias,
            seq,
            HIDDEN,
            HIDDEN,
            "Layer 1 Q Projection"
        );

        qWeight = null;
        qBias = null;

        /* ---------------------------------
           3. K Projection
        --------------------------------- */

        log("========== LAYER 1 K PROJECTION ==========");

        let kWeight = await readTensor(
            model,
            tensors[attention + "k_proj.weight"]
        );

        let kBias = await readOptionalBias(
            model,
            tensors[attention + "k_proj.bias"],
            KV_HEADS * HEAD_DIM
        );

        const k = await runLinear(
            device,
            normalized,
            kWeight,
            kBias,
            seq,
            HIDDEN,
            KV_HEADS * HEAD_DIM,
            "Layer 1 K Projection"
        );

        kWeight = null;
        kBias = null;

        /* ---------------------------------
           4. V Projection
        --------------------------------- */

        log("========== LAYER 1 V PROJECTION ==========");

        let vWeight = await readTensor(
            model,
            tensors[attention + "v_proj.weight"]
        );

        let vBias = await readOptionalBias(
            model,
            tensors[attention + "v_proj.bias"],
            KV_HEADS * HEAD_DIM
        );

        const v = await runLinear(
            device,
            normalized,
            vWeight,
            vBias,
            seq,
            HIDDEN,
            KV_HEADS * HEAD_DIM,
            "Layer 1 V Projection"
        );

        vWeight = null;
        vBias = null;

        /* ---------------------------------
           5. Q RMSNorm
        --------------------------------- */

        log("========== LAYER 1 Q RMSNORM ==========");

        let qNormWeight = await readTensor(
            model,
            tensors[attention + "q_norm.weight"]
        );

        const qNorm = await runRMS(
            device,
            q,
            qNormWeight,
            seq * Q_HEADS,
            HEAD_DIM,
            epsilon,
            "Layer 1 Q RMSNorm"
        );

        qNormWeight = null;

        /* ---------------------------------
           6. K RMSNorm
        --------------------------------- */

        log("========== LAYER 1 K RMSNORM ==========");

        let kNormWeight = await readTensor(
            model,
            tensors[attention + "k_norm.weight"]
        );

        const kNorm = await runRMS(
            device,
            k,
            kNormWeight,
            seq * KV_HEADS,
            HEAD_DIM,
            epsilon,
            "Layer 1 K RMSNorm"
        );

        kNormWeight = null;

        /* ---------------------------------
           7. RoPE
        --------------------------------- */

        log("========== LAYER 1 TEXT ROPE ==========");

        const qRope = await runRoPE(
            device,
            qNorm,
            seq,
            Q_HEADS,
            theta,
            "Layer 1 Q Text RoPE"
        );

        const kRope = await runRoPE(
            device,
            kNorm,
            seq,
            KV_HEADS,
            theta,
            "Layer 1 K Text RoPE"
        );

        log("PASS | Layer 1 Text Split-Half RoPE GPU");

        /* ---------------------------------
           8. Causal GQA
        --------------------------------- */

        log("========== LAYER 1 CAUSAL GQA ==========");

        const attentionOutput = await runGQA(
            device,
            qRope,
            kRope,
            v,
            seq
        );

        log("PASS | Layer 1 Causal GQA");
        log("PASS | Q Heads = 16");
        log("PASS | KV Heads = 8");

        /* ---------------------------------
           9. O Projection
        --------------------------------- */

        log("========== LAYER 1 O PROJECTION ==========");

        let oWeight = await readTensor(
            model,
            tensors[attention + "o_proj.weight"]
        );

        let oBias = await readOptionalBias(
            model,
            tensors[attention + "o_proj.bias"],
            HIDDEN
        );

        const oProjected = await runLinear(
            device,
            attentionOutput,
            oWeight,
            oBias,
            seq,
            HIDDEN,
            HIDDEN,
            "Layer 1 O Projection"
        );

        oWeight = null;
        oBias = null;

        /* ---------------------------------
           10. Attention Residual
        --------------------------------- */

        log("========== LAYER 1 ATTENTION RESIDUAL ==========");

        const attentionResidual = await runResidual(
            device,
            oProjected,
            input,
            "Layer 1 Attention Residual"
        );

        /* ---------------------------------
           11. Post Attention RMSNorm
        --------------------------------- */

        log("========== LAYER 1 POST ATTENTION RMSNORM ==========");

        let postNormWeight = await readTensor(
            model,
            tensors[prefix + "post_attention_layernorm.weight"]
        );

        const postNormalized = await runRMS(
            device,
            attentionResidual,
            postNormWeight,
            seq,
            HIDDEN,
            epsilon,
            "Layer 1 Post Attention RMSNorm"
        );

        postNormWeight = null;

        /* ---------------------------------
           12. MLP Gate
        --------------------------------- */

        log("========== LAYER 1 MLP GATE ==========");

        let gateWeight = await readTensor(
            model,
            tensors[prefix + "mlp.gate_proj.weight"]
        );

        const gate = await runLinear(
            device,
            postNormalized,
            gateWeight,
            new Float32Array(INTERMEDIATE),
            seq,
            HIDDEN,
            INTERMEDIATE,
            "Layer 1 MLP Gate Projection"
        );

        gateWeight = null;

        /* ---------------------------------
           13. MLP Up
        --------------------------------- */

        log("========== LAYER 1 MLP UP ==========");

        let upWeight = await readTensor(
            model,
            tensors[prefix + "mlp.up_proj.weight"]
        );

        const up = await runLinear(
            device,
            postNormalized,
            upWeight,
            new Float32Array(INTERMEDIATE),
            seq,
            HIDDEN,
            INTERMEDIATE,
            "Layer 1 MLP Up Projection"
        );

        upWeight = null;

        /* ---------------------------------
           14. SwiGLU
        --------------------------------- */

        log("========== LAYER 1 SWIGLU ==========");

        const activated = await runSwiGLU(
            device,
            gate,
            up
        );

        /* ---------------------------------
           15. MLP Down
        --------------------------------- */

        log("========== LAYER 1 MLP DOWN ==========");

        let downWeight = await readTensor(
            model,
            tensors[prefix + "mlp.down_proj.weight"]
        );

        const down = await runLinear(
            device,
            activated,
            downWeight,
            new Float32Array(HIDDEN),
            seq,
            INTERMEDIATE,
            HIDDEN,
            "Layer 1 MLP Down Projection"
        );

        downWeight = null;

        /* ---------------------------------
           16. MLP Residual
        --------------------------------- */

        log("========== LAYER 1 MLP RESIDUAL ==========");

        const layerOutput = await runResidual(
            device,
            down,
            attentionResidual,
            "Layer 1 MLP Residual"
        );

        assert(
            layerOutput.length === seq * HIDDEN,
            "Layer 1 最终输出 Shape 错误"
        );

        const stats = checkFinite(
            "Layer 1 Final Hidden States",
            layerOutput
        );

        /* ---------------------------------
           17. Build Result
        --------------------------------- */

        const result = {
            version: VERSION,
            success: true,

            layerIndex: 1,

            prompt: first.prompt || "",
            tokenIds: first.tokenIds.slice(),

            sequenceLength: seq,

            hiddenSize: HIDDEN,
            intermediateSize: INTERMEDIATE,

            inputRMSNorm: true,

            qProjection: true,
            kProjection: true,
            vProjection: true,

            qRMSNorm: true,
            kRMSNorm: true,

            rope: true,
            ropeType: "Text-only Split-Half",

            causalGQA: true,
            oProjection: true,

            attentionResidual: true,

            postAttentionRMSNorm: true,

            mlpGate: true,
            mlpUp: true,
            siluGateMultiplyUp: true,
            mlpDown: true,
            mlpResidual: true,

            outputShape: [
                seq,
                HIDDEN
            ],

            outputStats: stats,

            hiddenStates: layerOutput,

            numericalParityVerified: false,

            fullTextEncoder: false,
            imageGenerationReady: false
        };

        /* ---------------------------------
           18. Save to independent IndexedDB
        --------------------------------- */

        try {
            await saveLayerState(result);

            result.savedToIndexedDB = true;

            log(
                "PASS | Layer 1 输出已保存到独立 IndexedDB"
            );

        } catch (saveError) {
            result.savedToIndexedDB = false;

            log(
                "WARN | Layer 1 计算完成，但保存失败 | " +
                saveError.message
            );
        }

        window.DreamLiteTextEncoderLayer1Result =
            result;

        window.DreamLiteTextEncoderLayerResult =
            result;

        resultReport.success = true;
        resultReport.outputShape = result.outputShape;
        resultReport.savedToIndexedDB =
            result.savedToIndexedDB;

        log("========== LAYER 1 FINAL SUMMARY ==========");

        log("PASS | Input RMSNorm");
        log("PASS | Q Projection");
        log("PASS | K Projection");
        log("PASS | V Projection");
        log("PASS | Q RMSNorm");
        log("PASS | K RMSNorm");
        log("PASS | Text Split-Half RoPE");
        log("PASS | Causal GQA");
        log("PASS | O Projection");
        log("PASS | Attention Residual");
        log("PASS | Post Attention RMSNorm");
        log("PASS | MLP Gate Projection");
        log("PASS | MLP Up Projection");
        log("PASS | SiLU Gate Multiply Up");
        log("PASS | MLP Down Projection");
        log("PASS | MLP Residual");

        log(
            "PASS | Layer 1 Output Shape = [" +
            seq + ",2048]"
        );

        log(
            "PASS | Layer 1 GPU Execution Complete"
        );

        log(
            "NUMERICAL PARITY = NOT VERIFIED"
        );

        log(
            "TRANSFORMER LAYERS 2-27 = NOT EXECUTED"
        );

        log(
            "TEXT ENCODER FULL FORWARD = false"
        );

        log(
            "IMAGE GENERATION READY = false"
        );

        log(
            "========== LAYER 1 GPU EXECUTION COMPLETE =========="
        );

        if (button) {
            button.textContent =
                "Layer 1 执行完成";
        }

        return result;

    } catch (error) {
        resultReport.error =
            error.message || String(error);

        window.DreamLiteTextEncoderLayer1Result = {
            version: VERSION,
            success: false,
            layerIndex: 1,
            error: resultReport.error,
            fullTextEncoder: false,
            imageGenerationReady: false
        };

        log("========== LAYER 1 EXECUTION FAILED ==========");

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
            "[DreamLite Layer 1 GPU]",
            error
        );

        if (button) {
            button.textContent =
                "执行失败，请查看日志";
        }

        return resultReport;

    } finally {
        running = false;

        if (button) {
            button.disabled = false;
        }
    }
}

/* =====================================
   UI
===================================== */

function installCard() {
    if ($("dreamliteLayer1PreflightCard")) {
        return true;
    }

    const target = $("tab-image");

    if (!target) {
        return false;
    }

    const card = document.createElement("section");

    card.id = "dreamliteLayer1PreflightCard";
    card.className = "card";

    card.innerHTML = `
      <h3 style="color:#93c5fd">
        DreamLite Layer 1 GPU V${VERSION}
      </h3>

      <p class="hint">
        单独执行 Transformer Layer 1 完整 GPU 前向。
        复用现有模型和 GPU，不重新导入。
        不执行 Layer 2–27。
      </p>

      <button
        id="dreamliteLayer1PreflightRun"
        type="button"
        style="width:100%;margin-bottom:8px">
        执行 Layer 1 安全预检
      </button>

      <button
        id="dreamliteLayer1Execute"
        type="button"
        style="width:100%;margin-bottom:8px;background:#166534">
        执行 Layer 1 完整 GPU 前向
      </button>

      <button
        id="dreamliteLayer1Restore"
        type="button"
        class="secondary"
        style="width:100%;margin-bottom:8px">
        恢复已保存的 Layer 1 输出
      </button>

      <pre
        id="dreamliteLayer1PreflightLog"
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
        ">等待 Layer 1 GPU 执行……</pre>
    `;

    target.appendChild(card);

    $("dreamliteLayer1PreflightRun")
        .addEventListener("click", async () => {
            const button = $("dreamliteLayer1PreflightRun");

            button.disabled = true;

            const box = $("dreamliteLayer1PreflightLog");

            if (box) box.textContent = "";

            try {
                await runPreflight();

            } finally {
                button.disabled = false;
            }
        });

    $("dreamliteLayer1Execute")
        .addEventListener("click", async () => {
            await run();
        });

    $("dreamliteLayer1Restore")
        .addEventListener("click", async () => {
            const button = $("dreamliteLayer1Restore");

            button.disabled = true;

            try {
                await loadSavedState();

            } catch (error) {
                log(
                    "RESTORE ERROR | " +
                    error.message
                );

            } finally {
                button.disabled = false;
            }
        });

    log("PASS | Layer 1 GPU 执行卡片已安装");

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

/* =====================================
   PUBLIC API
===================================== */

window.DreamLiteTextEncoderLayers = {
    version: VERSION,
    run,
    preflight: runPreflight,
    loadSaved: loadSavedState
};

window.DreamLiteLayer1GPU = {
    version: VERSION,
    run,
    preflight: runPreflight,
    loadSaved: loadSavedState
};

/* =====================================
   PUBLIC GPU KERNEL API
   Used by the resumable Layer 2-27 Runner
===================================== */

window.DreamLiteLayerKernel = {
    constants: {
        MODEL_PATH,
        CONFIG_PATH,
        HIDDEN,
        INTERMEDIATE,
        Q_HEADS,
        KV_HEADS,
        HEAD_DIM,
        MAX_TOKENS
    },
    readConfig,
    tensorInfo,
    readTensor,
    readOptionalBias,
    runRMS,
    runLinear,
    runRoPE,
    runGQA,
    runResidual,
    runSwiGLU,
    checkFinite
};

})();
