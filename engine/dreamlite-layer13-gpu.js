(() => {
"use strict";

/* =========================================================
   DREAMLITE STANDALONE LAYER 13 GPU
   VERSION 1.0.0

   Independent Layer 13 forward.
   Reads Layer 12 checkpoint.
   Reuses existing Runtime / GPU / model weights.
   Does not execute Layer 2-12 or Layer 14-27.
   Does not delete existing checkpoints.
   ========================================================= */

const VERSION = "1.0.0";

const DB_NAME = "dreamlite-layer-state-v1";
const STORE_NAME = "states";

const LAYER = 13;
const HIDDEN = 2048;
const INTERMEDIATE = 6144;

const Q_HEADS = 16;
const KV_HEADS = 8;
const HEAD_DIM = 128;

let running = false;

const $ = id => document.getElementById(id);

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

function waitFrame() {
    return new Promise(resolve => setTimeout(resolve, 0));
}

/* =========================================================
   LOG
   ========================================================= */

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | LAYER 13 GPU | " +
        message;

    console.log(line);

    const box = $("dreamliteLayer13Log");

    if (box) {
        box.textContent +=
            (box.textContent ? "\n" : "") + line;

        box.scrollTop = box.scrollHeight;
    }
}

function setStatus(message) {
    const box = $("dreamliteLayer13Status");

    if (box) {
        box.textContent = message;
    }
}

function checkArray(name, data) {
    assert(
        data instanceof Float32Array,
        name + " 类型错误"
    );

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
        name + " 输出全部为零"
    );

    log(
        "PASS | " + name +
        " | elements=" + data.length +
        " | nonzero=" + nonzero
    );

    return data;
}

/* =========================================================
   INDEXED DB
   ========================================================= */

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(
                request.error ||
                new Error("IndexedDB 打开失败")
            );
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
            const tx = db.transaction(
                [STORE_NAME],
                "readonly"
            );

            const request = tx
                .objectStore(STORE_NAME)
                .get(key);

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

async function putRecord(record) {
    const db = await openDB();

    try {
        await new Promise((resolve, reject) => {
            const tx = db.transaction(
                [STORE_NAME],
                "readwrite"
            );

            tx.objectStore(STORE_NAME).put(record);

            tx.oncomplete = resolve;

            tx.onerror = () => {
                reject(
                    tx.error ||
                    new Error("检查点保存失败")
                );
            };

            tx.onabort = () => {
                reject(
                    tx.error ||
                    new Error("检查点保存事务中止")
                );
            };
        });
    } finally {
        db.close();
    }
}

/* =========================================================
   CHECKPOINT VALIDATION
   ========================================================= */

function validateCheckpoint(record, expectedLayer) {
    assert(
        record,
        "缺少 Layer " + expectedLayer + " 检查点"
    );

    assert(
        Number(record.layerIndex) === expectedLayer,
        "检查点层号错误"
    );

    assert(
        record.hiddenStates instanceof ArrayBuffer,
        "检查点 Hidden States 类型错误"
    );

    assert(
        Number(record.hiddenSize) === HIDDEN,
        "Hidden Size 错误"
    );

    const seq = Number(record.sequenceLength);

    assert(
        Number.isInteger(seq) &&
        seq > 0 &&
        seq <= 16,
        "Token 数量超出当前执行器限制"
    );

    assert(
        record.hiddenStates.byteLength ===
        seq * HIDDEN * 4,
        "检查点字节长度错误"
    );

    assert(
        Array.isArray(record.tokenIds) &&
        record.tokenIds.length === seq,
        "Token IDs 数量错误"
    );

    const values = new Float32Array(
        record.hiddenStates
    );

    let nonzero = 0;

    for (let i = 0; i < values.length; i++) {
        assert(
            Number.isFinite(values[i]),
            "检查点包含 NaN / Infinity"
        );

        if (values[i] !== 0) {
            nonzero++;
        }
    }

    assert(
        nonzero > 0,
        "检查点 Hidden States 全部为零"
    );

    return {
        sequenceLength: seq,
        hiddenStates: values,
        tokenIds: record.tokenIds.slice(),
        prompt: record.prompt || "",
        ropeType: record.ropeType || "Text-only Split-Half"
    };
}

/* =========================================================
   BF16 WEIGHT READER
   与现有 Layer Runner 使用相同的权重读取方式
   ========================================================= */

