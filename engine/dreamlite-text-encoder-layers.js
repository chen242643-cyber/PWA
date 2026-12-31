/**
 * DreamLite Text Encoder Layers GPU
 * V1.0.0
 *
 * Continue from verified Layer 0 MLP output.
 * Execute Transformer Layers 1-27 and final RMSNorm.
 *
 * Local IndexedDB only.
 * Reuse existing WebGPU Runtime.
 * No API / No server / No model re-import.
 *
 * Numerical parity is NOT claimed.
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
const MAX_TOKENS = 16;
const LAYERS = 28;

let running = false;

const $ = id => document.getElementById(id);

function assert(v, m) {
    if (!v) throw new Error(m);
}

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | TEXT LAYERS V1.0.0 | " +
        message;

    console.log("[DreamLite Layers]", line);

    const box = $("dreamliteLayersLog");

    if (box) {
        box.textContent += "\n" + line;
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

    const out = new Float32Array(raw.byteLength / 2);
    const bits = new Uint32Array(out.buffer);

    for (let i = 0; i < out.length; i++) {
        bits[i] = view.getUint16(i * 2, true) << 16;
    }

    return out;
}

function tensor(model, name, shape) {
    const item = model.header[name];

    assert(item, "缺少模型 Tensor：" + name);
    assert(item.dtype === "BF16", "Tensor 不是 BF16：" + name);

    if (shape) {
        assert(
            JSON.stringify(item.shape) === JSON.stringify(shape),
            "Tensor Shape 不匹配：" + name +
            " 实际=" + JSON.stringify(item.shape) +
            " 预期=" + JSON.stringify(shape)
        );
    }

    const elements = item.shape.reduce(
        (a, b) => a * Number(b), 1
    );

    const bytes =
        Number(item.data_offsets[1]) -
        Number(item.data_offsets[0]);

    assert(bytes === elements * 2, "Tensor 字节数错误：" + name);

    return { name, item, elements };
}

async function readTensor(model, t) {
    const offset =
        model.dataStart +
        Number(t.item.data_offsets[0]);

    const bytes = t.elements * 2;

    const raw = await model.reader.read(offset, bytes);

    assert(raw && raw.byteLength === bytes, "权重读取长度错误：" + t.name);

    return decodeBF16(raw);
}

async function readJSON(runtime, path) {
    const file = runtime.findFile(path);

    assert(file, "找不到配置：" + path);

    const size = Number(
        file.actualSize ||
        file.expectedSize ||
        file.size ||
        0
    );

    assert(size > 0 && size < 5 * 1024 * 1024, "配置文件大小异常：" + path);

    const reader = runtime.getReader(file);
    assert(reader && reader.read, "配置文件 Reader 不可用：" + path);

    const bytes = await reader.read(0, size);

    return JSON.parse(new TextDecoder().decode(bytes));
}

function inspect(name, data) {
    let invalid = 0;
    let nonzero = 0;
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;

    for (const x of data) {
        if (!Number.isFinite(x)) {
            invalid++;
            continue;
        }

        if (x !== 0) nonzero++;

        min = Math.min(min, x);
        max = Math.max(max, x);
        sum += x;
    }

    const valid = data.length - invalid;

    const result = {
        length: data.length,
        invalid,
        nonzero,
        min,
        max,
        mean: valid ? sum / valid : NaN
    };

    log(
        "DIAG | " + name +
        " | length=" + result.length +
        " | invalid=" + result.invalid +
        " | nonZero=" + result.nonzero +
        " | min=" + result.min +
        " | max=" + result.max +
        " | mean=" + result.mean
    );

    assert(invalid === 0, name + " 出现 NaN / Infinity");
    assert(nonzero > 0, name + " 输出全部为零");

    return result;
}

function params(values, floats = []) {
    const buffer = new ArrayBuffer(values.length * 4);
    const view = new DataView(buffer);

    for (let i = 0; i < values.length; i++) {
        if (floats.includes(i)) {
            view.setFloat32(i * 4, Number(values[i]), true);
        } else {
            view.setUint32(i * 4, Number(values[i]), true);
        }
    }

    return new Uint8Array(buffer);
}

function storage(device, data, label) {
    const size = Math.max(
        4,
        Math.ceil(data.byteLength / 4) * 4
    );

    assert(size <= device.limits.maxBufferSize, label + " 超出 GPU Buffer 限制");
    assert(size <= device.limits.maxStorageBufferBindingSize, label + " 超出 Storage 限制");

    const buffer = device.createBuffer({
        size,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
        label
    });

    device.queue.writeBuffer(buffer, 0, data);

    return buffer;
}

async function compute(
    device,
    name,
    shader,
    inputs,
    outputLength,
    uniform,
    dispatch
) {
    const resources = [];

    try {
        const inputBuffers = inputs.map((data, i) => {
            const b = storage(device, data, name + " Input " + i);
            resources.push(b);
            return b;
        });

        const output = device.createBuffer({
            size: outputLength * 4,
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
            label: name + " Output"
        });

        resources.push(output);

        const uniformBuffer = device.createBuffer({
            size: Math.max(16, Math.ceil(uniform.byteLength / 16) * 16),
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
            label: name + " Params"
        });

        device.queue.writeBuffer(uniformBuffer, 0, uniform);
        resources.push(uniformBuffer);

        const readback = device.createBuffer({
            size: outputLength * 4,
            usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
            label: name + " Readback"
        });

        resources.push(readback);

        const module = device.createShaderModule({ code: shader });

        const pipeline = device.createComputePipeline({
            layout: "auto",
            compute: { module, entryPoint: "main" }
        });

        const entries = [];

        inputBuffers.forEach((b, i) => {
            entries.push({
                binding: i,
                resource: { buffer: b }
            });
        });

        entries.push({
            binding: inputBuffers.length,
            resource: { buffer: output }
        });

        entries.push({
            binding: inputBuffers.length + 1,
            resource: { buffer: uniformBuffer }
        });

        const bindGroup = device.createBindGroup({
            layout: pipeline.getBindGroupLayout(0),
            entries
        });

        const encoder = device.createCommandEncoder();
        const pass = encoder.beginComputePass();

        pass.setPipeline(pipeline);
        pass.setBindGroup(0, bindGroup);
        pass.dispatchWorkgroups(dispatch);
        pass.end();

        encoder.copyBufferToBuffer(
            output, 0,
            readback, 0,
            outputLength * 4
        );

        device.queue.submit([encoder.finish()]);
        await device.queue.onSubmittedWorkDone();

        await readback.mapAsync(GPUMapMode.READ);

        const result = new Float32Array(
            readback.getMappedRange().slice(0)
        );

        readback.unmap();

        inspect(name, result);

        return result;

    } finally {
        for (const b of resources) {
            try { b.destroy(); } catch (_) {}
        }
    }
}

/* RMSNorm */

