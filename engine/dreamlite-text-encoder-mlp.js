/**
 * DreamLite Text Encoder MLP GPU
 * V0.1.2 + V55 DEBUG TRACE
 *
 * Fix:
 * GPUDevice.lost is a Promise, not a boolean.
 * Correct asynchronous GPU device loss detection.
 *
 * V55:
 * - Export real MLP intermediate arrays
 * - Export real model weights
 * - Preserve existing GPU execution
 * - No model re-import
 */

(() => {
"use strict";

const VERSION = "0.1.2";
const MODEL_PATH = "text_encoder/model.safetensors";

const HIDDEN = 2048;
const INTERMEDIATE = 6144;

let running = false;

const $ = id => document.getElementById(id);

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function errorText(error) {
    if (error == null) return "Unknown error";

    const parts = [];

    try {
        parts.push("name=" + (error.name || "unknown"));
    } catch (_) {}

    try {
        parts.push("message=" + (error.message || String(error)));
    } catch (_) {}

    try {
        if (error.reason) parts.push("reason=" + error.reason);
    } catch (_) {}

    try {
        if (error.stack) parts.push("stack=" + error.stack);
    } catch (_) {}

    return parts.join("\n") || String(error);
}

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | MLP GPU V" + VERSION + " | " +
        message;

    console.log("[DreamLite MLP]", line);

    const box = $("dreamliteMLPLog");

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

function countElements(shape) {
    return shape.reduce((a, b) => a * Number(b), 1);
}

/* =========================================
   GPU DEVICE LOSS CHECK
========================================= */

async function checkDevice(device, stage) {
    assert(device, stage + ": GPU Device 不存在");

    const lostState = await Promise.race([
        device.lost.then(info => ({
            lost: true,
            info
        })),

        new Promise(resolve => {
            setTimeout(
                () => resolve({ lost: false }),
                0
            );
        })
    ]);

    if (lostState.lost) {
        const info = lostState.info || {};

        throw new Error(
            stage +
            ": GPU Device 已丢失" +
            " | reason=" + (info.reason || "unknown") +
            " | message=" + (info.message || "no details")
        );
    }
}

/* =========================================
   GPU ERROR SCOPES
========================================= */

async function captureGPUError(device, stage) {
    const types = [
        "validation",
        "out-of-memory",
        "internal"
    ];

    const errors = [];

    for (const type of types) {
        try {
            const error = await device.popErrorScope();

            if (error) {
                errors.push(
                    type + ": " + errorText(error)
                );
            }
        } catch (e) {
            errors.push(
                type + " scope: " + errorText(e)
            );
        }
    }

    if (errors.length) {
        throw new Error(
            stage + " GPU Error Scope:\n" +
            errors.join("\n")
        );
    }
}

async function runWithGPUScopes(device, stage, callback) {
    await checkDevice(device, stage);

    device.pushErrorScope("internal");
    device.pushErrorScope("out-of-memory");
    device.pushErrorScope("validation");

    let result;
    let operationError = null;

    try {
        result = await callback();
    } catch (e) {
        operationError = e;
    }

    let scopeError = null;

    try {
        await captureGPUError(device, stage);
    } catch (e) {
        scopeError = e;
    }

    if (operationError || scopeError) {
        throw new Error(
            stage + " FAILED\n" +
            (
                operationError
                ? "Operation:\n" + errorText(operationError)
                : ""
            ) +
            (
                scopeError
                ? "\nGPU Scope:\n" + errorText(scopeError)
                : ""
            )
        );
    }

    await checkDevice(device, stage + " 完成");

    return result;
}

/* =========================================
   BF16
========================================= */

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
        bits[i] =
            view.getUint16(i * 2, true) << 16;
    }

    return output;
}

/* =========================================
   SAFETENSORS
========================================= */

function getTensor(model, name, shape) {
    const item = model.header[name];

    assert(item, "找不到模型权重：" + name);

    assert(
        item.dtype === "BF16",
        "权重不是 BF16：" + name + " / " + item.dtype
    );

    assert(
        JSON.stringify(item.shape) === JSON.stringify(shape),
        "权重 Shape 错误：" + name
    );

    const elements = countElements(shape);

    const bytes =
        Number(item.data_offsets[1]) -
        Number(item.data_offsets[0]);

    assert(
        bytes === elements * 2,
        "权重字节长度错误：" + name
    );

    log(
        "PASS | Tensor | " + name +
        " | " + JSON.stringify(shape) +
        " | BF16"
    );

    return { name, item, elements };
}

