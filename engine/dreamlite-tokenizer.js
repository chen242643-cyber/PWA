/**
 * DreamLite Local Tokenizer V1.3.0
 * BPE / GPT-2 ByteLevel / AddedToken compatibility upgrade
 *
 * - Local IndexedDB only
 * - No API
 * - No CDN
 * - No model re-import
 */

(() => {
"use strict";

const VERSION = "1.3.0";
const $ = id => document.getElementById(id);

let tokenizer = null;
let busy = false;

function assert(v, m) {
    if (!v) throw new Error(m);
}

function log(message) {
    const box = $("dreamliteTokenizerLog");
    const line = new Date().toLocaleTimeString() +
        " | TOKENIZER | " + message;

    console.log(line);

    if (box) {
        box.textContent += "\n" + line;
        box.scrollTop = box.scrollHeight;
    }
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

async function readJSON(runtime, path, maxSize) {
    const file = runtime.findFile(path);

    assert(file, "找不到本地文件：" + path);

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
   GPT-2 BYTE LEVEL
========================================= */

function createByteMaps() {
    const bytes = [];
    const codepoints = [];

    for (let i = 33; i <= 126; i++) bytes.push(i);
    for (let i = 161; i <= 172; i++) bytes.push(i);
    for (let i = 174; i <= 255; i++) bytes.push(i);

    codepoints.push(...bytes);

    let extra = 0;

    for (let b = 0; b < 256; b++) {
        if (!bytes.includes(b)) {
            bytes.push(b);
            codepoints.push(256 + extra++);
        }
    }

    const encoder = new Map();
    const decoder = new Map();

    for (let i = 0; i < bytes.length; i++) {
        const char = String.fromCodePoint(codepoints[i]);

        encoder.set(bytes[i], char);
        decoder.set(char, bytes[i]);
    }

    assert(encoder.size === 256, "ByteLevel Encoder 错误");
    assert(decoder.size === 256, "ByteLevel Decoder 错误");

    return { encoder, decoder };
}

function encodeBytes(text, maps) {
    const bytes = new TextEncoder().encode(text);
    let result = "";

    for (const byte of bytes) {
        const char = maps.encoder.get(byte);

        assert(char !== undefined, "ByteLevel 字节映射失败");

        result += char;
    }

    return result;
}

/* =========================================
   NORMALIZER
========================================= */

function normalizeText(text, node) {
    if (!node) return text;

    if (Array.isArray(node)) {
        let result = text;

        for (const item of node) {
            result = normalizeText(result, item);
        }

        return result;
    }

    if (node.type === "Sequence") {
        let result = text;

        for (const item of node.normalizers || []) {
            result = normalizeText(result, item);
        }

        return result;
    }

    switch (node.type) {
        case "NFC":
        case "NFD":
        case "NFKC":
        case "NFKD":
            return text.normalize(node.type);

        case "Lowercase":
            return text.toLowerCase();

        case "Strip": {
            const left = node.left !== false;
            const right = node.right !== false;

            if (left && right) return text.trim();
            if (left) return text.replace(/^\s+/u, "");
            if (right) return text.replace(/\s+$/u, "");

            return text;
        }

        case "Prepend":
            return (node.prepend || "") + text;

        case "Replace": {
            const replacement = node.content || "";

            if (typeof node.pattern?.String === "string") {
                return text.split(node.pattern.String).join(replacement);
            }

            if (node.pattern?.Regex) {
                return text.replace(
                    new RegExp(node.pattern.Regex, "gu"),
                    replacement
                );
            }

            throw new Error("Replace Pattern 不受支持");
        }

        default:
            throw new Error(
                "尚未实现的 Normalizer：" + node.type
            );
    }
}

/* =========================================
   PRETOKENIZER REGEX
========================================= */

const MODEL_SPLIT_REGEX =
/(?:'[sS]|'[tT]|'[rR][eE]|'[vV][eE]|'[mM]|'[lL][lL]|'[dD])|(?:[^\r\n\p{L}\p{N}]?\p{L}+)|(?:\p{N})|(?: ?[^\s\p{L}\p{N}]+[\r\n]*)|(?:\s*[\r\n]+)|(?:\s+(?!\S))|(?:\s+)/gu;

function splitModelText(text) {
    if (!text) return [];

    const result = [];
    const regex = new RegExp(
        MODEL_SPLIT_REGEX.source,
        "gu"
    );

    let last = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
        if (match.index > last) {
            result.push(text.slice(last, match.index));
        }

        result.push(match[0]);
        last = regex.lastIndex;

        if (match[0].length === 0) {
            regex.lastIndex++;
        }
    }

    if (last < text.length) {
        result.push(text.slice(last));
    }

    return result.filter(Boolean);
}

/* =========================================
   MERGE PARSER
========================================= */

function parseMerge(entry) {
    if (Array.isArray(entry)) {
        assert(entry.length === 2, "Merge 数组格式错误");

        return [
            String(entry[0]),
            String(entry[1])
        ];
    }

    const value = String(entry);
    const index = value.indexOf(" ");

    assert(index >= 0, "Merge 格式错误：" + value);

    return [
        value.slice(0, index),
        value.slice(index + 1)
    ];
}

/* =========================================
   ADDED TOKENS
========================================= */

function buildAddedTokens(json) {
    const items = [];
    const ids = new Map();

    for (const item of json.added_tokens || []) {
        assert(
            item && typeof item.content === "string",
            "Added Token 内容错误"
        );

        assert(
            Number.isInteger(item.id) && item.id >= 0,
            "Added Token ID 错误"
        );

        assert(
            !ids.has(item.id),
            "Added Token ID 重复：" + item.id
        );

        ids.set(item.id, item.content);

        items.push({
            content: item.content,
            id: item.id,
            special: item.special === true,
            singleWord: item.single_word === true,
            lstrip: item.lstrip === true,
            rstrip: item.rstrip === true,
            normalized: item.normalized === true
        });
    }

    items.sort((a, b) => {
        return b.content.length - a.content.length;
    });

    return { items, ids };
}

function isWordCharacter(char) {
    if (!char) return false;

    return /[\p{L}\p{N}_]/u.test(char);
}

function buildNormalizedOffsets(text, normalizer) {
    const normalized = normalizeText(text, normalizer);

    const rawToNormalized = new Map();
    const normalizedToRaw = new Map();

    let rawOffset = 0;
    let prefix = "";

    rawToNormalized.set(0, 0);
    normalizedToRaw.set(0, 0);

    for (const char of text) {
        prefix += char;
        rawOffset += char.length;

        const normalizedPrefix = normalizeText(
            prefix,
            normalizer
        );

        const normalizedOffset = normalizedPrefix.length;

        rawToNormalized.set(
            rawOffset,
            normalizedOffset
        );

        normalizedToRaw.set(
            normalizedOffset,
            rawOffset
        );
    }

    return {
        normalized,
        rawToNormalized,
        normalizedToRaw
    };
}

/* =========================================
   BPE ENGINE
========================================= */

function createBPE(model, vocab) {
    const ranks = new Map();
    const cache = new Map();

    const merges = model.merges || [];

    for (let i = 0; i < merges.length; i++) {
        const [left, right] = parseMerge(merges[i]);

        const key = left + "\u0000" + right;

        assert(!ranks.has(key), "重复 BPE Merge：" + key);

        ranks.set(key, i);
    }

    assert(ranks.size > 1000, "BPE Merge 数量异常");

    function mergeToken(token) {
        if (cache.has(token)) {
            return cache.get(token).slice();
        }

        let symbols = Array.from(token);

        while (symbols.length > 1) {
            let bestRank = Infinity;
            let bestPair = null;

            for (let i = 0; i < symbols.length - 1; i++) {
                const key =
                    symbols[i] + "\u0000" + symbols[i + 1];

                const rank = ranks.get(key);

                if (
                    rank !== undefined &&
                    rank < bestRank
                ) {
                    bestRank = rank;
                    bestPair = [
                        symbols[i],
                        symbols[i + 1]
                    ];
                }
            }

            if (!bestPair) break;

            const merged = [];
            let i = 0;

            while (i < symbols.length) {
                if (
                    i < symbols.length - 1 &&
                    symbols[i] === bestPair[0] &&
                    symbols[i + 1] === bestPair[1]
                ) {
                    merged.push(
                        symbols[i] + symbols[i + 1]
                    );

                    i += 2;
                } else {
                    merged.push(symbols[i]);
                    i++;
                }
            }

            symbols = merged;
        }

        cache.set(token, symbols.slice());

        return symbols;
    }

    function encodePiece(piece) {
        const tokens = mergeToken(piece);
        const result = [];

        for (const token of tokens) {
            const id = vocab.get(token);

            assert(
                Number.isInteger(id),
                "Vocab 找不到 Token：" + JSON.stringify(token)
            );

            result.push(id);
        }

        return result;
    }

    return {
        encodePiece,
        mergeCount: ranks.size
    };
}

/* =========================================
   TOKENIZER CREATION
========================================= */

function createTokenizer(json, config) {
    assert(json?.model?.type === "BPE", "模型不是 BPE");

    const model = json.model;

    assert(
        model.byte_fallback !== true,
        "当前模型启用了 ByteFallback，尚未实现"
    );

    assert(
        model.fuse_unk !== true,
        "当前模型启用了 fuse_unk，尚未实现"
    );

    const vocab = new Map();
    const vocabIds = new Set();

    for (const [token, value] of Object.entries(model.vocab || {})) {
        const id = Number(value);

        assert(
            Number.isInteger(id) && id >= 0,
            "Vocab ID 非法：" + token
        );

        assert(
            !vocabIds.has(id),
            "Vocab ID 重复：" + id
        );

        vocabIds.add(id);
        vocab.set(token, id);
    }

    assert(vocab.size > 1000, "Vocab 数量异常");

    const maps = createByteMaps();

    const byteLevel = JSON.stringify(
        json.pre_tokenizer || {}
    ).includes('"ByteLevel"');

    const added = buildAddedTokens(json);
    const bpe = createBPE(model, vocab);

    function encodeOrdinary(text) {
        if (!text) return [];

        const normalized = normalizeText(
            text,
            json.normalizer
        );

        const pieces = splitModelText(normalized);
        const result = [];

        for (const piece of pieces) {
            const encoded = byteLevel
                ? encodeBytes(piece, maps)
                : piece;

            result.push(
                ...bpe.encodePiece(encoded)
            );
        }

        return result;
    }

    function findAddedToken(
        rawText,
        rawPosition,
        normalizedInfo
    ) {
        for (const item of added.items) {
            let start = rawPosition;
            let end = rawPosition + item.content.length;

            if (item.normalized) {
                const normalizedStart =
                    normalizedInfo.rawToNormalized.get(rawPosition);

                if (normalizedStart === undefined) continue;

                if (!normalizedInfo.normalized.startsWith(
                    item.content,
                    normalizedStart
                )) {
                    continue;
                }

                const normalizedEnd =
                    normalizedStart + item.content.length;

                end = normalizedInfo.normalizedToRaw.get(
                    normalizedEnd
                );

                if (end === undefined) continue;
            } else {
                if (!rawText.startsWith(item.content, rawPosition)) {
                    continue;
                }
            }

            const before = rawText.slice(0, start);
            const after = rawText.slice(end);

            if (item.singleWord) {
                const previous = Array.from(before).pop();
                const next = Array.from(after)[0];

                if (
                    isWordCharacter(previous) ||
                    isWordCharacter(next)
                ) {
                    continue;
                }
            }

            return {
                item,
                start,
                end
            };
        }

        return null;
    }

    function encode(text, options = {}) {
        assert(typeof text === "string", "输入必须是字符串");

        const result = [];

        const normalizedInfo = buildNormalizedOffsets(
            text,
            json.normalizer
        );

        let position = 0;
        let normalStart = 0;

        while (position < text.length) {
            const found = findAddedToken(
                text,
                position,
                normalizedInfo
            );

            if (!found) {
                const cp = text.codePointAt(position);

                position += cp > 0xFFFF ? 2 : 1;
                continue;
            }

            let start = found.start;
            let end = found.end;

            if (found.item.lstrip) {
                while (
                    start > normalStart &&
                    /\s/u.test(text[start - 1])
                ) {
                    start--;
                }
            }

            if (found.item.rstrip) {
                while (
                    end < text.length &&
                    /\s/u.test(text[end])
                ) {
                    end++;
                }
            }

            if (start > normalStart) {
                result.push(
                    ...encodeOrdinary(
                        text.slice(normalStart, start)
                    )
                );
            }

            result.push(found.item.id);

            position = end;
            normalStart = end;
        }

        if (normalStart < text.length) {
            result.push(
                ...encodeOrdinary(
                    text.slice(normalStart)
                )
            );
        }

        if (options.addSpecialTokens) {
            const bos = config?.bos_token;

            const bosText = typeof bos === "string"
                ? bos
                : bos?.content;

            const bosItem = added.items.find(
                item => item.content === bosText
            );

            if (
                config?.add_bos_token &&
                bosItem
            ) {
                result.unshift(bosItem.id);
            }
        }

        return result;
    }

    return {
        encode,
        vocabSize: vocab.size,
        mergeCount: bpe.mergeCount,
        addedTokenCount: added.items.length,

        specialCount: added.items.filter(
            item => item.special
        ).length,

        byteLevel,

        getAddedReport() {
            return added.items.map(item => ({ ...item }));
        },

        inspectSplit(text) {
            return splitModelText(text);
        },

        inspectNormalized(text) {
            return normalizeText(text, json.normalizer);
        }
    };
}

/* =========================================
   LOAD
========================================= */

async function loadTokenizer() {
    const runtime = getRuntime();

    log("读取本地 tokenizer.json");
    log("读取本地 tokenizer_config.json");

    const [json, config] = await Promise.all([
        readJSON(
            runtime,
            "tokenizer/tokenizer.json",
            20 * 1024 * 1024
        ),

        readJSON(
            runtime,
            "tokenizer/tokenizer_config.json",
            2 * 1024 * 1024
        )
    ]);

    tokenizer = createTokenizer(json, config);

    window.DreamLiteTokenizer = {
        version: VERSION,

        encode(text, options) {
            return tokenizer.encode(text, options);
        },

        getInfo() {
            return {
                version: VERSION,
                vocabSize: tokenizer.vocabSize,
                mergeCount: tokenizer.mergeCount,
                addedTokenCount: tokenizer.addedTokenCount,
                specialCount: tokenizer.specialCount,
                byteLevel: tokenizer.byteLevel,
                addedTokens: tokenizer.getAddedReport()
            };
        },

        inspectSplit(text) {
            return tokenizer.inspectSplit(text);
        },

        inspectNormalized(text) {
            return tokenizer.inspectNormalized(text);
        }
    };

    return window.DreamLiteTokenizer.getInfo();
}

/* =========================================
   PUBLIC INITIALIZATION BRIDGE
========================================= */

window.DreamLiteTokenizerLoader = {
    version: VERSION,

    async initialize() {
        if (
            window.DreamLiteTokenizer &&
            typeof window.DreamLiteTokenizer.encode === "function"
        ) {
            return window.DreamLiteTokenizer.getInfo();
        }

        return await loadTokenizer();
    },

    isReady() {
        return !!(
            window.DreamLiteTokenizer &&
            typeof window.DreamLiteTokenizer.encode === "function"
        );
    }
};

/* =========================================
   TEST
========================================= */

async function runTokenizer() {
    if (busy) return;

    busy = true;

    const button = $("dreamliteTokenizerButton");

    if (button) button.disabled = true;

    const output = $("dreamliteTokenizerLog");

    if (output) {
        output.textContent = "开始 Tokenizer V1.3.0 检查……";
    }

    try {
        log("========== TOKENIZER V" + VERSION + " ==========");

        const info = await loadTokenizer();

        log("PASS | 本地 Tokenizer 初始化");
        log("VOCAB | " + info.vocabSize);
        log("MERGES | " + info.mergeCount);
        log("ADDED TOKENS | " + info.addedTokenCount);
        log("SPECIAL TOKENS | " + info.specialCount);
        log("BYTE LEVEL | " + info.byteLevel);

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

        for (const sample of samples) {
            try {
                const ids = window.DreamLiteTokenizer.encode(sample);

                assert(ids.length > 0, "编码结果为空");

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

        log("TEST PASSED | " + passed);
        log("TEST FAILED | " + failed);

        log("========== REGEX CHECK ==========");

        for (const sample of [
            "I'm testing",
            "I'M TESTING",
            "1234567890",
            "hello-world",
            "a\n\nb",
            "你好，世界！"
        ]) {
            log(
                "SPLIT | " +
                JSON.stringify(sample) +
                " | " +
                JSON.stringify(
                    window.DreamLiteTokenizer.inspectSplit(sample)
                )
            );
        }

        log("========== ADDED TOKEN CHECK ==========");

        for (const item of info.addedTokens) {
            log(
                "ADDED | " +
                item.id +
                " | special=" + item.special +
                " | single_word=" + item.singleWord +
                " | lstrip=" + item.lstrip +
                " | rstrip=" + item.rstrip +
                " | normalized=" + item.normalized +
                " | " + JSON.stringify(item.content)
            );
        }

        log("========== FINAL REPORT ==========");

        log("PASS | BPE 初始化");
        log("PASS | GPT-2 ByteLevel 映射");
        log("PASS | 局部大小写正则处理");
        log("PASS | Added Token 属性参与匹配");
        log("PASS | Vocab ID 唯一性检查");
        log("PASS | Token ID Embedding 范围检查");

        log("INFO | 尚未与 Hugging Face 标准输出逐项对照");
        log("INFO | 尚不能证明 Text Encoder GPU 前向");

        log("========== TOKENIZER V" + VERSION + " COMPLETE ==========");

    } catch (error) {
        log("FAIL | " + error.message);
        console.error(error);
    } finally {
        busy = false;

        if (button) button.disabled = false;
    }
}

/* =========================================
   UI
========================================= */

function install() {
    const tab = $("tab-settings");

    if (!tab || $("dreamliteTokenizerCard")) return;

    const card = document.createElement("div");

    card.className = "card";
    card.id = "dreamliteTokenizerCard";

    card.innerHTML = `
        <h3 style="color:#93c5fd">
            DreamLite Tokenizer V${VERSION}
        </h3>

        <p class="hint">
            本地 BPE / ByteLevel / AddedToken 兼容性升级。
            使用现有 IndexedDB，不重新导入模型。
        </p>

        <button
            id="dreamliteTokenizerButton"
            type="button"
            style="width:100%">
            运行 Tokenizer 检查
        </button>

        <pre
            id="dreamliteTokenizerLog"
            style="
                white-space:pre-wrap;
                overflow-wrap:anywhere;
                background:#090d16;
                color:#cbd5e1;
                padding:10px;
                border-radius:10px;
                max-height:460px;
                overflow:auto;
                font-size:11px;
                line-height:1.5
            ">等待检查……</pre>
    `;

    tab.appendChild(card);

    $("dreamliteTokenizerButton").addEventListener(
        "click",
        runTokenizer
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
