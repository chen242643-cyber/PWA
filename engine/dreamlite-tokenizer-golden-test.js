/*
 * DreamLite Tokenizer Golden Test V1.0.1
 * 本地 Tokenizer 官方参考测试
 * 不下载模型、不重新导入、不调用在线 API
 */
(() => {
"use strict";

const VERSION = "1.0.1";
const CARD_ID = "dreamliteGoldenTestCard";
const LOG_ID = "dreamliteGoldenTestLog";
const BUTTON_ID = "dreamliteGoldenTestButton";

const OFFICIAL_REFERENCE = [
  {
    name: "Qwen3 reference",
    text: "Hello, world!",
    ids: [9707, 11, 1879, 0]
  }
];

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

async function getTokenizer(){

  if(
    window.DreamLiteTokenizer &&
    typeof window.DreamLiteTokenizer.encode==="function"
  ){
    return window.DreamLiteTokenizer;
  }

  const loader = window.DreamLiteTokenizerLoader;

  if(!loader || typeof loader.initialize!=="function"){
    throw new Error(
      "Tokenizer Loader 不存在，请检查 tokenizer.js V1.3.0"
    );
  }

  log("Tokenizer 尚未初始化，开始自动初始化");

  await loader.initialize();

  if(
    !window.DreamLiteTokenizer ||
    typeof window.DreamLiteTokenizer.encode!=="function"
  ){
    throw new Error("Tokenizer 自动初始化失败");
  }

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

  const card=document.createElement("div");

  card.className="card";
  card.id=CARD_ID;

  card.innerHTML=`
    <h3 style="color:#93c5fd;margin:0 0 10px">
      Tokenizer Golden Test V${VERSION}
    </h3>

    <div class="hint">
      比较本地 Tokenizer 与官方参考 Token ID。
      同时检查当前模型的14个 Special Token。
      不会重新导入模型。
    </div>

    <button id="${BUTTON_ID}" type="button"
      style="margin-top:12px">
      执行 Golden Test
    </button>

    <pre id="${LOG_ID}"
      style="
        white-space:pre-wrap;
        overflow-wrap:anywhere;
        max-height:400px;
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

  running=true;

  const button=el(BUTTON_ID);
  const output=el(LOG_ID);

  if(output) output.textContent="";

  if(button){
    button.disabled=true;
    button.textContent="测试中……";
  }

  let passed=0;
  let failed=0;

  try{

    log("========== TOKENIZER GOLDEN TEST V"+VERSION+" ==========");

    log("复用现有 Runtime");
    log("复用现有 IndexedDB");
    log("不会重新导入模型");

    const tokenizer=await getTokenizer();

    log("PASS | 本地 Tokenizer 初始化");

    log("");
    log("========== OFFICIAL REFERENCE ==========");

    for(const test of OFFICIAL_REFERENCE){

      try{

        const actual=tokenizer.encode(test.text);

        if(same(actual,test.ids)){

          passed++;

          log("PASS | "+test.name);
          log("INPUT | "+JSON.stringify(test.text));
          log("EXPECTED | "+JSON.stringify(test.ids));
          log("ACTUAL | "+JSON.stringify(actual));

        }else{

          failed++;

          log("FAIL | "+test.name);
          log("INPUT | "+JSON.stringify(test.text));
          log("EXPECTED | "+JSON.stringify(test.ids));
          log("ACTUAL | "+JSON.stringify(actual));
        }

      }catch(error){

        failed++;

        log("FAIL | "+test.name+" | "+error.message);
      }
    }

    log("");
    log("========== SPECIAL TOKEN CHECK ==========");

    for(const [token,expected] of SPECIAL_REFERENCES){

      try{

        const actual=tokenizer.encode(token);

        if(same(actual,[expected])){

          passed++;

          log("PASS | "+token+" | ID="+expected);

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

        log("FAIL | "+token+" | "+error.message);
      }
    }

    log("");
    log("========== FINAL REPORT ==========");

    log("PASS COUNT | "+passed);
    log("FAIL COUNT | "+failed);

    if(failed===0){
      log("RESULT | ALL AVAILABLE CHECKS PASSED");
    }else{
      log("RESULT | MISMATCH FOUND");
    }

    log("OFFICIAL REFERENCE VECTORS | "+OFFICIAL_REFERENCE.length);
    log("SPECIAL TOKEN CHECKS | "+SPECIAL_REFERENCES.length);

    log("INFO | 当前官方参考向量只有1条");
    log("INFO | Special Token 检查依据当前模型配置");
    log("INFO | 通过不代表完整 Hugging Face 兼容");
    log("INFO | 不代表 Text Encoder GPU 前向完成");

    log("========== TEST COMPLETE ==========");

  }catch(error){

    log("FATAL | "+(error.stack||error.message||String(error)));
    log("RESULT | TEST DID NOT COMPLETE");

  }finally{

    running=false;

    if(button){
      button.disabled=false;
      button.textContent="重新执行 Golden Test";
    }
  }
}

function boot(){

  createCard();

  if(!el(CARD_ID)){

    let count=0;

    const timer=setInterval(()=>{

      count++;

      createCard();

      if(el(CARD_ID)||count>=20){
        clearInterval(timer);
      }

    },250);
  }
}

if(document.readyState==="loading"){

  document.addEventListener(
    "DOMContentLoaded",
    boot,
    {once:true}
  );

}else{

  boot();
}

})();