async function readTensorMemorySafe(
    model,
    tensor,
    name
) {
    assert(
        tensor && tensor.elements > 0,
        "Tensor 信息无效：" + name
    );

    assert(
        model &&
        model.reader &&
        typeof model.reader.read === "function",
        "Safetensors Reader 不可用"
    );

    const output = new Float32Array(
        tensor.elements
    );

    const outputBits = new Uint32Array(
        output.buffer
    );

    const tileBytes = 4 * 1024 * 1024;
    const tileElements = tileBytes / 2;

    const dataStart =
        Number(model.dataStart) +
        Number(tensor.item.data_offsets[0]);

    assert(
        Number.isSafeInteger(dataStart) &&
        dataStart >= 0,
        "Tensor 数据偏移无效：" + name
    );

    log(
        "WEIGHT | " + name +
        " | elements=" + tensor.elements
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
            "权重读取长度错误：" + name
        );

        const view = new DataView(
            raw.buffer,
            raw.byteOffset,
            raw.byteLength
        );

        for (let i = 0; i < length; i++) {
            outputBits[offset + i] =
                view.getUint16(i * 2, true) << 16;
        }

        raw = null;

        if (offset + length < tensor.elements) {
            await waitFrame();
        }
    }

    log("PASS | BF16 权重读取 | " + name);

    return output;
}

/* =========================================================
   TENSOR MAP
   ========================================================= */

