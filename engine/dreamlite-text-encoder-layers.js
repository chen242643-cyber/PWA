/**
 * DreamLite Layer 1 Safe Preflight
 * V1.1.0
 *
 * Read-only Layer 1 preflight.
 * Does NOT load full weights or dispatch GPU work.
 * Reuse existing Runtime / GPU / IndexedDB.
 */
(() => {
"use strict";

const VERSION = "1.1.0";
const MODEL_PATH = "text_encoder/model.safetensors";
const HIDDEN = 2048;
const INTERMEDIATE = 6144;
const Q_HEADS = 16;
const KV_HEADS = 8;
const HEAD_DIM = 128;
const TOTAL_LAYERS = 28;

let running = false;
const $ = id => document.getElementById(id);

function assert(ok, message) {
    if (!ok) throw new Error(message);
}

function log(message) {
    const line = new Date().toLocaleTimeString() +
        " | LAYER 1 PREFLIGHT V" + VERSION + " | " + message;

    console.log("[DreamLite Layer 1 Preflight]", line);

    const box = $("dreamliteLayer1PreflightLog");
    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

function count(shape) {
    return shape.reduce((a, b) => a * Number(b), 1);
}

function checkTensor(model, name, shape, optional = false) {
    const item = model.header[name];

    if (!item && optional) {
        log("INFO | Optional bias absent | " + name);
        return { present: false, name };
    }

    assert(item, "缺少 Layer 1 Tensor: " + name);

    assert(
        item.dtype === "BF16",
        "Layer 1 Tensor dtype 非 BF16: " +
        name + " / " + item.dtype
    );

    assert(
        Array.isArray(item.shape) &&
        JSON.stringify(item.shape) === JSON.stringify(shape),
        "Layer 1 Tensor Shape 错误: " +
        name +
        " / 实际=" + JSON.stringify(item.shape) +
        " / 预期=" + JSON.stringify(shape)
    );

    const elements = count(shape);

    const start = Number(item.data_offsets?.[0]);
    const end = Number(item.data_offsets?.[1]);

    assert(
        Number.isSafeInteger(start) &&
        Number.isSafeInteger(end) &&
        start >= 0 &&
        end > start,
        "Layer 1 Tensor offset 无效: " + name
    );

    assert(
        end - start === elements * 2,
        "Layer 1 Tensor 字节长度错误: " + name
    );

    log(
        "PASS | Tensor | " +
        name +
        " | " + JSON.stringify(shape) +
        " | BF16 | " + (elements * 2) + " bytes"
    );

    return {
        present: true,
        name,
        elements,
        bytes: elements * 2
    };
}

async function readJSON(runtime, path) {
    const file = runtime.findFile(path);

    assert(file, "找不到配置文件: " + path);

    const size = Number(
        file.actualSize ||
        file.expectedSize ||
        file.size ||
        0
    );

    assert(
        size > 0 && size < 5 * 1024 * 1024,
        "配置文件大小异常: " + path
    );

    const reader = runtime.getReader(file);

    assert(
        reader && typeof reader.read === "function",
        "配置文件 Reader 不可用: " + path
    );

    const bytes = await reader.read(0, size);

    return JSON.parse(
        new TextDecoder("utf-8").decode(bytes)
    );
}

function installCard() {
    if ($("dreamliteLayer1PreflightCard")) return true;

    const target = $("tab-image");
    if (!target) return false;

    const card = document.createElement("section");

    card.id = "dreamliteLayer1PreflightCard";
    card.className = "card";

    card.innerHTML = `
      <h3 style="color:#93c5fd">
        DreamLite Layer 1 安全预检 V${VERSION}
      </h3>

      <p class="hint">
        只检查 Layer 0 输入连接、Layer 1 权重结构和 GPU 限额；
        不读取大型权重、不启动 27 层、不修改现有主界面。
      </p>

      <button
        id="dreamliteLayer1PreflightRun"
        type="button"
        style="width:100%">
        执行 Layer 1 安全预检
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
          max-height:520px;
          overflow:auto;
          font-size:11px;
          line-height:1.55
        ">等待预检……</pre>
    `;

    target.appendChild(card);

    $("dreamliteLayer1PreflightRun")
        .addEventListener("click", run);

    log("PASS | Layer 1 安全预检入口已安装");

    return true;
}

async function run() {
    if (running) return;

    running = true;

    const button = $("dreamliteLayer1PreflightRun");

    if (button) {
        button.disabled = true;
        button.textContent = "正在检查……";
    }

    const box = $("dreamliteLayer1PreflightLog");

    if (box) box.textContent = "";

    const report = {
        version: VERSION,
        success: false,
        executedLayer: null,
        weightsRead: false,
        gpuDispatch: false,
        fullGenerationReady: false,
        checks: []
    };

    const pass = (name, detail = "") => {
        report.checks.push({
            name,
            pass: true,
            detail
        });

        log(
            "PASS | " +
            name +
            (detail ? " | " + detail : "")
        );
    };

    try {
        log("========== LAYER 1 PREFLIGHT START ==========");

        const runtime = window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready" &&
            runtime.device,
            "DreamLite Runtime 尚未就绪"
        );

        const device = runtime.device;

        assert(
            typeof runtime.readHeader === "function",
            "Runtime readHeader 接口不存在"
        );

        assert(
            typeof runtime.findFile === "function" &&
            typeof runtime.getReader === "function",
            "Runtime 文件读取接口不完整"
        );

        pass(
            "复用现有 Runtime / GPU / IndexedDB",
            "不重新导入模型"
        );

        const limits = device.limits || {};

        const maxBuffer = Number(
            limits.maxBufferSize || 0
        );

        const maxStorage = Number(
            limits.maxStorageBufferBindingSize || 0
        );

        assert(
            maxBuffer > 0 && maxStorage > 0,
            "无法读取 WebGPU Buffer 限额"
        );

        log("GPU MAX BUFFER | " + maxBuffer);
        log("GPU MAX STORAGE | " + maxStorage);

        pass("WebGPU 限额可读取");

        const first =
            window.DreamLiteTextEncoderMLPResult;

        assert(
            first &&
            first.success === true &&
            first.layer0GPUExecutionComplete === true,
            "尚未取得成功的 Layer 0 MLP 输出"
        );

        assert(
            first.hiddenStates instanceof Float32Array,
            "Layer 0 Hidden States 不是 Float32Array"
        );

        const seq = Number(first.sequenceLength);

        assert(
            Number.isInteger(seq) &&
            seq > 0 &&
            seq <= 16,
            "Layer 0 Token 数量不在 1–16 范围"
        );

        assert(
            first.hiddenStates.length === seq * HIDDEN,
            "Layer 0 Hidden States 长度与 Shape 不符"
        );

        assert(
            Array.isArray(first.tokenIds) &&
            first.tokenIds.length === seq,
            "Layer 0 Token IDs 与序列长度不匹配"
        );

        let invalid = 0;
        let nonzero = 0;

        for (
            let i = 0;
            i < first.hiddenStates.length;
            i++
        ) {
            const v = first.hiddenStates[i];

            if (!Number.isFinite(v)) invalid++;
            if (v !== 0) nonzero++;
        }

        assert(
            invalid === 0 && nonzero > 0,
            "Layer 0 Hidden States 存在无效值或全零"
        );

        pass(
            "Layer 0 输入连接",
            "shape=[" + seq + "," + HIDDEN + "]"
        );

        const root = await readJSON(
            runtime,
            "text_encoder/config.json"
        );

        const cfg = root.text_config || root;

        assert(
            Number(cfg.hidden_size) === HIDDEN,
            "hidden_size 不匹配"
        );

        assert(
            Number(cfg.intermediate_size) === INTERMEDIATE,
            "intermediate_size 不匹配"
        );

        assert(
            Number(cfg.num_hidden_layers) === TOTAL_LAYERS,
            "num_hidden_layers 不匹配"
        );

        assert(
            Number(cfg.num_attention_heads) === Q_HEADS,
            "num_attention_heads 不匹配"
        );

        assert(
            Number(cfg.num_key_value_heads) === KV_HEADS,
            "num_key_value_heads 不匹配"
        );

        const epsilon = Number(
            cfg.rms_norm_eps || 1e-6
        );

        const theta = Number(
            cfg.rope_theta || 5000000
        );

        assert(
            Number.isFinite(epsilon) && epsilon > 0,
            "RMSNorm epsilon 无效"
        );

        assert(
            Number.isFinite(theta) && theta > 0,
            "RoPE theta 无效"
        );

        pass(
            "Text Encoder 配置",
            "hidden=2048, intermediate=6144, layers=28"
        );

        const model = await runtime.readHeader(
            MODEL_PATH
        );

        assert(
            model &&
            model.header &&
            model.reader &&
            typeof model.reader.read === "function",
            "Safetensors Header / Reader 接口不完整"
        );

        assert(
            Number(model.tensorCount) === 625,
            "Safetensors Tensor 数量异常: " +
            model.tensorCount
        );

        assert(
            Number.isSafeInteger(Number(model.dataStart)) &&
            Number(model.dataStart) >= 0,
            "Safetensors dataStart 无效"
        );

        pass(
            "Safetensors Header",
            "625 tensors；仅读取 Header"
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

        const tensors = [];

        for (const [name, shape] of required) {
            tensors.push(
                checkTensor(model, name, shape)
            );
        }

        const optional = [
            [a + "q_proj.bias", [HIDDEN]],
            [a + "k_proj.bias", [KV_HEADS * HEAD_DIM]],
            [a + "v_proj.bias", [KV_HEADS * HEAD_DIM]],
            [a + "o_proj.bias", [HIDDEN]]
        ];

        for (const [name, shape] of optional) {
            const t = checkTensor(
                model,
                name,
                shape,
                true
            );

            if (t.present) tensors.push(t);
        }

        pass(
            "Layer 1 权重名称 / Shape / BF16 / offsets",
            "11 个必需 Tensor 已核对"
        );

        const maxWeight = Math.max(
            ...tensors.map(t => t.bytes || 0)
        );

        const tileBytes = 8 * 1024 * 1024;

        assert(
            tileBytes <= maxBuffer &&
            tileBytes <= maxStorage,
            "8 MiB 分块尺寸超过当前 GPU 限额"
        );

        pass(
            "分块读取限额",
            "计划读取块=8 MiB；最大单个权重=" +
            (maxWeight / 1024 / 1024).toFixed(2) +
            " MiB"
        );

        report.success = true;
        report.sequenceLength = seq;

        report.config = {
            hidden: HIDDEN,
            intermediate: INTERMEDIATE,
            layers: TOTAL_LAYERS,
            epsilon,
            theta
        };

        report.requiredTensorCount = required.length;

        report.optionalBiasPresent =
            optional
                .filter(([name]) => !!model.header[name])
                .map(x => x[0]);

        report.maxBufferSize = maxBuffer;
        report.maxStorageBufferBindingSize = maxStorage;

        report.nextStep =
            "Layer 1 分块 GPU 运算尚未执行";

        window.DreamLiteLayer1PreflightResult =
            report;

        log("========== PREFLIGHT SUMMARY ==========");

        log("PASS | Layer 1 输入与配置检查");
        log("PASS | Layer 1 真实权重结构检查");
        log("PASS | GPU 分块尺寸限额");

        log("INFO | 未读取完整权重");
        log("INFO | 未执行 GPU Dispatch");
        log("INFO | 未执行 Layer 1 运算");

        log("LAYER 1 PREFLIGHT = PASS");
        log("LAYER 1 GPU EXECUTION = NOT EXECUTED");
        log("FULL TEXT ENCODER = NOT READY");
        log("IMAGE GENERATION READY = false");

        if (button) {
            button.textContent =
                "预检通过（尚未执行 Layer 1）";
        }

        return report;

    } catch (error) {
        report.error =
            error.message || String(error);

        window.DreamLiteLayer1PreflightResult =
            report;

        log("========== PREFLIGHT FAILED ==========");

        log(
            "ERROR | " +
            (error.stack || error.message || error)
        );

        if (button) {
            button.textContent =
                "预检未通过，请查看日志";
        }

        return report;

    } finally {
        running = false;

        if (button) button.disabled = false;
    }
}

function boot() {
    if (installCard()) return;

    const observer = new MutationObserver(() => {
        if (installCard()) observer.disconnect();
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

window.DreamLiteLayer1Preflight = {
    version: VERSION,
    run,
    install: installCard
};

})();
