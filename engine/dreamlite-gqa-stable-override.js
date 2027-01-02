/* =========================================================
   DreamLite Stable Causal GQA Override
   V1.2.0

   Fix:
   1. Remove scores[64] local WGSL array.
   2. Use two GPU compute passes.
   3. Pass 1: causal attention softmax probabilities.
   4. Pass 2: weighted V accumulation.
   5. Preserve existing Layer checkpoints.
   6. Preserve existing CPU/GPU parity comparison.
   7. Display GQA status and logs inside the webpage.

   Supports:
   Q Heads  = 16
   KV Heads = 8
   Head Dim = 128
   Hidden   = 2048
========================================================= */

(() => {
"use strict";

const VERSION = "1.2.0";

const HIDDEN = 2048;
const Q_HEADS = 16;
const KV_HEADS = 8;
const HEAD_DIM = 128;
const MAX_TOKENS = 64;

const PREFIX = "[DreamLite Stable GQA]";

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

const visibleLogLines = [];

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | " + PREFIX +
        " | " + message;

    console.log(line);
    visibleLogLines.push(line);

    if (visibleLogLines.length > 100) {
        visibleLogLines.shift();
    }

    const box = document.getElementById("dreamliteGqaOverrideLog");

    if (box) {
        box.textContent = visibleLogLines.join("\n");
        box.scrollTop = box.scrollHeight;
    }
}

function validateInput(q, k, v, seq) {

    assert(
        Number.isInteger(seq) &&
        seq > 0 &&
        seq <= MAX_TOKENS,
        "GQA Token 数量超出范围"
    );

    assert(
        q instanceof Float32Array &&
        q.length === seq * Q_HEADS * HEAD_DIM,
        "Q Shape 错误"
    );

    assert(
        k instanceof Float32Array &&
        k.length === seq * KV_HEADS * HEAD_DIM,
        "K Shape 错误"
    );

    assert(
        v instanceof Float32Array &&
        v.length === seq * KV_HEADS * HEAD_DIM,
        "V Shape 错误"
    );

    for (const [name, data] of [
        ["Q", q],
        ["K", k],
        ["V", v]
    ]) {

        let nonzero = 0;

        for (let i = 0; i < data.length; i++) {

            assert(
                Number.isFinite(data[i]),
                name + " 包含 NaN / Infinity"
            );

            if (data[i] !== 0) {
                nonzero++;
            }
        }

        assert(
            nonzero > 0,
            name + " 输入全部为零"
        );
    }
}

/* =========================================================
   PASS 1
   Compute Causal Softmax Probabilities
========================================================= */

const SOFTMAX_SHADER = `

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
var<storage, read_write> probabilities: array<f32>;

@group(0) @binding(3)
var<uniform> p: Params;

@compute @workgroup_size(1)

fn main(
    @builtin(global_invocation_id) gid: vec3<u32>
) {

    let row = gid.x;

    let totalRows = p.seq * p.qHeads;

    if (row >= totalRows) {
        return;
    }

    let token = row / p.qHeads;
    let qHead = row % p.qHeads;

    let groups = p.qHeads / p.kvHeads;

    let kvHead = qHead / groups;

    let qBase = row * p.dim;

    let scale = inverseSqrt(f32(p.dim));

    var maximum = -3.402823e+38;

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

        maximum = max(maximum, score);
    }

    var denominator = 0.0;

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

        denominator += exp(score - maximum);
    }

    let probabilityBase = row * p.seq;

    for (
        var t = 0u;
        t < p.seq;
        t = t + 1u
    ) {

        if (t > token) {

            probabilities[
                probabilityBase + t
            ] = 0.0;

            continue;
        }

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

        probabilities[
            probabilityBase + t
        ] = exp(score - maximum) / denominator;
    }
}

`;

/* =========================================================
   PASS 2
   Weighted V Accumulation
========================================================= */

const ATTENTION_SHADER = `

struct Params {
    seq: u32,
    qHeads: u32,
    kvHeads: u32,
    dim: u32
};

@group(0) @binding(0)
var<storage, read> probabilities: array<f32>;

@group(0) @binding(1)
var<storage, read> v: array<f32>;

@group(0) @binding(2)
var<storage, read_write> output: array<f32>;

@group(0) @binding(3)
var<uniform> p: Params;

@compute @workgroup_size(64)

fn main(
    @builtin(global_invocation_id) gid: vec3<u32>
) {

    let index = gid.x;

    let totalElements =
        p.seq * p.qHeads * p.dim;

    if (index >= totalElements) {
        return;
    }

    let row = index / p.dim;
    let dimension = index % p.dim;

    let token = row / p.qHeads;
    let qHead = row % p.qHeads;

    let groups = p.qHeads / p.kvHeads;
    let kvHead = qHead / groups;

    let probabilityBase = row * p.seq;

    var result = 0.0;

    for (
        var t = 0u;
        t <= token;
        t = t + 1u
    ) {

        let probability =
            probabilities[probabilityBase + t];

        let vBase =
            (t * p.kvHeads + kvHead) * p.dim;

        result +=
            probability *
            v[vBase + dimension];
    }

    output[index] = result;
}

`;

/* =========================================================
   GPU BUFFER HELPER
========================================================= */

function createBuffer(
    device,
    size,
    usage,
    label
) {

    assert(size > 0, label + " Buffer Size 错误");

    return device.createBuffer({
        size,
        usage,
        label
    });
}

/* =========================================================
   GPU KERNEL
========================================================= */

async function runGQA(
    device,
    q,
    k,
    v,
    seq
) {

    validateInput(q, k, v, seq);

    assert(
        device && device.queue,
        "GPU Device 不可用"
    );

    const totalRows = seq * Q_HEADS;
    const outputLength = seq * HIDDEN;
    const probabilityLength = totalRows * seq;

    const outputBytes = outputLength * 4;
    const probabilityBytes = probabilityLength * 4;

    const resources = [];

    let errorScopeOpen = false;

    try {

        log(
            "START | seq=" + seq +
            " | rows=" + totalRows
        );

        const inputUsage =
            GPUBufferUsage.STORAGE |
            GPUBufferUsage.COPY_DST;

        const qBuffer = createBuffer(
            device,
            q.byteLength,
            inputUsage,
            "GQA Q"
        );

        resources.push(qBuffer);

        const kBuffer = createBuffer(
            device,
            k.byteLength,
            inputUsage,
            "GQA K"
        );

        resources.push(kBuffer);

        const vBuffer = createBuffer(
            device,
            v.byteLength,
            inputUsage,
            "GQA V"
        );

        resources.push(vBuffer);

        const probabilityBuffer = createBuffer(
            device,
            probabilityBytes,
            GPUBufferUsage.STORAGE,
            "GQA Probabilities"
        );

        resources.push(probabilityBuffer);

        const outputBuffer = createBuffer(
            device,
            outputBytes,
            GPUBufferUsage.STORAGE |
            GPUBufferUsage.COPY_SRC,
            "GQA Output"
        );

        resources.push(outputBuffer);

        const uniformBuffer = createBuffer(
            device,
            16,
            GPUBufferUsage.UNIFORM |
            GPUBufferUsage.COPY_DST,
            "GQA Params"
        );

        resources.push(uniformBuffer);

        const readBuffer = createBuffer(
            device,
            outputBytes,
            GPUBufferUsage.COPY_DST |
            GPUBufferUsage.MAP_READ,
            "GQA Readback"
        );

        resources.push(readBuffer);

        device.queue.writeBuffer(qBuffer, 0, q);
        device.queue.writeBuffer(kBuffer, 0, k);
        device.queue.writeBuffer(vBuffer, 0, v);

        const params = new Uint32Array([
            seq,
            Q_HEADS,
            KV_HEADS,
            HEAD_DIM
        ]);

        device.queue.writeBuffer(
            uniformBuffer,
            0,
            params
        );

        device.pushErrorScope("validation");
        errorScopeOpen = true;

        /* PASS 1 */

        const softmaxModule =
            device.createShaderModule({
                code: SOFTMAX_SHADER,
                label: "DreamLite GQA Softmax"
            });

        if (softmaxModule.getCompilationInfo) {

            const info =
                await softmaxModule.getCompilationInfo();

            const errors =
                info.messages.filter(
                    item => item.type === "error"
                );

            assert(
                errors.length === 0,
                "Softmax WGSL 编译失败：" +
                errors.map(x => x.message).join("\n")
            );
        }

        const softmaxPipeline =
            await device.createComputePipelineAsync({
                layout: "auto",
                compute: {
                    module: softmaxModule,
                    entryPoint: "main"
                },
                label: "DreamLite GQA Softmax Pipeline"
            });

        const softmaxBind =
            device.createBindGroup({
                layout:
                    softmaxPipeline.getBindGroupLayout(0),

                entries: [
                    {
                        binding: 0,
                        resource: { buffer: qBuffer }
                    },
                    {
                        binding: 1,
                        resource: { buffer: kBuffer }
                    },
                    {
                        binding: 2,
                        resource: { buffer: probabilityBuffer }
                    },
                    {
                        binding: 3,
                        resource: { buffer: uniformBuffer }
                    }
                ]
            });

        /* PASS 2 */

        const attentionModule =
            device.createShaderModule({
                code: ATTENTION_SHADER,
                label: "DreamLite GQA Attention"
            });

        if (attentionModule.getCompilationInfo) {

            const info =
                await attentionModule.getCompilationInfo();

            const errors =
                info.messages.filter(
                    item => item.type === "error"
                );

            assert(
                errors.length === 0,
                "Attention WGSL 编译失败：" +
                errors.map(x => x.message).join("\n")
            );
        }

        const attentionPipeline =
            await device.createComputePipelineAsync({
                layout: "auto",
                compute: {
                    module: attentionModule,
                    entryPoint: "main"
                },
                label: "DreamLite GQA Attention Pipeline"
            });

        const attentionBind =
            device.createBindGroup({
                layout:
                    attentionPipeline.getBindGroupLayout(0),

                entries: [
                    {
                        binding: 0,
                        resource: { buffer: probabilityBuffer }
                    },
                    {
                        binding: 1,
                        resource: { buffer: vBuffer }
                    },
                    {
                        binding: 2,
                        resource: { buffer: outputBuffer }
                    },
                    {
                        binding: 3,
                        resource: { buffer: uniformBuffer }
                    }
                ]
            });

        const validationError =
            await device.popErrorScope();

        errorScopeOpen = false;

        assert(
            !validationError,
            "GQA Pipeline 验证失败：" +
            (
                validationError
                    ? validationError.message
                    : ""
            )
        );

        /* GPU DISPATCH */

        const encoder =
            device.createCommandEncoder({
                label: "DreamLite GQA Command Encoder"
            });

        const pass1 =
            encoder.beginComputePass({
                label: "GQA Softmax Pass"
            });

        pass1.setPipeline(softmaxPipeline);
        pass1.setBindGroup(0, softmaxBind);
        pass1.dispatchWorkgroups(totalRows);
        pass1.end();

        const pass2 =
            encoder.beginComputePass({
                label: "GQA Attention Pass"
            });

        pass2.setPipeline(attentionPipeline);
        pass2.setBindGroup(0, attentionBind);

        pass2.dispatchWorkgroups(
            Math.ceil(outputLength / 64)
        );

        pass2.end();

        encoder.copyBufferToBuffer(
            outputBuffer,
            0,
            readBuffer,
            0,
            outputBytes
        );

        device.queue.submit([encoder.finish()]);

        await device.queue.onSubmittedWorkDone();

        await readBuffer.mapAsync(GPUMapMode.READ);

        const result =
            new Float32Array(
                readBuffer
                    .getMappedRange()
                    .slice(0)
            );

        readBuffer.unmap();

        assert(
            result.length === outputLength,
            "GQA 输出长度错误"
        );

        let nonzero = 0;
        let invalid = 0;

        let min = Infinity;
        let max = -Infinity;

        for (let i = 0; i < result.length; i++) {

            const value = result[i];

            if (!Number.isFinite(value)) {
                invalid++;
                continue;
            }

            if (value !== 0) {
                nonzero++;
            }

            min = Math.min(min, value);
            max = Math.max(max, value);
        }

        assert(
            invalid === 0,
            "GQA 输出存在 NaN / Infinity"
        );

        assert(
            nonzero > 0,
            "GQA GPU 输出全部为零"
        );

        log("PASS | TWO GPU PASSES");
        log("PASS | OUTPUT ELEMENTS=" + result.length);
        log("PASS | NONZERO=" + nonzero);
        log("PASS | MIN=" + min);
        log("PASS | MAX=" + max);

        return result;

    } catch (error) {

        log("FATAL | " + (error.message || String(error)));

        throw error;

    } finally {

        if (errorScopeOpen) {
            try {
                const error = await device.popErrorScope();

                if (error) {
                    log("GPU VALIDATION | " + error.message);
                }
            } catch (_) {}
        }

        for (const resource of resources) {
            try {
                resource.destroy();
            } catch (_) {}
        }

        log("INFO | GPU Buffers Released");
    }
}

/* =========================================================
   INSTALL OVERRIDE
========================================================= */

function install() {

    const api = window.DreamLiteLayerKernel;

    if (
        !api ||
        typeof api.runGQA !== "function"
    ) {
        return false;
    }

    if (api.gqaOverrideVersion === VERSION) {
        return true;
    }

    api.runGQA = runGQA;
    api.gqaOverrideVersion = VERSION;

    window.DreamLiteGQAOverride = {
        version: VERSION,
        installed: true,
        method: "Two GPU Compute Passes",
        localArrayRemoved: true,
        checkpointModified: false
    };

    log("PASS | GQA Override Installed");
    log("PASS | Existing GPU Kernel API Preserved");
    log("PASS | Existing Checkpoints Preserved");

    return true;
}

/* =========================================================
   VISIBLE STATUS CARD — Safari / iPhone
========================================================= */

function installStatusCard() {

    const target = document.getElementById("tab-image");

    if (!target) return false;

    let card = document.getElementById("dreamliteGqaStatusCard");

    if (!card) {

        card = document.createElement("section");

        card.id = "dreamliteGqaStatusCard";
        card.className = "card";
        card.style.border = "1px solid #7c3aed";
        card.style.marginTop = "12px";

        card.innerHTML = `
<h3 style="color:#c4b5fd;margin:0 0 8px">
DreamLite GQA 修复状态 V1.2.0
</h3>

<div id="dreamliteGqaOverrideStatus"
     class="hint"
     style="margin:8px 0">
状态：正在检查 GQA 修复脚本……
</div>

<pre id="dreamliteGqaOverrideLog"
     style="
       white-space:pre-wrap;
       overflow-wrap:anywhere;
       background:#080d18;
       color:#d1d5db;
       padding:10px;
       border-radius:10px;
       max-height:260px;
       overflow:auto;
       font-size:11px;
       line-height:1.55
     ">GQA 状态检查已启动。</pre>

<p class="hint">
此卡片只检查 GQA 修复脚本是否加载，不会启动 GPU 运算，
不会重新导入模型，也不会修改或删除 Layer 2–12 检查点。
</p>`;

        const runnerCard =
            document.getElementById("dreamlite227RunnerCard");

        if (runnerCard && runnerCard.parentNode === target) {
            target.insertBefore(card, runnerCard);
        } else {
            target.appendChild(card);
        }
    }

    const box =
        document.getElementById("dreamliteGqaOverrideLog");

    if (box) {
        box.textContent = visibleLogLines.length
            ? visibleLogLines.join("\n")
            : "等待 GQA 状态……";
    }

    return true;
}

function updateVisibleStatus(message) {

    const status =
        document.getElementById("dreamliteGqaOverrideStatus");

    if (status) {
        status.textContent = "状态：" + message;
    }
}

function bootGQAOverride() {

    installStatusCard();

    const installed =
        !!(
            window.DreamLiteGQAOverride &&
            window.DreamLiteGQAOverride.installed &&
            window.DreamLiteLayerKernel &&
            window.DreamLiteLayerKernel.gqaOverrideVersion === VERSION
        );

    if (installed) {

        updateVisibleStatus(
            "GQA 修复已加载，版本 V" + VERSION +
            "；GPU 双阶段计算接口已接管。尚未执行 Layer 13。"
        );

        return true;
    }

    const ok = install();

    if (ok) {

        updateVisibleStatus(
            "GQA 修复已加载，版本 V" + VERSION +
            "；GPU 双阶段计算接口已接管。尚未执行 Layer 13。"
        );

        return true;
    }

    updateVisibleStatus(
        "脚本已加载，正在等待原始 Layer Kernel 接口……"
    );

    return false;
}

/* =========================================================
   BOOT — install card and wait for original kernel
========================================================= */

if (!bootGQAOverride()) {

    let attempts = 0;

    const timer = setInterval(() => {

        attempts++;

        if (bootGQAOverride()) {
            clearInterval(timer);
            return;
        }

        if (attempts >= 100) {

            clearInterval(timer);

            installStatusCard();

            updateVisibleStatus(
                "加载失败：未找到 DreamLiteLayerKernel.runGQA。请检查原始 Layer Kernel 是否加载。"
            );

            log("FATAL | Original Layer Kernel Not Found");
        }

    }, 100);
}

})();
