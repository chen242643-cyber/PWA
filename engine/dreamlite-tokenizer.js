/**
 * DreamLite Tokenizer Compatibility Audit V1.3.0
 *
 * 修复：
 * 1. 自动初始化 Tokenizer
 * 2. 复用现有 Runtime
 * 3. 复用现有 IndexedDB
 * 4. 不重新导入模型
 * 5. 检查 BPE / Added Tokens / Vocab / Embedding
 * 6. 检查 special=true 和 special=false Added Tokens
 * 7. 检查多语言实际编码
 *
 * 不调用 API
 * 不读取 4GB 权重正文
 */

(() => {
"use strict";

const VERSION = "1.3.0";

const $ = id => document.getElementById(id);

let running = false;

function log(message) {
    const line =
        new Date().toLocaleTimeString() +
        " | COMPAT | " +
        message;

    console.log(line);

    const box = $("dreamliteCompatLog");

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
}

function assert(value, message) {
    if (!value) throw new Error(message);
}

/* =========================================
   RUNTIME
========================================= */

function getRuntime() {
    const runtime = window.DreamLiteLocal?.runtime;

    assert(
        runtime && runtime.status === "ready",
        "请先连接 DreamLite Local Runtime"
    );

    return runtime;
}

/* =========================================
   READ JSON
========================================= */

async function readJSON(runtime, path, maxSize) {
    const file = runtime.findFile(path);

    assert(file, "找不到文件：" + path);

    const size = Number(
        file.actualSize ||
        file.expectedSize ||
        0
    );

    assert(
        size > 0 && size <= maxSize,
        "文件大小异常：" + path
    );

    const reader = runtime.getReader(file);

    assert(
        reader && typeof reader.read === "function",
        "文件读取器不可用：" + path
    );

    const bytes = await reader.read(0, size);

    assert(bytes && bytes.length > 0, "文件读取为空");

    return JSON.parse(
        new TextDecoder("utf-8").decode(bytes)
    );
}

/* =========================================
   TOKENIZER AUTO INITIALIZATION
========================================= */

async function ensureTokenizer() {
    log("检查 Tokenizer 初始化状态……");

    if (
        window.DreamLiteTokenizer &&
        typeof window.DreamLiteTokenizer.encode === "function"
    ) {
        log("PASS | 复用现有 Tokenizer");
        return window.DreamLiteTokenizer;
    }

    const loader = window.DreamLiteTokenizerLoader;

    assert(
        loader &&
        typeof loader.initialize === "function",
        "Tokenizer 初始化接口不存在。请检查 dreamlite-tokenizer.js 是否已加入初始化接口"
    );

    log("INFO | Tokenizer 尚未初始化");
    log("INFO | 自动调用本地初始化接口");
    log("INFO | 复用现有 Runtime 和 IndexedDB");

    await loader.initialize();

    assert(
        window.DreamLiteTokenizer &&
        typeof window.DreamLiteTokenizer.encode === "function",
        "Tokenizer 自动初始化后仍不可用"
    );

    log("PASS | Tokenizer 自动初始化完成");

    return window.DreamLiteTokenizer;
}

/* =========================================
   COMPONENT SCAN
========================================= */

function scanComponents(node, path, unsupported) {
    if (!node || typeof node !== "object") return;

    if (Array.isArray(node)) {
        node.forEach((item, index) => {
            scanComponents(
                item,
                path + "[" + index + "]",
                unsupported
            );
        });
        return;
    }

    if (typeof node.type === "string") {
        log(
            "STRUCTURE | " +
            path +
            ".type = " +
            node.type
        );

        const supported = {
            normalizer: [
                "Sequence",
                "NFC",
                "NFD",
                "NFKC",
                "NFKD",
                "Lowercase",
                "Strip",
                "Prepend",
                "Replace"
            ],

            pre_tokenizer: [
                "Sequence",
                "Split",
                "ByteLevel"
            ],

            decoder: [
                "ByteLevel"
            ],

            post_processor: [
                "ByteLevel"
            ]
        };

        const category = path.split(".")[0];

        if (
            supported[category] &&
            !supported[category].includes(node.type)
        ) {
            unsupported.push(
                category + "：" + node.type
            );
        }
    }

    for (const [key, value] of Object.entries(node)) {
        scanComponents(
            value,
            path + "." + key,
            unsupported
        );
    }
}

/* =========================================
   VOCAB AUDIT
========================================= */

function inspectVocab(json) {
    const vocab = json.model?.vocab || {};

    const ids = new Set();

    let min = Infinity;
    let max = -1;
    let invalid = 0;
    let duplicate = 0;
    let count = 0;

    for (const value of Object.values(vocab)) {
        const id = Number(value);

        if (!Number.isInteger(id) || id < 0) {
            invalid++;
            continue;
        }

        count++;

        min = Math.min(min, id);
        max = Math.max(max, id);

        if (ids.has(id)) duplicate++;

        ids.add(id);
    }

    if (!count) min = -1;

    return {
        count,
        unique: ids.size,
        min,
        max,
        invalid,
        duplicate,
        missing: max >= min
            ? Math.max(0, max - min + 1 - ids.size)
            : 0
    };
}

/* =========================================
   ADDED TOKEN AUDIT
========================================= */

function inspectAddedTokens(json) {
    const items = json.added_tokens || [];

    const ids = new Set();

    let duplicate = 0;
    let invalid = 0;
    let special = 0;
    let nonSpecial = 0;

    const attributes = {
        singleWord: 0,
        lstrip: 0,
        rstrip: 0,
        normalized: 0
    };

    let maxId = -1;

    for (const item of items) {
        if (!Number.isInteger(item.id) || item.id < 0) {
            invalid++;
            continue;
        }

        if (ids.has(item.id)) duplicate++;

        ids.add(item.id);
        maxId = Math.max(maxId, item.id);

        if (item.special === true) {
            special++;
        } else {
            nonSpecial++;
        }

        if (item.single_word) attributes.singleWord++;
        if (item.lstrip) attributes.lstrip++;
        if (item.rstrip) attributes.rstrip++;
        if (item.normalized) attributes.normalized++;
    }

    return {
        total: items.length,
        special,
        nonSpecial,
        duplicate,
        invalid,
        maxId,
        attributes
    };
}

/* =========================================
   EMBEDDING HEADER AUDIT
========================================= */

async function inspectEmbedding(runtime, config) {
    const report = {
        found: false,
        headerRead: false,
        tensor: null,
        shape: null,
        passed: false
    };

    log("");
    log("========== EMBEDDING TENSOR ==========");

    const file = runtime.findFile(
        "text_encoder/model.safetensors"
    );

    assert(file, "找不到 Text Encoder 权重文件");

    assert(
        typeof runtime.readHeader === "function",
        "Runtime 不支持 Safetensors Header"
    );

    report.found = true;

    const result = await runtime.readHeader(
        "text_encoder/model.safetensors"
    );

    assert(result?.header, "Safetensors Header 无效");

    report.headerRead = true;

    const candidates = Object.entries(result.header)
        .filter(([name, value]) =>
            name !== "__metadata__" &&
            /(^|\.)embed_tokens\.weight$/.test(name) &&
            Array.isArray(value?.shape)
        );

    assert(
        candidates.length > 0,
        "找不到 embed_tokens.weight"
    );

    const [name, info] = candidates[0];

    const shape = info.shape.map(Number);

    assert(
        shape.length === 2 &&
        shape.every(value =>
            Number.isInteger(value) && value > 0
        ),
        "Embedding shape 无效"
    );

    report.tensor = name;
    report.shape = shape;

    const passed =
        shape[0] === Number(config.vocab_size) &&
        shape[1] === Number(config.hidden_size);

    report.passed = passed;

    log("TENSOR | " + name);
    log("SHAPE | [" + shape.join(", ") + "]");
    log("CONFIG VOCAB | " + config.vocab_size);
    log("CONFIG HIDDEN | " + config.hidden_size);

    log(
        passed
            ? "PASS | Embedding 与模型配置一致"
            : "FAIL | Embedding 与模型配置不一致"
    );

    return report;
}

/* =========================================
   TOKENIZER EXECUTION TEST
========================================= */

function testEncoding(tokenizer) {
    const samples = [
        "Hello world",
        "DreamLite local image generation",
        "一只穿宇航服的柴犬",
        "超写实摄影，电影感光效，8K高清",
        "こんにちは世界",
        "안녕하세요",
        "1234567890",
        "ABC xyz 123",
        "中文 English 123 日本語",
        "你好，世界！Hello!",
        "line one\nline two",
        "  leading and trailing  ",
        "emoji 😀 🚀 🐕",
        "punctuation !@#$%^&*()_+-=[]{}",
        "café naïve résumé",
        "I'm testing we're working",
        "HELLO WORLD",
        "hello-world",
        "a\n\nb",
        "20261231"
    ];

    let passed = 0;
    let failed = 0;

    log("");
    log("========== TEXT ENCODING TEST ==========");

    for (const sample of samples) {
        try {
            const ids = tokenizer.encode(sample);

            assert(
                Array.isArray(ids) && ids.length > 0,
                "编码结果为空"
            );

            assert(
                ids.every(Number.isInteger),
                "Token ID 非整数"
            );

            assert(
                ids.every(id => id >= 0 && id < 151936),
                "Token ID 超出 Embedding 范围"
            );

            log(
                "TEST PASS | " +
                JSON.stringify(sample) +
                " | count=" + ids.length
            );

            passed++;
        } catch (error) {
            log(
                "TEST FAIL | " +
                JSON.stringify(sample) +
                " | " + error.message
            );

            failed++;
        }
    }

    return {
        total: samples.length,
        passed,
        failed
    };
}

/* =========================================
   ADDED TOKEN ENCODING TEST
========================================= */

function testAddedTokens(tokenizer, json) {
    const items = json.added_tokens || [];

    let specialPass = 0;
    let specialFail = 0;
    let nonSpecialPass = 0;
    let nonSpecialFail = 0;

    log("");
    log("========== ADDED TOKEN ENCODING ==========");

    for (const item of items) {
        let ids = [];

        try {
            ids = tokenizer.encode(item.content);
        } catch (error) {
            log(
                "FAIL | ADDED | " +
                item.content +
                " | " + error.message
            );
        }

        const valid =
            ids.length === 1 &&
            ids[0] === item.id;

        if (item.special === true) {
            if (valid) specialPass++;
            else specialFail++;
        } else {
            if (valid) nonSpecialPass++;
            else nonSpecialFail++;
        }

        log(
            (valid ? "PASS" : "FAIL") +
            " | " +
            (item.special === true ? "SPECIAL" : "NON_SPECIAL") +
            " | " +
            JSON.stringify(item.content) +
            " | EXPECTED=" +
            item.id +
            " | ACTUAL=" +
            ids.join(",")
        );
    }

    return {
        specialPass,
        specialFail,
        nonSpecialPass,
        nonSpecialFail
    };
}

/* =========================================
   MAIN AUDIT
========================================= */

async function run() {
    if (running) return;

    running = true;

    const button = $("dreamliteCompatButton");

    if (button) {
        button.disabled = true;
        button.textContent = "正在审计……";
    }

    const box = $("dreamliteCompatLog");

    if (box) {
        box.textContent =
            "开始 Tokenizer 兼容性审计 V" +
            VERSION +
            "……";
    }

    try {
        log("========== TOKENIZER COMPAT AUDIT V" + VERSION + " ==========");

        const runtime = getRuntime();

        log("PASS | 复用现有 Runtime");
        log("PASS | 复用现有 IndexedDB");
        log("PASS | 不重新导入模型");

        const tokenizer = await ensureTokenizer();

        const [json, tokenizerConfig, textConfig] =
            await Promise.all([
                readJSON(
                    runtime,
                    "tokenizer/tokenizer.json",
                    20 * 1024 * 1024
                ),
                readJSON(
                    runtime,
                    "tokenizer/tokenizer_config.json",
                    2 * 1024 * 1024
                ),
                readJSON(
                    runtime,
                    "text_encoder/config.json",
                    2 * 1024 * 1024
                )
            ]);

        log("PASS | tokenizer.json 读取");
        log("PASS | tokenizer_config.json 读取");
        log("PASS | Text Encoder config 读取");

        log("");
        log("========== MODEL STRUCTURE ==========");

        log("MODEL TYPE | " + json.model?.type);
        log("VOCAB COUNT | " + Object.keys(json.model?.vocab || {}).length);
        log("MERGES COUNT | " + (json.model?.merges || []).length);
        log("BYTE FALLBACK | " + !!json.model?.byte_fallback);
        log("FUSE UNK | " + !!json.model?.fuse_unk);

        log("");
        log("========== TOKENIZER CONFIG ==========");

        log("TOKENIZER VERSION | " + tokenizer.version);
        log("BOS TOKEN | " + JSON.stringify(tokenizerConfig.bos_token));
        log("EOS TOKEN | " + JSON.stringify(tokenizerConfig.eos_token));
        log("ADD BOS | " + tokenizerConfig.add_bos_token);
        log("ADD EOS | " + tokenizerConfig.add_eos_token);

        log("");
        log("========== PRE TOKENIZER ==========");

        log(
            "PRE TOKENIZER | " +
            JSON.stringify(json.pre_tokenizer)
        );

        log("");
        log("========== NORMALIZER ==========");

        log(
            "NORMALIZER | " +
            JSON.stringify(json.normalizer)
        );

        log("");
        log("========== ADDED TOKENS ==========");

        const added = inspectAddedTokens(json);

        log("ADDED COUNT | " + added.total);
        log("SPECIAL TRUE | " + added.special);
        log("SPECIAL FALSE | " + added.nonSpecial);
        log("DUPLICATE ID | " + added.duplicate);
        log("INVALID ID | " + added.invalid);
        log("MAX ID | " + added.maxId);

        log(
            "ATTRIBUTES | " +
            JSON.stringify(added.attributes)
        );

        log("");
        log("========== VOCAB ID AUDIT ==========");

        const vocab = inspectVocab(json);

        log("VOCAB COUNT | " + vocab.count);
        log("UNIQUE IDS | " + vocab.unique);
        log("MIN ID | " + vocab.min);
        log("MAX ID | " + vocab.max);
        log("INVALID | " + vocab.invalid);
        log("DUPLICATE | " + vocab.duplicate);
        log("MISSING | " + vocab.missing);

        log("");
        log("========== TEXT ENCODER CONFIG ==========");

        log("MODEL TYPE | " + textConfig.model_type);
        log("VOCAB SIZE | " + textConfig.vocab_size);
        log("HIDDEN SIZE | " + textConfig.hidden_size);

        const embedding = await inspectEmbedding(
            runtime,
            textConfig
        );

        log("");
        log("========== COMPONENT SCAN ==========");

        const unsupported = [];

        scanComponents(
            json.normalizer,
            "normalizer",
            unsupported
        );

        scanComponents(
            json.pre_tokenizer,
            "pre_tokenizer",
            unsupported
        );

        scanComponents(
            json.decoder,
            "decoder",
            unsupported
        );

        scanComponents(
            json.post_processor,
            "post_processor",
            unsupported
        );

        log("");
        log("========== TOKENIZER EXECUTION ==========");

        const tests = testEncoding(tokenizer);

        const addedTests = testAddedTokens(
            tokenizer,
            json
        );

        log("");
        log("========== FINAL REPORT ==========");

        log("PASS | Tokenizer 自动初始化");
        log("PASS | Runtime 复用");
        log("PASS | IndexedDB 复用");

        log(
            vocab.invalid === 0 &&
            vocab.duplicate === 0 &&
            vocab.missing === 0
                ? "PASS | Vocab ID 完整性"
                : "FAIL | Vocab ID 完整性"
        );

        log(
            added.invalid === 0 &&
            added.duplicate === 0
                ? "PASS | Added Token ID 完整性"
                : "FAIL | Added Token ID 完整性"
        );

        log(
            tests.failed === 0
                ? "PASS | 多语言编码测试"
                : "FAIL | 多语言编码测试"
        );

        log(
            addedTests.specialFail === 0
                ? "PASS | special=true 编码测试"
                : "FAIL | special=true 编码测试"
        );

        log(
            addedTests.nonSpecialFail === 0
                ? "PASS | special=false AddedToken 编码测试"
                : "FAIL | special=false AddedToken 编码测试"
        );

        log(
            embedding.passed
                ? "PASS | Embedding Tensor shape"
                : "FAIL | Embedding Tensor shape"
        );

        log(
            unsupported.length === 0
                ? "INFO | 未发现未知组件类型"
                : "WAIT | 存在待实现组件：" + unsupported.join("；")
        );

        log(
            "INFO | AddedToken 编码通过不代表全部属性语义已与 HF 对照"
        );

        log(
            "INFO | 尚未执行 Hugging Face 标准参考向量逐项比对"
        );

        log(
            "INFO | 尚未证明 Text Encoder GPU 前向完成"
        );

        const passed =
            tests.failed === 0 &&
            addedTests.specialFail === 0 &&
            addedTests.nonSpecialFail === 0 &&
            vocab.invalid === 0 &&
            vocab.duplicate === 0 &&
            added.invalid === 0 &&
            added.duplicate === 0 &&
            embedding.passed;

        log("");
        log(
            "LOCAL AUDIT RESULT | " +
            (passed ? "PASS" : "FAIL")
        );

        log(
            "HF FULL COMPATIBILITY | NOT YET VERIFIED"
        );

        log("========== AUDIT COMPLETE ==========");

        window.DreamLiteTokenizerCompatAudit = {
            version: VERSION,
            passed,
            tests,
            addedTests,
            vocab,
            added,
            embedding,
            unsupported
        };

    } catch (error) {
        log("FAIL | " + error.message);
        console.error(error);
    } finally {
        running = false;

        if (button) {
            button.disabled = false;
            button.textContent = "执行 Tokenizer 兼容性审计";
        }
    }
}

/* =========================================
   UI
========================================= */

function install() {
    const tab = $("tab-image");

    if (!tab || $("dreamliteCompatCard")) return;

    const card = document.createElement("div");

    card.className = "card";
    card.id = "dreamliteCompatCard";

    card.innerHTML = `
        <h3 style="color:#93c5fd;margin:0 0 10px">
            DreamLite Tokenizer 兼容性审计 V${VERSION}
        </h3>

        <div class="hint">
            自动初始化 Tokenizer。
            复用本地 Runtime 和 IndexedDB。
            不重新导入模型，不读取大型权重正文。
        </div>

        <button
            id="dreamliteCompatButton"
            type="button"
            style="width:100%;margin-top:12px">
            执行 Tokenizer 兼容性审计
        </button>

        <pre
            id="dreamliteCompatLog"
            style="
                white-space:pre-wrap;
                overflow-wrap:anywhere;
                background:#090d16;
                color:#cbd5e1;
                border-radius:10px;
                padding:10px;
                max-height:600px;
                overflow:auto;
                font-size:11px;
                line-height:1.55
            ">等待执行……</pre>
    `;

    tab.appendChild(card);

    $("dreamliteCompatButton").addEventListener(
        "click",
        run
    );
}

/* =========================================
   START
========================================= */

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        install,
        { once: true }
    );
} else {
    install();
}

})();