async function readTensor(model, tensor) {
    const byteOffset =
        model.dataStart +
        Number(tensor.item.data_offsets[0]);

    const byteLength = tensor.elements * 2;

    const raw = await model.reader.read(
        byteOffset,
        byteLength
    );

    assert(
        raw && raw.byteLength === byteLength,
        "权重读取长度错误：" + tensor.name
    );

    const result = decodeBF16(raw);

    assert(
        result.length === tensor.elements,
        "BF16 解码长度错误：" + tensor.name
    );

    return result;
}

/* =========================================
   DIAGNOSTICS
========================================= */

function inspect(name, data) {
    let invalid = 0;
    let nonZero = 0;
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;

    for (const value of data) {
        if (!Number.isFinite(value)) {
            invalid++;
            continue;
        }

        if (value !== 0) nonZero++;

        min = Math.min(min, value);
        max = Math.max(max, value);
        sum += value;
    }

    const valid = data.length - invalid;
    const mean = valid ? sum / valid : NaN;

    log(
        "DIAG | " + name +
        " | length=" + data.length +
        " | invalid=" + invalid +
        " | nonZero=" + nonZero +
        " | min=" + min +
        " | max=" + max +
        " | mean=" + mean
    );

    assert(invalid === 0, name + " 出现 NaN / Infinity");
    assert(nonZero > 0, name + " 输出全部为零");

    return {
        length: data.length,
        invalid,
        nonZero,
        min,
        max,
        mean
    };
}

/* =========================================
   GPU BUFFERS
========================================= */

function createInputBuffer(device, data, label) {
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
        "GPU Storage 超限：" + label
    );

    const buffer = device.createBuffer({
        size,
        usage:
            GPUBufferUsage.STORAGE |
            GPUBufferUsage.COPY_DST,
        label
    });

    device.queue.writeBuffer(buffer, 0, data);

    return buffer;
}

function createOutputBuffer(device, bytes, label) {
    assert(
        bytes > 0 &&
        bytes <= device.limits.maxBufferSize,
        "GPU Output Buffer 大小错误：" + label
    );

    assert(
        bytes <= device.limits.maxStorageBufferBindingSize,
        "GPU Output Storage 超限：" + label
    );

    return device.createBuffer({
        size: bytes,
        usage:
            GPUBufferUsage.STORAGE |
            GPUBufferUsage.COPY_SRC,
        label
    });
}

function createUniformBuffer(device, data, label) {
    const size = Math.max(
        16,
        Math.ceil(data.byteLength / 16) * 16
    );

    const buffer = device.createBuffer({
        size,
        usage:
            GPUBufferUsage.UNIFORM |
            GPUBufferUsage.COPY_DST,
        label
    });

    device.queue.writeBuffer(buffer, 0, data);

    return buffer;
}

/* =========================================
   GPU COMPUTE
========================================= */

