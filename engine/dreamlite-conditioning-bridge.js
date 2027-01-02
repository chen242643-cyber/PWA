/**
 * DreamLite Real Prompt Conditioning GPU Bridge
 * V1.0.0
 *
 * Real Text Encoder Output -> Real UNet Projection
 * Linear 2048 -> 2304
 * RMSNorm 2304
 *
 * Reuse existing Runtime / GPU / IndexedDB.
 * No model re-import.
 * No Transformer rerun.
 */

(() => {
"use strict";

const VERSION = "1.0.0";

const DB = "dreamlite-layer-state-v1";
const STORE = "states";

const UNET =
"unet/diffusion_pytorch_model.safetensors";

const IN = 2048;
const OUT = 2304;
const EPS = 1e-5;

let busy = false;

const $ = id => document.getElementById(id);

function assert(v,m){
    if(!v) throw new Error(m);
}

function log(s){
    const line =
        new Date().toLocaleTimeString()+
        " | CONDITIONING GPU V"+VERSION+
        " | "+s;

    console.log(line);

    const box=$("dreamliteConditioningLog");

    if(box){
        box.textContent +=
            (box.textContent ? "\n" : "")+line;

        box.scrollTop=box.scrollHeight;
    }
}

function status(s){
    const box=$("dreamliteConditioningStatus");
    if(box) box.textContent=s;
}

function openDB(){
    return new Promise((resolve,reject)=>{

        const request=indexedDB.open(DB);

        request.onsuccess=()=>{
            const db=request.result;

            if(!db.objectStoreNames.contains(STORE)){
                db.close();
                reject(new Error("缺少 states 数据表"));
                return;
            }

            resolve(db);
        };

        request.onerror=()=>reject(request.error);
    });
}

async function readRecord(key){

    const db=await openDB();

    try{

        return await new Promise((resolve,reject)=>{

            const tx=db.transaction(STORE,"readonly");

            const request=tx.objectStore(STORE).get(key);

            request.onsuccess=()=>{
                resolve(request.result||null);
            };

            request.onerror=()=>reject(request.error);

        });

    }finally{
        db.close();
    }
}

async function saveRecord(record){

    const db=await openDB();

    try{

        await new Promise((resolve,reject)=>{

            const tx=db.transaction(STORE,"readwrite");

            tx.objectStore(STORE).put(record);

            tx.oncomplete=resolve;

            tx.onerror=()=>reject(tx.error);

            tx.onabort=()=>reject(tx.error);

        });

    }finally{
        db.close();
    }
}

function validate(data,length,name){

    assert(data&&data.length===length,
        name+" 长度错误");

    for(let i=0;i<data.length;i++){

        assert(
            Number.isFinite(data[i]),
            name+" 存在 NaN/Infinity，index="+i
        );

    }
}

function statistics(data,name){

    let min=Infinity;
    let max=-Infinity;
    let sum=0;
    let nonZero=0;

    for(const v of data){

        assert(Number.isFinite(v),name+" 非有限值");

        min=Math.min(min,v);
        max=Math.max(max,v);
        sum+=v;

        if(v!==0) nonZero++;
    }

    const result={
        min,
        max,
        mean:sum/data.length,
        nonZero,
        length:data.length
    };

    log(
        "DIAG | "+name+
        " | length="+result.length+
        " | min="+min+
        " | max="+max+
        " | mean="+result.mean+
        " | nonZero="+nonZero
    );

    return result;
}

function createBuffer(device,data,usage,label){

    const size=Math.max(
        16,
        Math.ceil(data.byteLength/16)*16
    );

    assert(
        size<=device.limits.maxBufferSize,
        label+" 超出 GPU Buffer 限额"
    );

    assert(
        size<=device.limits.maxStorageBufferBindingSize,
        label+" 超出 Storage Buffer 限额"
    );

    const buffer=device.createBuffer({
        size,
        usage:usage|GPUBufferUsage.COPY_DST,
        label
    });

    device.queue.writeBuffer(buffer,0,data);

    return buffer;
}

const LINEAR_SHADER=`

struct Params {
    inputDim:u32,
    outputDim:u32,
    tokens:u32,
    pad:u32
};

@group(0) @binding(0)
var<storage,read> X:array<f32>;

@group(0) @binding(1)
var<storage,read> W:array<f32>;

@group(0) @binding(2)
var<storage,read> B:array<f32>;

@group(0) @binding(3)
var<storage,read_write> Y:array<f32>;

@group(0) @binding(4)
var<uniform> P:Params;

@compute @workgroup_size(64)
fn main(
    @builtin(global_invocation_id) gid:vec3<u32>
){

    let idx=gid.x;

    let total=P.tokens*P.outputDim;

    if(idx>=total){
        return;
    }

    let token=idx/P.outputDim;
    let outputIndex=idx%P.outputDim;

    let xBase=token*P.inputDim;
    let wBase=outputIndex*P.inputDim;

    var sum=B[outputIndex];

    for(
        var i=0u;
        i<P.inputDim;
        i=i+1u
    ){
        sum+=X[xBase+i]*W[wBase+i];
    }

    Y[idx]=sum;
}
`;

const RMS_SHADER=`

struct Params {
    width:u32,
    tokens:u32,
    epsilon:f32,
    pad:u32
};

@group(0) @binding(0)
var<storage,read> X:array<f32>;

@group(0) @binding(1)
var<storage,read> W:array<f32>;

@group(0) @binding(2)
var<storage,read_write> Y:array<f32>;

@group(0) @binding(3)
var<uniform> P:Params;

@compute @workgroup_size(1)
fn main(
    @builtin(global_invocation_id) gid:vec3<u32>
){

    let token=gid.x;

    if(token>=P.tokens){
        return;
    }

    let base=token*P.width;

    var squareSum=0.0;

    for(
        var i=0u;
        i<P.width;
        i=i+1u
    ){
        let v=X[base+i];
        squareSum+=v*v;
    }

    let inverseRms=inverseSqrt(
        squareSum/f32(P.width)+P.epsilon
    );

    for(
        var i=0u;
        i<P.width;
        i=i+1u
    ){
        Y[base+i]=
            X[base+i]*
            inverseRms*
            W[i];
    }
}
`;

async function dispatch(
    device,
    code,
    buffers,
    groups,
    label
){

    const module=device.createShaderModule({
        code,
        label
    });

    if(module.getCompilationInfo){

        const info=await module.getCompilationInfo();

        const errors=info.messages.filter(
            m=>m.type==="error"
        );

        assert(
            errors.length===0,
            label+" WGSL 编译失败："+errors.map(e=>e.message).join("; ")
        );
    }

    const pipeline=device.createComputePipeline({
        layout:"auto",
        compute:{
            module,
            entryPoint:"main"
        }
    });

    const bindGroup=device.createBindGroup({

        layout:pipeline.getBindGroupLayout(0),

        entries:buffers.map((buffer,binding)=>({
            binding,
            resource:{buffer}
        }))

    });

    const encoder=device.createCommandEncoder();

    const pass=encoder.beginComputePass();

    pass.setPipeline(pipeline);
    pass.setBindGroup(0,bindGroup);
    pass.dispatchWorkgroups(groups);

    pass.end();

    device.queue.submit([encoder.finish()]);

    await device.queue.onSubmittedWorkDone();
}

async function runGPU(
    device,
    input,
    weight,
    bias,
    normWeight,
    tokens
){

    const count=tokens*OUT;
    const bytes=count*4;

    assert(
        bytes<=device.limits.maxStorageBufferBindingSize,
        "输出超出 GPU Storage 限额"
    );

    const buffers=[];

    let readback=null;

    try{

        const x=createBuffer(
            device,input,
            GPUBufferUsage.STORAGE,
            "Text Input"
        );

        buffers.push(x);

        const w=createBuffer(
            device,weight,
            GPUBufferUsage.STORAGE,
            "Projection Weight"
        );

        buffers.push(w);

        const b=createBuffer(
            device,bias,
            GPUBufferUsage.STORAGE,
            "Projection Bias"
        );

        buffers.push(b);

        const linear=device.createBuffer({
            size:bytes,
            usage:
                GPUBufferUsage.STORAGE|
                GPUBufferUsage.COPY_SRC
        });

        buffers.push(linear);

        const p=createBuffer(
            device,
            new Uint32Array([IN,OUT,tokens,0]),
            GPUBufferUsage.UNIFORM,
            "Linear Params"
        );

        buffers.push(p);

        log("GPU DISPATCH | Linear 2048 -> 2304");

        await dispatch(
            device,
            LINEAR_SHADER,
            [x,w,b,linear,p],
            Math.ceil(count/64),
            "Conditioning Linear"
        );

        log("PASS | GPU Linear");

        const nw=createBuffer(
            device,normWeight,
            GPUBufferUsage.STORAGE,
            "RMSNorm Weight"
        );

        buffers.push(nw);

        const normalized=device.createBuffer({
            size:bytes,
            usage:
                GPUBufferUsage.STORAGE|
                GPUBufferUsage.COPY_SRC
        });

        buffers.push(normalized);

        const paramBytes=new ArrayBuffer(16);
        const paramView=new DataView(paramBytes);

        paramView.setUint32(0,OUT,true);
        paramView.setUint32(4,tokens,true);
        paramView.setFloat32(8,EPS,true);
        paramView.setUint32(12,0,true);

        const np=createBuffer(
            device,
            new Uint8Array(paramBytes),
            GPUBufferUsage.UNIFORM,
            "RMSNorm Params"
        );

        buffers.push(np);

        log("GPU DISPATCH | RMSNorm 2304");

        await dispatch(
            device,
            RMS_SHADER,
            [linear,nw,normalized,np],
            tokens,
            "Conditioning RMSNorm"
        );

        log("PASS | GPU RMSNorm");

        readback=device.createBuffer({
            size:bytes,
            usage:
                GPUBufferUsage.COPY_DST|
                GPUBufferUsage.MAP_READ
        });

        const encoder=device.createCommandEncoder();

        encoder.copyBufferToBuffer(
            normalized,0,
            readback,0,
            bytes
        );

        device.queue.submit([encoder.finish()]);

        await device.queue.onSubmittedWorkDone();

        await readback.mapAsync(GPUMapMode.READ);

        const output=new Float32Array(
            readback.getMappedRange().slice(0)
        );

        readback.unmap();

        return output;

    }finally{

        if(readback){
            try{readback.destroy()}catch(_){}
        }

        for(const buffer of buffers){
            try{buffer.destroy()}catch(_){}
        }

    }
}

async function run(){

    if(busy)return;

    busy=true;

    const button=$("dreamliteConditioningRun");

    if(button) button.disabled=true;

    try{

        log("========== REAL CONDITIONING START ==========");

        const runtime=
            window.DreamLiteLocal?.runtime;

        assert(
            runtime&&
            runtime.status==="ready",
            "现有 Runtime 未就绪"
        );

        assert(runtime.device,"GPU Device 不存在");

        assert(
            typeof runtime.readTensor==="function",
            "Runtime 缺少 readTensor"
        );

        log("PASS | Reuse Existing Runtime");
        log("PASS | Reuse Existing GPU Device");

        /*
         * 读取已经完成的 Text Encoder 输出
         */

        const record=await readRecord("text-final");

        assert(record,"找不到 text-final");

        assert(
            record.hiddenStates instanceof ArrayBuffer,
            "text-final 数据格式错误"
        );

        assert(
            Number(record.hiddenSize)===IN,
            "Text Encoder Hidden Size 不等于2048"
        );

        const tokens=Number(record.sequenceLength);

        assert(
            Number.isInteger(tokens)&&
            tokens>0&&
            tokens<=256,
            "Token 数量异常"
        );

        const input=new Float32Array(
            record.hiddenStates.slice(0)
        );

        validate(
            input,
            tokens*IN,
            "Text Encoder Input"
        );

        log("PASS | IndexedDB text-final Restore");

        log("PROMPT | "+(record.prompt||"Unknown"));

        log("INPUT SHAPE | ["+tokens+",2048]");

        statistics(input,"Text Encoder Embeddings");

        /*
         * 防止使用旧 Prompt
         */

        const currentPrompt=
            $("imagePrompt")?.value.trim()||"";

        if(
            currentPrompt&&
            record.prompt&&
            currentPrompt!==record.prompt
        ){

            throw new Error(
                "当前提示词与已保存 Text Encoder 输出不一致。" +
                "当前："+currentPrompt+
                "；已编码："+record.prompt+
                "。不能混用不同 Prompt 的 Embeddings。"
            );
        }

        /*
         * 读取真实 UNet 权重
         */

        const specs=[
            ["encoder_hid_proj.0.weight",[OUT,IN]],
            ["encoder_hid_proj.0.bias",[OUT]],
            ["encoder_hid_proj.1.weight",[OUT]]
        ];

        const tensors={};

        for(const [name,shape] of specs){

            const t=await runtime.readTensor(
                UNET,
                name
            );

            assert(
                t&&
                JSON.stringify(t.shape)===
                JSON.stringify(shape),
                name+" Shape 错误"
            );

            validate(
                t.data,
                shape.reduce((a,b)=>a*b,1),
                name
            );

            tensors[name]=t.data;

            log(
                "PASS | REAL WEIGHT | "+
                name+
                " | ["+shape.join(",")+"]"+
                " | "+t.dtype
            );
        }

        /*
         * 模型配置已确认：
         * text_proj_rms
         */

        const modelConfig=
            window.DreamLitePipelineModule?.DREAMLITE_CONFIG;

        if(modelConfig?.unet?.encoderProjection){

            assert(
                modelConfig.unet.encoderProjection==="text_proj_rms",
                "Projection 类型不匹配"
            );
        }

        log("PASS | Projection Type = text_proj_rms");

        log("RMSNorm epsilon = "+EPS);

        /*
         * 执行真实 GPU
         */

        const output=await runGPU(
            runtime.device,
            input,
            tensors["encoder_hid_proj.0.weight"],
            tensors["encoder_hid_proj.0.bias"],
            tensors["encoder_hid_proj.1.weight"],
            tokens
        );

        validate(
            output,
            tokens*OUT,
            "Conditioning Output"
        );

        const outputStats=statistics(
            output,
            "Projected Conditioning"
        );

        assert(
            outputStats.nonZero>0,
            "Conditioning 输出全零"
        );

        /*
         * 保存新的独立检查点
         * 不覆盖 text-final
         */

        const result={
            version:VERSION,
            success:true,
            prompt:record.prompt||"",
            tokenIds:record.tokenIds||[],
            sequenceLength:tokens,
            inputHiddenSize:IN,
            hiddenSize:OUT,
            outputShape:[tokens,OUT],
            projection:"Linear + RMSNorm",
            epsilon:EPS,
            sourceKey:"text-final",
            savedAt:new Date().toISOString(),
            stats:outputStats,
            embeddings:output
        };

        await saveRecord({

            key:"conditioning-final",

            version:VERSION,

            prompt:result.prompt,

            tokenIds:result.tokenIds,

            sequenceLength:tokens,

            hiddenSize:OUT,

            outputShape:result.outputShape,

            projection:result.projection,

            epsilon:EPS,

            savedAt:result.savedAt,

            embeddings:output.buffer.slice(0)

        });

        window.DreamLiteConditioningResult=result;

        log("PASS | GPU Conditioning Forward");

        log("PASS | Output Shape ["+tokens+",2304]");

        log("PASS | IndexedDB conditioning-final");

        log("FULL UNET GPU FORWARD | NOT YET CONNECTED");

        log("IMAGE GENERATION READY | false");

        status(
            "真实 Prompt Conditioning 已完成，输出已保存"
        );

        return result;

    }catch(error){

        log("FATAL | "+(error.stack||error.message));

        status("执行失败："+error.message);

        window.DreamLiteConditioningResult={
            success:false,
            error:error.message
        };

        throw error;

    }finally{

        busy=false;

        if(button){
            button.disabled=false;
        }
    }
}

function install(){

    const target=$("tab-image");

    if(!target)return false;

    if($("dreamliteConditioningCard"))return true;

    const card=document.createElement("section");

    card.className="card";
    card.id="dreamliteConditioningCard";

    card.innerHTML=\`
        <h3 style="color:#c4b5fd">
            DreamLite Real Conditioning GPU V\${VERSION}
        </h3>

        <p class="hint">
            读取已保存的 Text Encoder 输出。
            不重新执行 Layer 0–27。
            使用真实 UNet 权重完成 2048→2304 投影和 RMSNorm。
        </p>

        <div id="dreamliteConditioningStatus"
        class="hint">等待执行</div>

        <button id="dreamliteConditioningRun"
        type="button"
        style="width:100%;margin-top:10px">
            执行真实 Prompt Conditioning GPU
        </button>

        <pre id="dreamliteConditioningLog"
        style="white-space:pre-wrap;overflow-wrap:anywhere;
        background:#080d18;color:#d1d5db;padding:10px;
        border-radius:10px;max-height:420px;overflow:auto;
        font-size:11px;line-height:1.55">
等待执行……
        </pre>
    \`;

    target.appendChild(card);

    $("dreamliteConditioningRun").addEventListener(
        "click",
        async()=>{
            try{
                await run();
            }catch(_){}
        }
    );

    return true;
}

window.DreamLiteConditioning={
    version:VERSION,
    run,
    getResult:()=>window.DreamLiteConditioningResult||null
};

function boot(){

    if(install())return;

    const observer=new MutationObserver(()=>{

        if(install()){
            observer.disconnect();
        }

    });

    observer.observe(
        document.documentElement,
        {childList:true,subtree:true}
    );

    setTimeout(()=>observer.disconnect(),30000);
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
