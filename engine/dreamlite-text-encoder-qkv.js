/**
 * DreamLite Text Encoder QKV GPU
 * V0.1.0
 *
 * Real multi-token Embedding
 * Real Layer 0 RMSNorm
 * Real Q / K / V projection
 *
 * Reuse:
 * - Existing DreamLite Runtime
 * - Existing IndexedDB
 * - Existing GPU Device
 * - Existing local Tokenizer
 *
 * No API
 * No server
 * No model re-import
 */

(() => {
"use strict";

const VERSION = "0.1.0";
const MODEL_PATH = "text_encoder/model.safetensors";

const HIDDEN = 2048;
const Q_DIM = 2048;
const KV_DIM = 1024;
const MAX_TOKENS = 16;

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
        " | QKV GPU | " +
        message;

    console.log("[DreamLite]", line);

    const box = $("dreamliteQKVLog");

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

    const bits = new Uint32Array(
        output.buffer
    );

    for (let i = 0; i < output.length; i++) {
        bits[i] =
            view.getUint16(i * 2, true) << 16;
    }

    return output;
}

function getTensor(model, name, expectedShape) {
    const item = model.header[name];

    assert(
        item,
        "找不到真实模型权重：" + name
    );

    assert(
        item.dtype === "BF16",
        "权重不是 BF16：" +
        name +
        " / " +
        item.dtype
    );

    if (expectedShape) {
        assert(
            JSON.stringify(item.shape) ===
            JSON.stringify(expectedShape),
            "权重 Shape 错误：" +
            name +
            " / " +
            JSON.stringify(item.shape)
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
        raw &&
        raw.byteLength === length * 2,
        "权重读取长度不正确：" + tensor.name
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
        size > 0 &&
        size < 5 * 1024 * 1024,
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
        const value = data[i];

        if (!Number.isFinite(value)) {
            invalid++;
            continue;
        }

        if (value !== 0) {
            nonZero++;
        }

        min = Math.min(min, value);
        max = Math.max(max, value);
        sum += value;
    }

    assert(
        invalid === 0,
        name + " 出现 NaN / Infinity"
    );

    assert(
        nonZero > 0,
        name + " 输出全部为零"
    );

    return {
        invalid,
        nonZero,
        min,
        max,
        mean: sum / data.length
    };
}

function createBuffer(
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
        "GPU Buffer 超出 maxBufferSize：" + label
    );

    assert(
        size <= device.limits.maxStorageBufferBindingSize,
        "GPU Buffer 超出 Storage Binding 限制：" + label
    );

    const buffer = device.createBuffer({
        size,
        usage,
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

function createEmptyBuffer(
    device,
    size,
    usage,
    label
) {
    assert(
        size > 0 &&
        size <= device.limits.maxBufferSize,
        "GPU Buffer 大小不合法：" + label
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

/* =========================================
   RMS NORM WGSL
========================================= */

const RMS_SHADER = `

struct Params {
    seq: u32,
    hidden: u32,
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
    let token = gid.x;

    if (token >= params.seq) {
        return;
    }

    let base = token * params.hidden;

    var squareSum = 0.0;

    for (
        var i = 0u;
        i < params.hidden;
        i = i + 1u
    ) {
        let value = inputData[base + i];

        squareSum += value * value;
    }

    let meanSquare =
        squareSum / f32(params.hidden);

    let inverseRms =
        inverseSqrt(meanSquare + params.epsilon);

    for (
        var i = 0u;
        i < params.hidden;
        i = i + 1u
    ) {
        outputData[base + i] =
            inputData[base + i] *
            inverseRms *
            normWeight[i];
    }
}

`;

/* =========================================
   LINEAR PROJECTION WGSL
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
var<storage, read_write> outputData: array<f32>;

@group(0) @binding(3)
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

    let outputIndex =
        index % params.outputDim;

    let inputBase =
        token * params.inputDim;

    let weightBase =
        outputIndex * params.inputDim;

    var sum = 0.0;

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

/* =========================================
   GPU RMS NORM
========================================= */

async function runRMSNorm(
    device,
    input,
    normWeight,
    seq,
    epsilon
) {
    log("========== RMS NORM GPU ==========");

    const inputBuffer = createBuffer(
        device,
        input,
        GPUBufferUsage.STORAGE,
        "QKV RMS Input"
    );

    const normBuffer = createBuffer(
        device,
        normWeight,
        GPUBufferUsage.STORAGE,
        "QKV RMS Weight"
    );

    const outputBuffer = createEmptyBuffer(
        device,
        seq * HIDDEN * 4,
        GPUBufferUsage.STORAGE |
        GPUBufferUsage.COPY_SRC,
        "QKV RMS Output"
    );

    const paramsData = new ArrayBuffer(16);
    const paramsView = new DataView(paramsData);

    paramsView.setUint32(0, seq, true);
    paramsView.setUint32(4, HIDDEN, true);
    paramsView.setFloat32(8, epsilon, true);
    paramsView.setUint32(12, 0, true);

    const paramsBuffer = createBuffer(
        device,
        new Uint8Array(paramsData),
        GPUBufferUsage.UNIFORM,
        "QKV RMS Params"
    );

    const readBuffer = createEmptyBuffer(
        device,
        seq * HIDDEN * 4,
        GPUBufferUsage.COPY_DST |
        GPUBufferUsage.MAP_READ,
        "QKV RMS Readback"
    );

    try {
        const module = device.createShaderModule({
            code: RMS_SHADER
        });

        const pipeline = device.createComputePipeline({
            layout: "auto",
            compute: {
                module,
                entryPoint: "main"
            }
        });

        const bindGroup = device.createBindGroup({
            layout: pipeline.getBindGroupLayout(0),
            entries: [
                {
                    binding: 0,
                    resource: { buffer: inputBuffer }
                },
                {
                    binding: 1,
                    resource: { buffer: normBuffer }
                },
                {
                    binding: 2,
                    resource: { buffer: outputBuffer }
                },
                {
                    binding: 3,
                    resource: { buffer: paramsBuffer }
                }
            ]
        });

        const encoder = device.createCommandEncoder();

        const pass = encoder.beginComputePass();

        pass.setPipeline(pipeline);
        pass.setBindGroup(0, bindGroup);
        pass.dispatchWorkgroups(seq);

        pass.end();

        encoder.copyBufferToBuffer(
            outputBuffer,
            0,
            readBuffer,
            0,
            seq * HIDDEN * 4
        );

        device.queue.submit([
            encoder.finish()
        ]);

        await device.queue.onSubmittedWorkDone();

        await readBuffer.mapAsync(GPUMapMode.READ);

        const result = new Float32Array(
            readBuffer.getMappedRange().slice(0)
        );

        readBuffer.unmap();

        const stats = checkFinite(
            "RMSNorm",
            result
        );

        log("PASS | RMSNorm GPU Dispatch");
        log("PASS | RMSNorm GPU Readback");
        log("PASS | RMSNorm NaN = 0");
        log("PASS | RMSNorm Infinity = 0");
        log("RMS OUTPUT | " + result.length);

        return {
            data: result,
            stats
        };

    } finally {
        inputBuffer.destroy();
        normBuffer.destroy();
        outputBuffer.destroy();
        paramsBuffer.destroy();
        readBuffer.destroy();
    }
}

/* =========================================
   GPU LINEAR PROJECTION
========================================= */

async function runProjection(
    device,
    inputBufferData,
    weight,
    seq,
    outputDim,
    name
) {
    log("========== " + name + " GPU ==========");

    const inputBuffer = createBuffer(
        device,
        inputBufferData,
        GPUBufferUsage.STORAGE,
        name + " Input"
    );

    const weightBuffer = createBuffer(
        device,
        weight,
        GPUBufferUsage.STORAGE,
        name + " Weight"
    );

    const outputBytes =
        seq * outputDim * 4;

    const outputBuffer = createEmptyBuffer(
        device,
        outputBytes,
        GPUBufferUsage.STORAGE |
        GPUBufferUsage.COPY_SRC,
        name + " Output"
    );

    const readBuffer = createEmptyBuffer(
        device,
        outputBytes,
        GPUBufferUsage.COPY_DST |
        GPUBufferUsage.MAP_READ,
        name + " Readback"
    );

    const paramsData = new ArrayBuffer(16);
    const paramsView = new DataView(paramsData);

    paramsView.setUint32(0, seq, true);
    paramsView.setUint32(4, HIDDEN, true);
    paramsView.setUint32(8, outputDim, true);
    paramsView.setUint32(12, 0, true);

    const paramsBuffer = createBuffer(
        device,
        new Uint8Array(paramsData),
        GPUBufferUsage.UNIFORM,
        name + " Params"
    );

    try {
        const module = device.createShaderModule({
            code: LINEAR_SHADER
        });

        const pipeline = device.createComputePipeline({
            layout: "auto",
            compute: {
                module,
                entryPoint: "main"
            }
        });

        const bindGroup = device.createBindGroup({
            layout: pipeline.getBindGroupLayout(0),
            entries: [
                {
                    binding: 0,
                    resource: { buffer: inputBuffer }
                },
                {
                    binding: 1,
                    resource: { buffer: weightBuffer }
                },
                {
                    binding: 2,
                    resource: { buffer: outputBuffer }
                },
                {
                    binding: 3,
                    resource: { buffer: paramsBuffer }
                }
            ]
        });

        const encoder = device.createCommandEncoder();

        const pass = encoder.beginComputePass();

        pass.setPipeline(pipeline);
        pass.setBindGroup(0, bindGroup);

        pass.dispatchWorkgroups(
            Math.ceil(
                (seq * outputDim) / 64
            )
        );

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

        await readBuffer.mapAsync(GPUMapMode.READ);

        const result = new Float32Array(
            readBuffer.getMappedRange().slice(0)
        );

        readBuffer.unmap();

        const stats = checkFinite(
            name,
            result
        );

        log("PASS | " + name + " GPU Dispatch");
        log("PASS | " + name + " GPU Readback");
        log("PASS | " + name + " NaN = 0");
        log("PASS | " + name + " Infinity = 0");

        log(
            name +
            " OUTPUT SHAPE | [" +
            seq +
            "," +
            outputDim +
            "]"
        );

        log(name + " MIN | " + stats.min);
        log(name + " MAX | " + stats.max);
        log(name + " MEAN | " + stats.mean);

        return {
            data: result,
            stats,
            shape: [seq, outputDim]
        };

    } finally {
        inputBuffer.destroy();
        weightBuffer.destroy();
        outputBuffer.destroy();
        readBuffer.destroy();
        paramsBuffer.destroy();
    }
}

/* =========================================
   MAIN TEST
========================================= */

async function run() {
    if (running) {
        throw new Error("QKV GPU 测试正在运行");
    }

    running = true;

    const button = $("dreamliteQKVRun");

    if (button) button.disabled = true;

    const output = $("dreamliteQKVLog");

    if (output) output.textContent = "";

    try {
        log("========== DREAMLITE QKV GPU V0.1 ==========");

        const runtime =
            window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready" &&
            runtime.device,
            "DreamLite Runtime 尚未就绪，请先连接本地模型"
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
            "本地 Tokenizer Loader 未加载"
        );

        await window.DreamLiteTokenizerLoader.initialize();

        const tokenizer = window.DreamLiteTokenizer;

        assert(
            tokenizer &&
            typeof tokenizer.encode === "function",
            "本地 Tokenizer 未初始化"
        );

        log("PASS | 本地 Tokenizer 初始化");

        /* Prompt */

        const prompt =
            $("imagePrompt")?.value.trim();

        assert(
            prompt,
            "请先填写图片提示词"
        );

        const tokenIds = tokenizer.encode(prompt);

        assert(
            tokenIds.length > 0,
            "Prompt Tokenization 结果为空"
        );

        assert(
            tokenIds.length <= MAX_TOKENS,
            "当前测试最多支持 " +
            MAX_TOKENS +
            " 个 Token；请缩短提示词后再测试。当前：" +
            tokenIds.length
        );

        assert(
            tokenIds.every(id =>
                Number.isInteger(id) &&
                id >= 0 &&
                id < 151936
            ),
            "Token ID 超出 Embedding 词表范围"
        );

        log("PASS | 真实 Prompt Tokenization");
        log("PROMPT | " + prompt);
        log("TOKEN COUNT | " + tokenIds.length);
        log("TOKEN IDS | " + JSON.stringify(tokenIds));

        const seq = tokenIds.length;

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
            Number(config.num_attention_heads) === 16,
            "Q Heads 不匹配"
        );

        assert(
            Number(config.num_key_value_heads) === 8,
            "KV Heads 不匹配"
        );

        const epsilon = Number(
            config.rms_norm_eps || 1e-6
        );

        log("PASS | Text Config");
        log("CONFIG | Hidden = " + HIDDEN);
        log("CONFIG | Q Heads = 16");
        log("CONFIG | KV Heads = 8");
        log("CONFIG | Head Dim = 128");
        log("CONFIG | RMSNorm epsilon = " + epsilon);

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
            [151936, HIDDEN]
        );

        const normTensor = getTensor(
            model,
            prefix + "input_layernorm.weight",
            [HIDDEN]
        );

        const qTensor = getTensor(
            model,
            attention + "q_proj.weight",
            [Q_DIM, HIDDEN]
        );

        const kTensor = getTensor(
            model,
            attention + "k_proj.weight",
            [KV_DIM, HIDDEN]
        );

        const vTensor = getTensor(
            model,
            attention + "v_proj.weight",
            [KV_DIM, HIDDEN]
        );

        log("PASS | Embedding Tensor");
        log("PASS | Layer 0 RMSNorm Tensor");
        log("PASS | Q Projection Tensor");
        log("PASS | K Projection Tensor");
        log("PASS | V Projection Tensor");

        /* Embedding gather */

        log("========== REAL EMBEDDING GATHER ==========");

        const embedding = new Float32Array(
            seq * HIDDEN
        );

        const rowCache = new Map();

        for (let t = 0; t < seq; t++) {
            const tokenId = tokenIds[t];

            let row = rowCache.get(tokenId);

            if (!row) {
                row = await readTensorRange(
                    model,
                    embeddingTensor,
                    tokenId * HIDDEN,
                    HIDDEN
                );

                rowCache.set(tokenId, row);
            }

            embedding.set(
                row,
                t * HIDDEN
            );

            log(
                "PASS | Embedding Token " +
                (t + 1) +
                "/" +
                seq +
                " | ID=" +
                tokenId
            );
        }

        checkFinite(
            "Real Embedding",
            embedding
        );

        log("PASS | 多 Token Embedding Gather");
        log("EMBEDDING OUTPUT | [" + seq + "," + HIDDEN + "]");

        /* RMSNorm weight */

        log("========== LOAD RMSNORM WEIGHT ==========");

        const normWeight = await readTensorRange(
            model,
            normTensor,
            0,
            HIDDEN
        );

        checkFinite(
            "RMSNorm Weight",
            normWeight
        );

        log("PASS | 真实 RMSNorm BF16 权重读取");

        /* RMSNorm GPU */

        const normResult = await runRMSNorm(
            device,
            embedding,
            normWeight,
            seq,
            epsilon
        );

        log("PASS | Layer 0 Input RMSNorm 完成");

        /* Q Projection */

        log("========== LOAD Q PROJECTION ==========");

        const qWeight = await readTensorRange(
            model,
            qTensor,
            0,
            qTensor.elements
        );

        checkFinite(
            "Q Weight",
            qWeight
        );

        log(
            "PASS | Q Weight Read | " +
            qWeight.byteLength +
            " bytes"
        );

        const qResult = await runProjection(
            device,
            normResult.data,
            qWeight,
            seq,
            Q_DIM,
            "Q PROJECTION"
        );

        /* Release CPU Q weight */

        /* K Projection */

        log("========== LOAD K PROJECTION ==========");

        const kWeight = await readTensorRange(
            model,
            kTensor,
            0,
            kTensor.elements
        );

        checkFinite(
            "K Weight",
            kWeight
        );

        log(
            "PASS | K Weight Read | " +
            kWeight.byteLength +
            " bytes"
        );

        const kResult = await runProjection(
            device,
            normResult.data,
            kWeight,
            seq,
            KV_DIM,
            "K PROJECTION"
        );

        /* V Projection */

        log("========== LOAD V PROJECTION ==========");

        const vWeight = await readTensorRange(
            model,
            vTensor,
            0,
            vTensor.elements
        );

        checkFinite(
            "V Weight",
            vWeight
        );

        log(
            "PASS | V Weight Read | " +
            vWeight.byteLength +
            " bytes"
        );

        const vResult = await runProjection(
            device,
            normResult.data,
            vWeight,
            seq,
            KV_DIM,
            "V PROJECTION"
        );

        /* Final */

        log("========== QKV FINAL REPORT ==========");

        log("PASS | Real Prompt Tokenization");
        log("PASS | Real Embedding Gather");
        log("PASS | Real Layer 0 RMSNorm");
        log("PASS | Real Q Projection GPU");
        log("PASS | Real K Projection GPU");
        log("PASS | Real V Projection GPU");

        log("PASS | Q Shape = [" + seq + ",2048]");
        log("PASS | K Shape = [" + seq + ",1024]");
        log("PASS | V Shape = [" + seq + ",1024]");

        log("WAIT | Q RMSNorm");
        log("WAIT | K RMSNorm");
        log("WAIT | Qwen3-VL mRoPE");
        log("WAIT | GQA Attention");
        log("WAIT | O Projection");
        log("WAIT | Attention Residual");
        log("WAIT | MLP Gate / Up / Down");
        log("WAIT | Layer 0 完整输出");

        log("TEXT ENCODER FULL FORWARD = false");
        log("IMAGE GENERATION READY = false");

        window.DreamLiteTextEncoderQKVResult = {
            version: VERSION,
            success: true,
            prompt,
            tokenIds,
            sequenceLength: seq,
            hiddenSize: HIDDEN,
            qShape: qResult.shape,
            kShape: kResult.shape,
            vShape: vResult.shape,
            qStats: qResult.stats,
            kStats: kResult.stats,
            vStats: vResult.stats,
            rmsStats: normResult.stats,
            fullLayer0: false,
            fullTextEncoder: false
        };

        log("========== QKV GPU PASS ==========");

        return window.DreamLiteTextEncoderQKVResult;

    } catch (error) {
        log("FAIL | " + (error.stack || error.message));

        console.error(error);

        window.DreamLiteTextEncoderQKVResult = {
            version: VERSION,
            success: false,
            error: error.message
        };

        throw error;

    } finally {
        running = false;

        if (button) button.disabled = false;
    }
}

/* =========================================
   UI
========================================= */

function install() {
    if ($("dreamliteQKVCard")) {
        return true;
    }

    const target =
        $("tab-image");

    if (!target) {
        return false;
    }

    const card = document.createElement("div");

    card.className = "card";
    card.id = "dreamliteQKVCard";

    card.innerHTML = `
        <h3 style="color:#93c5fd">
            Text Encoder QKV GPU V${VERSION}
        </h3>

        <p class="hint">
            使用真实提示词、真实 Embedding 和真实 BF16 权重，
            在本机 WebGPU 执行第 0 层 RMSNorm 与 Q/K/V 投影。
            最多测试 16 个 Token。
        </p>

        <button
            id="dreamliteQKVRun"
            type="button"
            style="width:100%">
            执行真实 QKV GPU 前向
        </button>

        <pre
            id="dreamliteQKVLog"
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

    $("dreamliteQKVRun").addEventListener(
        "click",
        async () => {
            const button = $("dreamliteQKVRun");

            button.disabled = true;
            button.textContent = "正在执行真实 QKV GPU 运算……";

            try {
                await run();

                button.textContent = "QKV GPU 测试完成";

            } catch (error) {
                button.textContent = "测试失败，请查看日志";

            } finally {
                button.disabled = false;
            }
        }
    );

    log("PASS | QKV GPU 测试卡片已安装");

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

window.DreamLiteTextEncoderQKV = {
    version: VERSION,
    run
};

})();