async function executeKernel(
    device,
    name,
    shader,
    inputs,
    outputLength,
    params,
    dispatchCount
) {
    const resources = [];
    let stage = "开始";

    try {
        await checkDevice(device, name);

        stage = "Buffer Allocation";

        const inputBuffers = inputs.map((data, index) => {
            const buffer = createInputBuffer(
                device,
                data,
                name + " Input " + index
            );

            resources.push(buffer);
            return buffer;
        });

        const outputBuffer = createOutputBuffer(
            device,
            outputLength * 4,
            name + " Output"
        );

        resources.push(outputBuffer);

        const uniformBuffer = createUniformBuffer(
            device,
            params,
            name + " Params"
        );

        resources.push(uniformBuffer);

        const readBuffer = device.createBuffer({
            size: outputLength * 4,
            usage:
                GPUBufferUsage.COPY_DST |
                GPUBufferUsage.MAP_READ,
            label: name + " Readback"
        });

        resources.push(readBuffer);

        log("PASS | " + name + " Buffer Allocation");

        stage = "Shader Module";

        const module = device.createShaderModule({
            code: shader,
            label: name + " Shader"
        });

        if (module.getCompilationInfo) {
            const info = await module.getCompilationInfo();

            const errors = info.messages.filter(
                item => item.type === "error"
            );

            for (const item of errors) {
                log(
                    "SHADER ERROR | line=" +
                    item.lineNum +
                    " column=" +
                    item.linePos +
                    " | " +
                    item.message
                );
            }

            assert(
                errors.length === 0,
                name + " WGSL Shader 编译失败"
            );
        }

        log("PASS | " + name + " Shader Module");

        stage = "Pipeline Creation";

        const pipeline = await device.createComputePipelineAsync({
            layout: "auto",
            compute: {
                module,
                entryPoint: "main"
            },
            label: name + " Pipeline"
        });

        log("PASS | " + name + " Pipeline Creation");

        stage = "Bind Group";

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
            resource: { buffer: uniformBuffer }
        });

        const bindGroup = device.createBindGroup({
            layout: pipeline.getBindGroupLayout(0),
            entries,
            label: name + " Bind Group"
        });

        log("PASS | " + name + " Bind Group");

        stage = "Command Encoding";

        const encoder = device.createCommandEncoder({
            label: name + " Command Encoder"
        });

        const pass = encoder.beginComputePass({
            label: name + " Compute Pass"
        });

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

        const commandBuffer = encoder.finish();

        log("PASS | " + name + " Command Encoding");

        stage = "GPU Submit";

        await runWithGPUScopes(
            device,
            name + " Submit",
            async () => {
                device.queue.submit([commandBuffer]);
                await device.queue.onSubmittedWorkDone();
            }
        );

        log("PASS | " + name + " GPU Submit");

        stage = "GPU Readback";

        await readBuffer.mapAsync(GPUMapMode.READ);

        const mapped = readBuffer.getMappedRange();

        const result = new Float32Array(
            mapped.slice(0)
        );

        readBuffer.unmap();

        assert(
            result.length === outputLength,
            name + " Readback 长度错误"
        );

        inspect(name, result);

        log("PASS | " + name + " GPU Readback");

        return result;

    } catch (error) {
        log("FAILED STAGE | " + name + " | " + stage);
        log("DETAILED ERROR | " + errorText(error));
        throw error;

    } finally {
        for (const resource of resources) {
            try {
                resource.destroy();
            } catch (_) {}
        }

        log("INFO | " + name + " GPU Buffers Released");
    }
}

/* =========================================
   PARAMS
========================================= */

function makeParams(values, floatIndexes = []) {
    const buffer = new ArrayBuffer(values.length * 4);
    const view = new DataView(buffer);

    for (let i = 0; i < values.length; i++) {
        if (floatIndexes.includes(i)) {
            view.setFloat32(i * 4, Number(values[i]), true);
        } else {
            view.setUint32(i * 4, Number(values[i]), true);
        }
    }

    return new Uint8Array(buffer);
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
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let row = gid.x;

    if (row >= p.rows) {
        return;
    }

    let base = row * p.dim;

    var squareSum = 0.0;

    for (var i = 0u; i < p.dim; i = i + 1u) {
        let value = x[base + i];
        squareSum += value * value;
    }

    let inverseRms = inverseSqrt(
        squareSum / f32(p.dim) + p.epsilon
    );

    for (var i = 0u; i < p.dim; i = i + 1u) {
        y[base + i] =
            x[base + i] *
            inverseRms *
            w[i];
    }
}
`;

async function runRMSNorm(device, input, weight, seq, epsilon) {
    log("========== POST ATTENTION RMSNORM ==========");

    const output = await executeKernel(
        device,
        "Post Attention RMSNorm",
        RMS_SHADER,
        [input, weight],
        seq * HIDDEN,
        makeParams([seq, HIDDEN, epsilon, 0], [2]),
        seq
    );

    assert(
        output.length === seq * HIDDEN,
        "Post Attention RMSNorm 输出 Shape 错误"
    );

    log("PASS | Post Attention RMSNorm");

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
var<storage, read> x: array<f32>;

@group(0) @binding(1)
var<storage, read> w: array<f32>;

@group(0) @binding(2)
var<storage, read_write> y: array<f32>;

@group(0) @binding(3)
var<uniform> p: Params;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let index = gid.x;
    let total = p.seq * p.outputDim;

    if (index >= total) {
        return;
    }

    let row = index / p.outputDim;
    let column = index % p.outputDim;

    let inputBase = row * p.inputDim;
    let weightBase = column * p.inputDim;

    var sum = 0.0;

    for (var k = 0u; k < p.inputDim; k = k + 1u) {
        sum +=
            x[inputBase + k] *
            w[weightBase + k];
    }

    y[index] = sum;
}
`;

