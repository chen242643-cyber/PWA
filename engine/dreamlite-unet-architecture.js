/**
 * DreamLite UNet Architecture Mapper
 * V0.1.0
 *
 * 真实模型结构映射基础模块
 * 复用已有 Runtime / GPU / IndexedDB
 * 不重新导入模型
 * 不冒充完整 UNet 推理
 */

(() => {
"use strict";

const VERSION = "0.1.0";

const MODEL_PATH =
"unet/diffusion_pytorch_model.safetensors";

const CONFIG_PATH =
"unet/config.json";

let running = false;

const $ = id =>
document.getElementById(id);

function assert(ok, message) {
    if (!ok) throw new Error(message);
}

function log(message) {

    const line =
        new Date().toLocaleTimeString() +
        " | UNET ARCH " +
        VERSION +
        " | " +
        message;

    console.info(line);

    const box = $(
        "dreamliteUnetArchitectureLog"
    );

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

/* =====================================
   READ CONFIG
===================================== */

async function readJSON(runtime, path) {

    const file = runtime.findFile(path);

    assert(
        file,
        "模型文件缺失：" + path
    );

    const size = Number(
        file.actualSize ||
        file.expectedSize ||
        0
    );

    assert(
        size > 0 &&
        size <= 20 * 1024 * 1024,
        "配置文件大小异常：" + path
    );

    const bytes =
        await runtime.getReader(file)
            .read(0, size);

    return JSON.parse(
        new TextDecoder("utf-8")
            .decode(bytes)
    );
}

/* =====================================
   TENSOR VALIDATION
===================================== */

function shapeCount(shape) {

    assert(
        Array.isArray(shape) &&
        shape.length > 0,
        "Tensor Shape 无效"
    );

    let count = 1;

    for (const d of shape) {

        assert(
            Number.isSafeInteger(d) &&
            d > 0,
            "Tensor 维度异常：" +
            JSON.stringify(shape)
        );

        count *= d;

        assert(
            Number.isSafeInteger(count),
            "Tensor 元素数量超出安全范围"
        );
    }

    return count;
}

function expectedBytes(dtype, count) {

    const sizes = {
        BF16: 2,
        F16: 2,
        F32: 4,
        I32: 4,
        I64: 8
    };

    assert(
        sizes[dtype] !== undefined,
        "暂不支持的 Tensor 类型：" + dtype
    );

    return count * sizes[dtype];
}

/* =====================================
   MODULE CLASSIFICATION
===================================== */

function classify(name) {

    let m;

    m = name.match(
        /^down_blocks\.(\d+)\./
    );

    if (m) {
        return {
            group: "down",
            block: Number(m[1])
        };
    }

    m = name.match(
        /^up_blocks\.(\d+)\./
    );

    if (m) {
        return {
            group: "up",
            block: Number(m[1])
        };
    }

    if (name.startsWith("mid_block.")) {
        return {
            group: "mid",
            block: 0
        };
    }

    if (
        name.startsWith("time_embedding.") ||
        name.startsWith("add_embedding.") ||
        name.startsWith("time_embed.")
    ) {
        return {
            group: "time",
            block: -1
        };
    }

    if (name.startsWith("conv_in.")) {
        return {
            group: "input",
            block: -1
        };
    }

    if (name.startsWith("conv_out.")) {
        return {
            group: "output",
            block: -1
        };
    }

    if (name.startsWith("class_embedding.")) {
        return {
            group: "class",
            block: -1
        };
    }

    return {
        group: "other",
        block: -1
    };
}

function moduleRole(name) {

    if (/\.resnets\.\d+\./.test(name))
        return "resnet";

    if (/\.attentions\.\d+\./.test(name))
        return "attention";

    if (/\.downsamplers\.\d+\./.test(name))
        return "downsample";

    if (/\.upsamplers\.\d+\./.test(name))
        return "upsample";

    if (/\.transformer_blocks\.\d+\./.test(name))
        return "transformer";

    if (/time_emb_proj|time_embedding|add_embedding/.test(name))
        return "time";

    if (/\.norm/.test(name))
        return "normalization";

    if (/\.conv/.test(name))
        return "convolution";

    return "other";
}

function getIndices(names, expression) {

    const result = new Set();

    for (const name of names) {

        const match = name.match(expression);

        if (match) {
            result.add(Number(match[1]));
        }
    }

    return Array.from(result)
        .sort((a, b) => a - b);
}

/* =====================================
   CONFIG VALIDATION
===================================== */

function validateConfig(config) {

    assert(
        config &&
        typeof config === "object",
        "UNet config.json 无效"
    );

    assert(
        config._class_name ===
        "DreamLiteUNetModel",
        "UNet 类名不匹配：" +
        config._class_name
    );

    assert(
        Array.isArray(
            config.block_out_channels
        ),
        "缺少 block_out_channels"
    );

    assert(
        Array.isArray(
            config.down_block_types
        ) &&
        Array.isArray(
            config.up_block_types
        ),
        "缺少 Down / Up Block 配置"
    );

    assert(
        Number.isFinite(
            Number(config.in_channels)
        ) &&
        Number.isFinite(
            Number(config.out_channels)
        ),
        "缺少输入或输出通道配置"
    );

    return true;
}

/* =====================================
   BUILD REAL MAPPING
===================================== */

function buildReport(config, model) {

    const header = model.header;

    const names = Object.keys(header)
        .filter(k => k !== "__metadata__");

    const groups = {
        down: [],
        mid: [],
        up: [],
        time: [],
        input: [],
        output: [],
        class: [],
        other: []
    };

    const roles = {};

    const errors = [];

    let parameterCount = 0;

    let totalBytes = 0;

    const fileSize = Number(
        model.file.actualSize ||
        model.file.expectedSize ||
        0
    );

    for (const name of names) {

        const item = header[name];

        try {

            const count =
                shapeCount(item.shape);

            assert(
                Array.isArray(item.data_offsets) &&
                item.data_offsets.length === 2,
                "data_offsets 无效"
            );

            const start =
                Number(item.data_offsets[0]);

            const end =
                Number(item.data_offsets[1]);

            assert(
                Number.isSafeInteger(start) &&
                Number.isSafeInteger(end) &&
                start >= 0 &&
                end >= start,
                "Tensor 数据偏移无效"
            );

            const bytes = end - start;

            const expected =
                expectedBytes(item.dtype, count);

            assert(
                bytes === expected,
                "Tensor 字节长度错误：" +
                name
            );

            assert(
                fileSize > 0 &&
                model.dataStart + end <= fileSize,
                "Tensor 超出模型文件范围：" +
                name
            );

            const group = classify(name);

            groups[group.group].push(name);

            const role = moduleRole(name);

            roles[role] =
                (roles[role] || 0) + 1;

            parameterCount += count;

            totalBytes += bytes;

        } catch (error) {

            errors.push(
                name + " | " + error.message
            );
        }
    }

    const downIndices =
        getIndices(
            names,
            /^down_blocks\.(\d+)\./
        );

    const upIndices =
        getIndices(
            names,
            /^up_blocks\.(\d+)\./
        );

    const expectedDown =
        Array.from(
            {
                length:
                    config.down_block_types.length
            },
            (_, i) => i
        );

    const expectedUp =
        Array.from(
            {
                length:
                    config.up_block_types.length
            },
            (_, i) => i
        );

    const missingDown =
        expectedDown.filter(
            i => !downIndices.includes(i)
        );

    const missingUp =
        expectedUp.filter(
            i => !upIndices.includes(i)
        );

    return {

        version: VERSION,

        tensorCount: names.length,

        validTensorCount:
            names.length - errors.length,

        invalidTensorCount:
            errors.length,

        parameterCount:
            String(parameterCount),

        tensorBytes:
            totalBytes,

        config,

        groups:
            Object.fromEntries(
                Object.entries(groups)
                    .map(([k, v]) => [
                        k,
                        v.length
                    ])
            ),

        roles,

        downIndices,

        upIndices,

        missingDown,

        missingUp,

        hasMid:
            groups.mid.length > 0,

        configMatchesWeights:
            missingDown.length === 0 &&
            missingUp.length === 0 &&
            groups.mid.length > 0 &&
            errors.length === 0,

        errors:
            errors.slice(0, 100),

        tensorNames:
            names
    };
}

/* =====================================
   REPORT
===================================== */

function renderSummary(report) {

    const c = report.config;

    log("========== REAL CONFIG ==========");

    const keys = [
        "_class_name",
        "in_channels",
        "out_channels",
        "down_block_types",
        "up_block_types",
        "block_out_channels",
        "layers_per_block",
        "transformer_layers_per_block",
        "cross_attention_dim",
        "attention_head_dim",
        "num_attention_heads",
        "norm_num_groups",
        "norm_eps",
        "use_linear_projection",
        "only_cross_attention",
        "addition_embed_type",
        "projection_class_embeddings_input_dim"
    ];

    for (const key of keys) {

        if (c[key] !== undefined) {

            log(
                "CONFIG | " +
                key +
                " = " +
                JSON.stringify(c[key])
            );
        }
    }

    log("========== TENSOR MAP ==========");

    log("TOTAL | " + report.tensorCount);

    log("VALID | " + report.validTensorCount);

    log("INVALID | " + report.invalidTensorCount);

    log("PARAMETERS | " + report.parameterCount);

    log("WEIGHT BYTES | " + report.tensorBytes);

    log(
        "DOWN BLOCKS | " +
        report.downIndices.join(",")
    );

    log(
        "MID TENSORS | " +
        report.groups.mid
    );

    log(
        "UP BLOCKS | " +
        report.upIndices.join(",")
    );

    for (const [key, value] of
        Object.entries(report.groups)) {

        log(
            "GROUP | " +
            key +
            " = " +
            value
        );
    }

    for (const [key, value] of
        Object.entries(report.roles)) {

        log(
            "ROLE | " +
            key +
            " = " +
            value
        );
    }

    log(
        "CONFIG / WEIGHT MAP | " +
        (report.configMatchesWeights ?
            "PASS" : "FAIL")
    );

    for (const error of report.errors) {
        log("TENSOR ERROR | " + error);
    }

    log(
        "LIMIT | 尚未执行完整 UNet GPU 前向"
    );
}

/* =====================================
   MAIN
===================================== */

async function run() {

    if (running) return;

    running = true;

    const button = $(
        "dreamliteUnetArchitectureRun"
    );

    if (button) {
        button.disabled = true;
    }

    const box = $(
        "dreamliteUnetArchitectureLog"
    );

    if (box) {
        box.textContent = "";
    }

    try {

        const runtime =
            window.DreamLiteLocal?.runtime;

        assert(
            runtime &&
            runtime.status === "ready",
            "请先连接 DreamLite Local Runtime"
        );

        assert(
            runtime.device,
            "Runtime GPU Device 不存在"
        );

        log("PASS | 复用现有 Runtime");

        log("PASS | 复用现有 GPU Device");

        log("PASS | 复用现有 IndexedDB");

        const config =
            await readJSON(
                runtime,
                CONFIG_PATH
            );

        validateConfig(config);

        log("PASS | 真实 UNet config.json");

        const model =
            await runtime.readHeader(
                MODEL_PATH
            );

        assert(
            model &&
            model.header,
            "UNet Safetensors Header 无效"
        );

        assert(
            model.tensorCount === 1075,
            "UNet Tensor 数量异常：" +
            model.tensorCount
        );

        log(
            "PASS | Safetensors Header | " +
            model.tensorCount
        );

        const report =
            buildReport(config, model);

        renderSummary(report);

        report.success =
            report.configMatchesWeights;

        report.gpuForwardExecuted = false;

        report.imageGenerationReady = false;

        window.DreamLiteUNetArchitectureResult =
            report;

        if (!report.configMatchesWeights) {

            throw new Error(
                "配置与权重映射存在异常，请查看日志"
            );
        }

        log("PASS | UNet Architecture Mapping");

        log(
            "NEXT | 根据真实 Shape 编写 GPU 前向"
        );

        return report;

    } catch (error) {

        log(
            "FAIL | " +
            (error.message || String(error))
        );

        console.error(error);

        window.DreamLiteUNetArchitectureResult = {
            success: false,
            gpuForwardExecuted: false,
            imageGenerationReady: false,
            error: error.message || String(error)
        };

        return window.DreamLiteUNetArchitectureResult;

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

    if ($("dreamliteUnetArchitectureCard")) {
        return true;
    }

    const target = $("tab-image");

    if (!target) return false;

    const card =
        document.createElement("section");

    card.className = "card";

    card.id =
        "dreamliteUnetArchitectureCard";

    card.innerHTML = `
        <h3 style="color:#a7f3d0">
            DreamLite UNet · 真实架构映射
        </h3>

        <p class="hint">
            使用已经导入的 UNet 配置和权重。
            检查 Down / Mid / Up Block、
            Tensor Shape 和数据偏移。
            不重新导入模型。
        </p>

        <button
            id="dreamliteUnetArchitectureRun"
            type="button">
            执行 UNet 真实架构映射
        </button>

        <pre
            id="dreamliteUnetArchitectureLog"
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
                line-height:1.55;
            ">等待执行……</pre>
    `;

    target.appendChild(card);

    $("dreamliteUnetArchitectureRun")
        .addEventListener("click", run);

    return true;
}

/* =====================================
   BOOT
===================================== */

function boot() {

    if (installCard()) return;

    const observer =
        new MutationObserver(() => {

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

window.DreamLiteUNetArchitecture = {
    version: VERSION,
    run
};

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        boot,
        { once: true }
    );

} else {

    boot();
}

})();
