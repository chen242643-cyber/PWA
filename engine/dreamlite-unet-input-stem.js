/**
 * DreamLite UNet Input Stem GPU Backend
 * V0.1.0
 *
 * Real WebGPU operations:
 * 1. encoder_hid_proj.0 Linear 2048 -> 2304
 * 2. encoder_hid_proj.1 RMSNorm 2304
 * 3. conv_in Conv2D 4 -> 256
 *
 * Reuses existing Runtime / GPU / IndexedDB.
 * No model re-import.
 *
 * This is the first real UNet stage.
 * It is NOT yet a complete UNet forward.
 */

(() => {
"use strict";

const VERSION = "0.1.0";

const UNET_PATH =
"unet/diffusion_pytorch_model.safetensors";

const IN_TEXT = 2048;
const OUT_TEXT = 2304;

const LATENT_CHANNELS = 4;
const STEM_CHANNELS = 256;

const EPSILON = 1e-5;

let runtimeRef = null;
let deviceRef = null;
let weights = null;
let pipelines = null;
let busy = false;

function assert(ok,message){
    if(!ok) throw new Error(message);
}

function finiteArray(data,name){

    assert(
        data && ArrayBuffer.isView(data),
        name+" 必须是 TypedArray"
    );

    for(let i=0;i<data.length;i++){

        if(!Number.isFinite(data[i])){
            throw new Error(
                name+" 包含 NaN/Infinity，index="+i
            );
        }
    }
}

function sameShape(actual,expected,name){

    assert(
        Array.isArray(actual) &&
        actual.length===expected.length &&
        actual.every((v,i)=>v===expected[i]),

        name+" Shape 错误，实际 ["+
        (actual||[]).join(",")+
        "]，预期 ["+
        expected.join(",")+"]"
    );
}

function checkBufferSize(device,bytes,label){

    assert(bytes>0,label+" Buffer 长度为 0");

    assert(
        bytes<=device.limits.maxBufferSize,
        label+" 超过 maxBufferSize"
    );

    assert(
        bytes<=device.limits.maxStorageBufferBindingSize,
        label+" 超过 maxStorageBufferBindingSize"
    );
}

function createStorage(device,data,label){

    const bytes=Math.max(
        4,
        Math.ceil(data.byteLength/4)*4
    );

    checkBufferSize(device,bytes,label);

    const buffer=device.createBuffer({
        size:bytes,
        usage:
            GPUBufferUsage.STORAGE|
            GPUBufferUsage.COPY_DST|
            GPUBufferUsage.COPY_SRC,
        label
    });

    device.queue.writeBuffer(
        buffer,
        0,
        data
    );

    return buffer;
}

function createUniform(device,data,label){

    const buffer=device.createBuffer({
        size:Math.max(
            16,
            Math.ceil(data.byteLength/16)*16
        ),
        usage:
            GPUBufferUsage.UNIFORM|
            GPUBufferUsage.COPY_DST,
        label
    });

    device.queue.writeBuffer(
        buffer,
        0,
        data
    );

    return buffer;
}

async function compile(device,code,label){

    const module=device.createShaderModule({
        code,
        label
    });

    if(module.getCompilationInfo){

        const info=await module.getCompilationInfo();

        const errors=info.messages.filter(
            x=>x.type==="error"
        );

        assert(
            errors.length===0,
            label+" WGSL 编译失败: "+
            errors.map(x=>x.message).join(" | ")
        );
    }

    return device.createComputePipelineAsync({
        layout:"auto",
        compute:{
            module,
            entryPoint:"main"
        },
        label
    });
}

async function readback(device,source,count,label){

    const bytes=count*4;

    checkBufferSize(
        device,
        bytes,
        label+" readback"
    );

    const target=device.createBuffer({
        size:bytes,
        usage:
            GPUBufferUsage.COPY_DST|
            GPUBufferUsage.MAP_READ,
        label:label+" readback"
    });

    try{

        const encoder=device.createCommandEncoder();

        encoder.copyBufferToBuffer(
            source,0,
            target,0,
            bytes
        );

        device.queue.submit([
            encoder.finish()
        ]);

        await device.queue.onSubmittedWorkDone();

        await target.mapAsync(
            GPUMapMode.READ
        );

        const result=new Float32Array(
            target.getMappedRange().slice(0)
        );

        target.unmap();

        finiteArray(result,label+" GPU 输出");

        return result;

    }finally{

        target.destroy();
    }
}

async function dispatch(
    device,
    pipeline,
    buffers,
    workgroups,
    label
){

    const bindGroup=device.createBindGroup({

        layout:pipeline.getBindGroupLayout(0),

        entries:buffers.map((buffer,binding)=>({
            binding,
            resource:{buffer}
        }))
    });

    const encoder=device.createCommandEncoder();

    const pass=encoder.beginComputePass({
        label
    });

    pass.setPipeline(pipeline);

    pass.setBindGroup(0,bindGroup);

    pass.dispatchWorkgroups(workgroups);

    pass.end();

    device.queue.submit([
        encoder.finish()
    ]);

    await device.queue.onSubmittedWorkDone();
}

/* =====================================
   LINEAR 2048 -> 2304
===================================== */

const LINEAR_SHADER = [

"struct P { inputDim:u32, outputDim:u32, tokens:u32, pad:u32 };",

"@group(0) @binding(0) var<storage,read> X:array<f32>;",
"@group(0) @binding(1) var<storage,read> W:array<f32>;",
"@group(0) @binding(2) var<storage,read> B:array<f32>;",
"@group(0) @binding(3) var<storage,read_write> Y:array<f32>;",
"@group(0) @binding(4) var<uniform> P0:P;",

"@compute @workgroup_size(64)",

"fn main(@builtin(global_invocation_id) gid:vec3<u32>) {",

" let idx=gid.x;",
" let total=P0.tokens*P0.outputDim;",

" if(idx>=total){return;}",

" let token=idx/P0.outputDim;",
" let outIndex=idx%P0.outputDim;",

" let xb=token*P0.inputDim;",
" let wb=outIndex*P0.inputDim;",

" var sum=B[outIndex];",

" for(var i=0u;i<P0.inputDim;i=i+1u){",
"   sum+=X[xb+i]*W[wb+i];",
" }",

" Y[idx]=sum;",

"}"

].join("\n");

/* =====================================
   RMS NORM 2304
===================================== */

const RMS_SHADER = [

"struct P { width:u32, tokens:u32, epsilon:f32, pad:u32 };",

"@group(0) @binding(0) var<storage,read> X:array<f32>;",
"@group(0) @binding(1) var<storage,read> W:array<f32>;",
"@group(0) @binding(2) var<storage,read_write> Y:array<f32>;",
"@group(0) @binding(3) var<uniform> P0:P;",

"@compute @workgroup_size(1)",

"fn main(@builtin(global_invocation_id) gid:vec3<u32>) {",

" let token=gid.x;",

" if(token>=P0.tokens){return;}",

" let base=token*P0.width;",

" var squareSum=0.0;",

" for(var i=0u;i<P0.width;i=i+1u){",
"   let v=X[base+i];",
"   squareSum+=v*v;",
" }",

" let inv=inverseSqrt(",
"   squareSum/f32(P0.width)+P0.epsilon",
" );",

" for(var i=0u;i<P0.width;i=i+1u){",
"   Y[base+i]=X[base+i]*inv*W[i];",
" }",

"}"

].join("\n");

/* =====================================
   UNET CONV IN
   NCHW INPUT / OIHW WEIGHTS
===================================== */

const CONV_IN_SHADER = [

"struct P { height:u32, width:u32, inC:u32, outC:u32 };",

"@group(0) @binding(0) var<storage,read> X:array<f32>;",
"@group(0) @binding(1) var<storage,read> W:array<f32>;",
"@group(0) @binding(2) var<storage,read> B:array<f32>;",
"@group(0) @binding(3) var<storage,read_write> Y:array<f32>;",
"@group(0) @binding(4) var<uniform> P0:P;",

"@compute @workgroup_size(128)",

"fn main(@builtin(global_invocation_id) gid:vec3<u32>) {",

" let idx=gid.x;",

" let plane=P0.height*P0.width;",
" let total=P0.outC*plane;",

" if(idx>=total){return;}",

" let oc=idx/plane;",
" let pixel=idx%plane;",

" let y=pixel/P0.width;",
" let x=pixel%P0.width;",

" var sum=B[oc];",

" for(var ic=0u;ic<P0.inC;ic=ic+1u){",

"  for(var ky=0u;ky<3u;ky=ky+1u){",

"   for(var kx=0u;kx<3u;kx=kx+1u){",

"    let iy=i32(y)+i32(ky)-1;",
"    let ix=i32(x)+i32(kx)-1;",

"    if(iy>=0 && iy<i32(P0.height) &&",
"       ix>=0 && ix<i32(P0.width)){",

"     let xi=ic*plane+u32(iy)*P0.width+u32(ix);",

"     let wi=oc*(P0.inC*9u)+ic*9u+ky*3u+kx;",

"     sum+=X[xi]*W[wi];",

"    }",

"   }",

"  }",

" }",

" Y[idx]=sum;",

"}"

].join("\n");

/* =====================================
   REAL WEIGHT LOADING
===================================== */

async function loadWeights(runtime){

    if(weights && runtimeRef===runtime){
        return weights;
    }

    const model=await runtime.readHeader(
        UNET_PATH
    );

    assert(
        model && model.header,
        "UNet Safetensors Header 不可用"
    );

    const specs=[

        [
            "encoder_hid_proj.0.weight",
            [OUT_TEXT,IN_TEXT]
        ],

        [
            "encoder_hid_proj.0.bias",
            [OUT_TEXT]
        ],

        [
            "encoder_hid_proj.1.weight",
            [OUT_TEXT]
        ],

        [
            "conv_in.weight",
            [STEM_CHANNELS,LATENT_CHANNELS,3,3]
        ],

        [
            "conv_in.bias",
            [STEM_CHANNELS]
        ]

    ];

    const loaded={};

    for(const [name,shape] of specs){

        const info=model.header[name];

        assert(
            info,
            "UNet 缺少真实权重: "+name
        );

        sameShape(info.shape,shape,name);

        const tensor=await runtime.readTensor(
            UNET_PATH,
            name
        );

        sameShape(tensor.shape,shape,name);

        finiteArray(tensor.data,name);

        loaded[name]=tensor.data;
    }

    weights=loaded;

    runtimeRef=runtime;

    return weights;
}

/* =====================================
   INITIALIZE
===================================== */

async function init(runtime){

    assert(
        runtime && runtime.status==="ready",
        "现有 DreamLite Runtime 尚未 ready"
    );

    assert(
        runtime.device,
        "现有 Runtime 没有 GPU Device"
    );

    assert(
        typeof runtime.readTensor==="function",
        "Runtime 缺少 readTensor"
    );

    assert(
        typeof runtime.readHeader==="function",
        "Runtime 缺少 readHeader"
    );

    if(deviceRef!==runtime.device){

        deviceRef=runtime.device;

        pipelines={

            linear:await compile(
                deviceRef,
                LINEAR_SHADER,
                "DreamLite Text Projection Linear"
            ),

            rms:await compile(
                deviceRef,
                RMS_SHADER,
                "DreamLite Text Projection RMSNorm"
            ),

            convIn:await compile(
                deviceRef,
                CONV_IN_SHADER,
                "DreamLite UNet conv_in"
            )

        };

        weights=null;

        runtimeRef=runtime;
    }

    await loadWeights(runtime);

    return {

        version:VERSION,

        runtimeReused:true,

        gpuReused:true,

        modelReimported:false,

        operations:[
            "encoder_hid_proj Linear",
            "encoder_hid_proj RMSNorm",
            "conv_in"
        ]

    };
}

/* =====================================
   TEXT CONDITIONING GPU
===================================== */

async function projectText(
    device,
    input,
    tokens,
    w
){

    const count=tokens*OUT_TEXT;

    const bytes=count*4;

    checkBufferSize(
        device,
        bytes,
        "Text Projection"
    );

    const owned=[];

    try{

        const x=createStorage(
            device,
            input,
            "Text Encoder Embeddings"
        );

        const weight=createStorage(
            device,
            w["encoder_hid_proj.0.weight"],
            "Text Projection Weight"
        );

        const bias=createStorage(
            device,
            w["encoder_hid_proj.0.bias"],
            "Text Projection Bias"
        );

        const linear=device.createBuffer({

            size:bytes,

            usage:
                GPUBufferUsage.STORAGE|
                GPUBufferUsage.COPY_SRC,

            label:"Text Projection Linear Output"

        });

        owned.push(
            x,
            weight,
            bias,
            linear
        );

        const params=createUniform(
            device,
            new Uint32Array([
                IN_TEXT,
                OUT_TEXT,
                tokens,
                0
            ]),
            "Text Projection Linear Params"
        );

        owned.push(params);

        await dispatch(
            device,
            pipelines.linear,
            [
                x,
                weight,
                bias,
                linear,
                params
            ],
            Math.ceil(count/64),
            "Text Projection Linear"
        );

        const normWeight=createStorage(
            device,
            w["encoder_hid_proj.1.weight"],
            "Text Projection RMSNorm Weight"
        );

        const normalized=device.createBuffer({

            size:bytes,

            usage:
                GPUBufferUsage.STORAGE|
                GPUBufferUsage.COPY_SRC,

            label:"Text Projection RMSNorm Output"

        });

        owned.push(
            normWeight,
            normalized
        );

        const paramBytes=new ArrayBuffer(16);

        const view=new DataView(paramBytes);

        view.setUint32(0,OUT_TEXT,true);
        view.setUint32(4,tokens,true);
        view.setFloat32(8,EPSILON,true);
        view.setUint32(12,0,true);

        const normParams=createUniform(
            device,
            new Uint8Array(paramBytes),
            "Text Projection RMSNorm Params"
        );

        owned.push(normParams);

        await dispatch(
            device,
            pipelines.rms,
            [
                linear,
                normWeight,
                normalized,
                normParams
            ],
            tokens,
            "Text Projection RMSNorm"
        );

        return await readback(
            device,
            normalized,
            count,
            "Projected Text Conditioning"
        );

    }finally{

        owned.forEach(buffer=>{
            try{buffer.destroy()}catch(_){}
        });
    }
}

/* =====================================
   REAL CONV IN GPU
===================================== */

async function runConvIn(
    device,
    sample,
    height,
    width,
    w
){

    const outputCount=
        STEM_CHANNELS*height*width;

    const bytes=outputCount*4;

    checkBufferSize(
        device,
        bytes,
        "UNet conv_in output"
    );

    const owned=[];

    try{

        const input=createStorage(
            device,
            sample,
            "UNet Latent Input"
        );

        const weight=createStorage(
            device,
            w["conv_in.weight"],
            "UNet conv_in Weight"
        );

        const bias=createStorage(
            device,
            w["conv_in.bias"],
            "UNet conv_in Bias"
        );

        const output=device.createBuffer({

            size:bytes,

            usage:
                GPUBufferUsage.STORAGE|
                GPUBufferUsage.COPY_SRC,

            label:"UNet conv_in Output"

        });

        owned.push(
            input,
            weight,
            bias,
            output
        );

        const params=createUniform(
            device,
            new Uint32Array([
                height,
                width,
                LATENT_CHANNELS,
                STEM_CHANNELS
            ]),
            "UNet conv_in Params"
        );

        owned.push(params);

        await dispatch(
            device,
            pipelines.convIn,
            [
                input,
                weight,
                bias,
                output,
                params
            ],
            Math.ceil(outputCount/128),
            "UNet conv_in"
        );

        return await readback(
            device,
            output,
            outputCount,
            "UNet conv_in"
        );

    }finally{

        owned.forEach(buffer=>{
            try{buffer.destroy()}catch(_){}
        });
    }
}

/* =====================================
   PUBLIC FORWARD INPUT
===================================== */

async function forwardInput(options={}){

    assert(
        !busy,
        "UNet Input Stem 正在执行"
    );

    busy=true;

    try{

        const runtime=
            window.DreamLiteLocal &&
            window.DreamLiteLocal.runtime;

        await init(runtime);

        const sample=options.sample;

        const embeddings=
            options.encoderHiddenStates;

        const height=Number(options.height);

        const width=Number(options.width);

        const tokens=Number(options.sequenceLength);

        assert(
            Number.isInteger(height)&&height>0,
            "Latent height 无效"
        );

        assert(
            Number.isInteger(width)&&width>0,
            "Latent width 无效"
        );

        assert(
            Number.isInteger(tokens)&&
            tokens>0&&
            tokens<=256,
            "Text token 数量无效"
        );

        assert(
            sample &&
            sample.length===
            LATENT_CHANNELS*height*width,
            "Latent 必须为 CHW [4,H,W]"
        );

        assert(
            embeddings &&
            embeddings.length===
            tokens*IN_TEXT,
            "Text Encoder Embeddings 必须为 [tokens,2048]"
        );

        finiteArray(sample,"Latent");

        finiteArray(
            embeddings,
            "Text Encoder Embeddings"
        );

        const w=await loadWeights(runtime);

        const context=await projectText(
            runtime.device,
            embeddings,
            tokens,
            w
        );

        const hidden=await runConvIn(
            runtime.device,
            sample,
            height,
            width,
            w
        );

        return {

            version:VERSION,

            verifiedGpuOperations:[

                "encoder_hid_proj.0 Linear 2048->2304",

                "encoder_hid_proj.1 RMSNorm 2304",

                "conv_in Conv2D 4->256 kernel=3 padding=1"

            ],

            context,

            contextShape:[
                tokens,
                OUT_TEXT
            ],

            hidden,

            hiddenShape:[
                STEM_CHANNELS,
                height,
                width
            ],

            completeUNetForward:false,

            imageGenerationReady:false

        };

    }finally{

        busy=false;
    }
}

/* =====================================
   GLOBAL API
===================================== */

window.DreamLiteUNetInputStem={

    version:VERSION,

    init,

    forwardInput,

    getStatus(){

        return {

            version:VERSION,

            initialized:!!(
                deviceRef &&
                pipelines &&
                weights
            ),

            completeUNetForward:false,

            imageGenerationReady:false

        };
    }

};

console.info(
    "[DreamLite UNet Input Stem] V"+
    VERSION+
    " loaded"
);

})();
