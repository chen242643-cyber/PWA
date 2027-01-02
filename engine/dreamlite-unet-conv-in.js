/**
 * DreamLite UNet Conv In GPU
 * V1.1.0 SAFE BOOT
 *
 * Real WebGPU Conv2D:
 *   [4,H,W] -> [256,H,W]
 *
 * Real Safetensors weights:
 *   conv_in.weight [256,4,3,3]
 *   conv_in.bias   [256]
 *
 * Safety:
 * - 页面启动时不执行 GPU 运算
 * - 不重新导入模型
 * - 不重置 IndexedDB
 * - 不影响主页面初始化
 * - 重复加载保护
 *
 * 注意：
 * 这是 Conv In 单模块测试，不是完整 UNet Forward。
 */

(() => {
"use strict";

/* =====================================================
   0. DUPLICATE LOAD GUARD
===================================================== */

if (window.__DREAMLITE_CONV_IN_V110_LOADED__) {
    console.warn("[DreamLite Conv In] Duplicate load ignored");
    return;
}

window.__DREAMLITE_CONV_IN_V110_LOADED__ = true;


/* =====================================================
   1. CONFIG
===================================================== */

const VERSION = "1.1.0";

const MODEL_PATH =
    "unet/diffusion_pytorch_model.safetensors";

const DB_NAME =
    "dreamlite-layer-state-v1";

const STORE_NAME =
    "states";

const IN_CHANNELS = 4;
const OUT_CHANNELS = 256;

const HEIGHT = 8;
const WIDTH = 8;

const TOLERANCE = 0.001;

let busy = false;
let installed = false;

const $ = id => document.getElementById(id);


/* =====================================================
   2. SAFE UTILITIES
===================================================== */

function assert(value, message) {
    if (!value) {
        throw new Error(message);
    }
}

function log(message) {

    const box = $("dreamliteConvInLog");

    const line =
        new Date().toLocaleTimeString() +
        " | UNET CONV IN V" +
        VERSION +
        " | " +
        message;

    console.log(line);

    if (box) {
        box.textContent += line + "\n";
        box.scrollTop = box.scrollHeight;
    }
}

function status(message) {

    const el = $("dreamliteConvInStatus");

    if (el) {
        el.textContent = message;
    }
}

function validateArray(data, length, name) {

    assert(
        data instanceof Float32Array,
        name + " 必须是 Float32Array"
    );

    assert(
        data.length === length,
        name +
        " 长度错误：" +
        data.length +
        "，预期：" +
        length
    );

    for (let i = 0; i < data.length; i++) {

        if (!Number.isFinite(data[i])) {

            throw new Error(
                name +
                " 出现 NaN/Infinity，index=" +
                i
            );
        }
    }
}

function sameShape(actual, expected, name) {

    assert(
        Array.isArray(actual) &&
        actual.length === expected.length &&
        actual.every((v, i) => v === expected[i]),

        name +
        " Shape 不匹配：实际[" +
        (actual || []).join(",") +
        "] 预期[" +
        expected.join(",") +
        "]"
    );
}

function checkBuffer(device, size, label) {

    assert(
        size > 0,
        label + " Buffer 长度为0"
    );

    assert(
        size <= device.limits.maxBufferSize,
        label + " 超过 maxBufferSize"
    );

    assert(
        size <= device.limits.maxStorageBufferBindingSize,
        label + " 超过 maxStorageBufferBindingSize"
    );
}


/* =====================================================
   3. GPU BUFFER
===================================================== */

function createStorage(device, data, label) {

    const size = Math.max(
        4,
        Math.ceil(data.byteLength / 4) * 4
    );

    checkBuffer(device, size, label);

    const buffer = device.createBuffer({

        size,

        usage:
            GPUBufferUsage.STORAGE |
            GPUBufferUsage.COPY_DST |
            GPUBufferUsage.COPY_SRC,

        label
    });

    device.queue.writeBuffer(
        buffer,
        0,
        data
    );

    return buffer;
}

function createUniform(device, data, label) {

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

    device.queue.writeBuffer(
        buffer,
        0,
        data
    );

    return buffer;
}


/* =====================================================
   4. WGSL CONV2D
===================================================== */

const SHADER = `

struct Params {
    height:u32,
    width:u32,
    inC:u32,
    outC:u32
};

@group(0) @binding(0)
var<storage,read> X:array<f32>;

@group(0) @binding(1)
var<storage,read> W:array<f32>;

@group(0) @binding(2)
var<storage,read> B:array<f32>;

@group(0) @binding(3)
var<storage,read_write> Y:array<f32>;

@group(0) @binding(4)
var<uniform> P:Params;

@compute @workgroup_size(128)

fn main(
    @builtin(global_invocation_id) gid:vec3<u32>
) {

    let idx = gid.x;

    let plane = P.height * P.width;

    let total = P.outC * plane;

    if (idx >= total) {
        return;
    }

    let oc = idx / plane;

    let pixel = idx % plane;

    let y = pixel / P.width;

    let x = pixel % P.width;

    var sum = B[oc];

    for (
        var ic = 0u;
        ic < P.inC;
        ic = ic + 1u
    ) {

        for (
            var ky = 0u;
            ky < 3u;
            ky = ky + 1u
        ) {

            for (
                var kx = 0u;
                kx < 3u;
                kx = kx + 1u
            ) {

                let iy =
                    i32(y) + i32(ky) - 1;

                let ix =
                    i32(x) + i32(kx) - 1;

                if (
                    iy >= 0 &&
                    iy < i32(P.height) &&
                    ix >= 0 &&
                    ix < i32(P.width)
                ) {

                    let inputIndex =
                        ic * plane +
                        u32(iy) * P.width +
                        u32(ix);

                    let weightIndex =
                        oc * (P.inC * 9u) +
                        ic * 9u +
                        ky * 3u +
                        kx;

                    sum +=
                        X[inputIndex] *
                        W[weightIndex];
                }
            }
        }
    }

    Y[idx] = sum;
}

`;


/* =====================================================
   5. SHADER COMPILE
===================================================== */

async function compile(device) {

    const module = device.createShaderModule({

        code: SHADER,

        label: "DreamLite UNet Conv In"
    });

    if (module.getCompilationInfo) {

        const info =
            await module.getCompilationInfo();

        const errors =
            info.messages.filter(
                x => x.type === "error"
            );

        assert(
            errors.length === 0,

            "WGSL 编译失败：" +
            errors.map(x => x.message).join(" | ")
        );
    }

    return await device.createComputePipelineAsync({

        layout: "auto",

        compute: {
            module,
            entryPoint: "main"
        },

        label: "DreamLite UNet Conv In Pipeline"
    });
}


/* =====================================================
   6. INDEXEDDB CONDITIONING
===================================================== */

async function readConditioning() {

    const db = await new Promise(
        (resolve, reject) => {

            const request =
                indexedDB.open(DB_NAME);

            request.onsuccess = () => {

                const value = request.result;

                if (
                    !value.objectStoreNames.contains(
                        STORE_NAME
                    )
                ) {

                    value.close();

                    reject(
                        new Error(
                            "IndexedDB states 表不存在"
                        )
                    );

                    return;
                }

                resolve(value);
            };

            request.onerror = () => {
                reject(request.error);
            };
        }
    );

    try {

        return await new Promise(
            (resolve, reject) => {

                const tx = db.transaction(
                    STORE_NAME,
                    "readonly"
                );

                const request = tx
                    .objectStore(STORE_NAME)
                    .get("conditioning-final");

                request.onsuccess = () => {

                    resolve(
                        request.result || null
                    );
                };

                request.onerror = () => {
                    reject(request.error);
                };
            }
        );

    } finally {

        db.close();
    }
}


async function ensureConditioning() {

    const record =
        await readConditioning();

    assert(
        record,
        "没有找到 conditioning-final。请先完成已有 Conditioning 测试。"
    );

    assert(
        record.embeddings instanceof ArrayBuffer,
        "Conditioning 数据格式错误"
    );

    assert(
        Number(record.hiddenSize) === 2304,
        "Conditioning Hidden Size 不是2304"
    );

    const tokens =
        Number(record.sequenceLength);

    assert(
        Number.isInteger(tokens) &&
        tokens > 0 &&
        tokens <= 256,

        "Conditioning Token 数量错误"
    );

    const embeddings =
        new Float32Array(
            record.embeddings.slice(0)
        );

    validateArray(
        embeddings,
        tokens * 2304,
        "Conditioning Embeddings"
    );

    const currentPrompt =
        $("imagePrompt")?.value.trim() || "";

    if (
        currentPrompt &&
        record.prompt &&
        currentPrompt !== record.prompt
    ) {

        throw new Error(
            "当前提示词与已保存 Conditioning 不一致。" +
            "本次不会重新运行 Text Encoder。"
        );
    }

    log(
        "PASS | IndexedDB conditioning-final"
    );

    log(
        "PASS | Conditioning Shape [" +
        tokens +
        ",2304]"
    );

    return {
        record,
        embeddings,
        tokens
    };
}


/* =====================================================
   7. TEST LATENT
===================================================== */

function makeLatent() {

    const result = new Float32Array(
        IN_CHANNELS * HEIGHT * WIDTH
    );

    for (let i = 0; i < result.length; i++) {

        result[i] =
            Math.sin(i * 0.173) * 0.35 +
            Math.cos(i * 0.071) * 0.20;
    }

    return result;
}


/* =====================================================
   8. CPU REFERENCE
===================================================== */

function cpuConvIn(
    input,
    weight,
    bias
) {

    const plane =
        HEIGHT * WIDTH;

    const output =
        new Float32Array(
            OUT_CHANNELS * plane
        );

    for (
        let oc = 0;
        oc < OUT_CHANNELS;
        oc++
    ) {

        for (
            let y = 0;
            y < HEIGHT;
            y++
        ) {

            for (
                let x = 0;
                x < WIDTH;
                x++
            ) {

                let sum = bias[oc];

                for (
                    let ic = 0;
                    ic < IN_CHANNELS;
                    ic++
                ) {

                    for (
                        let ky = 0;
                        ky < 3;
                        ky++
                    ) {

                        for (
                            let kx = 0;
                            kx < 3;
                            kx++
                        ) {

                            const iy =
                                y + ky - 1;

                            const ix =
                                x + kx - 1;

                            if (
                                iy < 0 ||
                                iy >= HEIGHT ||
                                ix < 0 ||
                                ix >= WIDTH
                            ) {
                                continue;
                            }

                            const inputIndex =
                                ic * plane +
                                iy * WIDTH +
                                ix;

                            const weightIndex =
                                oc * (IN_CHANNELS * 9) +
                                ic * 9 +
                                ky * 3 +
                                kx;

                            sum +=
                                input[inputIndex] *
                                weight[weightIndex];
                        }
                    }
                }

                output[
                    oc * plane +
                    y * WIDTH +
                    x
                ] = sum;
            }
        }
    }

    return output;
}


/* =====================================================
   9. GPU FORWARD
===================================================== */

async function gpuConvIn(
    device,
    pipeline,
    input,
    weight,
    bias
) {

    const outputCount =
        OUT_CHANNELS *
        HEIGHT *
        WIDTH;

    const outputBytes =
        outputCount * 4;

    checkBuffer(
        device,
        outputBytes,
        "Conv In Output"
    );

    const owned = [];

    let readback = null;

    try {

        const x = createStorage(
            device,
            input,
            "UNet Latent"
        );

        const w = createStorage(
            device,
            weight,
            "UNet conv_in Weight"
        );

        const b = createStorage(
            device,
            bias,
            "UNet conv_in Bias"
        );

        const y = device.createBuffer({

            size: outputBytes,

            usage:
                GPUBufferUsage.STORAGE |
                GPUBufferUsage.COPY_SRC,

            label: "UNet conv_in Output"
        });

        owned.push(x, w, b, y);

        const params = createUniform(
            device,
            new Uint32Array([
                HEIGHT,
                WIDTH,
                IN_CHANNELS,
                OUT_CHANNELS
            ]),
            "UNet conv_in Params"
        );

        owned.push(params);

        const bindGroup =
            device.createBindGroup({

                layout:
                    pipeline.getBindGroupLayout(0),

                entries: [
                    x,
                    w,
                    b,
                    y,
                    params
                ].map((buffer, binding) => ({

                    binding,

                    resource: {
                        buffer
                    }
                }))
            });

        const encoder =
            device.createCommandEncoder();

        const pass =
            encoder.beginComputePass({

                label: "DreamLite Conv In GPU"
            });

        pass.setPipeline(pipeline);

        pass.setBindGroup(
            0,
            bindGroup
        );

        pass.dispatchWorkgroups(
            Math.ceil(outputCount / 128)
        );

        pass.end();

        readback = device.createBuffer({

            size: outputBytes,

            usage:
                GPUBufferUsage.COPY_DST |
                GPUBufferUsage.MAP_READ,

            label: "UNet conv_in Readback"
        });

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

        await readback.mapAsync(
            GPUMapMode.READ
        );

        const result =
            new Float32Array(
                readback.getMappedRange().slice(0)
            );

        readback.unmap();

        validateArray(
            result,
            outputCount,
            "GPU Conv In Output"
        );

        return result;

    } finally {

        if (readback) {
            try {
                readback.destroy();
            } catch (_) {}
        }

        owned.forEach(buffer => {
            try {
                buffer.destroy();
            } catch (_) {}
        });
    }
}


/* =====================================================
   10. PARITY
===================================================== */

function compare(cpu, gpu) {

    let maxAbs = 0;

    let sumSquare = 0;

    let failures = 0;

    for (
        let i = 0;
        i < cpu.length;
        i++
    ) {

        const error =
            Math.abs(cpu[i] - gpu[i]);

        maxAbs =
            Math.max(maxAbs, error);

        sumSquare +=
            error * error;

        if (error > TOLERANCE) {
            failures++;
        }
    }

    return {

        elements: cpu.length,

        failures,

        maxAbs,

        rmse: Math.sqrt(
            sumSquare / cpu.length
        ),

        tolerance: TOLERANCE,

        pass: failures === 0
    };
}


/* =====================================================
   11. MAIN TEST
===================================================== */

async function run() {

    if (busy) {
        return null;
    }

    busy = true;

    const button =
        $("dreamliteConvInRun");

    if (button) {
        button.disabled = true;
    }

    try {

        log(
            "========== CONV IN GPU START =========="
        );

        const runtime =
            window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready",

            "现有 DreamLite Runtime 尚未 ready"
        );

        assert(
            runtime.device,

            "GPU Device 不存在"
        );

        log(
            "PASS | Reuse Existing Runtime"
        );

        log(
            "PASS | Reuse Existing GPU Device"
        );

        log(
            "PASS | No Model Re-import"
        );

        /* Existing Conditioning */

        await ensureConditioning();

        /* Real model weights */

        log(
            "STEP | 读取真实 UNet conv_in 权重"
        );

        const model =
            await runtime.readHeader(
                MODEL_PATH
            );

        assert(
            model && model.header,

            "UNet Header 不可用"
        );

        const weightInfo =
            model.header["conv_in.weight"];

        const biasInfo =
            model.header["conv_in.bias"];

        assert(
            weightInfo,
            "缺少 conv_in.weight"
        );

        assert(
            biasInfo,
            "缺少 conv_in.bias"
        );

        sameShape(
            weightInfo.shape,
            [256, 4, 3, 3],
            "conv_in.weight"
        );

        sameShape(
            biasInfo.shape,
            [256],
            "conv_in.bias"
        );

        const weightTensor =
            await runtime.readTensor(
                MODEL_PATH,
                "conv_in.weight"
            );

        const biasTensor =
            await runtime.readTensor(
                MODEL_PATH,
                "conv_in.bias"
            );

        validateArray(
            weightTensor.data,
            256 * 4 * 3 * 3,
            "conv_in.weight"
        );

        validateArray(
            biasTensor.data,
            256,
            "conv_in.bias"
        );

        log(
            "PASS | Real conv_in.weight [256,4,3,3]"
        );

        log(
            "PASS | Real conv_in.bias [256]"
        );

        /* Synthetic latent probe */

        const latent =
            makeLatent();

        log(
            "LATENT INPUT | [4," +
            HEIGHT +
            "," +
            WIDTH +
            "]"
        );

        /* GPU */

        const pipeline =
            await compile(runtime.device);

        log(
            "PASS | WGSL Compile"
        );

        const gpu =
            await gpuConvIn(
                runtime.device,
                pipeline,
                latent,
                weightTensor.data,
                biasTensor.data
            );

        log(
            "PASS | Real UNet conv_in GPU Forward"
        );

        /* CPU */

        const cpu =
            cpuConvIn(
                latent,
                weightTensor.data,
                biasTensor.data
            );

        log(
            "PASS | Independent CPU Reference"
        );

        /* Parity */

        const parity =
            compare(cpu, gpu);

        log(
            "PARITY | Elements=" +
            parity.elements +
            " | FAIL=" +
            parity.failures +
            " | MaxAbs=" +
            parity.maxAbs +
            " | RMSE=" +
            parity.rmse
        );

        assert(
            parity.pass,

            "GPU/CPU 数值对照失败，MaxAbs=" +
            parity.maxAbs
        );

        log(
            "PASS | GPU / CPU Numerical Parity"
        );

        log(
            "OUTPUT SHAPE | [256," +
            HEIGHT +
            "," +
            WIDTH +
            "]"
        );

        log(
            "COMPLETE UNET FORWARD | false"
        );

        log(
            "IMAGE GENERATION READY | false"
        );

        window.DreamLiteUNetConvInResult = {

            version: VERSION,

            success: true,

            operation: "conv_in",

            inputShape: [
                IN_CHANNELS,
                HEIGHT,
                WIDTH
            ],

            outputShape: [
                OUT_CHANNELS,
                HEIGHT,
                WIDTH
            ],

            parity,

            completeUNetForward: false,

            imageGenerationReady: false
        };

        status(
            "Conv In GPU 和 CPU 数值对照通过"
        );

        log(
            "========== CONV IN GPU COMPLETE =========="
        );

        return window.DreamLiteUNetConvInResult;

    } catch (error) {

        log(
            "FATAL | " +
            (error.stack ||
             error.message ||
             String(error))
        );

        status(
            "执行失败：" +
            error.message
        );

        window.DreamLiteUNetConvInResult = {

            success: false,

            error: error.message,

            completeUNetForward: false,

            imageGenerationReady: false
        };

        throw error;

    } finally {

        busy = false;

        if (button) {
            button.disabled = false;
        }
    }
}


/* =====================================================
   12. UI INSTALL
===================================================== */

function install() {

    if (installed) {
        return true;
    }

    const target =
        $("dreamliteGpuSection");

    if (!target) {
        return false;
    }

    if ($("dreamliteConvInCard")) {
        installed = true;
        return true;
    }

    const card =
        document.createElement("section");

    card.className = "card";

    card.id = "dreamliteConvInCard";

    card.style.marginTop = "14px";

    card.innerHTML = `

        <h3 style="color:#c4b5fd">
            DreamLite UNet Conv In GPU V${VERSION}
        </h3>

        <p class="hint">
            复用已有 Conditioning 和真实 UNet 权重。
            执行 Conv In GPU 前向及 CPU 数值对照。
            不重新导入模型，不重新运行 Text Encoder。
        </p>

        <div
            id="dreamliteConvInStatus"
            class="hint"
        >
            等待执行
        </div>

        <button
            id="dreamliteConvInRun"
            type="button"
            style="width:100%;margin-top:10px"
        >
            执行 UNet Conv In GPU
        </button>

        <pre
            id="dreamliteConvInLog"
            style="
                white-space:pre-wrap;
                overflow-wrap:anywhere;
                background:#080d18;
                color:#d1d5db;
                padding:10px;
                border-radius:10px;
                max-height:420px;
                overflow:auto;
                font-size:11px;
                line-height:1.55;
            "
        >等待执行……</pre>
    `;

    target.appendChild(card);

    const button =
        $("dreamliteConvInRun");

    if (button) {

        button.addEventListener(
            "click",
            async () => {

                try {
                    await run();
                } catch (error) {
                    console.error(
                        "[DreamLite Conv In] Test failed",
                        error
                    );
                }
            }
        );
    }

    installed = true;

    return true;
}


/* =====================================================
   13. SAFE BOOT
===================================================== */

function boot() {

    /*
     * 首先尝试安装界面。
     * 不执行模型读取或 GPU 运算。
     */

    try {

        if (install()) {

            console.info(
                "[DreamLite Conv In] UI installed"
            );

            return;
        }

    } catch (error) {

        console.error(
            "[DreamLite Conv In] UI install skipped:",
            error
        );

        return;
    }

    /*
     * 如果 GPU 区域稍后才出现，
     * 最多等待15秒。
     */

    if (
        typeof MutationObserver !== "function" ||
        !document.documentElement
    ) {

        console.warn(
            "[DreamLite Conv In] Target section unavailable"
        );

        return;
    }

    let observer = null;

    let timer = null;

    const stop = () => {

        if (observer) {

            try {
                observer.disconnect();
            } catch (_) {}

            observer = null;
        }

        if (timer) {

            clearTimeout(timer);

            timer = null;
        }
    };

    const tryInstall = () => {

        try {

            if (install()) {

                stop();

                console.info(
                    "[DreamLite Conv In] Delayed UI installed"
                );
            }

        } catch (error) {

            stop();

            console.error(
                "[DreamLite Conv In] Delayed install failed:",
                error
            );
        }
    };

    try {

        observer =
            new MutationObserver(tryInstall);

        observer.observe(
            document.documentElement,
            {
                childList: true,
                subtree: true
            }
        );

        timer = setTimeout(
            stop,
            15000
        );

    } catch (error) {

        stop();

        console.error(
            "[DreamLite Conv In] Observer disabled:",
            error
        );
    }
}


/* =====================================================
   14. PUBLIC API
===================================================== */

window.DreamLiteUNetConvIn = {

    version: VERSION,

    run,

    install,

    getResult() {

        return (
            window.DreamLiteUNetConvInResult ||
            null
        );
    }
};


/* =====================================================
   15. START
===================================================== */

try {

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            boot,
            {
                once: true
            }
        );

    } else {

        boot();
    }

} catch (error) {

    /*
     * 最后一层保护：
     * 不允许可选模块的启动错误向外传播。
     */

    console.error(
        "[DreamLite Conv In] Bootstrap failure:",
        error
    );
}

})();
