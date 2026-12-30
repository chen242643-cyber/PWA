/**
 * DreamLite AutoencoderTiny WebGPU Decoder
 * V1.0
 *
 * Real VAE weights from existing IndexedDB.
 * Reuses existing WebGPURuntime and GPU Device.
 *
 * No API.
 * No server.
 * No model download.
 * No IndexedDB reinitialization.
 */

"use strict";

const VAE_PATH =
  "vae/diffusion_pytorch_model.safetensors";

const WGSL_CONV = `
struct Params {
  width: u32,
  height: u32,
  inChannels: u32,
  outChannels: u32,
  activation: u32,
  total: u32,
  pad0: u32,
  pad1: u32
};

@group(0) @binding(0)
var<storage, read> inputData: array<f32>;

@group(0) @binding(1)
var<storage, read> weights: array<f32>;

@group(0) @binding(2)
var<storage, read> biases: array<f32>;

@group(0) @binding(3)
var<storage, read_write> outputData: array<f32>;

@group(0) @binding(4)
var<uniform> p: Params;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let index = gid.x;

  if (index >= p.total) {
    return;
  }

  let plane = p.width * p.height;

  let oc = index / plane;
  let pixel = index % plane;

  let y = pixel / p.width;
  let x = pixel % p.width;

  var sum = biases[oc];

  for (var ic = 0u; ic < p.inChannels; ic++) {
    for (var ky = 0u; ky < 3u; ky++) {
      for (var kx = 0u; kx < 3u; kx++) {

        let iy = i32(y) + i32(ky) - 1;
        let ix = i32(x) + i32(kx) - 1;

        if (
          iy >= 0 &&
          ix >= 0 &&
          iy < i32(p.height) &&
          ix < i32(p.width)
        ) {
          let inputIndex =
            ic * plane +
            u32(iy) * p.width +
            u32(ix);

          let weightIndex =
            oc * p.inChannels * 9u +
            ic * 9u +
            ky * 3u +
            kx;

          sum +=
            inputData[inputIndex] *
            weights[weightIndex];
        }
      }
    }
  }

  if (p.activation == 1u) {
    sum = max(sum, 0.0);
  }

  outputData[index] = sum;
}
`;

const WGSL_ADD_RELU = `
struct Params {
  total: u32,
  pad0: u32,
  pad1: u32,
  pad2: u32
};

@group(0) @binding(0)
var<storage, read> a: array<f32>;

@group(0) @binding(1)
var<storage, read> b: array<f32>;

@group(0) @binding(2)
var<storage, read_write> outputData: array<f32>;

@group(0) @binding(3)
var<uniform> p: Params;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;

  if (i >= p.total) {
    return;
  }

  outputData[i] = max(a[i] + b[i], 0.0);
}
`;

const WGSL_UPSAMPLE = `
struct Params {
  width: u32,
  height: u32,
  channels: u32,
  total: u32
};

@group(0) @binding(0)
var<storage, read> inputData: array<f32>;

@group(0) @binding(1)
var<storage, read_write> outputData: array<f32>;

@group(0) @binding(2)
var<uniform> p: Params;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;

  if (i >= p.total) {
    return;
  }

  let newWidth = p.width * 2u;
  let newHeight = p.height * 2u;
  let plane = newWidth * newHeight;

  let channel = i / plane;
  let pixel = i % plane;

  let y = pixel / newWidth;
  let x = pixel % newWidth;

  let oldX = x / 2u;
  let oldY = y / 2u;

  let oldIndex =
    channel * p.width * p.height +
    oldY * p.width +
    oldX;

  outputData[i] = inputData[oldIndex];
}
`;

function vaeAssert(value, message) {
  if (!value) {
    throw new Error(message);
  }
}

function vaeTrack(set, buffer) {
  set.add(buffer);
  return buffer;
}

function vaeDestroy(set, buffer) {
  if (!buffer || !set.has(buffer)) return;

  set.delete(buffer);

  try {
    buffer.destroy();
  } catch (_) {}
}

function vaeCreateBuffer(device, set, data, usage) {
  const size = Math.max(
    4,
    Math.ceil(data.byteLength / 4) * 4
  );

  vaeAssert(
    size <= device.limits.maxBufferSize,
    "GPU Buffer 超过设备最大容量：" + size
  );

  const buffer = device.createBuffer({
    size,
    usage
  });

  if (data.byteLength > 0) {
    device.queue.writeBuffer(buffer, 0, data);
  }

  return vaeTrack(set, buffer);
}

function vaeStorage(device, set, data) {
  return vaeCreateBuffer(
    device,
    set,
    data,
    GPUBufferUsage.STORAGE |
    GPUBufferUsage.COPY_SRC |
    GPUBufferUsage.COPY_DST
  );
}

