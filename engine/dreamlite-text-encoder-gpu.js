/**
 * DreamLite Text Encoder GPU Forward
 * V0.1.0
 *
 * Real model weights:
 * - Token embedding row
 * - Layer 0 input RMSNorm
 * - Layer 0 Q Projection
 *
 * Execution:
 * - IndexedDB chunk range reads
 * - BF16 -> Float32 conversion
 * - WebGPU compute
 *
 * No API.
 * No server.
 * No model re-import.
 */

(() => {
  "use strict";

  const VERSION = "0.1.0";
  const MODEL_PATH = "text_encoder/model.safetensors";

  const HIDDEN = 2048;
  const TOKEN_ID = 0;

  let running = false;

  const $ = id => document.getElementById(id);

  function log(message) {
    const line =
      new Date().toLocaleTimeString() +
      " | TEXT GPU | " +
      message;

    console.log("[DreamLite]", line);

    for (const id of [
      "dreamlitePipelineLog",
      "dreamliteLog"
    ]) {
      const output = $(id);

      if (!output) continue;

      output.textContent += "\n" + line;
      output.scrollTop = output.scrollHeight;
    }
  }

  function assert(condition, message) {
    if (!condition) {
      throw new Error(message);
    }
  }

  function findTensor(header, pattern) {
    const entries = Object.entries(header)
      .filter(([name]) => name !== "__metadata__");

    const found = entries.find(([name]) =>
      pattern.test(name)
    );

    return found
      ? { name: found[0], info: found[1] }
      : null;
  }

  function elementCount(shape) {
    return shape.reduce(
      (a, b) => a * Number(b),
      1
    );
  }

  function decodeBF16(bytes) {
    assert(
      bytes.byteLength % 2 === 0,
      "BF16 字节长度错误"
    );

    const view = new DataView(
      bytes.buffer,
      bytes.byteOffset,
      bytes.byteLength
    );

    const output = new Float32Array(
      bytes.byteLength / 2
    );

    for (let i = 0; i < output.length; i++) {
      const bits =
        view.getUint16(i * 2, true) << 16;

      const temp = new ArrayBuffer(4);
      const tempView = new DataView(temp);

      tempView.setUint32(0, bits, true);

      output[i] =
        tempView.getFloat32(0, true);
    }

    return output;
  }

  async function readTensorRange(
    model,
    tensor,
    elementOffset,
    elementLength
  ) {
    const item = tensor.info;

    assert(
      item.dtype === "BF16",
      "当前 GPU 测试只接受 BF16 权重：" +
      tensor.name +
      " / " +
      item.dtype
    );

    const total = elementCount(item.shape);

    assert(
      elementOffset >= 0 &&
      elementLength > 0 &&
      elementOffset + elementLength <= total,
      "Tensor 分块读取范围错误"
    );

    const offsets = item.data_offsets;

    const byteOffset =
      model.dataStart +
      Number(offsets[0]) +
      elementOffset * 2;

    const byteLength = elementLength * 2;

    const bytes = await model.reader.read(
      byteOffset,
      byteLength
    );

    return decodeBF16(bytes);
  }

  async function readJSON(runtime, path) {
    const file = runtime.findFile(path);

    assert(file, "找不到配置文件：" + path);

    const size = Number(
      file.actualSize ||
      file.expectedSize ||
      0
    );

    assert(
      size > 0 && size < 5 * 1024 * 1024,
      "配置文件大小异常：" + path
    );

    const reader = runtime.getReader(file);

    const bytes = await reader.read(0, size);

    return JSON.parse(
      new TextDecoder().decode(bytes)
    );
  }

  function createGPUBuffer(device, data, usage) {
    const size = Math.ceil(data.byteLength / 4) * 4;

    assert(size > 0, "GPU Buffer 不能为空");

    assert(
      size <= device.limits.maxBufferSize,
      "超过 GPU maxBufferSize"
    );

    assert(
      size <= device.limits.maxStorageBufferBindingSize,
      "超过 GPU Storage Binding 限制"
    );

    const buffer = device.createBuffer({
      size,
      usage:
        usage ||
        GPUBufferUsage.STORAGE |
        GPUBufferUsage.COPY_DST |
        GPUBufferUsage.COPY_SRC
    });

    if (data.byteLength) {
      device.queue.writeBuffer(
        buffer,
        0,
        data
      );
    }

    return buffer;
  }

  const WGSL = `
struct Params {
  hidden: u32,
  epsilon: f32
};

@group(0) @binding(0)
var<storage, read> embedding: array<f32>;

@group(0) @binding(1)
var<storage, read> normWeight: array<f32>;

@group(0) @binding(2)
var<storage, read> qWeight: array<f32>;

@group(0) @binding(3)
var<storage, read_write> outputData: array<f32>;

@group(0) @binding(4)
var<uniform> params: Params;

@compute @workgroup_size(64)
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>
) {
  let outIndex = gid.x;

  if (outIndex >= params.hidden) {
    return;
  }

  var squareSum = 0.0;

  for (
    var i = 0u;
    i < params.hidden;
    i = i + 1u
  ) {
    let value = embedding[i];

    squareSum += value * value;
  }

  let rms = sqrt(
    squareSum /
    f32(params.hidden) +
    params.epsilon
  );

  var result = 0.0;

  for (
    var i = 0u;
    i < params.hidden;
    i = i + 1u
  ) {
    let normalized =
      embedding[i] *
      normWeight[i] /
      rms;

    let weight =
      qWeight[
        outIndex * params.hidden + i
      ];

    result += normalized * weight;
  }

  outputData[outIndex] = result;
}
`;

  async function run() {
    if (running) {
      throw new Error("GPU 前向测试正在运行");
    }

    running = true;

    const resources = [];

    try {
      log("========== GPU FORWARD V0.1 ==========");

      const runtime =
        window.DreamLiteLocal?.runtime;

      assert(
        runtime &&
        runtime.status === "ready" &&
        runtime.device,
        "请先连接现有 DreamLite Runtime"
      );

      const device = runtime.device;

      log("PASS | 复用现有 GPU Device");

      log("PASS | 复用现有 IndexedDB");

      /*
       * STEP 1
       * 读取真实模型配置
       */

      const root = await readJSON(
        runtime,
        "text_encoder/config.json"
      );

      const config = root.text_config || root;

      const epsilon = Number(
        config.rms_norm_eps || 1e-6
      );

      assert(
        Number.isFinite(epsilon) &&
        epsilon > 0,
        "RMSNorm epsilon 无效"
      );

      assert(
        Number(config.hidden_size) === HIDDEN,
        "Hidden Size 与当前 GPU Kernel 不匹配"
      );

      log("PASS | Hidden Size = " + HIDDEN);

      log("CONFIG | RMSNorm epsilon = " + epsilon);

      /*
       * STEP 2
       * 找到 Text Encoder 权重
       */

      const model = await runtime.readHeader(
        MODEL_PATH
      );

      log(
        "PASS | Safetensors Header = " +
        model.tensorCount
      );

      const embeddingTensor = findTensor(
        model.header,
        /model\.language_model\.embed_tokens\.weight$/
      );

      const normTensor = findTensor(
        model.header,
        /model\.language_model\.layers\.0\.input_layernorm\.weight$/
      );

      const qTensor = findTensor(
        model.header,
        /model\.language_model\.layers\.0\.self_attn\.q_proj\.weight$/
      );

      assert(
        embeddingTensor,
        "找不到真实 Token Embedding 权重"
      );

      assert(
        normTensor,
        "找不到第 0 层 input_layernorm.weight"
      );

      assert(
        qTensor,
        "找不到第 0 层 q_proj.weight"
      );

      log("PASS | Embedding Tensor 定位");

      log("PASS | Layer 0 RMSNorm Tensor 定位");

      log("PASS | Layer 0 Q Projection Tensor 定位");

      /*
       * STEP 3
       * 验证权重 Shape
       */

      const embeddingShape =
        embeddingTensor.info.shape;

      const normShape =
        normTensor.info.shape;

      const qShape =
        qTensor.info.shape;

      assert(
        embeddingShape.length === 2 &&
        Number(embeddingShape[1]) === HIDDEN,
        "Embedding Shape 不符合预期：" +
        JSON.stringify(embeddingShape)
      );

      assert(
        elementCount(normShape) === HIDDEN,
        "RMSNorm Shape 不符合预期"
      );

      assert(
        qShape.length === 2 &&
        Number(qShape[1]) === HIDDEN,
        "Q Projection Shape 不符合预期：" +
        JSON.stringify(qShape)
      );

      assert(
        Number(qShape[0]) === HIDDEN,
        "当前测试要求 Q Projection 输出维度为2048"
      );

      log(
        "EMBEDDING SHAPE | " +
        JSON.stringify(embeddingShape)
      );

      log(
        "NORM SHAPE | " +
        JSON.stringify(normShape)
      );

      log(
        "Q SHAPE | " +
        JSON.stringify(qShape)
      );

      /*
       * STEP 4
       * 只读取一个真实 Embedding 行
       */

      const vocabSize = Number(
        embeddingShape[0]
      );

      assert(
        TOKEN_ID < vocabSize,
        "Token ID 超出词表"
      );

      log(
        "读取真实 Embedding 行：" +
        TOKEN_ID
      );

      const embedding =
        await readTensorRange(
          model,
          embeddingTensor,
          TOKEN_ID * HIDDEN,
          HIDDEN
        );

      log(
        "PASS | Embedding 分块读取：" +
        embedding.byteLength +
        " bytes"
      );

      /*
       * STEP 5
       * 读取真实 RMSNorm 权重
       */

      const normWeight =
        await readTensorRange(
          model,
          normTensor,
          0,
          HIDDEN
        );

      log("PASS | RMSNorm 权重读取");

      /*
       * STEP 6
       * 读取真实 Q Projection 权重
       */

      const qElements =
        elementCount(qShape);

      const qWeight =
        await readTensorRange(
          model,
          qTensor,
          0,
          qElements
        );

      log(
        "PASS | Q Projection 权重读取：" +
        qWeight.byteLength +
        " bytes"
      );

      /*
       * STEP 7
       * 权重数值检查
       */

      for (const [name, array] of [
        ["Embedding", embedding],
        ["RMSNorm", normWeight],
        ["Q Projection", qWeight]
      ]) {
        let invalid = 0;

        for (let i = 0; i < array.length; i++) {
          if (!Number.isFinite(array[i])) {
            invalid++;
          }
        }

        assert(
          invalid === 0,
          name + " 包含 NaN / Infinity"
        );

        log(
          "PASS | " +
          name +
          " 数值检查"
        );
      }

      /*
       * STEP 8
       * 创建 GPU Buffers
       */

      const embeddingBuffer =
        createGPUBuffer(device, embedding);

      resources.push(embeddingBuffer);

      const normBuffer =
        createGPUBuffer(device, normWeight);

      resources.push(normBuffer);

      const qBuffer =
        createGPUBuffer(device, qWeight);

      resources.push(qBuffer);

      const outputBuffer =
        device.createBuffer({
          size: HIDDEN * 4,
          usage:
            GPUBufferUsage.STORAGE |
            GPUBufferUsage.COPY_SRC
        });

      resources.push(outputBuffer);

      const readBuffer =
        device.createBuffer({
          size: HIDDEN * 4,
          usage:
            GPUBufferUsage.COPY_DST |
            GPUBufferUsage.MAP_READ
        });

      resources.push(readBuffer);

      const paramsData = new ArrayBuffer(8);

      const paramsView = new DataView(paramsData);

      paramsView.setUint32(
        0,
        HIDDEN,
        true
      );

      paramsView.setFloat32(
        4,
        epsilon,
        true
      );

      const paramsBuffer =
        device.createBuffer({
          size: 8,
          usage:
            GPUBufferUsage.UNIFORM |
            GPUBufferUsage.COPY_DST
        });

      resources.push(paramsBuffer);

      device.queue.writeBuffer(
        paramsBuffer,
        0,
        paramsData
      );

      log("PASS | GPU Buffers 创建");

      /*
       * STEP 9
       * 创建 Compute Pipeline
       */

      const shader = device.createShaderModule({
        code: WGSL
      });

      const pipeline = device.createComputePipeline({
        layout: "auto",
        compute: {
          module: shader,
          entryPoint: "main"
        }
      });

      const bindGroup = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [
          {
            binding: 0,
            resource: {
              buffer: embeddingBuffer
            }
          },
          {
            binding: 1,
            resource: {
              buffer: normBuffer
            }
          },
          {
            binding: 2,
            resource: {
              buffer: qBuffer
            }
          },
          {
            binding: 3,
            resource: {
              buffer: outputBuffer
            }
          },
          {
            binding: 4,
            resource: {
              buffer: paramsBuffer
            }
          }
        ]
      });

      /*
       * STEP 10
       * 真正执行 GPU 前向
       */

      log("========== GPU DISPATCH ==========");

      const encoder = device.createCommandEncoder();

      const pass = encoder.beginComputePass();

      pass.setPipeline(pipeline);

      pass.setBindGroup(0, bindGroup);

      pass.dispatchWorkgroups(
        Math.ceil(HIDDEN / 64)
      );

      pass.end();

      encoder.copyBufferToBuffer(
        outputBuffer,
        0,
        readBuffer,
        0,
        HIDDEN * 4
      );

      device.queue.submit([
        encoder.finish()
      ]);

      await device.queue.onSubmittedWorkDone();

      log("PASS | GPU Compute Dispatch");

      /*
       * STEP 11
       * 读取真实 GPU 输出
       */

      await readBuffer.mapAsync(
        GPUMapMode.READ
      );

      const mapped =
        readBuffer.getMappedRange();

      const output =
        new Float32Array(
          mapped.slice(0)
        );

      readBuffer.unmap();

      let invalid = 0;
      let nonZero = 0;
      let min = Infinity;
      let max = -Infinity;
      let sum = 0;

      for (let i = 0; i < output.length; i++) {
        const value = output[i];

        if (!Number.isFinite(value)) {
          invalid++;
          continue;
        }

        if (value !== 0) nonZero++;

        min = Math.min(min, value);
        max = Math.max(max, value);

        sum += value;
      }

      assert(
        invalid === 0,
        "GPU 输出包含 NaN / Infinity"
      );

      assert(
        nonZero > 0,
        "GPU 输出全部为零"
      );

      log("PASS | GPU Output Readback");

      log("PASS | NaN = 0");

      log("PASS | Infinity = 0");

      log("OUTPUT SHAPE | [2048]");

      log("OUTPUT MIN | " + min);

      log("OUTPUT MAX | " + max);

      log("OUTPUT MEAN | " + sum / HIDDEN);

      const result = {
        version: VERSION,
        success: true,
        tokenId: TOKEN_ID,
        hiddenSize: HIDDEN,
        embeddingTensor: embeddingTensor.name,
        normTensor: normTensor.name,
        qTensor: qTensor.name,
        gpuDispatch: true,
        gpuReadback: true,
        invalidValues: invalid,
        nonZeroValues: nonZero,
        output: Array.from(output)
      };

      window.DreamLiteTextEncoderGPUResult = result;

      log("========== FINAL RESULT ==========");

      log("PASS | Layer 0 RMSNorm + Q Projection GPU");

      log("WAIT | Tokenizer 与真实 Prompt 编码");

      log("WAIT | K/V Projection");

      log("WAIT | RoPE 与 Attention");

      log("WAIT | 28 层 Transformer");

      log("WAIT | 完整 Text Encoder 输出");

      log("IMAGE GENERATION READY = false");

      return result;

    } finally {
      for (const resource of resources) {
        try {
          if (
            resource &&
            typeof resource.destroy === "function"
          ) {
            resource.destroy();
          }
        } catch (_) {}
      }

      running = false;
    }
  }

  function install() {
    const card =
      $("dreamlitePipelineCard") ||
      $("dreamliteLocalCard");

    if (!card) return false;

    if ($("dreamliteTextGPUButton")) {
      return true;
    }

    const button = document.createElement("button");

    button.id = "dreamliteTextGPUButton";
    button.type = "button";

    button.textContent =
      "执行真实 Text Encoder GPU 前向测试 V0.1";

    button.style.cssText = `
      width:100%;
      margin:0 0 10px;
      padding:12px;
      background:#2563eb;
      color:white;
      border:0;
      border-radius:10px;
      font-size:14px;
      font-weight:600;
    `;

    button.addEventListener("click", async () => {
      button.disabled = true;

      button.textContent =
        "正在读取真实权重并执行 GPU 计算……";

      try {
        await run();

        button.textContent =
          "GPU 前向测试完成";

      } catch (error) {
        console.error(error);

        log("FAIL | " + error.message);

        button.textContent =
          "测试失败，查看日志";

      } finally {
        button.disabled = false;
      }
    });

    card.appendChild(button);

    log("PASS | Text Encoder GPU 测试按钮已安装");

    return true;
  }

  function boot() {
    if (install()) return;

    const observer = new MutationObserver(() => {
      if (install()) {
        observer.disconnect();
      }
    });

    observer.observe(
      document.body,
      {
        childList: true,
        subtree: true
      }
    );

    setTimeout(
      () => observer.disconnect(),
      30000
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      boot,
      { once: true }
    );
  } else {
    boot();
  }

  window.DreamLiteTextEncoderGPU = {
    version: VERSION,
    run
  };

})();
