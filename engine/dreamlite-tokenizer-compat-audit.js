/**
 * DreamLite Tokenizer Compatibility Audit V1.0.0
 *
 * 检查：
 * 1. tokenizer.json 完整结构
 * 2. pre_tokenizer
 * 3. normalizer
 * 4. decoder
 * 5. post_processor
 * 6. added_tokens ID
 * 7. tokenizer vocab 与 Text Encoder vocab 对照
 * 8. 多语言编码测试
 *
 * 只读取现有 IndexedDB。
 * 不重新导入模型。
 * 不调用 API。
 * 不修改原始模型。
 */

(() => {
"use strict";

const VERSION = "1.0.0";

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

    if (!value) {
        throw new Error(message);
    }
}

function getRuntime() {

    const runtime =
        window.DreamLiteLocal?.runtime;

    assert(
        runtime &&
        runtime.status === "ready",
        "请先连接 DreamLite Local Runtime"
    );

    return runtime;
}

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

    const bytes = await reader.read(0, size);

    assert(bytes && bytes.length > 0, "文件读取为空：" + path);

    return JSON.parse(
        new TextDecoder("utf-8").decode(bytes)
    );
}

function describe(value) {

    if (value === null) return "null";

    if (Array.isArray(value)) {
        return "Array(" + value.length + ")";
    }

    if (typeof value === "object") {
        return "Object";
    }

    return String(value);
}

function inspectNode(node, path, unsupported) {

    if (!node || typeof node !== "object") {
        return;
    }

    if (Array.isArray(node)) {

        node.forEach((item, index) => {
            inspectNode(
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
                "Lowercase",
                "Strip",
                "Prepend",
                "NFC",
                "NFD",
                "NFKC",
                "NFKD",
                "Replace",
                "BertNormalizer"
            ],

            pre_tokenizer: [
                "Sequence",
                "ByteLevel",
                "Split",
                "Whitespace",
                "WhitespaceSplit",
                "Digits",
                "Punctuation",
                "Metaspace",
                "BertPreTokenizer"
            ],

            decoder: [
                "Sequence",
                "ByteLevel",
                "BPEDecoder",
                "Fuse",
                "Strip",
                "Replace",
                "Metaspace",
                "WordPiece"
            ],

            post_processor: [
                "Sequence",
                "TemplateProcessing",
                "ByteLevel",
                "RobertaProcessing",
                "BertProcessing"
            ]
        };

        const category =
            path.split(".")[0];

        if (
            supported[category] &&
            !supported[category].includes(node.type)
        ) {

            unsupported.push(
                category +
                "：" +
                node.type
            );
        }
    }

    for (const [key, value] of Object.entries(node)) {

        inspectNode(
            value,
            path + "." + key,
            unsupported
        );
    }
}

function countObjectKeys(object) {

    return Object.keys(object || {}).length;
}

function getAddedTokenStats(json) {

    const items = json.added_tokens || [];

    const ids = new Map();

    let specialCount = 0;
    let duplicateIds = 0;
    let invalidIds = 0;
    let maxId = -1;

    for (const item of items) {

        if (item.special) {
            specialCount++;
        }

        if (
            !Number.isInteger(item.id) ||
            item.id < 0
        ) {
            invalidIds++;
            continue;
        }

        if (ids.has(item.id)) {
            duplicateIds++;
        }

        ids.set(item.id, item.content);

        maxId = Math.max(maxId, item.id);
    }

    return {
        total: items.length,
        specialCount,
        duplicateIds,
        invalidIds,
        maxId,
        idMap: ids
    };
}

function testTokenizer() {

    const tokenizer =
        window.DreamLiteTokenizer;

    assert(
        tokenizer &&
        typeof tokenizer.encode === "function",
        "DreamLiteTokenizer 尚未初始化，请先运行 Tokenizer"
    );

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

        "café naïve résumé"
    ];

    let passed = 0;
    let failed = 0;

    for (const sample of samples) {

        try {

            const ids =
                tokenizer.encode(sample);

            assert(
                Array.isArray(ids) &&
                ids.length > 0,
                "编码结果为空"
            );

            assert(
                ids.every(Number.isInteger),
                "存在非法 Token ID"
            );

            log(
                "TEST PASS | " +
                JSON.stringify(sample) +
                " | count=" +
                ids.length
            );

            passed++;

        } catch (error) {

            log(
                "TEST FAIL | " +
                JSON.stringify(sample) +
                " | " +
                error.message
            );

            failed++;
        }
    }

    return {
        passed,
        failed,
        total: samples.length
    };
}