function buildTensorMap(model, kernel) {
    const prefix =
        "model.language_model.layers." +
        LAYER +
        ".";

    const attention =
        prefix + "self_attn.";

    const required = [
        [prefix + "input_layernorm.weight", [HIDDEN]],

        [attention + "q_proj.weight", [HIDDEN, HIDDEN]],
        [attention + "k_proj.weight", [1024, HIDDEN]],
        [attention + "v_proj.weight", [1024, HIDDEN]],

        [attention + "q_norm.weight", [HEAD_DIM]],
        [attention + "k_norm.weight", [HEAD_DIM]],

        [attention + "o_proj.weight", [HIDDEN, HIDDEN]],

        [prefix + "post_attention_layernorm.weight", [HIDDEN]],

        [prefix + "mlp.gate_proj.weight", [INTERMEDIATE, HIDDEN]],
        [prefix + "mlp.up_proj.weight", [INTERMEDIATE, HIDDEN]],
        [prefix + "mlp.down_proj.weight", [HIDDEN, INTERMEDIATE]]
    ];

    const tensors = {};

    for (const [name, shape] of required) {
        tensors[name] = kernel.tensorInfo(
            model,
            name,
            shape
        );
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
   LAYER 13 GPU FORWARD
   ========================================================= */

async function executeLayer13(
    input,
    settings,
    model,
    kernel,
    device
) {
    const seq = input.sequenceLength;

    const residualInput = input.hiddenStates;

    assert(
        residualInput.length === seq * HIDDEN,
        "Layer 12 输入 Shape 错误"
    );

    const {
        prefix,
        attention,
        tensors
    } = buildTensorMap(model, kernel);

    const read = async name => {
        return readTensorMemorySafe(
            model,
            tensors[name],
            name
        );
    };

    const readBias = async (name, size) => {
        if (!tensors[name]) {
            return new Float32Array(size);
        }

        const value = await read(name);

        assert(
            value.length === size,
            "Bias 长度错误：" + name
        );

        return value;
    };

    log("========== LAYER 13 FORWARD ==========");

    /* INPUT RMSNORM */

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
        "Layer 13 Input RMSNorm"
    );

    weight = null;

    checkArray("Layer 13 Input RMSNorm", normalized);

    /* Q PROJECTION */

    weight = await read(
        attention + "q_proj.weight"
    );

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
        "Layer 13 Q Projection"
    );

    weight = null;
    bias = null;

    checkArray("Layer 13 Q Projection", q);

    /* K PROJECTION */

    weight = await read(
        attention + "k_proj.weight"
    );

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
        "Layer 13 K Projection"
    );

    weight = null;
    bias = null;

    checkArray("Layer 13 K Projection", k);

    /* V PROJECTION */

    weight = await read(
        attention + "v_proj.weight"
    );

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
        "Layer 13 V Projection"
    );

    weight = null;
    bias = null;

    checkArray("Layer 13 V Projection", v);

    /* Q RMSNORM */

    weight = await read(
        attention + "q_norm.weight"
    );

    const qNorm = await kernel.runRMS(
        device,
        q,
        weight,
        seq * Q_HEADS,
        HEAD_DIM,
        settings.epsilon,
        "Layer 13 Q RMSNorm"
    );

    weight = null;

    checkArray("Layer 13 Q RMSNorm", qNorm);

    /* K RMSNORM */

    weight = await read(
        attention + "k_norm.weight"
    );

    const kNorm = await kernel.runRMS(
        device,
        k,
        weight,
        seq * KV_HEADS,
        HEAD_DIM,
        settings.epsilon,
        "Layer 13 K RMSNorm"
    );

    weight = null;

    checkArray("Layer 13 K RMSNorm", kNorm);

    /* TEXT ROPE */

    const qRope = await kernel.runRoPE(
        device,
        qNorm,
        seq,
        Q_HEADS,
        settings.theta,
        "Layer 13 Q Text RoPE"
    );

    const kRope = await kernel.runRoPE(
        device,
        kNorm,
        seq,
        KV_HEADS,
        settings.theta,
        "Layer 13 K Text RoPE"
    );

    checkArray("Layer 13 Q RoPE", qRope);
    checkArray("Layer 13 K RoPE", kRope);

    /* CAUSAL GQA */

    log(
        "STEP | Layer 13 Causal GQA" +
        " | Q Heads=16" +
        " | KV Heads=8" +
        " | Head Dim=128"
    );

    const attentionOutput = await kernel.runGQA(
        device,
        qRope,
        kRope,
        v,
        seq
    );

    assert(
        attentionOutput.length === seq * HIDDEN,
        "Layer 13 GQA 输出 Shape 错误"
    );

    checkArray(
        "Layer 13 Causal GQA GPU Output",
        attentionOutput
    );

    /* O PROJECTION */

    weight = await read(
        attention + "o_proj.weight"
    );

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
        "Layer 13 O Projection"
    );

    weight = null;
    bias = null;

    checkArray("Layer 13 O Projection", projected);

    /* ATTENTION RESIDUAL */

    const attentionResidual = await kernel.runResidual(
        device,
        projected,
        residualInput,
        "Layer 13 Attention Residual"
    );

    checkArray(
        "Layer 13 Attention Residual",
        attentionResidual
    );

    /* POST ATTENTION RMSNORM */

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
        "Layer 13 Post Attention RMSNorm"
    );

    weight = null;

    checkArray(
        "Layer 13 Post Attention RMSNorm",
        postNormalized
    );

    /* MLP GATE */

    weight = await read(
        prefix + "mlp.gate_proj.weight"
    );

    const gate = await kernel.runLinear(
        device,
        postNormalized,
        weight,
        new Float32Array(INTERMEDIATE),
        seq,
        HIDDEN,
        INTERMEDIATE,
        "Layer 13 MLP Gate"
    );

    weight = null;

    checkArray("Layer 13 MLP Gate", gate);

    await waitFrame();

    /* MLP UP */

    weight = await read(
        prefix + "mlp.up_proj.weight"
    );

    const up = await kernel.runLinear(
        device,
        postNormalized,
        weight,
        new Float32Array(INTERMEDIATE),
        seq,
        HIDDEN,
        INTERMEDIATE,
        "Layer 13 MLP Up"
    );

    weight = null;

    checkArray("Layer 13 MLP Up", up);

    await waitFrame();

    /* SILU GATE * UP */

    const activated = await kernel.runSwiGLU(
        device,
        gate,
        up
    );

    checkArray(
        "Layer 13 SiLU Gate Multiply Up",
        activated
    );

    await waitFrame();

    /* MLP DOWN */

    weight = await read(
        prefix + "mlp.down_proj.weight"
    );

    const down = await kernel.runLinear(
        device,
        activated,
        weight,
        new Float32Array(HIDDEN),
        seq,
        INTERMEDIATE,
        HIDDEN,
        "Layer 13 MLP Down"
    );

    weight = null;

    checkArray("Layer 13 MLP Down", down);

    /* MLP RESIDUAL */

    const output = await kernel.runResidual(
        device,
        down,
        attentionResidual,
        "Layer 13 MLP Residual"
    );

    assert(
        output.length === seq * HIDDEN,
        "Layer 13 最终输出 Shape 错误"
    );

    checkArray(
        "Layer 13 Final Hidden States",
        output
    );

    kernel.checkFinite(
        "Layer 13 Final Hidden States",
        output
    );

    log("PASS | Layer 13 完整 GPU 前向");

    return {
        version: VERSION,
        success: true,
        layerIndex: 13,
        prompt: input.prompt || "",
        tokenIds: input.tokenIds.slice(),
        sequenceLength: seq,
        hiddenSize: HIDDEN,
        outputShape: [seq, HIDDEN],
        hiddenStates: output,
        ropeType: "Text-only Split-Half",
        numericalParityVerified: false,
        fullTextEncoder: false,
        imageGenerationReady: false
    };
}