const RMS_SHADER = `
struct P {
    rows:u32,
    dim:u32,
    epsilon:f32,
    pad:u32
};

@group(0) @binding(0) var<storage,read> x:array<f32>;
@group(0) @binding(1) var<storage,read> w:array<f32>;
@group(0) @binding(2) var<storage,read_write> y:array<f32>;
@group(0) @binding(3) var<uniform> p:P;

@compute @workgroup_size(1)
fn main(@builtin(global_invocation_id) gid:vec3<u32>) {
    let row=gid.x;
    if(row>=p.rows){return;}

    let base=row*p.dim;
    var ss=0.0;

    for(var i=0u;i<p.dim;i=i+1u){
        let v=x[base+i];
        ss+=v*v;
    }

    let inv=inverseSqrt(ss/f32(p.dim)+p.epsilon);

    for(var i=0u;i<p.dim;i=i+1u){
        y[base+i]=x[base+i]*inv*w[i];
    }
}
`;

async function rms(device, x, w, rows, dim, epsilon, name) {
    assert(x.length === rows * dim, name + " 输入 Shape 错误");
    assert(w.length === dim, name + " 权重 Shape 错误");

    return compute(
        device,
        name,
        RMS_SHADER,
        [x, w],
        x.length,
        params([rows, dim, epsilon, 0], [2]),
        rows
    );
}

/* Linear */

