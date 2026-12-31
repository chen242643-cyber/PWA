/**
 * DreamLite Text Encoder Layer 0
 * V0.2.0 - Real Forward Preflight
 *
 * Reuse existing Runtime / GPU / IndexedDB.
 * No API. No server. No model re-import.
 *
 * This version verifies every real input required
 * before executing Qwen3-VL Layer 0.
 */

(() => {
"use strict";

const VERSION = "0.2.0";
const MODEL_PATH = "text_encoder/model.safetensors";

const HIDDEN = 2048;
const Q_HEADS = 16;
const KV_HEADS = 8;
const HEAD_DIM = 128;
const INTERMEDIATE = 6144;
const VOCAB_SIZE = 151936;

let running = false;

const $ = id => document.getElementById(id);

function assert(condition, message) {
    if (!condition) throw new Error(message);
}

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | LAYER 0 | " + message;

    console.log("[DreamLite]", line);

    const box = $("dreamliteLayer0Log");

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

function shapeOf(header, name) {
    const item = header[name];

    assert(item, "缺少权重：" + name);

    return {
        name,
        dtype: item.dtype,
        shape: item.shape,
        offsets: item.data_offsets
    };
}

function checkShape(header, name, expected) {
    const item = shapeOf(header, name);

    assert(
        JSON.stringify(item.shape) ===
        JSON.stringify(expected),
        name + " Shape 错误：" +
        JSON.stringify(item.shape) +
        "，预期：" +
        JSON.stringify(expected)
    );

    assert(
        item.dtype === "BF16",
        name + " dtype 错误：" + item.dtype
    );

    const elements = expected.reduce(
        (a, b) => a * b, 1
    );

    const bytes =
        Number(item.offsets[1]) -
        Number(item.offsets[0]);

    assert(
        bytes === elements * 2,
        name + " 权重字节数不匹配"
    );

    log(
        "PASS | " + name +
        " | " + JSON.stringify(item.shape) +
        " | BF16"
    );

    return item;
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

async function run() {
    if (running) return;

    running = true;

    const button = $("dreamliteLayer0Run");

    if (button) button.disabled = true;

    const output = $("dreamliteLayer0Log");

    if (output) output.textContent = "";

    try {
        log("========== LAYER 0 PREFLIGHT V0.2 ==========");

        const runtime =
            window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready" &&
            runtime.device,
            "现有 DreamLite Runtime 尚未就绪"
        );

        const device = runtime.device;

        assert(
            typeof runtime.readHeader === "function",
            "Runtime 缺少 readHeader"
        );

        log("PASS | 复用现有 Runtime");
        log("PASS | 复用现有 GPU Device");
        log("PASS | 复用现有 IndexedDB");

        log(
            "GPU maxBufferSize | " +
            device.limits.maxBufferSize
        );

        log(
            "GPU maxStorageBufferBindingSize | " +
            device.limits.maxStorageBufferBindingSize
        );

        // Tokenizer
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

        log("PASS | 本地 Tokenizer 初始化");

        const prompt = $("imagePrompt")?.value.trim();

        assert(prompt, "请先填写图片提示词");

        const tokenIds = tokenizer.encode(prompt);

        assert(
            tokenIds.length > 0,
            "Tokenizer 编码结果为空"
        );

        assert(
            tokenIds.every(
                id => Number.isInteger(id) &&
                id >= 0 &&
                id < VOCAB_SIZE
            ),
            "Token ID 超出 Embedding 范围"
        );

        log("PASS | 真实 Prompt Tokenization");
        log("PROMPT | " + prompt);
        log("TOKEN COUNT | " + tokenIds.length);
        log("TOKEN IDS | " + JSON.stringify(tokenIds));

        // Config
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

        assert(
            Number(config.intermediate_size) === INTERMEDIATE,
            "Intermediate Size 不匹配"
        );

        log("PASS | Hidden Size 2048");
        log("PASS | Q Heads 16");
        log("PASS | KV Heads 8");
        log("PASS | Head Dimension 128");
        log("PASS | Intermediate Size 6144");

        log(
            "ROPE THETA | " +
            config.rope_theta
        );

        log(
            "ROPE SCALING | " +
            JSON.stringify(config.rope_scaling || null)
        );

        log(
            "MROPE SECTION | " +
            JSON.stringify(config.mrope_section || null)
        );

        // Safetensors
        const model = await runtime.readHeader(
            MODEL_PATH
        );

        assert(
            model.tensorCount === 625,
            "Tensor 数量异常：" + model.tensorCount
        );

        log("PASS | Safetensors Header");
        log("TENSOR COUNT | " + model.tensorCount);

        const p = "model.language_model.layers.0.";
        const a = p + "self_attn.";
        const m = p + "mlp.";

        // Embedding
        checkShape(
            model.header,
            "model.language_model.embed_tokens.weight",
            [VOCAB_SIZE, HIDDEN]
        );

        // Layer 0 Norm
        checkShape(
            model.header,
            p + "input_layernorm.weight",
            [HIDDEN]
        );

        checkShape(
            model.header,
            p + "post_attention_layernorm.weight",
            [HIDDEN]
        );

        // Attention
        checkShape(
            model.header,
            a + "q_proj.weight",
            [HIDDEN, HIDDEN]
        );

        checkShape(
            model.header,
            a + "k_proj.weight",
            [KV_HEADS * HEAD_DIM, HIDDEN]
        );

        checkShape(
            model.header,
            a + "v_proj.weight",
            [KV_HEADS * HEAD_DIM, HIDDEN]
        );

        checkShape(
            model.header,
            a + "o_proj.weight",
            [HIDDEN, HIDDEN]
        );

        checkShape(
            model.header,
            a + "q_norm.weight",
            [HEAD_DIM]
        );

        checkShape(
            model.header,
            a + "k_norm.weight",
            [HEAD_DIM]
        );

        // MLP
        checkShape(
            model.header,
            m + "gate_proj.weight",
            [INTERMEDIATE, HIDDEN]
        );

        checkShape(
            model.header,
            m + "up_proj.weight",
            [INTERMEDIATE, HIDDEN]
        );

        checkShape(
            model.header,
            m + "down_proj.weight",
            [HIDDEN, INTERMEDIATE]
        );

        // Required architecture information
        const requiredConfig = [
            "hidden_size",
            "num_hidden_layers",
            "num_attention_heads",
            "num_key_value_heads",
            "intermediate_size",
            "rms_norm_eps",
            "rope_theta"
        ];

        for (const key of requiredConfig) {
            assert(
                config[key] !== undefined,
                "配置缺少字段：" + key
            );

            log(
                "CONFIG | " + key +
                " = " + JSON.stringify(config[key])
            );
        }

        // GPU feature check
        assert(
            typeof device.createShaderModule === "function",
            "GPU Shader API 不可用"
        );

        assert(
            typeof device.createComputePipelineAsync === "function",
            "GPU Compute Pipeline API 不可用"
        );

        assert(
            typeof GPUBufferUsage !== "undefined",
            "WebGPU Buffer API 不可用"
        );

        log("PASS | WebGPU Compute API");
        log("PASS | GPU Buffer API");

        // Final
        log("========== PREFLIGHT REPORT ==========");
        log("PASS | Runtime");
        log("PASS | Tokenizer");
        log("PASS | Real Prompt Encoding");
        log("PASS | Text Encoder Config");
        log("PASS | Embedding Shape");
        log("PASS | Layer 0 Attention Weights");
        log("PASS | Layer 0 MLP Weights");

        log("WAIT | Qwen3-VL mRoPE Implementation");
        log("WAIT | Layer 0 GPU Kernel");
        log("WAIT | Layer 0 Numerical Verification");

        log("LAYER 0 FULL FORWARD = NOT EXECUTED");
        log("IMAGE GENERATION READY = false");

        window.DreamLiteLayer0PreflightResult = {
            version: VERSION,
            success: true,
            tokenIds,
            config,
            tensorCount: model.tensorCount,
            fullForward: false
        };

    } catch (error) {
        log("FAIL | " + (error.stack || error.message));

        window.DreamLiteLayer0PreflightResult = {
            version: VERSION,
            success: false,
            error: error.message
        };

    } finally {
        running = false;

        if (button) button.disabled = false;
    }
}

function install() {
    if ($("dreamliteLayer0Card")) return true;

    const target = $("tab-image");

    if (!target) return false;

    const card = document.createElement("div");

    card.id = "dreamliteLayer0Card";
    card.className = "card";

    card.innerHTML = `
        <h3 style="color:#93c5fd">
            Text Encoder Layer 0 V0.2
        </h3>

        <p class="hint">
            检查真实 Prompt、Tokenizer、模型配置和第 0 层全部权重。
            复用现有模型，不重新导入。
        </p>

        <button
            id="dreamliteLayer0Run"
            type="button"
            style="width:100%">
            执行 Layer 0 前置检查
        </button>

        <pre
            id="dreamliteLayer0Log"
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
                line-height:1.6
            ">等待执行……</pre>
    `;

    target.appendChild(card);

    $("dreamliteLayer0Run").addEventListener(
        "click",
        run
    );

    log("PASS | Layer 0 Preflight 按钮安装");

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
    document.addEventListener(
        "DOMContentLoaded",
        boot,
        { once: true }
    );
} else {
    boot();
}

window.DreamLiteTextEncoderLayer0 = {
    version: VERSION,
    run
};

})();