async function runLinear(
    device,
    input,
    weight,
    seq,
    inputDim,
    outputDim,
    name
) {
    log("========== " + name + " ==========");

    log(
        "DIAG | " + name +
        " | Input Elements=" + input.length +
        " | Weight Elements=" + weight.length +
        " | Output Elements=" + (seq * outputDim) +
        " | Weight Bytes=" + weight.byteLength
    );

    assert(
        input.length === seq * inputDim,
        name + " Input Shape 错误"
    );

    assert(
        weight.length === inputDim * outputDim,
        name + " Weight Shape 错误"
    );

    const result = await executeKernel(
        device,
        name,
        LINEAR_SHADER,
        [input, weight],
        seq * outputDim,
        makeParams([seq, inputDim, outputDim, 0]),
        Math.ceil(seq * outputDim / 64)
    );

    assert(
        result.length === seq * outputDim,
        name + " Shape 错误"
    );

    return result;
}

/* =========================================
   SWIGLU
========================================= */

const ACTIVATION_SHADER = `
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
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let i = gid.x;

    if (i >= p.length) {
        return;
    }

    let g = gate[i];
    let silu = g / (1.0 + exp(-g));

    y[i] = silu * up[i];
}
`;

async function runSwiGLU(device, gate, up) {
    assert(
        gate.length === up.length,
        "Gate / Up Shape 不一致"
    );

    log("========== SWIGLU ACTIVATION ==========");

    const output = await executeKernel(
        device,
        "SiLU Gate Multiply Up",
        ACTIVATION_SHADER,
        [gate, up],
        gate.length,
        makeParams([gate.length, 0, 0, 0]),
        Math.ceil(gate.length / 64)
    );

    log("PASS | SiLU(Gate) * Up");

    return output;
}

/* =========================================
   RESIDUAL
========================================= */

const RESIDUAL_SHADER = `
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
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let i = gid.x;

    if (i >= p.length) {
        return;
    }

    y[i] = a[i] + b[i];
}
`;

async function runResidual(device, mlpOutput, attentionResidual) {
    assert(
        mlpOutput.length === attentionResidual.length,
        "MLP Residual Shape 不一致"
    );

    const output = await executeKernel(
        device,
        "MLP Residual",
        RESIDUAL_SHADER,
        [mlpOutput, attentionResidual],
        mlpOutput.length,
        makeParams([mlpOutput.length, 0, 0, 0]),
        Math.ceil(mlpOutput.length / 64)
    );

    log("PASS | MLP Residual");

    return output;
}

/* =========================================
   MAIN
========================================= */