const LINEAR_SHADER = `
struct P {
    seq:u32,
    inputDim:u32,
    outputDim:u32,
    pad:u32
};

@group(0) @binding(0) var<storage,read> x:array<f32>;
@group(0) @binding(1) var<storage,read> w:array<f32>;
@group(0) @binding(2) var<storage,read> b:array<f32>;
@group(0) @binding(3) var<storage,read_write> y:array<f32>;
@group(0) @binding(4) var<uniform> p:P;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid:vec3<u32>) {
    let index=gid.x;
    let total=p.seq*p.outputDim;
    if(index>=total){return;}

    let row=index/p.outputDim;
    let col=index%p.outputDim;
    let xb=row*p.inputDim;
    let wb=col*p.inputDim;

    var sum=b[col];

    for(var i=0u;i<p.inputDim;i=i+1u){
        sum+=x[xb+i]*w[wb+i];
    }

    y[index]=sum;
}
`;

async function linear(
    device, x, w, b,
    seq, inputDim, outputDim, name
) {
    assert(x.length === seq * inputDim, name + " 输入长度错误");
    assert(w.length === inputDim * outputDim, name + " 权重长度错误");
    assert(b.length === outputDim, name + " Bias 长度错误");

    return compute(
        device,
        name,
        LINEAR_SHADER,
        [x, w, b],
        seq * outputDim,
        params([seq, inputDim, outputDim, 0]),
        Math.ceil(seq * outputDim / 64)
    );
}

/* RoPE - same text-only path as the previously tested Attention module */

const ROPE_SHADER = `
struct P {
    seq:u32,
    heads:u32,
    dim:u32,
    theta:f32
};

@group(0) @binding(0) var<storage,read> x:array<f32>;
@group(0) @binding(1) var<storage,read_write> y:array<f32>;
@group(0) @binding(2) var<uniform> p:P;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid:vec3<u32>) {
    let index=gid.x;
    let halfDim=p.dim/2u;
    let total=p.seq*p.heads*halfDim;

    if(index>=total){return;}

    let pair=index%halfDim;
    let row=index/halfDim;
    let token=row/p.heads;
    let base=row*p.dim;

    let exponent=f32(pair*2u)/f32(p.dim);
    let invFreq=pow(p.theta,-exponent);
    let angle=f32(token)*invFreq;

    let c=cos(angle);
    let s=sin(angle);

    let a=x[base+pair];
    let b=x[base+pair+halfDim];

    y[base+pair]=a*c-b*s;
    y[base+pair+halfDim]=b*c+a*s;
}
`;

async function rope(device, x, seq, heads, theta, name) {
    return compute(
        device,
        name,
        ROPE_SHADER,
        [x],
        x.length,
        params([seq, heads, HEAD_DIM, theta], [3]),
        Math.ceil(seq * heads * HEAD_DIM / 2 / 64)
    );
}

/* Causal GQA */

const GQA_SHADER = `
struct P {
    seq:u32,
    qHeads:u32,
    kvHeads:u32,
    dim:u32
};

@group(0) @binding(0) var<storage,read> q:array<f32>;
@group(0) @binding(1) var<storage,read> k:array<f32>;
@group(0) @binding(2) var<storage,read> v:array<f32>;
@group(0) @binding(3) var<storage,read_write> y:array<f32>;
@group(0) @binding(4) var<uniform> p:P;

@compute @workgroup_size(1)
fn main(@builtin(global_invocation_id) gid:vec3<u32>) {
    let row=gid.x;
    let total=p.seq*p.qHeads;
    if(row>=total){return;}

    let token=row/p.qHeads;
    let qHead=row%p.qHeads;
    let group=p.qHeads/p.kvHeads;
    let kvHead=qHead/group;
    let qBase=row*p.dim;

    var scores:array<f32,16>;
    var maximum=-3.402823e+38;
    let scale=inverseSqrt(f32(p.dim));

    for(var t=0u;t<=token;t=t+1u){
        let kb=(t*p.kvHeads+kvHead)*p.dim;
        var score=0.0;

        for(var d=0u;d<p.dim;d=d+1u){
            score+=q[qBase+d]*k[kb+d];
        }

        score*=scale;
        scores[t]=score;
        maximum=max(maximum,score);
    }

    var denominator=0.0;

    for(var t=0u;t<=token;t=t+1u){
        let e=exp(scores[t]-maximum);
        scores[t]=e;
        denominator+=e;
    }

    for(var d=0u;d<p.dim;d=d+1u){
        var value=0.0;

        for(var t=0u;t<=token;t=t+1u){
            let vb=(t*p.kvHeads+kvHead)*p.dim;
            value+=(scores[t]/denominator)*v[vb+d];
        }

        y[qBase+d]=value;
    }
}
`;

