/**
 * DreamLite Tokenizer Compatibility Audit V1.2.0
 *
 * 修复：
 * 1. Special Token 只统计 special:true
 * 2. 单独验证 Special Token 的实际编码 ID
 * 3. 读取 Text Encoder Safetensors Header
 * 4. 检查真实 Embedding Tensor shape
 *
 * 只读取现有 IndexedDB。
 * 不重新导入模型。
 * 不读取 4GB 权重正文。
 * 不调用 API。
 * 不修改原始模型。
 */

(() => {
"use strict";

const VERSION = "1.2.0";

const $ = id => document.getElementById(id);

let running = false;


/* =====================================================
   LOG
===================================================== */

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


/* =====================================================
   ASSERT
===================================================== */

function assert(value, message) {

    if (!value) {
        throw new Error(message);
    }
}


/* =====================================================
   RUNTIME
===================================================== */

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


/* =====================================================
   READ JSON
===================================================== */

async function readJSON(runtime, path, maxSize) {

    const file = runtime.findFile(path);

    assert(
        file,
        "找不到文件：" + path
    );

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
        reader &&
        typeof reader.read === "function",
        "文件读取器不可用：" + path
    );

    const bytes = await reader.read(0, size);

    assert(
        bytes && bytes.length > 0,
        "文件读取为空：" + path
    );

    return JSON.parse(
        new TextDecoder("utf-8").decode(bytes)
    );
}


/* =====================================================
   COMPONENT SCAN
===================================================== */

function inspectNode(node, path, unsupported) {

    if (!node || typeof node !== "object") {
        return;
    }

    if (Array.isArray(node)) {

        for (let i = 0; i < node.length; i++) {

            inspectNode(
                node[i],
                path + "[" + i + "]",
                unsupported
            );
        }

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
                category + "：" + node.type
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


/* =====================================================
   ADDED TOKENS
===================================================== */

function getAddedTokenStats(json) {

    const items = json.added_tokens || [];

    const ids = new Map();

    let specialCount = 0;
    let duplicateIds = 0;
    let invalidIds = 0;
    let maxId = -1;

    for (const item of items) {

        if (item.special === true) {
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

        if (item.id > maxId) {
            maxId = item.id;
        }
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


/* =====================================================
   VOCAB ID RANGE
   Safari-safe
===================================================== */

function inspectVocabIds(json) {

    const vocab =
        json.model?.vocab || {};

    let count = 0;
    let min = Infinity;
    let max = -1;
    let invalid = 0;

    const seen = new Set();

    let duplicate = 0;

    for (const value of Object.values(vocab)) {

        const id = Number(value);

        if (
            !Number.isInteger(id) ||
            id < 0
        ) {

            invalid++;

            continue;
        }

        count++;

        if (id < min) {
            min = id;
        }

        if (id > max) {
            max = id;
        }

        if (seen.has(id)) {
            duplicate++;
        }

        seen.add(id);
    }

    if (count === 0) {
        min = -1;
    }

    let missing = 0;

    if (count > 0 && max >= min) {

        const expected = max - min + 1;

        missing = Math.max(
            0,
            expected - seen.size
        );
    }

    return {

        count,

        min,

        max,

        invalid,

        duplicate,

        missing,

        uniqueCount: seen.size
    };
}


/* =====================================================
   TOKENIZER TEST
===================================================== */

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


/* =====================================================
   EMBEDDING HEADER AUDIT
   只读取 Safetensors Header
===================================================== */

async function inspectEmbedding(runtime, textConfig, tokenizerMaxId) {

    const report = {

        fileFound: false,

        headerRead: false,

        tensorFound: false,

        shape: null,

        rows: null,

        columns: null,

        configVocabSize: Number(
            textConfig?.vocab_size || 0
        ),

        configHiddenSize: Number(
            textConfig?.hidden_size || 0
        ),

        rowDifference: null,

        passed: false,

        error: null
    };

    log("");
    log("========== EMBEDDING TENSOR SHAPE ==========");

    try {

        const embeddingFile = runtime.findFile(
            "text_encoder/model.safetensors"
        );

        assert(
            embeddingFile,
            "找不到 text_encoder/model.safetensors"
        );

        report.fileFound = true;

        log(
            "PASS | Text Encoder Safetensors 文件定位"
        );

        assert(
            typeof runtime.readHeader === "function",
            "Runtime 不支持 Safetensors Header 读取"
        );

        const headerResult = await runtime.readHeader(
            "text_encoder/model.safetensors"
        );

        assert(
            headerResult &&
            headerResult.header,
            "Safetensors Header 结构异常"
        );

        report.headerRead = true;

        log(
            "PASS | Safetensors Header 读取（未读取权重正文）"
        );

        const candidates = Object.entries(
            headerResult.header
        ).filter(([name, info]) => {

            return (
                name !== "__metadata__" &&
                /(^|\.)embed_tokens\.weight$/.test(name) &&
                info &&
                Array.isArray(info.shape)
            );

        });

        assert(
            candidates.length > 0,
            "Header 中找不到 embed_tokens.weight"
        );

        const [tensorName, tensorInfo] =
            candidates[0];

        const shape =
            tensorInfo.shape.map(Number);

        assert(
            shape.length === 2 &&
            shape.every(Number.isInteger) &&
            shape.every(value => value > 0),
            "Embedding Tensor shape 无效"
        );

        report.tensorFound = true;

        report.tensorName = tensorName;

        report.shape = shape;

        report.rows = shape[0];

        report.columns = shape[1];

        report.rowDifference =
            shape[0] - report.configVocabSize;

        log(
            "PASS | EMBEDDING TENSOR | " +
            tensorName
        );

        log(
            "EMBEDDING SHAPE | [" +
            shape.join(", ") +
            "]"
        );

        log(
            "CONFIG VOCAB SIZE | " +
            report.configVocabSize
        );

        log(
            "EMBEDDING ROWS | " +
            shape[0]
        );

        log(
            "EMBEDDING HIDDEN SIZE | " +
            shape[1]
        );

        log(
            "CONFIG HIDDEN SIZE | " +
            report.configHiddenSize
        );

        log(
            "EMBEDDING ROWS MINUS CONFIG VOCAB | " +
            report.rowDifference
        );

        const rowsMatch =
            shape[0] === report.configVocabSize;

        const columnsMatch =
            shape[1] === report.configHiddenSize;

        report.passed =
            rowsMatch && columnsMatch;

        log(
            rowsMatch
                ? "PASS | Embedding 行数与 config vocab_size 一致"
                : "WARN | Embedding 行数与 config vocab_size 不一致"
        );

        log(
            columnsMatch
                ? "PASS | Embedding 列数与 config hidden_size 一致"
                : "FAIL | Embedding 列数与 config hidden_size 不一致"
        );

        if (
            rowsMatch &&
            tokenizerMaxId < shape[0]
        ) {

            log(
                "INFO | Embedding 行数比 Tokenizer 最大 ID + 1 多 " +
                (shape[0] - (tokenizerMaxId + 1)) +
                "；只报告数量，不推断这些行的用途"
            );
        }

    } catch (error) {

        report.error = error.message;

        log(
            "WAIT | Embedding Header 核验未完成 | " +
            error.message
        );
    }

    return report;
}


/* =====================================================
   MAIN AUDIT
===================================================== */

async function run() {

    if (running) return;

    running = true;

    const button =
        $("dreamliteCompatButton");

    if (button) {

        button.disabled = true;

        button.textContent = "审计中……";
    }

    const output =
        $("dreamliteCompatLog");

    if (output) {

        output.textContent =
            "开始兼容性审计……";
    }

    try {

        log(
            "========== TOKENIZER COMPAT AUDIT V" +
            VERSION +
            " =========="
        );


        /* ---------------------------------------------
           RUNTIME
        --------------------------------------------- */

        const runtime = getRuntime();

        log("PASS | 复用现有 Runtime");

        log("PASS | 复用现有 IndexedDB");

        log("PASS | 不重新导入模型");


        /* ---------------------------------------------
           TOKENIZER JSON
        --------------------------------------------- */

        const json = await readJSON(
            runtime,
            "tokenizer/tokenizer.json",
            20 * 1024 * 1024
        );

        log("PASS | tokenizer.json 读取");


        /* ---------------------------------------------
           TOKENIZER CONFIG
        --------------------------------------------- */

        const config = await readJSON(
            runtime,
            "tokenizer/tokenizer_config.json",
            2 * 1024 * 1024
        );

        log("PASS | tokenizer_config.json 读取");


        /* ---------------------------------------------
           MODEL STRUCTURE
        --------------------------------------------- */

        log("");

        log("========== MODEL STRUCTURE ==========");

        log(
            "MODEL TYPE | " +
            json.model?.type
        );

        log(
            "VOCAB COUNT | " +
            Object.keys(json.model?.vocab || {}).length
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
            JSON.stringify(
                json.model?.ignore_merges || []
            )
        );


        /* ---------------------------------------------
           PRE TOKENIZER
        --------------------------------------------- */

        log("");

        log("========== PRE TOKENIZER ==========");

        log(
            "PRE TOKENIZER | " +
            JSON.stringify(json.pre_tokenizer)
        );


        /* ---------------------------------------------
           NORMALIZER
        --------------------------------------------- */

        log("");

        log("========== NORMALIZER ==========");

        log(
            "NORMALIZER | " +
            JSON.stringify(json.normalizer)
        );


        /* ---------------------------------------------
           DECODER
        --------------------------------------------- */

        log("");

        log("========== DECODER ==========");

        log(
            "DECODER | " +
            JSON.stringify(json.decoder)
        );


        /* ---------------------------------------------
           POST PROCESSOR
        --------------------------------------------- */

        log("");

        log("========== POST PROCESSOR ==========");

        log(
            "POST PROCESSOR | " +
            JSON.stringify(json.post_processor)
        );


        /* ---------------------------------------------
           ADDED TOKENS
        --------------------------------------------- */

        log("");

        log("========== ADDED TOKENS ==========");

        const added =
            getAddedTokenStats(json);

        log(
            "ADDED TOKEN COUNT | " +
            added.total
        );

        log(
            "SPECIAL TOKEN COUNT | " +
            added.specialCount
        );

        log(
            "MAX ADDED TOKEN ID | " +
            added.maxId
        );

        log(
            "DUPLICATE ID COUNT | " +
            added.duplicateIds
        );

        log(
            "INVALID ID COUNT | " +
            added.invalidIds
        );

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


        /* ---------------------------------------------
           VOCAB ID RANGE
        --------------------------------------------- */

        log("");

        log("========== VOCAB ID RANGE ==========");

        const vocabInfo =
            inspectVocabIds(json);

        log(
            "VOCAB MIN ID | " +
            vocabInfo.min
        );

        log(
            "VOCAB MAX ID | " +
            vocabInfo.max
        );

        log(
            "VOCAB ENTRY COUNT | " +
            vocabInfo.count
        );

        log(
            "VOCAB UNIQUE ID COUNT | " +
            vocabInfo.uniqueCount
        );

        log(
            "VOCAB INVALID ID COUNT | " +
            vocabInfo.invalid
        );

        log(
            "VOCAB DUPLICATE ID COUNT | " +
            vocabInfo.duplicate
        );

        log(
            "VOCAB MISSING ID COUNT | " +
            vocabInfo.missing
        );

        log(
            "ADDED TOKEN MAX ID | " +
            added.maxId
        );


        /* ---------------------------------------------
           TEXT ENCODER CONFIG
        --------------------------------------------- */

        log("");

        log("========== TEXT ENCODER VOCAB ==========");

        let textConfig = null;

        let vocabDifference = null;

        const tokenizerMaxId = Math.max(
            vocabInfo.max,
            added.maxId
        );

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

            log(
                "TOKENIZER MAX ID | " +
                tokenizerMaxId
            );

            log(
                "TOKENIZER MAX ID + 1 | " +
                (tokenizerMaxId + 1)
            );

            vocabDifference =
                Number(textConfig.vocab_size) -
                (tokenizerMaxId + 1);

            log(
                "VOCAB SIZE DIFFERENCE | " +
                vocabDifference
            );

            if (vocabDifference === 0) {

                log(
                    "PASS | Tokenizer ID 范围与 Text Encoder vocab_size 一致"
                );

            } else {

                log(
                    "WARN | Tokenizer ID 范围与 Text Encoder vocab_size 存在差异"
                );
            }

        } catch (error) {

            log(
                "WARN | Text Encoder config 读取失败 | " +
                error.message
            );
        }


        /* ---------------------------------------------
           EMBEDDING TENSOR
        --------------------------------------------- */

        const embeddingReport =
            await inspectEmbedding(
                runtime,
                textConfig,
                tokenizerMaxId
            );


        /* ---------------------------------------------
           COMPONENT SCAN
        --------------------------------------------- */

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

            log(
                "INFO | 未发现扫描规则之外的组件类型"
            );

        } else {

            for (const item of unsupported) {

                log(
                    "WAIT | 需要实现的组件 | " +
                    item
                );
            }
        }


        /* ---------------------------------------------
           TOKENIZER EXECUTION
        --------------------------------------------- */

        log("");

        log("========== CURRENT TOKENIZER TEST ==========");

        const test = testTokenizer();

        log(
            "TEST PASSED | " +
            test.passed
        );

        log(
            "TEST FAILED | " +
            test.failed
        );


        /* ---------------------------------------------
           SPECIAL TOKEN TEST
        --------------------------------------------- */

        log("");

        log("========== SPECIAL TOKEN CHECK ==========");

        const tokenizer =
            window.DreamLiteTokenizer;

        // 只使用 tokenizer.json 中明确标记 special:true 的项目。
        const declaredSpecialTokens =
            (json.added_tokens || []).filter(
                item => item.special === true
            );

        let specialPass = 0;

        let specialFail = 0;

        for (const item of declaredSpecialTokens) {

            let encoded = [];

            try {

                encoded = tokenizer.encode(
                    item.content
                );

            } catch (error) {

                // 当前 Token 记为失败，继续审计其他 Token。
            }

            const valid =
                Number.isInteger(item.id) &&
                encoded.length === 1 &&
                encoded[0] === item.id;

            if (valid) {

                specialPass++;

            } else {

                specialFail++;
            }

            log(
                (valid ? "PASS" : "FAIL") +
                " | SPECIAL | " +
                item.content +
                " | EXPECTED_ID=" +
                item.id +
                " | ENCODED=" +
                encoded.join(",")
            );
        }

        const declaredNonSpecialCount =
            (json.added_tokens || []).filter(
                item => item.special !== true
            ).length;

        log(
            "DECLARED SPECIAL TOKEN COUNT | " +
            declaredSpecialTokens.length
        );

        log(
            "DECLARED NON-SPECIAL ADDED TOKEN COUNT | " +
            declaredNonSpecialCount
        );

        log(
            "SPECIAL PASS | " +
            specialPass
        );

        log(
            "SPECIAL FAIL | " +
            specialFail
        );


        /* ---------------------------------------------
           FINAL REPORT
        --------------------------------------------- */

        log("");

        log("========== FINAL REPORT ==========");

        log("PASS | tokenizer.json 读取");

        log("PASS | tokenizer_config 读取");

        log("PASS | BPE 结构读取");

        log(
            added.duplicateIds === 0
                ? "PASS | Added Token ID 无重复"
                : "FAIL | Added Token ID 存在重复"
        );

        log(
            added.invalidIds === 0
                ? "PASS | Added Token ID 合法"
                : "FAIL | Added Token ID 存在非法值"
        );

        log(
            vocabInfo.invalid === 0
                ? "PASS | Vocab ID 全部合法"
                : "FAIL | Vocab ID 存在非法值"
        );

        log(
            test.failed === 0
                ? "PASS | 当前 Tokenizer 多语言执行测试"
                : "FAIL | 当前 Tokenizer 存在执行错误"
        );

        log(
            specialPass === added.specialCount &&
            specialFail === 0
                ? "PASS | special=true Token ID 与实际编码逐项一致"
                : "FAIL | special=true Token ID 检查"
        );

        log(
            embeddingReport.passed
                ? "PASS | Embedding Tensor shape 与 config 一致"
                : "WAIT | Embedding Tensor shape 尚未完全核实"
        );

        log(
            unsupported.length === 0
                ? "INFO | 组件名称扫描未发现未知类型"
                : "WAIT | 组件仍需实现或核对"
        );

        log(
            "INFO | 组件名称识别通过不代表算法已经完整兼容"
        );

        log(
            "INFO | 当前测试尚未与 Hugging Face 标准输出逐项对照"
        );

        log(
            "INFO | 当前测试不能证明 Text Encoder GPU 前向已经完成"
        );

        log("========== AUDIT COMPLETE ==========");


        /* ---------------------------------------------
           RESULT OBJECT
        --------------------------------------------- */

        window.DreamLiteTokenizerCompatAudit = {

            version: VERSION,

            test,

            unsupported,

            vocab: vocabInfo,

            addedTokenStats: {

                total: added.total,

                specialCount: added.specialCount,

                duplicateIds: added.duplicateIds,

                invalidIds: added.invalidIds,

                maxId: added.maxId
            },

            textConfig: textConfig
                ? {
                    vocabSize: textConfig.vocab_size,
                    hiddenSize: textConfig.hidden_size,
                    vocabDifference
                }
                : null,

            specialTokenAudit: {

                declaredSpecialCount:
                    added.specialCount,

                passed:
                    specialPass,

                failed:
                    specialFail,

                declaredNonSpecialCount
            },

            embeddingReport
        };

    } catch (error) {

        log(
            "FAIL | " +
            error.message
        );

        console.error(error);

    } finally {

        running = false;

        if (button) {

            button.disabled = false;

            button.textContent =
                "执行 Tokenizer 兼容性审计";
        }
    }
}


/* =====================================================
   INSTALL UI
===================================================== */

function install() {

    const tab =
        $("tab-image");

    if (
        !tab ||
        $("dreamliteCompatCard")
    ) {
        return;
    }

    const card =
        document.createElement("div");

    card.className = "card";

    card.id = "dreamliteCompatCard";

    card.innerHTML = `

        <h3 style="color:#93c5fd;margin:0 0 10px">
            DreamLite Tokenizer 兼容性审计 V1.2.0
        </h3>

        <div class="hint">
            检查本地 Tokenizer 配置、BPE 词表、
            Added Tokens、Text Encoder Embedding
            和多语言编码。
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
                max-height:520px;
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


/* =====================================================
   START
===================================================== */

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