async function run() {
    if (running) {
        throw new Error("MLP GPU 正在运行");
    }

    running = true;

    const button = $("dreamliteMLPRun");

    if (button) button.disabled = true;

    const output = $("dreamliteMLPLog");

    if (output) output.textContent = "";

    try {
        log("========== DREAMLITE MLP GPU V" + VERSION + " ==========");

        const runtime = window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready" &&
            runtime.device,
            "DreamLite Runtime 尚未就绪"
        );

        const device = runtime.device;

        await checkDevice(device, "MLP 初始化");

        log("PASS | 复用现有 Runtime");
        log("PASS | 复用现有 GPU Device");
        log("PASS | 复用现有 IndexedDB");
        log("PASS | 不重新导入模型");

        log("GPU MAX BUFFER | " + device.limits.maxBufferSize);
        log("GPU MAX STORAGE | " + device.limits.maxStorageBufferBindingSize);

        device.lost.then(info => {
            log(
                "GPU DEVICE LOST | reason=" +
                (info.reason || "unknown") +
                " | message=" +
                (info.message || "无")
            );
        });

        /* Attention */

        const attention =
            window.DreamLiteTextEncoderAttentionResult;

        assert(
            attention && attention.success === true,
            "请先成功运行 Attention GPU"
        );

        assert(
            attention.hiddenStates instanceof Float32Array,
            "Attention hiddenStates 不存在或类型错误"
        );

        const seq = Number(attention.sequenceLength);

        assert(
            Number.isInteger(seq) && seq > 0 && seq <= 64,
            "Attention Sequence Length 错误"
        );

        assert(
            attention.hiddenStates.length === seq * HIDDEN,
            "Attention 输出长度错误"
        );

        const attentionResidual = attention.hiddenStates;

        inspect("Attention Residual Input", attentionResidual);

        log("PASS | Attention GPU Output Connected");
        log("SEQUENCE LENGTH | " + seq);
        log("HIDDEN SIZE | " + HIDDEN);

        /* Config */

        const configFile =
            runtime.findFile("text_encoder/config.json");

        assert(configFile, "找不到 Text Encoder config.json");

        const configSize = Number(
            configFile.actualSize ||
            configFile.expectedSize ||
            0
        );

        assert(configSize > 0, "Text Encoder config 文件大小错误");

        const configReader = runtime.getReader(configFile);

        const configBytes = await configReader.read(
            0,
            configSize
        );

        const rootConfig = JSON.parse(
            new TextDecoder().decode(configBytes)
        );

        const config = rootConfig.text_config || rootConfig;

        const epsilon = Number(config.rms_norm_eps || 1e-6);

        assert(
            Number(config.hidden_size) === HIDDEN,
            "Hidden Size 不匹配"
        );

        assert(
            Number(config.intermediate_size) === INTERMEDIATE,
            "Intermediate Size 不匹配"
        );

        log("PASS | Text Encoder Config");
        log("CONFIG | Hidden = " + HIDDEN);
        log("CONFIG | Intermediate = " + INTERMEDIATE);
        log("CONFIG | RMSNorm Epsilon = " + epsilon);

        /* Safetensors */

        const model = await runtime.readHeader(MODEL_PATH);

        assert(
            model.tensorCount === 625,
            "Safetensors Tensor 数量异常"
        );

        log("PASS | Safetensors Header = " + model.tensorCount);

        const prefix = "model.language_model.layers.0.";

        const names = {
            norm: prefix + "post_attention_layernorm.weight",
            gate: prefix + "mlp.gate_proj.weight",
            up: prefix + "mlp.up_proj.weight",
            down: prefix + "mlp.down_proj.weight"
        };

        const normTensor = getTensor(model, names.norm, [HIDDEN]);

        const gateTensor = getTensor(
            model,
            names.gate,
            [INTERMEDIATE, HIDDEN]
        );

        const upTensor = getTensor(
            model,
            names.up,
            [INTERMEDIATE, HIDDEN]
        );

        const downTensor = getTensor(
            model,
            names.down,
            [HIDDEN, INTERMEDIATE]
        );

        /* Load weights */

        log("========== LOAD REAL MLP WEIGHTS ==========");

        const normWeight = await readTensor(model, normTensor);
        log("PASS | Post Attention RMSNorm Weight");

        const gateWeight = await readTensor(model, gateTensor);
        log("PASS | Real Gate Projection Weight");

        const upWeight = await readTensor(model, upTensor);
        log("PASS | Real Up Projection Weight");

        const downWeight = await readTensor(model, downTensor);
        log("PASS | Real Down Projection Weight");

        /* RMSNorm */

        const normalized = await runRMSNorm(
            device,
            attentionResidual,
            normWeight,
            seq,
            epsilon
        );

        /* Gate */

        const gate = await runLinear(
            device,
            normalized,
            gateWeight,
            seq,
            HIDDEN,
            INTERMEDIATE,
            "MLP Gate Projection"
        );

        /* Up */

        log("========== UP PROJECTION START ==========");

        const up = await runLinear(
            device,
            normalized,
            upWeight,
            seq,
            HIDDEN,
            INTERMEDIATE,
            "MLP Up Projection"
        );

        log("PASS | Up Projection Completed");

        /* SwiGLU */

        const activated = await runSwiGLU(
            device,
            gate,
            up
        );

        /* Down */

        const down = await runLinear(
            device,
            activated,
            downWeight,
            seq,
            INTERMEDIATE,
            HIDDEN,
            "MLP Down Projection"
        );

        /* Residual */

        const layerOutput = await runResidual(
            device,
            down,
            attentionResidual
        );

        assert(
            layerOutput.length === seq * HIDDEN,
            "Layer 0 输出 Shape 错误"
        );

        const stats = inspect(
            "Layer 0 MLP Residual Output",
            layerOutput
        );

        const result = {
            version: VERSION,
            success: true,

            prompt: attention.prompt,
            tokenIds: attention.tokenIds,

            sequenceLength: seq,

            hiddenSize: HIDDEN,
            intermediateSize: INTERMEDIATE,

            postAttentionRMSNorm: true,
            gateProjection: true,
            upProjection: true,
            siluActivation: true,
            downProjection: true,
            mlpResidual: true,

            outputShape: [seq, HIDDEN],
            outputStats: stats,

            /*
             * V55 DEBUG TRACE
             *
             * 以下是本次真实 GPU 前向计算使用的数组引用。
             * 不复制权重，不重新读取模型。
             *
             * CPU/GPU parity audit 可直接使用这些数据。
             */
            debug: {
                epsilon,

                attentionResidual,

                normWeight,
                normalized,

                gateWeight,
                upWeight,
                downWeight,

                gate,
                up,
                activated,
                down
            },

            hiddenStates: layerOutput,

            layer0GPUExecutionComplete: true,
            numericalParityVerified: false,

            fullTextEncoder: false,
            imageGenerationReady: false
        };

        window.DreamLiteTextEncoderMLPResult = result;

        log("PASS | V55 Debug Trace Export");
        log("DEBUG | Attention Residual = available");
        log("DEBUG | RMSNorm Input / Weight / Output = available");
        log("DEBUG | Gate Weight / Output = available");
        log("DEBUG | Up Weight / Output = available");
        log("DEBUG | SwiGLU Activation = available");
        log("DEBUG | Down Weight / Output = available");

        log("========== MLP FINAL REPORT ==========");
        log("PASS | Post Attention RMSNorm GPU");
        log("PASS | Gate Projection GPU");
        log("PASS | Up Projection GPU");
        log("PASS | SiLU(Gate) * Up GPU");
        log("PASS | Down Projection GPU");
        log("PASS | MLP Residual GPU");

        log(
            "PASS | Layer 0 Output Shape = [" +
            seq + "," + HIDDEN + "]"
        );

        log("LAYER 0 GPU EXECUTION = COMPLETE");
        log("NUMERICAL PARITY = NOT VERIFIED");
        log("WAIT | Transformer Layers 1–27");
        log("TEXT ENCODER FULL FORWARD = false");
        log("IMAGE GENERATION READY = false");

        log("========== DREAMLITE MLP GPU PASS ==========");

        return result;

    } catch (error) {
        log("========== MLP GPU ERROR ==========");
        log("ERROR NAME | " + (error?.name || "unknown"));
        log("ERROR MESSAGE | " + (error?.message || String(error)));
        log("ERROR DETAILS | " + errorText(error));

        window.DreamLiteTextEncoderMLPResult = {
            version: VERSION,
            success: false,
            error: error?.message || String(error),
            details: errorText(error)
        };

        console.error("[DreamLite MLP Error]", error);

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
    if ($("dreamliteMLPCard")) return true;

    const target = $("tab-image");

    if (!target) return false;

    const card = document.createElement("div");

    card.id = "dreamliteMLPCard";
    card.className = "card";

    card.innerHTML = `
        <h3 style="color:#93c5fd">
            Text Encoder MLP GPU V${VERSION}
        </h3>

        <p class="hint">
            复用现有 Runtime、GPU 和 IndexedDB。
            运行真实 Layer 0 MLP 权重。
            修正 GPU Device Lost Promise 检测。
            V55 Debug Trace 已启用。
        </p>

        <button
            id="dreamliteMLPRun"
            type="button"
            style="width:100%">
            执行 Layer 0 MLP GPU
        </button>

        <pre
            id="dreamliteMLPLog"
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

    $("dreamliteMLPRun").addEventListener(
        "click",
        async () => {
            const btn = $("dreamliteMLPRun");

            btn.disabled = true;
            btn.textContent = "正在执行 MLP GPU……";

            try {
                await run();
                btn.textContent = "MLP GPU 执行完成";
            } catch (error) {
                btn.textContent = "执行失败，请查看日志";
            } finally {
                btn.disabled = false;
            }
        }
    );

    log("PASS | MLP GPU 按钮安装");

    return true;
}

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

    setTimeout(() => observer.disconnect(), 30000);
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

window.DreamLiteTextEncoderMLP = {
    version: VERSION,
    run,
    install
};

})();