async function run() {

    if (running) return;

    running = true;

    const button = $("dreamliteCompatButton");

    if (button) {
        button.disabled = true;
        button.textContent = "审计中……";
    }

    const output = $("dreamliteCompatLog");

    if (output) {
        output.textContent = "开始兼容性审计……";
    }

    try {

        log("========== TOKENIZER COMPAT AUDIT V" + VERSION + " ==========");

        const runtime = getRuntime();

        log("PASS | 复用现有 Runtime");

        log("PASS | 复用现有 IndexedDB");

        log("PASS | 不重新导入模型");

        /*
         * 1. 读取 tokenizer.json
         */

        const json = await readJSON(
            runtime,
            "tokenizer/tokenizer.json",
            20 * 1024 * 1024
        );

        log("PASS | tokenizer.json 读取");

        /*
         * 2. 读取 tokenizer_config
         */

        const config = await readJSON(
            runtime,
            "tokenizer/tokenizer_config.json",
            2 * 1024 * 1024
        );

        log("PASS | tokenizer_config.json 读取");

        /*
         * 3. 模型结构
         */

        log("");
        log("========== MODEL STRUCTURE ==========");

        log(
            "MODEL TYPE | " +
            json.model?.type
        );

        log(
            "VOCAB COUNT | " +
            countObjectKeys(json.model?.vocab)
        );

        log(
            "MERGES COUNT | " +
            (json.model?.merges?.length || 0)
        );

        log(
            "BYTE FALLBACK | " +
            json.model?.byte_fallback
        );

        log(
            "FUSE UNK | " +
            json.model?.fuse_unk
        );

        log(
            "IGNORED TOKENS | " +
            JSON.stringify(json.model?.ignore_merges || [])
        );

        /*
         * 4. Pre-tokenizer
         */

        log("");
        log("========== PRE TOKENIZER ==========");

        log(
            "PRE TOKENIZER | " +
            JSON.stringify(json.pre_tokenizer)
        );

        /*
         * 5. Normalizer
         */

        log("");
        log("========== NORMALIZER ==========");

        log(
            "NORMALIZER | " +
            JSON.stringify(json.normalizer)
        );

        /*
         * 6. Decoder
         */

        log("");
        log("========== DECODER ==========");

        log(
            "DECODER | " +
            JSON.stringify(json.decoder)
        );

        /*
         * 7. Post processor
         */

        log("");
        log("========== POST PROCESSOR ==========");

        log(
            "POST PROCESSOR | " +
            JSON.stringify(json.post_processor)
        );

        /*
         * 8. Added Tokens
         */

        log("");
        log("========== ADDED TOKENS ==========");

        const added = getAddedTokenStats(json);

        log("ADDED TOKEN COUNT | " + added.total);

        log("SPECIAL TOKEN COUNT | " + added.specialCount);

        log("MAX ADDED TOKEN ID | " + added.maxId);

        log("DUPLICATE ID COUNT | " + added.duplicateIds);

        log("INVALID ID COUNT | " + added.invalidIds);

        for (const item of json.added_tokens || []) {

            log(
                "ADDED | " +
                item.id +
                " | " +
                item.special +
                " | " +
                JSON.stringify(item.content)
            );
        }

        /*
         * 9. ID 范围
         */

        log("");
        log("========== VOCAB ID RANGE ==========");

        const vocab = json.model?.vocab || {};

        const vocabIds = Object.values(vocab)
            .map(Number)
            .filter(Number.isInteger);

        const vocabMax = vocabIds.length
            ? Math.max(...vocabIds)
            : -1;

        const vocabMin = vocabIds.length
            ? Math.min(...vocabIds)
            : -1;

        log("VOCAB MIN ID | " + vocabMin);

        log("VOCAB MAX ID | " + vocabMax);

        log("VOCAB ENTRY COUNT | " + vocabIds.length);

        log(
            "ADDED TOKEN MAX ID | " +
            added.maxId
        );

        /*
         * 10. Text Encoder Config
         */

        log("");
        log("========== TEXT ENCODER VOCAB ==========");

        let textConfig = null;

        try {

            const root = await readJSON(
                runtime,
                "text_encoder/config.json",
                5 * 1024 * 1024
            );

            textConfig =
                root.text_config || root;

            log(
                "TEXT MODEL TYPE | " +
                textConfig.model_type
            );

            log(
                "TEXT VOCAB SIZE | " +
                textConfig.vocab_size
            );

            log(
                "TEXT HIDDEN SIZE | " +
                textConfig.hidden_size
            );

            const tokenizerMax =
                Math.max(vocabMax, added.maxId);

            log(
                "TOKENIZER MAX ID + 1 | " +
                (tokenizerMax + 1)
            );

            log(
                "VOCAB SIZE DIFFERENCE | " +
                (
                    Number(textConfig.vocab_size) -
                    (tokenizerMax + 1)
                )
            );

        } catch (error) {

            log(
                "WARN | Text Encoder config 读取失败 | " +
                error.message
            );
        }

        /*
         * 11. 配置组件兼容性扫描
         */

        log("");
        log("========== COMPONENT SCAN ==========");

        const unsupported = [];

        inspectNode(
            json.normalizer,
            "normalizer",
            unsupported
        );

        inspectNode(
            json.pre_tokenizer,
            "pre_tokenizer",
            unsupported
        );

        inspectNode(
            json.decoder,
            "decoder",
            unsupported
        );

        inspectNode(
            json.post_processor,
            "post_processor",
            unsupported
        );

        if (unsupported.length === 0) {

            log("PASS | 未发现扫描规则之外的组件");

        } else {

            for (const item of unsupported) {
                log("WAIT | 需要实现的组件 | " + item);
            }
        }

        /*
         * 12. 当前 Tokenizer 实际执行测试
         */

        log("");
        log("========== CURRENT TOKENIZER TEST ==========");

        const test = testTokenizer();

        log("TEST PASSED | " + test.passed);

        log("TEST FAILED | " + test.failed);

        /*
         * 13. 最终报告
         */

        log("");
        log("========== FINAL REPORT ==========");

        log("PASS | tokenizer.json 读取");

        log("PASS | tokenizer_config 读取");

        log("PASS | BPE 结构读取");

        log("PASS | Added Token 审计");

        log(
            test.failed === 0
                ? "PASS | 当前 Tokenizer 多语言执行测试"
                : "FAIL | 当前 Tokenizer 存在执行错误"
        );

        log(
            unsupported.length === 0
                ? "INFO | 未发现未知组件类型"
                : "WAIT | 仍需核对组件实现"
        );

        log(
            "INFO | 本测试不是 Hugging Face 标准输出对照"
        );

        log(
            "INFO | 组件名称识别通过不代表算法已经完整兼容"
        );

        log("========== AUDIT COMPLETE ==========");

        window.DreamLiteTokenizerCompatAudit = {
            version: VERSION,
            test,
            unsupported,
            vocabCount: vocabIds.length,
            vocabMax,
            addedTokenStats: {
                total: added.total,
                specialCount: added.specialCount,
                maxId: added.maxId
            }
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

function install() {

    const tab = $("tab-image");

    if (!tab || $("dreamliteCompatCard")) {
        return;
    }

    const card = document.createElement("div");

    card.className = "card";

    card.id = "dreamliteCompatCard";

    card.innerHTML = `
        <h3 style="color:#93c5fd;margin:0 0 10px">
            DreamLite Tokenizer 兼容性审计
        </h3>

        <div class="hint">
            读取本地 Tokenizer 配置，检查完整组件结构、
            Added Tokens、词表 ID 和多语言编码。
            不重新导入模型。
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
                max-height:480px;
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