async function gqa(device, q, k, v, seq) {
    assert(seq <= MAX_TOKENS, "当前 GQA 最多支持 16 Tokens");

    return compute(
        device,
        "Causal GQA Attention",
        GQA_SHADER,
        [q, k, v],
        seq * HIDDEN,
        params([seq, Q_HEADS, KV_HEADS, HEAD_DIM]),
        seq * Q_HEADS
    );
}

/* Elementwise Add */

const ADD_SHADER = `
struct P { length:u32, p0:u32, p1:u32, p2:u32 };

@group(0) @binding(0) var<storage,read> a:array<f32>;
@group(0) @binding(1) var<storage,read> b:array<f32>;
@group(0) @binding(2) var<storage,read_write> y:array<f32>;
@group(0) @binding(3) var<uniform> p:P;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid:vec3<u32>) {
    let i=gid.x;
    if(i>=p.length){return;}
    y[i]=a[i]+b[i];
}
`;

async function add(device, a, b, name) {
    assert(a.length === b.length, name + " Shape 不一致");

    return compute(
        device,
        name,
        ADD_SHADER,
        [a, b],
        a.length,
        params([a.length, 0, 0, 0]),
        Math.ceil(a.length / 64)
    );
}

/* SiLU(Gate) * Up */

const SWIGLU_SHADER = `
struct P { length:u32, p0:u32, p1:u32, p2:u32 };

@group(0) @binding(0) var<storage,read> gate:array<f32>;
@group(0) @binding(1) var<storage,read> up:array<f32>;
@group(0) @binding(2) var<storage,read_write> y:array<f32>;
@group(0) @binding(3) var<uniform> p:P;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid:vec3<u32>) {
    let i=gid.x;
    if(i>=p.length){return;}

    let g=gate[i];
    let silu=g/(1.0+exp(-g));
    y[i]=silu*up[i];
}
`;

async function swiglu(device, gate, up) {
    return compute(
        device,
        "SiLU Gate Multiply Up",
        SWIGLU_SHADER,
        [gate, up],
        gate.length,
        params([gate.length, 0, 0, 0]),
        Math.ceil(gate.length / 64)
    );
}

/* Optional projection bias */

async function optionalWeight(model, name, length) {
    if (!model.header[name]) {
        return new Float32Array(length);
    }

    const t = tensor(model, name, [length]);
    return readTensor(model, t);
}

/* Execute one Transformer layer */

