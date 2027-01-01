/**
 * DreamLite Text Encoder Final Norm GPU
 * V1.0.1
 *
 * Fix:
 * 1. Reliable card installation.
 * 2. No fragile HTML template interpolation.
 * 3. Explicit Final Norm GPU button.
 * 4. Reuse existing Runtime / GPU / IndexedDB.
 * 5. Never clear existing Layer checkpoints.
 */

(() => {
"use strict";

const VERSION = "1.0.1";
const DB_NAME = "dreamlite-layer-state-v1";
const STORE = "states";
const MODEL_PATH = "text_encoder/model.safetensors";
const HIDDEN = 2048;

let running = false;

const $ = id => document.getElementById(id);

function assert(value, message) {
    if (!value) throw new Error(message);
}

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | FINAL NORM GPU V" + VERSION +
        " | " + message;

    console.log("[DreamLite Final Norm]", line);

    const box = $("dreamliteFinalNormLog");

    if (box) {
        box.textContent +=
            (box.textContent ? "\n" : "") + line;

        box.scrollTop = box.scrollHeight;
    }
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

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function readRecord(key) {
    const db = await openDB();

    try {
        return await new Promise((resolve, reject) => {
            const tx = db.transaction(STORE, "readonly");

            const request =
                tx.objectStore(STORE).get(key);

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

async function saveRecord(record) {
    const db = await openDB();

    try {
        await new Promise((resolve, reject) => {
            const tx = db.transaction(STORE, "readwrite");

            tx.objectStore(STORE).put(record);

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

async function readConfig(runtime) {
    const file = runtime.findFile(
        "text_encoder/config.json"
    );

    assert(file, "找不到 Text Encoder config.json");

    const size = Number(
        file.actualSize || file.expectedSize || 0
    );

    assert(size > 0, "Config 文件大小错误");

    const reader = runtime.getReader(file);

    const bytes = await reader.read(0, size);

    const root = JSON.parse(
        new TextDecoder().decode(bytes)
    );

    return root.text_config || root;
}

function findFinalNorm(header) {
    const candidates = [
        "model.language_model.norm.weight",
        "model.language_model.final_layernorm.weight",
        "model.language_model.final_layer_norm.weight",
        "model.language_model.model.norm.weight"
    ];

    for (const name of candidates) {
        const item = header[name];

        if (!item) continue;

        assert(
            item.dtype === "BF16",
            "Final Norm dtype 错误：" + item.dtype
        );

        assert(
            JSON.stringify(item.shape) ===
            JSON.stringify([HIDDEN]),
            "Final Norm Shape 错误"
        );

        return { name, item };
    }

    throw new Error("找不到 Final Norm 权重");
}

async function readFinalWeight(model, name, item) {
    const start =
        model.dataStart +
        Number(item.data_offsets[0]);

    const end =
        model.dataStart +
        Number(item.data_offsets[1]);

    assert(
        end - start === HIDDEN * 2,
        "Final Norm 权重长度错误"
    );

    const raw = await model.reader.read(
        start,
        end - start
    );

    const weight = decodeBF16(raw);

    assert(
        weight.length === HIDDEN,
        "Final Norm 权重元素数量错误"
    );

    for (const value of weight) {
        assert(
            Number.isFinite(value),
            "Final Norm 权重存在 NaN/Infinity"
        );
    }

    log("PASS | 真实 Final Norm BF16 权重读取");

    return weight;
}

function createBuffer(device, data, usage, label) {
    const size = Math.max(
        4,
        Math.ceil(data.byteLength / 4) * 4
    );

    assert(
        size <= device.limits.maxBufferSize,
        label + " 超出 GPU Buffer 限额"
    );

    assert(
        size <= device.limits.maxStorageBufferBindingSize,
        label + " 超出 GPU Storage 限额"
    );

    const buffer = device.createBuffer({
        size,
        usage,
        label
    });

    device.queue.writeBuffer(buffer, 0, data);

    return buffer;
}

const SHADER = `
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
    let row = gid.x;

    if (row >= params.seq) {
        return;
    }

    let base = row * params.hidden;

    var squareSum = 0.0;

    for (
        var i = 0u;
        i < params.hidden;
        i = i + 1u
    ) {
        let value = inputData[base + i];
        squareSum += value * value;
    }

    let inverseRms = inverseSqrt(
        squareSum / f32(params.hidden)
        + params.epsilon
    );

    for (
        var i = 0u;
        i < params.hidden;
        i = i + 1u
    ) {
        outputData[base + i] =
            inputData[base + i]
            * inverseRms
            * normWeight[i];
    }
}
`;

async function runGPU(
    device,
    input,
    weight,
    seq,
    epsilon
) {
    const outputBytes = input.length * 4;

    assert(
        outputBytes <= device.limits.maxBufferSize &&
        outputBytes <= device.limits.maxStorageBufferBindingSize,
        "Final Norm 输出超出 GPU 限额"
    );

    let x, w, y, params, readback;

    try {
        x = createBuffer(
            device,
            input,
            GPUBufferUsage.STORAGE |
            GPUBufferUsage.COPY_DST,
            "Final Norm Input"
        );

        w = createBuffer(
            device,
            weight,
            GPUBufferUsage.STORAGE |
            GPUBufferUsage.COPY_DST,
            "Final Norm Weight"
        );

        y = device.createBuffer({
            size: outputBytes,
            usage:
                GPUBufferUsage.STORAGE |
                GPUBufferUsage.COPY_SRC,
            label: "Final Norm Output"
        });

        const paramBytes = new ArrayBuffer(16);
        const view = new DataView(paramBytes);

        view.setUint32(0, seq, true);
        view.setUint32(4, HIDDEN, true);
        view.setFloat32(8, epsilon, true);
        view.setUint32(12, 0, true);

        params = createBuffer(
            device,
            new Uint8Array(paramBytes),
            GPUBufferUsage.UNIFORM |
            GPUBufferUsage.COPY_DST,
            "Final Norm Params"
        );

        readback = device.createBuffer({
            size: outputBytes,
            usage:
                GPUBufferUsage.COPY_DST |
                GPUBufferUsage.MAP_READ,
            label: "Final Norm Readback"
        });

        const module = device.createShaderModule({
            code: SHADER
        });

        const info = await module.getCompilationInfo();

        const errors = info.messages.filter(
            item => item.type === "error"
        );

        assert(
            errors.length === 0,
            "WGSL 编译失败：" +
            errors.map(x => x.message).join("; ")
        );

        const pipeline =
            await device.createComputePipelineAsync({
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
                    resource: { buffer: x }
                },
                {
                    binding: 1,
                    resource: { buffer: w }
                },
                {
                    binding: 2,
                    resource: { buffer: y }
                },
                {
                    binding: 3,
                    resource: { buffer: params }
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
            y,
            0,
            readback,
            0,
            outputBytes
        );

        device.queue.submit([
            encoder.finish()
        ]);

        await device.queue.onSubmittedWorkDone();

        await readback.mapAsync(GPUMapMode.READ);

        const output = new Float32Array(
            readback.getMappedRange().slice(0)
        );

        readback.unmap();

        let invalid = 0;
        let nonzero = 0;
        let min = Infinity;
        let max = -Infinity;
        let sum = 0;

        for (const value of output) {
            if (!Number.isFinite(value)) {
                invalid++;
                continue;
            }

            if (value !== 0) nonzero++;

            min = Math.min(min, value);
            max = Math.max(max, value);
            sum += value;
        }

        assert(
            invalid === 0,
            "Final Norm 输出包含 NaN/Infinity"
        );

        assert(
            nonzero > 0,
            "Final Norm 输出全部为零"
        );

        return {
            output,
            stats: {
                invalid,
                nonzero,
                min,
                max,
                mean: sum / output.length
            }
        };

    } finally {
        for (const buffer of [
            x, w, y, params, readback
        ]) {
            if (buffer) {
                try {
                    buffer.destroy();
                } catch (_) {}
            }
        }
    }
}

async function run() {
    if (running) {
        throw new Error("Final Norm 正在执行");
    }

    running = true;

    const button = $("dreamliteFinalNormRun");

    if (button) button.disabled = true;

    const box = $("dreamliteFinalNormLog");

    if (box) box.textContent = "";

    try {
        log("========== FINAL TEXT ENCODER NORM ==========");

        const runtime =
            window.DreamLiteLocal?.runtime;

        assert(
            runtime?.status === "ready" &&
            runtime.device,
            "DreamLite Runtime 尚未就绪"
        );

        const record = await readRecord("layer-27");

        assert(
            record,
            "缺少 Layer 27 检查点"
        );

        assert(
            Number(record.layerIndex) === 27,
            "Layer 27 编号不正确"
        );

        assert(
            record.hiddenStates instanceof ArrayBuffer,
            "Layer 27 Hidden States 格式错误"
        );

        const seq = Number(record.sequenceLength);

        assert(
            Number.isInteger(seq) &&
            seq > 0 &&
            seq <= 16,
            "Token 数量异常：" + seq
        );

        assert(
            Number(record.hiddenSize) === HIDDEN,
            "Hidden Size 不匹配"
        );

        assert(
            record.hiddenStates.byteLength ===
            seq * HIDDEN * 4,
            "Hidden States 字节长度错误"
        );

        const input = new Float32Array(
            record.hiddenStates.slice(0)
        );

        for (const value of input) {
            assert(
                Number.isFinite(value),
                "Layer 27 输入包含 NaN/Infinity"
            );
        }

        log("PASS | Layer 27 IndexedDB Checkpoint");
        log("PASS | Input Shape [" + seq + ",2048]");

        const config = await readConfig(runtime);

        assert(
            Number(config.hidden_size) === HIDDEN,
            "Text Encoder Hidden Size 不匹配"
        );

        const epsilon = Number(
            config.rms_norm_eps || 1e-6
        );

        const model = await runtime.readHeader(
            MODEL_PATH
        );

        assert(
            model.tensorCount === 625,
            "Text Encoder Tensor 数量异常"
        );

        const finalNorm = findFinalNorm(
            model.header
        );

        const weight = await readFinalWeight(
            model,
            finalNorm.name,
            finalNorm.item
        );

        const result = await runGPU(
            runtime.device,
            input,
            weight,
            seq,
            epsilon
        );

        await saveRecord({
            key: "text-final",
            version: VERSION,
            layerIndex: 27,
            sequenceLength: seq,
            hiddenSize: HIDDEN,
            outputShape: [seq, HIDDEN],
            tokenIds: record.tokenIds || [],
            prompt: record.prompt || "",
            finalNormTensor: finalNorm.name,
            epsilon,
            numericalParityVerified: false,
            savedAt: new Date().toISOString(),
            hiddenStates: result.output.buffer.slice(0)
        });

        log("PASS | Final RMSNorm GPU Dispatch");
        log("PASS | Final RMSNorm GPU Readback");
        log("PASS | Final Output Saved");

        log("OUTPUT | [" + seq + ",2048]");

        log(
            "STATS | min=" + result.stats.min +
            " | max=" + result.stats.max +
            " | mean=" + result.stats.mean
        );

        log("NUMERICAL PARITY = NOT VERIFIED");
        log("PROMPT TEMPLATE PARITY = NOT VERIFIED");
        log("IMAGE GENERATION READY = false");

        window.DreamLiteTextEncoderFinalResult = {
            success: true,
            sequenceLength: seq,
            hiddenSize: HIDDEN,
            tokenIds: record.tokenIds || [],
            prompt: record.prompt || "",
            hiddenStates: result.output,
            savedToIndexedDB: true,
            finalNormTensor: finalNorm.name,
            numericalParityVerified: false,
            imageGenerationReady: false
        };

        return window.DreamLiteTextEncoderFinalResult;

    } catch (error) {
        log(
            "ERROR | " +
            (error.stack || error.message || String(error))
        );

        window.DreamLiteTextEncoderFinalResult = {
            success: false,
            error: error.message || String(error),
            imageGenerationReady: false
        };

        throw error;

    } finally {
        running = false;

        if (button) button.disabled = false;
    }
}

/* =====================================
   FINAL NORM CARD
===================================== */

function createCard() {
    const card = document.createElement("section");

    card.id = "dreamliteFinalNormCard";
    card.className = "card";
    card.style.borderColor = "#7c3aed";

    const title = document.createElement("h3");
    title.textContent =
        "Text Encoder Final Norm GPU V" + VERSION;
    title.style.color = "#93c5fd";
    title.style.margin = "0 0 10px";

    const description = document.createElement("p");
    description.className = "hint";
    description.textContent =
        "读取 Layer 27 已保存检查点，执行真实 Final RMSNorm GPU 前向，并将 text-final 输出保存到 IndexedDB。不重新导入模型，不清除已有检查点。";

    const button = document.createElement("button");
    button.id = "dreamliteFinalNormRun";
    button.type = "button";
    button.textContent = "执行 Text Encoder Final Norm";
    button.style.width = "100%";
    button.style.background = "#166534";

    const logBox = document.createElement("pre");
    logBox.id = "dreamliteFinalNormLog";
    logBox.textContent = "等待执行……";
    logBox.style.whiteSpace = "pre-wrap";
    logBox.style.overflowWrap = "anywhere";
    logBox.style.background = "#080d18";
    logBox.style.color = "#d1d5db";
    logBox.style.padding = "10px";
    logBox.style.borderRadius = "10px";
    logBox.style.maxHeight = "420px";
    logBox.style.overflow = "auto";
    logBox.style.fontSize = "11px";
    logBox.style.lineHeight = "1.55";
    logBox.style.marginTop = "10px";

    button.addEventListener("click", async () => {
        try {
            await run();
        } catch (error) {
            console.error("[DreamLite Final Norm]", error);
        }
    });

    card.appendChild(title);
    card.appendChild(description);
    card.appendChild(button);
    card.appendChild(logBox);

    return card;
}

function install() {
    const target = $("tab-image");

    if (!target) return false;

    let card = $("dreamliteFinalNormCard");

    if (!card) {
        card = createCard();
        target.appendChild(card);
        log("PASS | Final Norm GPU Card Installed");
    }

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

    setTimeout(() => {
        observer.disconnect();
    }, 30000);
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

window.DreamLiteTextEncoderFinalizer = {
    version: VERSION,
    run,
    install
};

})();
