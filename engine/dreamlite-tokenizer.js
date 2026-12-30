/**
 * DreamLite Local BPE Tokenizer V1.1.0
 *
 * Qwen2Tokenizer / ByteLevel BPE
 *
 * 修复：
 * 1. 从 added_tokens 读取特殊 Token ID
 * 2. 特殊 Token ID 不再只依赖 model.vocab
 * 3. 增加特殊 Token ID 诊断
 * 4. 保留原有 IndexedDB 和 Runtime
 *
 * 不重新导入模型
 * 不调用 API
 * 不使用 CDN
 */

(() => {
"use strict";

const VERSION = "1.1.0";

const $ = id => document.getElementById(id);

let tokenizer = null;
let busy = false;


/* =====================================================
   LOG
===================================================== */

function log(message) {

    const box = $("dreamliteTokenizerLog");

    const line =
        new Date().toLocaleTimeString() +
        " | TOKENIZER | " +
        message;

    console.log(line);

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


/* =====================================================
   RUNTIME
===================================================== */

function getRuntime() {

    const runtime =
        window.DreamLiteLocal?.runtime;

    assert(
        runtime && runtime.status === "ready",
        "请先连接 DreamLite Local Runtime"
    );

    return runtime;
}


/* =====================================================
   INDEXEDDB JSON READER
===================================================== */

async function readJSON(runtime, path, maxSize) {

    const file = runtime.findFile(path);

    assert(
        file,
        "找不到本地文件：" + path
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
        reader && typeof reader.read === "function",
        "本地文件读取器不可用：" + path
    );

    const bytes = await reader.read(0, size);

    assert(
        bytes && bytes.length > 0,
        "文件读取结果为空：" + path
    );

    return JSON.parse(
        new TextDecoder("utf-8").decode(bytes)
    );
}


/* =====================================================
   BYTE LEVEL MAP
===================================================== */

function createByteMaps() {

    const bytes = [];
    const codepoints = [];

    for (let i = 33; i <= 126; i++) {
        bytes.push(i);
    }

    for (let i = 161; i <= 172; i++) {
        bytes.push(i);
    }

    for (let i = 174; i <= 255; i++) {
        bytes.push(i);
    }

    codepoints.push(...bytes);

    let extra = 0;

    for (let b = 0; b < 256; b++) {

        if (!bytes.includes(b)) {

            bytes.push(b);

            codepoints.push(256 + extra);

            extra++;
        }
    }

    const encoder = new Map();
    const decoder = new Map();

    bytes.forEach((b, i) => {

        const character =
            String.fromCodePoint(codepoints[i]);

        encoder.set(b, character);

        decoder.set(character, b);
    });

    return {
        encoder,
        decoder
    };
}


/* =====================================================
   SPECIAL TOKENS
===================================================== */

function getSpecialTokens(json, config) {

    const result = new Set();

    for (const item of json.added_tokens || []) {

        if (
            item &&
            typeof item.content === "string"
        ) {
            result.add(item.content);
        }
    }

    for (const key of [
        "bos_token",
        "eos_token",
        "unk_token",
        "pad_token"
    ]) {

        const value = config?.[key];

        const token =
            typeof value === "string"
                ? value
                : value?.content;

        if (token) {
            result.add(token);
        }
    }

    return [...result].sort(
        (a, b) => b.length - a.length
    );
}


/*
 * 重要修复：
 *
 * 特殊 Token 的 ID 优先从
 * tokenizer.json -> added_tokens[].id
 * 获取。
 *
 * 不再假设所有特殊 Token
 * 都存在于 model.vocab。
 */

function getSpecialTokenIds(json) {

    const result = new Map();

    for (const item of json.added_tokens || []) {

        if (
            item &&
            typeof item.content === "string" &&
            Number.isInteger(item.id)
        ) {

            result.set(
                item.content,
                item.id
            );
        }
    }

    return result;
}


/* =====================================================
   NORMALIZER
===================================================== */

function normalizeText(text, normalizer) {

    if (!normalizer) {
        return text;
    }

    const list =
        normalizer.type === "Sequence"
            ? normalizer.normalizers || []
            : [normalizer];

    let output = text;

    for (const item of list) {

        if (!item) continue;

        switch (item.type) {

            case "Lowercase":

                output = output.toLowerCase();

                break;


            case "Strip":

                if (
                    item.left !== false &&
                    item.right !== false
                ) {

                    output = output.trim();

                } else if (item.left !== false) {

                    output = output.replace(/^\s+/, "");

                } else if (item.right !== false) {

                    output = output.replace(/\s+$/, "");
                }

                break;


            case "Prepend":

                output =
                    (item.prepend || "") + output;

                break;


            case "NFC":
            case "NFD":
            case "NFKC":
            case "NFKD":

                output = output.normalize(item.type);

                break;


            case "Replace":

                if (
                    typeof item.pattern?.String === "string"
                ) {

                    output = output
                        .split(item.pattern.String)
                        .join(item.content || "");

                } else if (item.pattern?.Regex) {

                    output = output.replace(
                        new RegExp(
                            item.pattern.Regex,
                            "gu"
                        ),
                        item.content || ""
                    );
                }

                break;


            case "Sequence":

                break;


            default:

                throw new Error(
                    "尚未支持的 Normalizer：" +
                    item.type
                );
        }
    }

    return output;
}


/* =====================================================
   TOKENIZER CREATION
===================================================== */

function createTokenizer(json, config) {

    assert(
        json?.model?.type === "BPE",
        "Tokenizer 模型不是 BPE"
    );

    const model = json.model;


    /* ---------------------------------------------
       VOCAB
    --------------------------------------------- */

    const vocab = new Map(
        Object.entries(model.vocab || {})
            .map(([key, value]) => [
                key,
                Number(value)
            ])
    );

    assert(
        vocab.size > 1000,
        "词表数量异常"
    );


    /* ---------------------------------------------
       MERGES
    --------------------------------------------- */

    const ranks = new Map();

    (model.merges || []).forEach((entry, index) => {

        const pair = Array.isArray(entry)
            ? entry
            : String(entry).split(" ");

        if (pair.length >= 2) {

            ranks.set(
                pair[0] + "\u0000" + pair[1],
                index
            );
        }
    });

    assert(
        ranks.size > 1000,
        "BPE merges 解析失败"
    );


    /* ---------------------------------------------
       SPECIAL TOKENS
    --------------------------------------------- */

    const specialTokens =
        getSpecialTokens(json, config);

    const specialTokenIds =
        getSpecialTokenIds(json);


    /* ---------------------------------------------
       BYTE LEVEL
    --------------------------------------------- */

    const byteMaps = createByteMaps();

    const byteLevel =
        JSON.stringify(
            json.pre_tokenizer || {}
        ).includes('"ByteLevel"');


    /* ---------------------------------------------
       SPLIT PATTERN
    --------------------------------------------- */

    const splitPattern =
        /'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu;


    /* ---------------------------------------------
       BYTE ENCODING
    --------------------------------------------- */

    function encodeBytes(text) {

        const bytes =
            new TextEncoder().encode(text);

        let output = "";

        for (const byte of bytes) {

            const character =
                byteMaps.encoder.get(byte);

            assert(
                character !== undefined,
                "ByteLevel 字节映射失败：" + byte
            );

            output += character;
        }

        return output;
    }


    /* ---------------------------------------------
       BPE
    --------------------------------------------- */

    function bpe(token) {

        let symbols = Array.from(token);

        while (symbols.length > 1) {

            let bestRank = Infinity;

            let bestIndex = -1;

            for (
                let i = 0;
                i < symbols.length - 1;
                i++
            ) {

                const rank = ranks.get(
                    symbols[i] +
                    "\u0000" +
                    symbols[i + 1]
                );

                if (
                    rank !== undefined &&
                    rank < bestRank
                ) {

                    bestRank = rank;

                    bestIndex = i;
                }
            }

            if (bestIndex < 0) {
                break;
            }

            symbols.splice(
                bestIndex,
                2,
                symbols[bestIndex] +
                symbols[bestIndex + 1]
            );
        }

        return symbols;
    }


    /* ---------------------------------------------
       ORDINARY TEXT ENCODING
    --------------------------------------------- */

    function encodeOrdinary(text) {

        const ids = [];

        const normalized = normalizeText(
            text,
            json.normalizer
        );

        const pieces =
            normalized.match(splitPattern) || [];

        for (const piece of pieces) {

            const encoded = byteLevel
                ? encodeBytes(piece)
                : piece;

            const tokens = bpe(encoded);

            for (const token of tokens) {

                let id = vocab.get(token);

                if (id === undefined) {

                    const unknown = config?.unk_token;

                    const unknownText =
                        typeof unknown === "string"
                            ? unknown
                            : unknown?.content;

                    if (unknownText) {

                        id = vocab.get(unknownText);
                    }
                }

                assert(
                    Number.isInteger(id),
                    "词表中找不到 Token：" +
                    JSON.stringify(token)
                );

                ids.push(id);
            }
        }

        return ids;
    }


    /* ---------------------------------------------
       SPECIAL TOKEN ID LOOKUP
    --------------------------------------------- */

    function getSpecialId(token) {

        /*
         * 第一优先：
         * added_tokens[].id
         */

        if (specialTokenIds.has(token)) {

            return specialTokenIds.get(token);
        }

        /*
         * 第二优先：
         * model.vocab
         */

        if (vocab.has(token)) {

            return vocab.get(token);
        }

        return undefined;
    }


    /* ---------------------------------------------
       ENCODE
    --------------------------------------------- */

    function encode(text, options = {}) {

        assert(
            typeof text === "string",
            "输入必须是字符串"
        );

        const ids = [];

        let position = 0;

        while (position < text.length) {

            let nextPosition = -1;

            let nextToken = null;

            for (const token of specialTokens) {

                const found = text.indexOf(
                    token,
                    position
                );

                if (
                    found !== -1 &&
                    (
                        nextPosition === -1 ||
                        found < nextPosition ||
                        (
                            found === nextPosition &&
                            token.length > nextToken.length
                        )
                    )
                ) {

                    nextPosition = found;

                    nextToken = token;
                }
            }


            /*
             * 没有特殊 Token
             */

            if (nextPosition === -1) {

                ids.push(
                    ...encodeOrdinary(
                        text.slice(position)
                    )
                );

                break;
            }


            /*
             * 特殊 Token 之前的普通文本
             */

            if (nextPosition > position) {

                ids.push(
                    ...encodeOrdinary(
                        text.slice(
                            position,
                            nextPosition
                        )
                    )
                );
            }


            /*
             * 读取特殊 Token ID
             */

            const specialId =
                getSpecialId(nextToken);

            assert(
                Number.isInteger(specialId),
                "特殊 Token 没有有效 ID：" +
                nextToken
            );

            ids.push(specialId);


            position =
                nextPosition + nextToken.length;
        }


        /*
         * BOS
         */

        if (
            options.addSpecialTokens &&
            config?.add_bos_token
        ) {

            const bos = config.bos_token;

            const bosText =
                typeof bos === "string"
                    ? bos
                    : bos?.content;

            if (bosText) {

                const bosId =
                    getSpecialId(bosText);

                if (Number.isInteger(bosId)) {

                    ids.unshift(bosId);
                }
            }
        }

        return ids;
    }


    /* ---------------------------------------------
       SPECIAL TOKEN REPORT
    --------------------------------------------- */

    function getSpecialReport() {

        return specialTokens.map(token => {

            const id = getSpecialId(token);

            return {
                token,
                id,
                valid: Number.isInteger(id)
            };
        });
    }


    return {

        encode,

        vocabSize: vocab.size,

        mergeCount: ranks.size,

        specialCount: specialTokens.length,

        byteLevel,

        tokenizerClass:
            config?.tokenizer_class || "unknown",

        addBos: !!config?.add_bos_token,

        getSpecialReport
    };
}


/* =====================================================
   LOAD TOKENIZER
===================================================== */

async function loadTokenizer() {

    const runtime = getRuntime();

    log("读取本地 tokenizer.json");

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

    tokenizer = createTokenizer(
        json,
        config
    );


    window.DreamLiteTokenizer = {

        version: VERSION,

        encode(text, options) {

            return tokenizer.encode(
                text,
                options
            );
        },

        getInfo() {

            return {

                vocabSize:
                    tokenizer.vocabSize,

                mergeCount:
                    tokenizer.mergeCount,

                specialCount:
                    tokenizer.specialCount,

                byteLevel:
                    tokenizer.byteLevel,

                tokenizerClass:
                    tokenizer.tokenizerClass,

                addBos:
                    tokenizer.addBos,

                specialTokens:
                    tokenizer.getSpecialReport()
            };
        }
    };

    return window.DreamLiteTokenizer.getInfo();
}


/* =====================================================
   RUN TEST
===================================================== */

async function runTokenizer() {

    if (busy) return;

    busy = true;

    const button =
        $("dreamliteTokenizerButton");

    if (button) {
        button.disabled = true;
    }

    const output =
        $("dreamliteTokenizerLog");

    if (output) {
        output.textContent = "开始检查……";
    }

    try {

        log(
            "========== DREAMLITE TOKENIZER V" +
            VERSION +
            " =========="
        );


        /* -----------------------------------------
           INITIALIZE
        ----------------------------------------- */

        const info = await loadTokenizer();

        log("PASS | 本地 Tokenizer 初始化");

        log("VOCAB | " + info.vocabSize);

        log("MERGES | " + info.mergeCount);

        log("SPECIAL TOKENS | " + info.specialCount);

        log("BYTE LEVEL | " + info.byteLevel);

        log("CLASS | " + info.tokenizerClass);


        /* -----------------------------------------
           NORMAL TEXT TEST
        ----------------------------------------- */

        const sample =
            "DreamLite 本地模型检查 123";

        const ids =
            window.DreamLiteTokenizer.encode(sample);

        assert(
            ids.length > 0,
            "测试编码结果为空"
        );

        assert(
            ids.every(Number.isInteger),
            "Token ID 存在非法值"
        );

        log("PASS | BPE 文本编码");

        log("TEST TEXT | " + sample);

        log("TOKEN COUNT | " + ids.length);

        log("TOKEN IDS | " + ids.join(","));


        /* -----------------------------------------
           SPECIAL TOKEN REPORT
        ----------------------------------------- */

        log("========== SPECIAL TOKEN AUDIT ==========");

        const specialReport =
            info.specialTokens;

        let specialPass = 0;

        let specialFail = 0;

        for (const item of specialReport) {

            if (item.valid) {

                specialPass++;

                log(
                    "PASS | SPECIAL | " +
                    item.token +
                    " | ID=" +
                    item.id
                );

            } else {

                specialFail++;

                log(
                    "FAIL | SPECIAL | " +
                    item.token +
                    " | ID=MISSING"
                );
            }
        }

        log(
            "SPECIAL PASS | " +
            specialPass
        );

        log(
            "SPECIAL FAIL | " +
            specialFail
        );


        /* -----------------------------------------
           IM END TEST
        ----------------------------------------- */

        const eosToken = "<|im_end|>";

        const eosItem =
            specialReport.find(
                item => item.token === eosToken
            );

        assert(
            eosItem && eosItem.valid,
            "<|im_end|> 没有有效 Token ID"
        );

        log(
            "PASS | IM_END ID | " +
            eosItem.id
        );


        /* -----------------------------------------
           MIXED TEXT TEST
        ----------------------------------------- */

        const special =
            window.DreamLiteTokenizer.encode(
                "hello <|im_end|>"
            );

        assert(
            special.length >= 2,
            "特殊 Token 混合编码结果异常"
        );

        assert(
            special[special.length - 1] === eosItem.id,
            "特殊 Token 编码 ID 与 added_tokens ID 不一致"
        );

        log("PASS | 特殊 Token 混合编码");

        log(
            "SPECIAL IDS | " +
            special.join(",")
        );


        /* -----------------------------------------
           USER PROMPT TEST
        ----------------------------------------- */

        const input =
            $("dreamliteTokenizerInput")?.value;

        if (input) {

            const userIds =
                window.DreamLiteTokenizer.encode(input);

            assert(
                userIds.length > 0,
                "用户提示词编码结果为空"
            );

            log("PASS | 用户提示词编码");

            log(
                "USER TOKEN COUNT | " +
                userIds.length
            );

            log(
                "USER TOKEN IDS | " +
                userIds.join(",")
            );
        }


        /* -----------------------------------------
           FINAL
        ----------------------------------------- */

        assert(
            specialFail === 0,
            "仍有特殊 Token 缺少有效 ID"
        );

        log("TOKENIZER EXECUTION | PASS");

        log(
            "INFO | Tokenizer 已执行。"
        );

        log(
            "INFO | Text Encoder GPU 完整前向仍需接通。"
        );

        log(
            "INFO | 当前结果尚未与 Hugging Face 标准实现逐项对照。"
        );

    } catch (error) {

        log("FAIL | " + error.message);

        console.error(error);

    } finally {

        busy = false;

        if (button) {
            button.disabled = false;
        }
    }
}


/* =====================================================
   UI INSTALL
===================================================== */

function install() {

    const tab = $("tab-image");

    if (
        !tab ||
        $("dreamliteTokenizerCard")
    ) {
        return;
    }

    const card =
        document.createElement("div");

    card.className = "card";

    card.id = "dreamliteTokenizerCard";

    card.innerHTML =

        '<h3 style="margin:0 0 10px;color:#93c5fd">' +
        'DreamLite 真实 BPE Tokenizer V1.1.0' +
        '</h3>' +

        '<div class="hint">' +
        '读取本机 IndexedDB 中已导入的 tokenizer.json，' +
        '不重新导入模型，不调用 API。' +
        '</div>' +

        '<label>测试提示词</label>' +

        '<textarea id="dreamliteTokenizerInput" ' +
        'style="height:76px">' +
        '一只穿宇航服的柴犬，超写实摄影，电影感光效。' +
        '</textarea>' +

        '<button id="dreamliteTokenizerButton" ' +
        'type="button" ' +
        'style="width:100%;margin-top:10px">' +
        '加载并执行真实 Tokenizer' +
        '</button>' +

        '<pre id="dreamliteTokenizerLog" ' +
        'style="white-space:pre-wrap;' +
        'overflow-wrap:anywhere;' +
        'background:#090d16;' +
        'color:#cbd5e1;' +
        'border-radius:10px;' +
        'padding:10px;' +
        'max-height:360px;' +
        'overflow:auto;' +
        'font-size:11px;' +
        'line-height:1.55">' +
        '等待执行……' +
        '</pre>';

    tab.appendChild(card);

    $("dreamliteTokenizerButton").addEventListener(
        "click",
        runTokenizer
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