async function runLayer(
    device,
    model,
    hidden,
    seq,
    layerIndex,
    epsilon,
    theta
) {
    const prefix =
        "model.language_model.layers." +
        layerIndex + ".";

    const attn = prefix + "self_attn.";

    log("");
    log("========== TRANSFORMER LAYER " + layerIndex + " ==========");

    /* Input RMSNorm */

    const inputNorm = await readTensor(
        model,
        tensor(model, prefix + "input_layernorm.weight", [HIDDEN])
    );

    const normalized = await rms(
        device,
        hidden,
        inputNorm,
        seq,
        HIDDEN,
        epsilon,
        "Layer " + layerIndex + " Input RMSNorm"
    );

    /* QKV */

    const qW = await readTensor(
        model,
        tensor(model, attn + "q_proj.weight", [HIDDEN, HIDDEN])
    );

    const kW = await readTensor(
        model,
        tensor(model, attn + "k_proj.weight", [KV_HEADS * HEAD_DIM, HIDDEN])
    );

    const vW = await readTensor(
        model,
        tensor(model, attn + "v_proj.weight", [KV_HEADS * HEAD_DIM, HIDDEN])
    );

    const qB = await optionalWeight(
        model, attn + "q_proj.bias", HIDDEN
    );

    const kB = await optionalWeight(
        model, attn + "k_proj.bias", KV_HEADS * HEAD_DIM
    );

    const vB = await optionalWeight(
        model, attn + "v_proj.bias", KV_HEADS * HEAD_DIM
    );

    const q = await linear(
        device, normalized, qW, qB,
        seq, HIDDEN, HIDDEN,
        "Layer " + layerIndex + " Q Projection"
    );

    const k = await linear(
        device, normalized, kW, kB,
        seq, HIDDEN, KV_HEADS * HEAD_DIM,
        "Layer " + layerIndex + " K Projection"
    );

    const v = await linear(
        device, normalized, vW, vB,
        seq, HIDDEN, KV_HEADS * HEAD_DIM,
        "Layer " + layerIndex + " V Projection"
    );

    /* Q / K RMSNorm */

    const qNW = await readTensor(
        model,
        tensor(model, attn + "q_norm.weight", [HEAD_DIM])
    );

    const kNW = await readTensor(
        model,
        tensor(model, attn + "k_norm.weight", [HEAD_DIM])
    );

    const qN = await rms(
        device, q, qNW,
        seq * Q_HEADS, HEAD_DIM,
        epsilon,
        "Layer " + layerIndex + " Q RMSNorm"
    );

    const kN = await rms(
        device, k, kNW,
        seq * KV_HEADS, HEAD_DIM,
        epsilon,
        "Layer " + layerIndex + " K RMSNorm"
    );

    /* Text RoPE */

    const qR = await rope(
        device, qN, seq, Q_HEADS, theta,
        "Layer " + layerIndex + " Q RoPE"
    );

    const kR = await rope(
        device, kN, seq, KV_HEADS, theta,
        "Layer " + layerIndex + " K RoPE"
    );

    /* GQA */

    const attended = await gqa(
        device, qR, kR, v, seq
    );

    /* O Projection */

    const oW = await readTensor(
        model,
        tensor(model, attn + "o_proj.weight", [HIDDEN, HIDDEN])
    );

    const oB = await optionalWeight(
        model, attn + "o_proj.bias", HIDDEN
    );

    const projected = await linear(
        device, attended, oW, oB,
        seq, HIDDEN, HIDDEN,
        "Layer " + layerIndex + " O Projection"
    );

    /* Attention Residual */

    const attentionResidual = await add(
        device,
        projected,
        hidden,
        "Layer " + layerIndex + " Attention Residual"
    );

    /* MLP RMSNorm */

    const postNorm = await readTensor(
        model,
        tensor(model, prefix + "post_attention_layernorm.weight", [HIDDEN])
    );

    const mlpInput = await rms(
        device,
        attentionResidual,
        postNorm,
        seq,
        HIDDEN,
        epsilon,
        "Layer " + layerIndex + " Post Attention RMSNorm"
    );

    /* Gate / Up / Down */

    const gateW = await readTensor(
        model,
        tensor(model, prefix + "mlp.gate_proj.weight", [INTERMEDIATE, HIDDEN])
    );

    const upW = await readTensor(
        model,
        tensor(model, prefix + "mlp.up_proj.weight", [INTERMEDIATE, HIDDEN])
    );

    const downW = await readTensor(
        model,
        tensor(model, prefix + "mlp.down_proj.weight", [HIDDEN, INTERMEDIATE])
    );

    const gate = await linear(
        device, mlpInput, gateW,
        new Float32Array(INTERMEDIATE),
        seq, HIDDEN, INTERMEDIATE,
        "Layer " + layerIndex + " MLP Gate"
    );

    const up = await linear(
        device, mlpInput, upW,
        new Float32Array(INTERMEDIATE),
        seq, HIDDEN, INTERMEDIATE,
        "Layer " + layerIndex + " MLP Up"
    );

    const activated = await swiglu(
        device, gate, up
    );

    const down = await linear(
        device, activated, downW,
        new Float32Array(HIDDEN),
        seq, INTERMEDIATE, HIDDEN,
        "Layer " + layerIndex + " MLP Down"
    );

    const output = await add(
        device,
        down,
        attentionResidual,
        "Layer " + layerIndex + " MLP Residual"
    );

    assert(
        output.length === seq * HIDDEN,
        "Layer " + layerIndex + " 输出 Shape 错误"
    );

    log("PASS | Transformer Layer " + layerIndex + " 完成");

    return output;
}