function vaeUniform(device, set, values) {
  return vaeCreateBuffer(
    device,
    set,
    values,
    GPUBufferUsage.UNIFORM |
    GPUBufferUsage.COPY_DST
  );
}

function vaePipeline(device, source) {
  const module = device.createShaderModule({
    code: source
  });

  return device.createComputePipeline({
    layout: "auto",
    compute: {
      module,
      entryPoint: "main"
    }
  });
}

function vaeDispatch(
  device,
  pipeline,
  entries,
  count
) {
  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries
  });

  const encoder = device.createCommandEncoder();

  const pass = encoder.beginComputePass();

  pass.setPipeline(pipeline);
  pass.setBindGroup(0, bindGroup);

  pass.dispatchWorkgroups(
    Math.ceil(count / 64)
  );

  pass.end();

  device.queue.submit([
    encoder.finish()
  ]);
}

async function vaeWait(device) {
  await device.queue.onSubmittedWorkDone();
}

async function vaeReadGPU(device, buffer, count) {
  const byteLength = count * 4;

  const staging = device.createBuffer({
    size: byteLength,
    usage:
      GPUBufferUsage.COPY_DST |
      GPUBufferUsage.MAP_READ
  });

  try {
    const encoder = device.createCommandEncoder();

    encoder.copyBufferToBuffer(
      buffer,
      0,
      staging,
      0,
      byteLength
    );

    device.queue.submit([
      encoder.finish()
    ]);

    await staging.mapAsync(GPUMapMode.READ);

    return new Float32Array(
      staging.getMappedRange().slice(0)
    );

  } finally {
    try {
      staging.unmap();
    } catch (_) {}

    staging.destroy();
  }
}

/**
 * 读取真实 Tensor。
 */
async function vaeReadWeight(runtime, name, expectedShape) {
  const info = await runtime.getTensorInfo(
    VAE_PATH,
    name
  );

  vaeAssert(
    info.shape.join(",") === expectedShape.join(","),
    "权重 Shape 错误：" +
    name +
    "，实际 [" +
    info.shape.join(",") +
    "]"
  );

  return runtime.readTensor(
    VAE_PATH,
    name
  );
}

/**
 * VAE GPU Decoder
 */