/* =========================================================
   SAVE LAYER 13 CHECKPOINT
   ========================================================= */

async function saveCheckpoint(result) {
    const buffer = result.hiddenStates.buffer.slice(
        result.hiddenStates.byteOffset,
        result.hiddenStates.byteOffset +
        result.hiddenStates.byteLength
    );

    const record = {
        key: "layer-13",
        version: VERSION,
        layerIndex: 13,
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

    const saved = await getRecord("layer-13");

    const verified = validateCheckpoint(
        saved,
        13
    );

    assert(
        verified.hiddenStates.length ===
        result.hiddenStates.length,
        "Layer 13 检查点回读长度错误"
    );

    log("PASS | Layer 13 IndexedDB 保存");
    log("PASS | Layer 13 检查点回读验证");
}

/* =========================================================
   MAIN EXECUTION
   ========================================================= */

async function runLayer13() {
    if (running) {
        throw new Error("GPU 执行器正在运行");
    }

    running = true;

    const button = $("dreamliteLayer13Start");

    if (button) {
        button.disabled = true;
    }

    const report = {
        version: VERSION,
        success: false,
        layerIndex: 13,
        executedLayers: [],
        savedToIndexedDB: false,
        imageGenerationReady: false
    };

    try {
        const box = $("dreamliteLayer13Log");

        if (box) {
            box.textContent = "";
        }

        log("========== LAYER 13 GPU START ==========");

        /* STEP 1 */

        log("STEP 1 | 读取 Layer 12 检查点");

        const record12 = await getRecord("layer-12");

        const input = validateCheckpoint(
            record12,
            12
        );

        log(
            "PASS | Layer 12 输入检查点有效" +
            " | Tokens=" + input.sequenceLength
        );

        /* STEP 2 */

        log("STEP 2 | 检查 Layer 1 Token IDs");

        const record1 = await getRecord("layer-1");

        const first = validateCheckpoint(
            record1,
            1
        );

        assert(
            JSON.stringify(first.tokenIds) ===
            JSON.stringify(input.tokenIds),
            "Layer 1 与 Layer 12 Token IDs 不一致"
        );

        log("PASS | Layer 1 / Layer 12 Token IDs 一致");

        /* STEP 3 */

        log("STEP 3 | 检查 Layer 13 现有检查点");

        const existing13 = await getRecord("layer-13");

        if (existing13) {
            try {
                validateCheckpoint(existing13, 13);

                throw new Error(
                    "已经存在有效 Layer 13 检查点。为保护已有结果，本次停止，不覆盖。"
                );

            } catch (error) {
                if (
                    error.message.includes(
                        "已经存在有效 Layer 13 检查点"
                    )
                ) {
                    throw error;
                }

                log(
                    "WARN | 现有 Layer 13 检查点无效：" +
                    error.message
                );

                log(
                    "INFO | 新结果只有完整成功后才会覆盖旧记录"
                );
            }
        }

        /* STEP 4 */

        log("STEP 4 | 检查 GPU Runtime");

        const runtime =
            window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready" &&
            runtime.device,
            "DreamLite Runtime / GPU 尚未就绪"
        );

        const device = runtime.device;

        log("PASS | 复用现有 GPU Device");

        /* STEP 5 */

        log("STEP 5 | 检查 Kernel API");

        const kernel = window.DreamLiteLayerKernel;

        assert(
            kernel &&
            typeof kernel.readConfig === "function" &&
            typeof kernel.tensorInfo === "function" &&
            typeof kernel.runRMS === "function" &&
            typeof kernel.runLinear === "function" &&
            typeof kernel.runRoPE === "function" &&
            typeof kernel.runGQA === "function" &&
            typeof kernel.runResidual === "function" &&
            typeof kernel.runSwiGLU === "function" &&
            typeof kernel.checkFinite === "function",
            "DreamLiteLayerKernel API 不完整"
        );

        log("PASS | 原始 Layer GPU Kernel API");

        /* STEP 6 */

        log("STEP 6 | 检查模型配置");

        const settings = await kernel.readConfig(runtime);

        assert(
            settings.epsilon === 0.000001,
            "RMSNorm epsilon 不匹配"
        );

        assert(
            settings.theta === 5000000,
            "RoPE theta 不匹配"
        );

        log("PASS | Text Encoder Config");

        /* STEP 7 */

        log("STEP 7 | 读取模型 Header");

        const model = await runtime.readHeader(
            kernel.constants.MODEL_PATH
        );

        assert(
            model &&
            model.header &&
            model.tensorCount === 625,
            "Text Encoder Safetensors Header 错误"
        );

        log("PASS | Text Encoder 625 Tensors");

        /* STEP 8 */

        log("STEP 8 | 执行 Layer 13 GPU");

        const result = await executeLayer13(
            input,
            settings,
            model,
            kernel,
            device
        );

        assert(
            result.success === true &&
            result.layerIndex === 13,
            "Layer 13 GPU 返回结果无效"
        );

        /* STEP 9 */

        log("STEP 9 | 保存 Layer 13 检查点");

        await saveCheckpoint(result);

        report.success = true;
        report.executedLayers = [13];
        report.savedToIndexedDB = true;
        report.outputShape = result.outputShape;
        report.sequenceLength = result.sequenceLength;

        window.DreamLiteLayer13GPUResult = report;

        window.DreamLiteTextEncoderLayerResult = result;

        log("PASS | Layer 13 GPU 执行成功");
        log("PASS | Layer 13 检查点保存成功");
        log("INFO | Layer 2–12 没有重新执行");
        log("INFO | Layer 14–27 没有执行");
        log("INFO | 本测试不代表完整 Text Encoder 已完成");
        log("INFO | 本测试不代表已经可以生图");

        setStatus(
            "PASS | Layer 13 GPU 执行成功\n" +
            "输出形状：" +
            JSON.stringify(result.outputShape) +
            "\n检查点已保存。"
        );

        return report;

    } catch (error) {
        report.success = false;
        report.error = error.message || String(error);

        window.DreamLiteLayer13GPUResult = report;

        log("FATAL | " + report.error);

        setStatus(
            "Layer 13 GPU 执行失败：\n" +
            report.error
        );

        console.error(
            "[DreamLite Layer 13 GPU]",
            error
        );

        return report;

    } finally {
        running = false;

        if (button) {
            button.disabled = false;
        }
    }
}