/* Main */

async function run() {
    assert(!running, "全层 Transformer 正在执行");
    running = true;

    const button = $("dreamliteLayersRun");

    if (button) button.disabled = true;

    const box = $("dreamliteLayersLog");

    if (box) box.textContent = "";

    try {
        log("========== DREAMLITE TEXT ENCODER LAYERS V1.0.0 ==========");

        const runtime = window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready" &&
            runtime.device,
            "DreamLite Runtime 尚未就绪"
        );

        const device = runtime.device;

        log("PASS | Reuse Runtime");
        log("PASS | Reuse GPU Device");
        log("PASS | Reuse IndexedDB");
        log("PASS | No Model Re-import");

        log("GPU MAX BUFFER | " + device.limits.maxBufferSize);
        log("GPU MAX STORAGE | " + device.limits.maxStorageBufferBindingSize);

        /* Layer 0 MLP Result */

        const first = window.DreamLiteTextEncoderMLPResult;

        assert(
            first &&
            first.success === true &&
            first.layer0GPUExecutionComplete === true,
            "请先成功运行 Layer 0 MLP GPU"
        );

        assert(
            first.hiddenStates instanceof Float32Array,
            "Layer 0 Hidden States 不存在"
        );

        const seq = Number(first.sequenceLength);

        assert(
            Number.isInteger(seq) &&
            seq > 0 &&
            seq <= MAX_TOKENS,
            "Token 数量必须为 1–16"
        );

        assert(
            first.hiddenStates.length === seq * HIDDEN,
            "Layer 0 Hidden States Shape 错误"
        );

        let hidden = first.hiddenStates;

        log("PASS | Layer 0 Output Connected");
        log("TOKEN COUNT | " + seq);
        log("START LAYER | 1");
        log("END LAYER | 27");

        inspect("Layer 0 Input", hidden);

        /* Config */

        const root = await readJSON(
            runtime,
            "text_encoder/config.json"
        );

        const config = root.text_config || root;

        assert(Number(config.hidden_size) === HIDDEN, "Hidden Size 不匹配");
        assert(Number(config.intermediate_size) === INTERMEDIATE, "Intermediate Size 不匹配");
        assert(Number(config.num_hidden_layers) === LAYERS, "Transformer Layer 数量不匹配");
        assert(Number(config.num_attention_heads) === Q_HEADS, "Q Heads 不匹配");
        assert(Number(config.num_key_value_heads) === KV_HEADS, "KV Heads 不匹配");

        const epsilon = Number(config.rms_norm_eps || 1e-6);
        const theta = Number(config.rope_theta || 5000000);

        assert(Number.isFinite(epsilon) && epsilon > 0, "RMSNorm Epsilon 错误");
        assert(Number.isFinite(theta) && theta > 0, "RoPE Theta 错误");

        log("PASS | Text Encoder Config");
        log("CONFIG | Hidden = " + HIDDEN);
        log("CONFIG | Intermediate = " + INTERMEDIATE);
        log("CONFIG | Layers = " + LAYERS);
        log("CONFIG | RMSNorm Epsilon = " + epsilon);
        log("CONFIG | RoPE Theta = " + theta);

        /* Safetensors */

        const model = await runtime.readHeader(MODEL_PATH);

        assert(model.tensorCount === 625, "Safetensors Tensor 数量异常");

        log("PASS | Safetensors Header = " + model.tensorCount);

        /* Execute Layers 1-27 */

        for (let layer = 1; layer < LAYERS; layer++) {
            hidden = await runLayer(
                device,
                model,
                hidden,
                seq,
                layer,
                epsilon,
                theta
            );

            log(
                "PROGRESS | " +
                layer + "/" + (LAYERS - 1) +
                " Transformer Layers"
            );

            await new Promise(resolve => setTimeout(resolve, 0));
        }

        /* Final RMSNorm */

        log("");
        log("========== FINAL TEXT ENCODER RMSNORM ==========");

        const finalNormTensor = tensor(
            model,
            "model.language_model.norm.weight",
            [HIDDEN]
        );

        const finalNormWeight = await readTensor(
            model,
            finalNormTensor
        );

        const finalHidden = await rms(
            device,
            hidden,
            finalNormWeight,
            seq,
            HIDDEN,
            epsilon,
            "Final Text Encoder RMSNorm"
        );

        const stats = inspect(
            "Final Text Encoder Hidden States",
            finalHidden
        );

        const result = {
            version: VERSION,
            success: true,

            prompt: first.prompt,
            tokenIds: first.tokenIds,
            sequenceLength: seq,

            hiddenSize: HIDDEN,
            transformerLayers: LAYERS,

            executedLayers: 27,
            layer0Reused: true,

            finalRMSNorm: true,

            outputShape: [seq, HIDDEN],
            hiddenStates: finalHidden,

            outputStats: stats,

            numericalParityVerified: false,
            fullTextEncoder: true,
            imageGenerationReady: false
        };

        window.DreamLiteTextEncoderLayersResult = result;

        log("========== FINAL REPORT ==========");
        log("PASS | Layer 0 Reused");
        log("PASS | Transformer Layers 1–27");
        log("PASS | Final RMSNorm GPU");
        log("PASS | Final Hidden States = [" + seq + ",2048]");
        log("NUMERICAL PARITY = NOT VERIFIED");
        log("TEXT ENCODER GPU EXECUTION = COMPLETE");
        log("UNET GPU FORWARD = NOT CONNECTED");
        log("IMAGE GENERATION READY = false");
        log("========== DREAMLITE TEXT ENCODER LAYERS PASS ==========");

        return result;

    } catch (error) {
        window.DreamLiteTextEncoderLayersResult = {
            version: VERSION,
            success: false,
            error: error.message || String(error)
        };

        log("========== TEXT ENCODER LAYERS ERROR ==========");
        log("ERROR | " + (error.stack || error.message || error));

        console.error("[DreamLite Layers]", error);

        throw error;

    } finally {
        running = false;

        if (button) button.disabled = false;
    }
}

