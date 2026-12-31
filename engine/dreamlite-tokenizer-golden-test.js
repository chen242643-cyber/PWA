/*
 * DreamLite Tokenizer Golden Test V1.0.2
 * Initialization Diagnostics
 *
 * Local IndexedDB only
 * No API
 * No CDN
 * No model re-import
 */
(() => {
"use strict";

const VERSION = "1.0.2";

const CARD_ID = "dreamliteGoldenTestCard";
const LOG_ID = "dreamliteGoldenTestLog";
const BUTTON_ID = "dreamliteGoldenTestButton";

const SPECIAL_REFERENCES = [
  ["<|endoftext|>",151643],
  ["<|im_start|>",151644],
  ["<|im_end|>",151645],
  ["<|object_ref_start|>",151646],
  ["<|object_ref_end|>",151647],
  ["<|box_start|>",151648],
  ["<|box_end|>",151649],
  ["<|quad_start|>",151650],
  ["<|quad_end|>",151651],
  ["<|vision_start|>",151652],
  ["<|vision_end|>",151653],
  ["<|vision_pad|>",151654],
  ["<|image_pad|>",151655],
  ["<|video_pad|>",151656]
];

let running = false;

function el(id){
  return document.getElementById(id);
}

function log(message){
  const line =
    new Date().toLocaleTimeString() +
    " | GOLDEN | " + message;

  console.log(line);

  const box = el(LOG_ID);

  if(box){
    box.textContent +=
      (box.textContent ? "\n" : "") + line;

    box.scrollTop = box.scrollHeight;
  }
}

function same(actual,expected){
  return Array.isArray(actual) &&
    actual.length === expected.length &&
    actual.every((v,i)=>v===expected[i]);
}

function getRuntimeStatus(){

  const runtime = window.DreamLiteLocal?.runtime;

  if(!runtime){
    return {
      exists:false,
      status:"MISSING"
    };
  }

  return {
    exists:true,
    status:runtime.status || "UNKNOWN"
  };
}

async function getTokenizer(){

  log("检查 Tokenizer 全局对象");

  if(
    window.DreamLiteTokenizer &&
    typeof window.DreamLiteTokenizer.encode === "function"
  ){
    log("PASS | Tokenizer 已经初始化");

    return window.DreamLiteTokenizer;
  }

  log("Tokenizer 尚未初始化");

  const runtimeStatus = getRuntimeStatus();

  log("Runtime EXISTS | "+runtimeStatus.exists);
  log("Runtime STATUS | "+runtimeStatus.status);

  if(!runtimeStatus.exists){
    throw new Error(
      "DreamLiteLocal Runtime 不存在。请先连接本地 Runtime。"
    );
  }

  if(runtimeStatus.status !== "ready"){
    throw new Error(
      "DreamLite Runtime 尚未 ready。当前状态："+runtimeStatus.status
    );
  }

  const loader = window.DreamLiteTokenizerLoader;

  if(!loader){
    throw new Error(
      "DreamLiteTokenizerLoader 不存在。请检查 tokenizer.js 是否加载。"
    );
  }

  if(typeof loader.initialize !== "function"){
    throw new Error(
      "Tokenizer Loader.initialize 不是可调用函数。"
    );
  }

  log("PASS | Tokenizer Loader 存在");
  log("开始调用 Loader.initialize()");

  try{

    const result = await loader.initialize();

    log("PASS | Loader.initialize() 已返回");

    if(result){
      log("INITIALIZE RESULT | "+JSON.stringify(result));
    }

  }catch(error){

    log("INITIALIZE ERROR NAME | "+(error.name||"Error"));
    log("INITIALIZE ERROR MESSAGE | "+(error.message||String(error)));

    if(error.stack){
      log("INITIALIZE ERROR STACK |");
      log(error.stack);
    }

    throw error;
  }

  if(
    !window.DreamLiteTokenizer ||
    typeof window.DreamLiteTokenizer.encode !== "function"
  ){
    throw new Error(
      "Loader 已返回，但 window.DreamLiteTokenizer 不可用。"
    );
  }

  log("PASS | Tokenizer 初始化完成");

  return window.DreamLiteTokenizer;
}

function createCard(){

  if(el(CARD_ID)) return;

  const parent =
    el("tab-settings") ||
    el("tab-image");

  if(!parent){
    console.warn("找不到设置页或图片页");
    return;
  }

  const card = document.createElement("div");

  card.className = "card";
  card.id = CARD_ID;

  card.innerHTML = `
    <h3 style="color:#93c5fd;margin:0 0 10px">
      Tokenizer Golden Test V${VERSION}
    </h3>

    <div class="hint">
      Tokenizer 初始化诊断及 Special Token 检查。<br>
      复用现有 Runtime 和 IndexedDB。<br>
      不会重新导入模型，不调用在线 API。
    </div>

    <button id="${BUTTON_ID}" type="button"
      style="margin-top:12px">
      执行 Golden Test
    </button>

    <pre id="${LOG_ID}"
      style="
        white-space:pre-wrap;
        overflow-wrap:anywhere;
        max-height:500px;
        overflow:auto;
        font-size:12px;
        line-height:1.6;
        color:#d1d5db;
        margin-top:12px
      ">等待执行……</pre>
  `;

  parent.appendChild(card);

  el(BUTTON_ID).addEventListener("click",run);
}

async function run(){

  if(running) return;

  running = true;

  const button = el(BUTTON_ID);
  const output = el(LOG_ID);

  if(output){
    output.textContent = "";
  }

  if(button){
    button.disabled = true;
    button.textContent = "测试中……";
  }

  let passed = 0;
  let failed = 0;

  try{

    log("========== TOKENIZER GOLDEN TEST V"+VERSION+" ==========");

    log("检查本地 Runtime");

    const runtimeStatus = getRuntimeStatus();

    log("Runtime EXISTS | "+runtimeStatus.exists);
    log("Runtime STATUS | "+runtimeStatus.status);

    log("复用现有 IndexedDB");
    log("不会重新导入模型");

    const tokenizer = await getTokenizer();

    log("PASS | Tokenizer 初始化");

    const info = tokenizer.getInfo
      ? tokenizer.getInfo()
      : null;

    if(info){

      log("TOKENIZER VERSION | "+info.version);
      log("VOCAB SIZE | "+info.vocabSize);
      log("MERGE COUNT | "+info.mergeCount);
      log("ADDED TOKENS | "+info.addedTokenCount);
      log("SPECIAL TOKENS | "+info.specialCount);
      log("BYTE LEVEL | "+info.byteLevel);
    }

    log("");
    log("========== SPECIAL TOKEN CHECK ==========");

    for(const [token,expected] of SPECIAL_REFERENCES){

      try{

        const actual = tokenizer.encode(token);

        if(same(actual,[expected])){

          passed++;

          log(
            "PASS | "+token+
            " | ID="+expected
          );

        }else{

          failed++;

          log(
            "FAIL | "+token+
            " | EXPECTED="+expected+
            " | ACTUAL="+JSON.stringify(actual)
          );
        }

      }catch(error){

        failed++;

        log(
          "FAIL | "+token+
          " | "+(error.message||String(error))
        );
      }
    }

    log("");
    log("========== BASIC ENCODING CHECK ==========");

    const samples = [
      "Hello",
      "Hello world!",
      "DreamLite local image generation",
      "你好，世界！",
      "柴犬",
      "こんにちは",
      "안녕하세요",
      "1234567890",
      "AI image generation",
      "café"
    ];

    for(const sample of samples){

      try{

        const ids = tokenizer.encode(sample);

        if(Array.isArray(ids) && ids.length > 0){

          passed++;

          log(
            "PASS | "+JSON.stringify(sample)+
            " | TOKEN COUNT="+ids.length
          );

        }else{

          failed++;

          log(
            "FAIL | "+JSON.stringify(sample)+
            " | EMPTY TOKEN RESULT"
          );
        }

      }catch(error){

        failed++;

        log(
          "FAIL | "+JSON.stringify(sample)+
          " | "+(error.message||String(error))
        );
      }
    }

    log("");
    log("========== FINAL REPORT ==========");

    log("PASS COUNT | "+passed);
    log("FAIL COUNT | "+failed);

    log("SPECIAL TOKEN TESTS | "+SPECIAL_REFERENCES.length);
    log("BASIC ENCODING TESTS | "+samples.length);

    if(failed === 0){

      log("RESULT | ALL AVAILABLE CHECKS PASSED");

    }else{

      log("RESULT | MISMATCH FOUND");
    }

    log("INFO | 未执行独立 Hugging Face Golden Vector 对照");
    log("INFO | 尚不能证明完整 Hugging Face 兼容");
    log("INFO | 尚不能证明 Text Encoder GPU 前向");

    log("========== TEST COMPLETE ==========");

  }catch(error){

    log("");
    log("========== ERROR DETAILS ==========");

    log("ERROR NAME | "+(error.name||"Error"));

    log(
      "ERROR MESSAGE | "+
      (error.message||String(error))
    );

    if(error.stack){

      log("ERROR STACK |");
      log(error.stack);
    }

    log("RESULT | TEST DID NOT COMPLETE");

  }finally{

    running = false;

    if(button){
      button.disabled = false;
      button.textContent = "重新执行 Golden Test";
    }
  }
}

function boot(){

  createCard();

  if(!el(CARD_ID)){

    let count = 0;

    const timer = setInterval(()=>{

      count++;

      createCard();

      if(el(CARD_ID) || count >= 20){
        clearInterval(timer);
      }

    },250);
  }
}

if(document.readyState === "loading"){

  document.addEventListener(
    "DOMContentLoaded",
    boot,
    {once:true}
  );

}else{

  boot();
}

})();
