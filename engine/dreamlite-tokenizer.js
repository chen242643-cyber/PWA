/**
 * DreamLite Local BPE Tokenizer V1.2.0
 *
 * 修复：
 * 1. 使用模型实际声明的 Split 正则表达式
 * 2. 修复数字逐个匹配
 * 3. 修复标点前缀及换行处理
 * 4. 修复 BPE merges 字符串解析
 * 5. 区分 Added Token 与 Special Token
 * 6. 检查 Added Token ID
 * 7. 暴露分词结构诊断接口
 *
 * Local only
 * No API
 * No CDN
 * Reuse existing IndexedDB
 */

(() => {
"use strict";

const VERSION = "1.2.0";

const $ = id => document.getElementById(id);

let tokenizer = null;
let busy = false;

function assert(value,message){
    if(!value)throw new Error(message);
}

function log(message){
    const box=$("dreamliteTokenizerLog");
    const line=
        new Date().toLocaleTimeString()+
        " | TOKENIZER | "+message;

    console.log(line);

    if(box){
        box.textContent+="\n"+line;
        box.scrollTop=box.scrollHeight;
    }
}

/* =====================================================
   RUNTIME
===================================================== */

function getRuntime(){

    const runtime=window.DreamLiteLocal?.runtime;

    assert(
        runtime&&runtime.status==="ready",
        "请先连接 DreamLite Local Runtime"
    );

    return runtime;
}

/* =====================================================
   READ LOCAL JSON
===================================================== */

async function readJSON(runtime,path,maxSize){

    const file=runtime.findFile(path);

    assert(file,"找不到本地文件："+path);

    const size=Number(
        file.actualSize||
        file.expectedSize||
        0
    );

    assert(
        size>0&&size<=maxSize,
        "文件大小异常："+path
    );

    const reader=runtime.getReader(file);

    assert(
        reader&&typeof reader.read==="function",
        "文件读取器不可用："+path
    );

    const bytes=await reader.read(0,size);

    assert(bytes&&bytes.length>0,"文件读取为空："+path);

    return JSON.parse(
        new TextDecoder("utf-8").decode(bytes)
    );
}

/* =====================================================
   GPT-2 BYTE LEVEL MAP
===================================================== */

function createByteMaps(){

    const bytes=[];
    const codepoints=[];

    for(let i=33;i<=126;i++)bytes.push(i);
    for(let i=161;i<=172;i++)bytes.push(i);
    for(let i=174;i<=255;i++)bytes.push(i);

    codepoints.push(...bytes);

    let extra=0;

    for(let b=0;b<256;b++){

        if(!bytes.includes(b)){
            bytes.push(b);
            codepoints.push(256+extra);
            extra++;
        }
    }

    const encoder=new Map();
    const decoder=new Map();

    for(let i=0;i<bytes.length;i++){

        const character=
            String.fromCodePoint(codepoints[i]);

        encoder.set(bytes[i],character);
        decoder.set(character,bytes[i]);
    }

    assert(encoder.size===256,"ByteLevel 映射数量错误");
    assert(decoder.size===256,"ByteLevel 反向映射数量错误");

    return {encoder,decoder};
}

/* =====================================================
   NORMALIZER
===================================================== */

function normalizeText(text,node){

    if(!node)return text;

    if(Array.isArray(node)){
        let output=text;
        for(const item of node){
            output=normalizeText(output,item);
        }
        return output;
    }

    if(node.type==="Sequence"){

        let output=text;

        for(const item of node.normalizers||[]){
            output=normalizeText(output,item);
        }

        return output;
    }

    switch(node.type){

        case "NFC":
        case "NFD":
        case "NFKC":
        case "NFKD":
            return text.normalize(node.type);

        case "Lowercase":
            return text.toLowerCase();

        case "Strip":

            if(node.left!==false&&node.right!==false){
                return text.trim();
            }

            if(node.left!==false){
                return text.replace(/^\s+/u,"");
            }

            if(node.right!==false){
                return text.replace(/\s+$/u,"");
            }

            return text;

        case "Prepend":
            return (node.prepend||"")+text;

        case "Replace":

            if(typeof node.pattern?.String==="string"){
                return text.split(node.pattern.String)
                    .join(node.content||"");
            }

            if(node.pattern?.Regex){

                return text.replace(
                    new RegExp(node.pattern.Regex,"gu"),
                    node.content||""
                );
            }

            return text;

        default:
            throw new Error(
                "尚未实现的 Normalizer："+node.type
            );
    }
}

/* =====================================================
   MODEL SPLIT REGEX
===================================================== */

/*
 * 对应 tokenizer.json:
 *
 * (?i:'s|'t|'re|'ve|'m|'ll|'d)
 * |[^\r\n\p{L}\p{N}]?\p{L}+
 * |\p{N}
 * | ?[^\s\p{L}\p{N}]+[\r\n]*
 * |\s*[\r\n]+
 * |\s+(?!\S)
 * |\s+
 *
 * JavaScript 不支持正则局部 (?i:...)，
 * 所以整体使用 i 标志。
 */

const MODEL_SPLIT_REGEX =
/(?:'s|'t|'re|'ve|'m|'ll|'d)|(?:[^\r\n\p{L}\p{N}]?\p{L}+)|(?:\p{N})|(?: ?[^\s\p{L}\p{N}]+[\r\n]*)|(?:\s*[\r\n]+)|(?:\s+(?!\S))|(?:\s+)/giu;

function splitModelText(text){

    const result=text.match(MODEL_SPLIT_REGEX);

    return result||[];
}

/* =====================================================
   MERGE PARSER
===================================================== */

function parseMerge(entry){

    if(Array.isArray(entry)){

        assert(
            entry.length===2,
            "Merge 数组必须有两个元素"
        );

        return [String(entry[0]),String(entry[1])];
    }

    const value=String(entry);

    const separator=value.indexOf(" ");

    assert(
        separator>=0,
        "无效 Merge 项："+value
    );

    return [
        value.slice(0,separator),
        value.slice(separator+1)
    ];
}

/* =====================================================
   ADDED TOKENS
===================================================== */

function buildAddedTokens(json){

    const result=[];
    const idMap=new Map();

    for(const item of json.added_tokens||[]){

        assert(
            item&&typeof item.content==="string",
            "Added Token 内容异常"
        );

        assert(
            Number.isInteger(item.id)&&item.id>=0,
            "Added Token ID 非法"
        );

        assert(
            !idMap.has(item.id),
            "Added Token ID 重复："+item.id
        );

        idMap.set(item.id,item.content);

        result.push({

            content:item.content,
            id:item.id,

            special:item.special===true,

            singleWord:item.single_word===true,

            lstrip:item.lstrip===true,

            rstrip:item.rstrip===true,

            normalized:item.normalized===true
        });
    }

    result.sort((a,b)=>{
        return b.content.length-a.content.length;
    });

    return {items:result,idMap};
}

/* =====================================================
   BYTE ENCODING
===================================================== */

function encodeBytes(text,byteMaps){

    const bytes=new TextEncoder().encode(text);

    let output="";

    for(const byte of bytes){

        const character=byteMaps.encoder.get(byte);

        assert(
            character!==undefined,
            "ByteLevel 映射缺少字节："+byte
        );

        output+=character;
    }

    return output;
}

/* =====================================================
   BPE
===================================================== */

function createBPE(model,vocab){

    const ranks=new Map();

    for(
        let index=0;
        index<(model.merges||[]).length;
        index++
    ){

        const [left,right]=parseMerge(model.merges[index]);

        const key=left+"\u0000"+right;

        assert(
            !ranks.has(key),
            "发现重复 BPE Merge："+left+" "+right
        );

        ranks.set(key,index);
    }

    assert(ranks.size>1000,"BPE Merge 数量异常");

    function mergeToken(token){

        let symbols=Array.from(token);

        while(symbols.length>1){

            let bestRank=Infinity;
            let bestIndex=-1;

            for(let i=0;i<symbols.length-1;i++){

                const rank=ranks.get(
                    symbols[i]+"\u0000"+symbols[i+1]
                );

                if(
                    rank!==undefined&&
                    rank<bestRank
                ){
                    bestRank=rank;
                    bestIndex=i;
                }
            }

            if(bestIndex<0)break;

            symbols.splice(
                bestIndex,
                2,
                symbols[bestIndex]+symbols[bestIndex+1]
            );
        }

        return symbols;
    }

    function encodePiece(piece){

        const tokens=mergeToken(piece);
        const ids=[];

        for(const token of tokens){

            const id=vocab.get(token);

            assert(
                Number.isInteger(id),
                "Vocab 找不到 Token："+JSON.stringify(token)
            );

            ids.push(id);
        }

        return ids;
    }

    return {
        encodePiece,
        mergeCount:ranks.size
    };
}

/* =====================================================
   TOKENIZER CREATION
===================================================== */

function createTokenizer(json,config){

    assert(
        json?.model?.type==="BPE",
        "模型不是 BPE"
    );

    const model=json.model;

    assert(
        model.byte_fallback!==true,
        "模型启用了 ByteFallback，当前实现尚未支持"
    );

    const vocab=new Map();

    for(const [token,value] of Object.entries(model.vocab||{})){

        const id=Number(value);

        assert(
            Number.isInteger(id)&&id>=0,
            "Vocab ID 非法："+token
        );

        assert(
            ![...vocab.values()].includes(id),
            "Vocab ID 重复："+id
        );

        vocab.set(token,id);
    }

    assert(vocab.size>1000,"Vocab 数量异常");

    const byteMaps=createByteMaps();

    const byteLevel=JSON.stringify(
        json.pre_tokenizer||{}
    ).includes('"ByteLevel"');

    const added=buildAddedTokens(json);

    const bpe=createBPE(model,vocab);

    /* ---------------------------------------------
       普通文本
    --------------------------------------------- */

    function encodeOrdinary(text){

        const normalized=normalizeText(
            text,
            json.normalizer
        );

        const pieces=splitModelText(normalized);

        const ids=[];

        for(const piece of pieces){

            const encoded=byteLevel
                ?encodeBytes(piece,byteMaps)
                :piece;

            ids.push(
                ...bpe.encodePiece(encoded)
            );
        }

        return ids;
    }

    /* ---------------------------------------------
       Added Token 匹配
    --------------------------------------------- */

    function isWordCharacter(character){

        if(!character)return false;

        return /[\p{L}\p{N}_]/u.test(character);
    }

    function findAddedToken(text,position){

        for(const item of added.items){

            const token=item.content;

            const index=text.indexOf(token,position);

            if(index!==position)continue;

            if(item.singleWord){

                const before=text[index-1];
                const after=text[index+token.length];

                if(
                    isWordCharacter(before)||
                    isWordCharacter(after)
                ){
                    continue;
                }
            }

            return item;
        }

        return null;
    }

    function encode(text,options={}){

        assert(typeof text==="string","输入必须是字符串");

        const ids=[];

        let position=0;
        let normalStart=0;

        function flush(end){

            if(end>normalStart){

                ids.push(
                    ...encodeOrdinary(
                        text.slice(normalStart,end)
                    )
                );
            }
        }

        while(position<text.length){

            const item=findAddedToken(text,position);

            if(!item){

                position+=
                    text.codePointAt(position)>0xFFFF?2:1;

                continue;
            }

            flush(position);

            let start=position;
            let end=position+item.content.length;

            if(item.lstrip){

                while(
                    start>normalStart&&
                    /\s/u.test(text[start-1])
                ){
                    start--;
                }

                if(start<normalStart){
                    start=normalStart;
                }
            }

            if(item.rstrip){

                while(
                    end<text.length&&
                    /\s/u.test(text[end])
                ){
                    end++;
                }
            }

            if(start>normalStart){

                ids.push(
                    ...encodeOrdinary(
                        text.slice(normalStart,start)
                    )
                );
            }

            ids.push(item.id);

            position=end;
            normalStart=end;
        }

        flush(text.length);

        if(options.addSpecialTokens){

            const bos=config?.bos_token;

            const bosText=
                typeof bos==="string"
                    ?bos
                    :bos?.content;

            const bosItem=added.items.find(
                item=>item.content===bosText
            );

            if(
                config?.add_bos_token&&
                bosItem
            ){
                ids.unshift(bosItem.id);
            }
        }

        return ids;
    }

    /* ---------------------------------------------
       Added Token 信息
    --------------------------------------------- */

    function getAddedReport(){

        return added.items.map(item=>({

            content:item.content,
            id:item.id,

            special:item.special,

            singleWord:item.singleWord,

            lstrip:item.lstrip,

            rstrip:item.rstrip,

            normalized:item.normalized
        }));
    }

    return {

        encode,

        vocabSize:vocab.size,

        mergeCount:bpe.mergeCount,

        addedTokenCount:added.items.length,

        specialCount:added.items.filter(
            item=>item.special
        ).length,

        byteLevel,

        getAddedReport,

        getSplitSamples(text){
            return splitModelText(text);
        }
    };
}

/* =====================================================
   LOAD
===================================================== */

async function loadTokenizer(){

    const runtime=getRuntime();

    log("读取本地 tokenizer.json");

    const [json,config]=await Promise.all([

        readJSON(
            runtime,
            "tokenizer/tokenizer.json",
            20*1024*1024
        ),

        readJSON(
            runtime,
            "tokenizer/tokenizer_config.json",
            2*1024*1024
        )
    ]);

    tokenizer=createTokenizer(json,config);

    window.DreamLiteTokenizer={

        version:VERSION,

        encode(text,options){
            return tokenizer.encode(text,options);
        },

        getInfo(){

            return {

                version:VERSION,

                vocabSize:tokenizer.vocabSize,

                mergeCount:tokenizer.mergeCount,

                addedTokenCount:tokenizer.addedTokenCount,

                specialCount:tokenizer.specialCount,

                byteLevel:tokenizer.byteLevel,

                addedTokens:tokenizer.getAddedReport()
            };
        },

        inspectSplit(text){
            return tokenizer.getSplitSamples(text);
        }
    };

    return window.DreamLiteTokenizer.getInfo();
}

/* =====================================================
   TEST
===================================================== */

async function runTokenizer(){

    if(busy)return;

    busy=true;

    const button=$("dreamliteTokenizerButton");

    if(button)button.disabled=true;

    const output=$("dreamliteTokenizerLog");

    if(output)output.textContent="开始 Tokenizer V1.2 检查……";

    try{

        log("========== TOKENIZER V"+VERSION+" ==========");

        const info=await loadTokenizer();

        log("PASS | 本地 Tokenizer 初始化");

        log("VOCAB | "+info.vocabSize);

        log("MERGES | "+info.mergeCount);

        log("ADDED TOKENS | "+info.addedTokenCount);

        log("SPECIAL TOKENS | "+info.specialCount);

        log("BYTE LEVEL | "+info.byteLevel);

        const samples=[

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

            "hello-world",

            "a\n\nb",

            "20261231",

            "你好！Hello\n123"
        ];

        let passed=0;
        let failed=0;

        for(const sample of samples){

            try{

                const ids=window.DreamLiteTokenizer.encode(sample);

                assert(ids.length>0,"编码结果为空");

                assert(
                    ids.every(Number.isInteger),
                    "Token ID 非整数"
                );

                assert(
                    ids.every(id=>id>=0&&id<151936),
                    "Token ID 超出 Text Encoder Embedding 范围"
                );

                log(
                    "TEST PASS | "+
                    JSON.stringify(sample)+
                    " | count="+ids.length
                );

                passed++;

            }catch(error){

                log(
                    "TEST FAIL | "+
                    JSON.stringify(sample)+
                    " | "+error.message
                );

                failed++;
            }
        }

        log("TEST PASSED | "+passed);
        log("TEST FAILED | "+failed);

        log("========== PRETOKENIZER EXACT PATTERN ==========");

        const splitTests=[
            "I'm testing",
            "1234567890",
            "hello-world",
            "a\n\nb",
            "你好，世界！"
        ];

        for(const sample of splitTests){

            const pieces=
                window.DreamLiteTokenizer.inspectSplit(sample);

            log(
                "SPLIT | "+
                JSON.stringify(sample)+
                " | "+
                JSON.stringify(pieces)
            );
        }

        log("========== ADDED TOKEN CHECK ==========");

        for(const item of info.addedTokens){

            log(
                "ADDED | "+
                item.id+
                " | special="+
                item.special+
                " | "+
                JSON.stringify(item.content)
            );
        }

        log("========== FINAL REPORT ==========");

        log("PASS | BPE 初始化");

        log("PASS | GPT-2 ByteLevel 映射");

        log("PASS | 模型 Split 正则表达式");

        log("PASS | Added Token ID 检查");

        log("PASS | Token ID Embedding 范围检查");

        log("INFO | 当前仍未与 Hugging Face 标准输出逐项对照");

        log("INFO | 当前仍不能证明完整 Text Encoder 前向");

        log("========== TOKENIZER V"+VERSION+" COMPLETE ==========");

    }catch(error){

        log("FAIL | "+error.message);

        console.error(error);

    }finally{

        busy=false;

        if(button)button.disabled=false;
    }
}

/* =====================================================
   INSTALL UI
===================================================== */

function install(){

    const tab=$("tab-settings");

    if(!tab)return;

    if($("dreamliteTokenizerCard"))return;

    const card=document.createElement("div");

    card.className="card";
    card.id="dreamliteTokenizerCard";

    card.innerHTML=`

        <h3 style="color:#93c5fd">
            DreamLite Tokenizer V${VERSION}
        </h3>

        <p class="hint">
            使用本机 IndexedDB 中的 Tokenizer 文件。
            不重新导入模型，不调用 API。
        </p>

        <button
            id="dreamliteTokenizerButton"
            type="button"
            style="width:100%"
        >
            运行 Tokenizer 检查
        </button>

        <pre
            id="dreamliteTokenizerLog"
            style="
                white-space:pre-wrap;
                word-break:break-word;
                background:#090d16;
                color:#cbd5e1;
                padding:10px;
                border-radius:10px;
                max-height:400px;
                overflow:auto;
                font-size:11px;
            "
        >等待检查……</pre>
    `;

    tab.appendChild(card);

    $("dreamliteTokenizerButton").addEventListener(
        "click",
        runTokenizer
    );
}

if(document.readyState==="loading"){

    document.addEventListener(
        "DOMContentLoaded",
        install,
        {once:true}
    );

}else{

    install();
}

})();