/* UI */

function install() {
    if ($("dreamliteLayersCard")) return true;

    const target = $("tab-image");

    if (!target) return false;

    const card = document.createElement("div");

    card.id = "dreamliteLayersCard";
    card.className = "card";

    card.innerHTML = `
        <h3 style="color:#93c5fd">
            DreamLite Text Encoder Layers V${VERSION}
        </h3>

        <p class="hint">
            从已完成的 Layer 0 输出继续执行 Transformer Layers 1–27，
            最后执行 Text Encoder RMSNorm。
            复用现有模型和 GPU，不重新导入。
        </p>

        <button
            id="dreamliteLayersRun"
            type="button"
            style="width:100%">
            执行 Transformer Layers 1–27
        </button>

        <pre
            id="dreamliteLayersLog"
            style="
                white-space:pre-wrap;
                overflow-wrap:anywhere;
                background:#080d18;
                color:#d1d5db;
                padding:10px;
                border-radius:10px;
                max-height:520px;
                overflow:auto;
                font-size:11px;
                line-height:1.55
            ">等待执行……</pre>
    `;

    target.appendChild(card);

    $("dreamliteLayersRun").addEventListener(
        "click",
        async () => {
            const btn = $("dreamliteLayersRun");

            btn.disabled = true;
            btn.textContent = "正在执行 27 层 Transformer……";

            try {
                await run();
                btn.textContent = "Transformer 执行完成";
            } catch (error) {
                btn.textContent = "执行失败，请查看日志";
            } finally {
                btn.disabled = false;
            }
        }
    );

    log("PASS | Text Encoder Layers 按钮已安装");

    return true;
}

function boot() {
    if (install()) return;

    const observer = new MutationObserver(() => {
        if (install()) observer.disconnect();
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true
    });

    setTimeout(() => observer.disconnect(), 30000);
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
    boot();
}

window.DreamLiteTextEncoderLayers = {
    version: VERSION,
    run,
    install
};

})();