export async function runVAEProbe(
  runtime,
  onProgress = () => {}
) {
  vaeAssert(runtime, "Runtime 不存在");
  vaeAssert(runtime.device, "GPU Device 不存在");

  const device = runtime.device;

  const allocated = new Set();

  const convPipeline = vaePipeline(
    device,
    WGSL_CONV
  );

  const addPipeline = vaePipeline(
    device,
    WGSL_ADD_RELU
  );

  const upPipeline = vaePipeline(
    device,
    WGSL_UPSAMPLE
  );

  let current = null;

  let width = 2;
  let height = 2;
  let channels = 4;

  let operations = 0;

  try {
    onProgress("初始化测试 Latent");

    /*
     * [1,4,2,2]
     * 这是测试输入，不是提示词生成的 Latent。
     */
    const latent = new Float32Array([
      0.10, 0.20, 0.30, 0.40,
      0.20, 0.30, 0.40, 0.50,
      0.30, 0.40, 0.50, 0.60,
      0.40, 0.50, 0.60, 0.70
    ]);

    /*
     * 官方 DecoderTiny 输入预处理。
     */
    for (let i = 0; i < latent.length; i++) {
      latent[i] = Math.tanh(latent[i] / 3) * 3;
    }

    current = vaeStorage(
      device,
      allocated,
      latent
    );

    async function convolution(
      layer,
      inputChannels,
      outputChannels,
      activation
    ) {
      const weightName =
        "decoder.layers." + layer + ".weight";

      const biasName =
        "decoder.layers." + layer + ".bias";

      const expectedShape =
        layer === 0
          ? [64, 4, 3, 3]
          : layer === 18
            ? [3, 64, 3, 3]
            : [64, 64, 3, 3];

      const weight = await vaeReadWeight(
        runtime,
        weightName,
        expectedShape
      );

      const biasInfo = await runtime.getTensorInfo(
        VAE_PATH,
        biasName
      );

      vaeAssert(
        biasInfo.shape.join(",") === String(outputChannels),
        "Bias Shape 错误：" + biasName
      );

      const bias = await runtime.readTensor(
        VAE_PATH,
        biasName
      );

      const count =
        outputChannels * width * height;

      const weightBuffer = vaeStorage(
        device,
        allocated,
        weight.data
      );

      const biasBuffer = vaeStorage(
        device,
        allocated,
        bias.data
      );

      const outputBuffer = vaeStorage(
        device,
        allocated,
        new Float32Array(count)
      );

      const params = vaeUniform(
        device,
        allocated,
        new Uint32Array([
          width,
          height,
          inputChannels,
          outputChannels,
          activation ? 1 : 0,
          count,
          0,
          0
        ])
      );

      vaeDispatch(
        device,
        convPipeline,
        [
          {
            binding: 0,
            resource: { buffer: current }
          },
          {
            binding: 1,
            resource: { buffer: weightBuffer }
          },
          {
            binding: 2,
            resource: { buffer: biasBuffer }
          },
          {
            binding: 3,
            resource: { buffer: outputBuffer }
          },
          {
            binding: 4,
            resource: { buffer: params }
          }
        ],
        count
      );

      await vaeWait(device);

      vaeDestroy(allocated, current);
      vaeDestroy(allocated, weightBuffer);
      vaeDestroy(allocated, biasBuffer);
      vaeDestroy(allocated, params);

      current = outputBuffer;
      channels = outputChannels;

      operations++;
    }

    async function residualBlock(layer) {
      /*
       * 保存残差分支。
       * 不能在第一层卷积后销毁原始输入。
       */
      const count = channels * width * height;

      const skip = vaeStorage(
        device,
        allocated,
        new Float32Array(count)
      );

      const copyEncoder = device.createCommandEncoder();

      copyEncoder.copyBufferToBuffer(
        current,
        0,
        skip,
        0,
        count * 4
      );

      device.queue.submit([
        copyEncoder.finish()
      ]);

      await vaeWait(device);

      const prefix = "decoder.layers." + layer;

      await convolution(
        layer + ".conv.0",
        64,
        64,
        true
      );

      await convolution(
        layer + ".conv.2",
        64,
        64,
        true
      );

      await convolution(
        layer + ".conv.4",
        64,
        64,
        false
      );

      const output = vaeStorage(
        device,
        allocated,
        new Float32Array(count)
      );

      const params = vaeUniform(
        device,
        allocated,
        new Uint32Array([count, 0, 0, 0])
      );

      vaeDispatch(
        device,
        addPipeline,
        [
          {
            binding: 0,
            resource: { buffer: current }
          },
          {
            binding: 1,
            resource: { buffer: skip }
          },
          {
            binding: 2,
            resource: { buffer: output }
          },
          {
            binding: 3,
            resource: { buffer: params }
          }
        ],
        count
      );

      await vaeWait(device);

      vaeDestroy(allocated, current);
      vaeDestroy(allocated, skip);
      vaeDestroy(allocated, params);

      current = output;

      operations++;
    }

    async function upsampleAndConv(layer) {
      const oldWidth = width;
      const oldHeight = height;

      const newWidth = oldWidth * 2;
      const newHeight = oldHeight * 2;

      const count =
        channels * newWidth * newHeight;

      const output = vaeStorage(
        device,
        allocated,
        new Float32Array(count)
      );

      const params = vaeUniform(
        device,
        allocated,
        new Uint32Array([
          oldWidth,
          oldHeight,
          channels,
          count
        ])
      );

      vaeDispatch(
        device,
        upPipeline,
        [
          {
            binding: 0,
            resource: { buffer: current }
          },
          {
            binding: 1,
            resource: { buffer: output }
          },
          {
            binding: 2,
            resource: { buffer: params }
          }
        ],
        count
      );

      await vaeWait(device);

      vaeDestroy(allocated, current);
      vaeDestroy(allocated, params);

      current = output;

      width = newWidth;
      height = newHeight;

      operations++;

      await convolution(
        layer,
        64,
        64,
        true
      );
    }

    /*
     * 官方 DecoderTiny 顺序。
     */

    onProgress("初始卷积 0");

    await convolution(
      0,
      4,
      64,
      true
    );

    onProgress("残差块 2、3、4");

    await residualBlock("2");
    await residualBlock("3");
    await residualBlock("4");

    onProgress("第一次上采样");

    await upsampleAndConv(6);

    onProgress("残差块 7、8、9");

    await residualBlock("7");
    await residualBlock("8");
    await residualBlock("9");

    onProgress("第二次上采样");

    await upsampleAndConv(11);

    onProgress("残差块 12、13、14");

    await residualBlock("12");
    await residualBlock("13");
    await residualBlock("14");

    onProgress("第三次上采样");

    await upsampleAndConv(16);

    onProgress("最后残差块 17");

    await residualBlock("17");

    onProgress("RGB 输出卷积");

    await convolution(
      18,
      64,
      3,
      false
    );

    await vaeWait(device);

    const count = 3 * width * height;

    const output = await vaeReadGPU(
      device,
      current,
      count
    );

    let min = Infinity;
    let max = -Infinity;

    let nan = 0;
    let inf = 0;

    const rgba = new Uint8ClampedArray(
      width * height * 4
    );

    /*
     * 官方输出映射：
     * x * 2 - 1
     */
    for (let i = 0; i < count; i++) {
      let value = output[i] * 2 - 1;

      if (Number.isNaN(value)) {
        nan++;
        value = 0;
      }

      if (!Number.isFinite(value)) {
        inf++;
        value = 0;
      }

      min = Math.min(min, value);
      max = Math.max(max, value);

      const channel = Math.floor(
        i / (width * height)
      );

      const pixel = i % (width * height);

      rgba[pixel * 4 + channel] =
        Math.round(
          Math.max(
            0,
            Math.min(1, (value + 1) / 2)
          ) * 255
        );
    }

    for (let i = 0; i < width * height; i++) {
      rgba[i * 4 + 3] = 255;
    }

    vaeAssert(nan === 0, "输出包含 NaN");
    vaeAssert(inf === 0, "输出包含 Infinity");

    return {
      success: true,
      width,
      height,
      channels: 3,
      operations,
      nan,
      inf,
      min,
      max,
      rgba,
      note: "测试 Latent 解码，不是提示词生图"
    };

  } finally {
    for (const buffer of allocated) {
      try {
        buffer.destroy();
      } catch (_) {}
    }

    allocated.clear();
  }
}