/* =========================================================
   INSTALL CARD
   ========================================================= */

function installCard() {
    const target = $("tab-image");

    if (!target) {
        return false;
    }

    if ($("dreamliteLayer13Card")) {
        return true;
    }

    const card = document.createElement("section");

    card.id = "dreamliteLayer13Card";
    card.className = "card";

    card.style.border = "1px solid #7c3aed";
    card.style.marginBottom = "14px";

    card.innerHTML = `
<h3 style="color:#c4b5fd">
DreamLite Layer 13 GPU V1.0.0
</h3>

<p class="hint">
独立执行 Transformer Layer 13 完整 GPU 前向。
读取 Layer 12 已保存检查点。
复用现有模型和 GPU。
不重新执行 Layer 2–12。
不执行 Layer 14–27。
不重新导入模型。
</p>

<div
id="dreamliteLayer13Status"
style="
white-space:pre-wrap;
background:#101827;
border:1px solid #334155;
border-radius:10px;
padding:12px;
margin:10px 0;
color:#ddd6fe;
font-size:13px;
line-height:1.6;
">
等待 Layer 13 GPU 执行。
</div>

<button
id="dreamliteLayer13Start"
type="button"
style="
width:100%;
background:#6d28d9;
">
单独执行 Layer 13 GPU
</button>

<pre
id="dreamliteLayer13Log"
style="
white-space:pre-wrap;
overflow-wrap:anywhere;
background:#080d18;
color:#ddd6fe;
padding:10px;
border-radius:10px;
max-height:420px;
overflow:auto;
font-size:11px;
line-height:1.55;
margin-top:10px;
">等待 Layer 13 GPU……</pre>
`;

    const runnerCard = $("dreamlite227RunnerCard");

    if (
        runnerCard &&
        runnerCard.parentNode === target
    ) {
        target.insertBefore(card, runnerCard);
    } else {
        target.appendChild(card);
    }

    $("dreamliteLayer13Start")
        .addEventListener("click", runLayer13);

    console.log(
        "[DreamLite Layer 13 GPU] Card Installed"
    );

    return true;
}

/* =========================================================
   BOOT
   ========================================================= */

function boot() {
    if (installCard()) {
        return;
    }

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

/* =========================================================
   PUBLIC API
   ========================================================= */

window.DreamLiteLayer13GPU = {
    version: VERSION,
    run: runLayer13
};

})();