/**
 * 自动在原 DreamLite 面板添加解码按钮。
 */
function installVAEButton() {
  const card = document.getElementById(
    "dreamliteLocalCard"
  );

  if (!card) return false;

  if (document.getElementById("dreamliteVaeDecode")) {
    return true;
  }

  const button = document.createElement("button");

  button.id = "dreamliteVaeDecode";
  button.type = "button";
  button.textContent = "执行真实 VAE GPU 解码";

  button.style.width = "100%";
  button.style.marginBottom = "10px";

  const result = document.createElement("div");

  result.id = "dreamliteVaeResult";
  result.style.marginBottom = "10px";

  const connectButton = document.getElementById(
    "dreamliteConnect"
  );

  if (connectButton) {
    connectButton.after(button);
    button.after(result);
  } else {
    card.append(button, result);
  }

  button.addEventListener("click", async () => {
    const state = window.DreamLiteLocal;

    if (!state || !state.runtime) {
      alert("请先执行检查本地模型与 VAE");
      return;
    }

    const runtime = state.runtime;

    button.disabled = true;
    button.textContent = "GPU 解码执行中……";

    result.textContent = "准备解码……";

    const log = message => {
      console.log("[DreamLite VAE]", message);

      const output = document.getElementById(
        "dreamliteLog"
      );

      if (output) {
        output.textContent +=
          "\n" +
          new Date().toLocaleTimeString() +
          " | VAE | " +
          message;

        output.scrollTop = output.scrollHeight;
      }

      result.textContent = message;
    };

    try {
      log("开始真实 VAE GPU Decoder");

      const decoded = await runVAEProbe(
        runtime,
        log
      );

      log("PASS | VAE Decoder GPU Forward");

      log(
        "输出尺寸：" +
        decoded.width +
        " × " +
        decoded.height
      );

      log("PASS | RGB 输出");

      log("GPU 操作数：" + decoded.operations);

      log("NaN：" + decoded.nan);
      log("Infinity：" + decoded.inf);

      const canvas = document.createElement("canvas");

      canvas.width = decoded.width;
      canvas.height = decoded.height;

      const context = canvas.getContext("2d");

      context.putImageData(
        new ImageData(
          decoded.rgba,
          decoded.width,
          decoded.height
        ),
        0,
        0
      );

      canvas.style.display = "block";
      canvas.style.width = "100%";
      canvas.style.maxWidth = "320px";
      canvas.style.height = "auto";
      canvas.style.margin = "10px auto";
      canvas.style.borderRadius = "10px";

      result.replaceChildren(canvas);

      const note = document.createElement("p");

      note.textContent =
        "测试 Latent 的 VAE 解码结果，不是提示词生成图片。";

      result.appendChild(note);

      log("PASS | RGB 图像显示完成");

      const status = document.getElementById(
        "dreamliteStatus"
      );

      if (status) {
        status.textContent = "VAE GPU 解码测试通过";
        status.dataset.state = "ok";
      }

    } catch (error) {
      console.error(error);

      log("FAIL | " + error.message);

      const status = document.getElementById(
        "dreamliteStatus"
      );

      if (status) {
        status.textContent =
          "VAE GPU 解码失败：" + error.message;

        status.dataset.state = "error";
      }

    } finally {
      button.disabled = false;
      button.textContent = "重新执行真实 VAE GPU 解码";
    }
  });

  return true;
}

/*
 * 等待原 V1.4 面板创建。
 * 不创建第二个 Runtime。
 */
const vaeObserver = new MutationObserver(() => {
  if (installVAEButton()) {
    vaeObserver.disconnect();
  }
});

vaeObserver.observe(
  document.documentElement,
  {
    childList: true,
    subtree: true
  }
);

if (document.readyState !== "loading") {
  installVAEButton();
}
