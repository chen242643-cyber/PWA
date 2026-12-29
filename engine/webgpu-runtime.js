/**
 * DreamLite WebGPU Runtime
 * Version: 17.0.0
 *
 * 功能：
 * 1. 连接 dreamlite-chunk-store-v1
 * 2. 读取本地模型文件清单
 * 3. 分块读取 Safetensors Header
 * 4. 按需读取单个 Tensor
 * 5. BF16 / F16 / F32 转换
 * 6. 初始化 WebGPU
 * 7. 执行 GPU 计算测试
 *
 * 不会一次性加载整个模型。
 * 当前版本尚未实现完整 DreamLite 生图前向推理。
 */

"use strict";

const DB_NAME = "dreamlite-chunk-store-v1";

const EXPECTED_UNET_SIZE = 780074688;

function assert(value, message) {
  if (!value) throw new Error(message);
}

function normalizePath(value) {
  return String(value || "")
    .replace(/\\/g, "/")
    .replace(/^\/+/, "");
}

function filePath(file) {
  return normalizePath(
    file.relativePath ||
    file.path ||
    file.name ||
    ""
  );
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME);

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error || new Error("IndexedDB 打开失败"));
    };

    request.onblocked = () => {
      reject(new Error("IndexedDB 被其他操作阻塞"));
    };
  });
}

function getAllRecords(db, storeName) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      storeName,
      "readonly"
    );

    const request = transaction
      .objectStore(storeName)
      .getAll();

    request.onsuccess = () => {
      resolve(request.result || []);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

function getBlob(value) {
  if (value instanceof Blob) {
    return value;
  }

  if (value instanceof ArrayBuffer) {
    return new Blob([value]);
  }

  if (ArrayBuffer.isView(value)) {
    return new Blob([
      value.buffer.slice(
        value.byteOffset,
        value.byteOffset + value.byteLength
      )
    ]);
  }

  throw new Error("无法识别的模型分块数据");
}

/**
 * Safetensors 分块读取器
 */
class ChunkReader {
  constructor(file, chunks) {
    this.file = file;
    this.size = Number(
      file.actualSize ||
      file.expectedSize ||
      0
    );

    this.chunkSize = Number(file.chunkSize || 0);

    assert(this.size > 0, "模型文件大小无效");
    assert(this.chunkSize > 0, "模型分块大小无效");

    this.chunks = new Map();

    for (const chunk of chunks) {
      this.chunks.set(
        Number(chunk.index),
        getBlob(chunk.blob)
      );
    }
  }

  async read(offset, length) {
    assert(
      Number.isSafeInteger(offset) &&
      Number.isSafeInteger(length) &&
      offset >= 0 &&
      length >= 0 &&
      offset + length <= this.size,
      "Tensor 读取范围超出文件"
    );

    const output = new Uint8Array(length);

    let written = 0;

    while (written < length) {
      const position = offset + written;

      const index = Math.floor(
        position / this.chunkSize
      );

      const inner = position % this.chunkSize;

      const blob = this.chunks.get(index);

      assert(blob, "缺少模型分块：" + index);

      const count = Math.min(
        length - written,
        blob.size - inner
      );

      assert(count > 0, "模型分块长度异常");

      const bytes = new Uint8Array(
        await blob.slice(
          inner,
          inner + count
        ).arrayBuffer()
      );

      output.set(bytes, written);

      written += count;
    }

    return output;
  }

  get chunkCount() {
    return this.chunks.size;
  }
}

/**
 * Safetensors Header 解析
 */
function parseSafetensorsHeader(bytes) {
  assert(bytes.length >= 8, "Header 数据不足");

  const view = new DataView(
    bytes.buffer,
    bytes.byteOffset,
    bytes.byteLength
  );

  const headerLength = Number(
    view.getBigUint64(0, true)
  );

  assert(
    Number.isSafeInteger(headerLength) &&
    headerLength > 0 &&
    headerLength <= 20 * 1024 * 1024,
    "Safetensors Header 长度异常"
  );

  assert(
    bytes.length >= 8 + headerLength,
    "Header 数据不完整"
  );

  const text = new TextDecoder().decode(
    bytes.subarray(8, 8 + headerLength)
  );

  const header = JSON.parse(text);

  return {
    header,
    headerLength,
    dataStart: 8 + headerLength
  };
}

/**
 * 数据类型转换
 */
function decodeTensor(bytes, dtype, count) {
  const output = new Float32Array(count);

  const view = new DataView(
    bytes.buffer,
    bytes.byteOffset,
    bytes.byteLength
  );

  if (dtype === "F32") {
    assert(bytes.length === count * 4, "F32 长度错误");

    for (let i = 0; i < count; i++) {
      output[i] = view.getFloat32(i * 4, true);
    }
  } else if (dtype === "BF16") {
    assert(bytes.length === count * 2, "BF16 长度错误");

    for (let i = 0; i < count; i++) {
      const bits = view.getUint16(i * 2, true) << 16;

      const temp = new ArrayBuffer(4);
      const tempView = new DataView(temp);

      tempView.setUint32(0, bits, true);

      output[i] = tempView.getFloat32(0, true);
    }
  } else if (dtype === "F16") {
    assert(bytes.length === count * 2, "F16 长度错误");

    for (let i = 0; i < count; i++) {
      const x = view.getUint16(i * 2, true);

      const sign = (x & 0x8000) ? -1 : 1;
      const exponent = (x >> 10) & 31;
      const fraction = x & 1023;

      if (exponent === 0) {
        output[i] =
          sign * Math.pow(2, -14) *
          (fraction / 1024);
      } else if (exponent === 31) {
        output[i] = fraction
          ? NaN
          : sign * Infinity;
      } else {
        output[i] =
          sign *
          Math.pow(2, exponent - 15) *
          (1 + fraction / 1024);
      }
    }
  } else {
    throw new Error("暂不支持 Tensor 类型：" + dtype);
  }

  return output;
}

/**
 * DreamLite WebGPU Runtime
 */
export class WebGPURuntime {
  constructor(options = {}) {
    this.options = options;

    this.db = null;
    this.files = [];
    this.chunks = [];

    this.device = null;
    this.adapter = null;

    this.model = null;
    this.status = "idle";

    this.readers = new Map();
    this.headers = new Map();

    this.gpuBuffers = new Set();
  }

  /**
   * 初始化运行时
   */
  async init() {
    assert(
      window.isSecureContext,
      "必须通过 HTTPS 或 localhost 运行"
    );

    assert(
      typeof indexedDB !== "undefined",
      "浏览器不支持 IndexedDB"
    );

    assert(
      navigator.gpu,
      "当前浏览器不支持 WebGPU"
    );

    this.status = "initializing";

    try {
      this.db = await openDatabase();

      const transaction = this.db.transaction(
        ["files", "chunks"],
        "readonly"
      );

      const fileRequest = transaction
        .objectStore("files")
        .getAll();

      const chunkRequest = transaction
        .objectStore("chunks")
        .getAll();

      const [files, chunks] = await Promise.all([
        new Promise((resolve, reject) => {
          fileRequest.onsuccess = () => resolve(fileRequest.result || []);
          fileRequest.onerror = () => reject(fileRequest.error);
        }),
        new Promise((resolve, reject) => {
          chunkRequest.onsuccess = () => resolve(chunkRequest.result || []);
          chunkRequest.onerror = () => reject(chunkRequest.error);
        })
      ]);

      this.files = files;
      this.chunks = chunks;

      this.adapter = await navigator.gpu.requestAdapter();

      assert(this.adapter, "无法获取 GPU Adapter");

      this.device = await this.adapter.requestDevice();

      this.device.addEventListener(
        "uncapturederror",
        event => {
          console.error(
            "[DreamLite GPU]",
            event.error.message
          );
        }
      );

      this.device.lost.then(info => {
        if (this.status !== "disposed") {
          this.status = "device-lost";

          console.error(
            "[DreamLite] GPU Device Lost:",
            info.message
          );
        }
      });

      this.status = "ready";

      return {
        success: true,
        message: "DreamLite 本地运行时初始化成功",
        database: DB_NAME,
        files: this.files.length,
        chunks: this.chunks.length,
        webgpu: true,
        limits: {
          maxBufferSize: this.device.limits.maxBufferSize,
          maxStorageBufferBindingSize:
            this.device.limits.maxStorageBufferBindingSize
        }
      };
    } catch (error) {
      this.status = "error";
      throw error;
    }
  }

  /**
   * 初始化别名
   */
  async initialize() {
    return this.init();
  }

  /**
   * 查找模型文件
   */
  findFile(pathSuffix) {
    const suffix = normalizePath(pathSuffix);

    return this.files.find(file => {
      return filePath(file).endsWith(suffix);
    }) || null;
  }

  /**
   * 创建指定模型文件的分块读取器
   */
  getReader(file) {
    assert(file, "模型文件不存在");

    if (this.readers.has(file.id)) {
      return this.readers.get(file.id);
    }

    const selected = this.chunks
      .filter(chunk =>
        String(chunk.fileId) === String(file.id)
      )
      .sort((a, b) => Number(a.index) - Number(b.index));

    assert(selected.length > 0, "模型文件没有分块");

    const reader = new ChunkReader(file, selected);

    this.readers.set(file.id, reader);

    return reader;
  }

  /**
   * 读取模型 Header
   */
  async readHeader(pathSuffix) {
    assert(this.db, "请先初始化运行时");

    const file = this.findFile(pathSuffix);

    assert(file, "找不到模型文件：" + pathSuffix);

    if (this.headers.has(file.id)) {
      return this.headers.get(file.id);
    }

    const reader = this.getReader(file);

    const first = await reader.read(0, 8);

    const view = new DataView(first.buffer);

    const headerLength = Number(
      view.getBigUint64(0, true)
    );

    const headerBytes = await reader.read(
      0,
      8 + headerLength
    );

    const parsed = parseSafetensorsHeader(headerBytes);

    const result = {
      file,
      reader,
      header: parsed.header,
      headerLength: parsed.headerLength,
      dataStart: parsed.dataStart,
      tensorCount: Object.keys(parsed.header)
        .filter(key => key !== "__metadata__")
        .length
    };

    this.headers.set(file.id, result);

    return result;
  }

  /**
   * 获取 Tensor 元数据
   */
  async getTensorInfo(pathSuffix, tensorName) {
    const model = await this.readHeader(pathSuffix);

    const item = model.header[tensorName];

    assert(item, "Tensor 不存在：" + tensorName);

    return {
      name: tensorName,
      dtype: item.dtype,
      shape: item.shape,
      dataOffsets: item.data_offsets
    };
  }

  /**
   * 按需读取单个 Tensor
   */
  async readTensor(pathSuffix, tensorName) {
    const model = await this.readHeader(pathSuffix);

    const item = model.header[tensorName];

    assert(item, "Tensor 不存在：" + tensorName);

    const shape = item.shape;

    let count = 1;

    for (const dimension of shape) {
      assert(
        Number.isSafeInteger(dimension) &&
        dimension >= 0,
        "Tensor Shape 异常"
      );

      count *= dimension;
    }

    assert(
      Number.isSafeInteger(count),
      "Tensor 元素数量超出安全范围"
    );

    const start = model.dataStart + item.data_offsets[0];
    const end = model.dataStart + item.data_offsets[1];

    const byteLength = end - start;

    assert(byteLength >= 0, "Tensor 数据范围错误");

    const raw = await model.reader.read(
      start,
      byteLength
    );

    const data = decodeTensor(
      raw,
      item.dtype,
      count
    );

    return {
      name: tensorName,
      dtype: item.dtype,
      shape,
      data,
      byteLength
    };
  }

  /**
   * 读取模型清单
   */
  getModelManifest() {
    return this.files.map(file => ({
      id: file.id,
      name: file.name,
      path: filePath(file),
      size: Number(
        file.actualSize ||
        file.expectedSize ||
        0
      ),
      chunks: Number(file.chunkCount || 0),
      status: file.status || "unknown"
    }));
  }

  /**
   * 检查 DreamLite UNet
   */
  async inspectUNet() {
    const path = "unet/diffusion_pytorch_model.safetensors";

    const file = this.findFile(path);

    assert(file, "找不到 DreamLite UNet 权重");

    const size = Number(
      file.actualSize ||
      file.expectedSize ||
      0
    );

    assert(
      size === EXPECTED_UNET_SIZE,
      "UNet 权重大小与已知文件不一致"
    );

    const model = await this.readHeader(path);

    assert(
      model.tensorCount === 1075,
      "UNet Tensor 数量异常"
    );

    return {
      success: true,
      file: filePath(file),
      size,
      headerLength: model.headerLength,
      tensorCount: model.tensorCount
    };
  }

  /**
   * 加载模型元数据
   *
   * 这里只读取 Header，不会将 5GB 权重全部载入内存。
   */
  async loadModel(config = {}) {
    assert(this.device, "请先初始化 GPU");

    this.status = "loading";

    try {
      const unet = await this.inspectUNet();

      const result = {
        name: "DreamLite",
        loaded: true,
        weightsFullyLoaded: false,
        unet,
        files: this.getModelManifest()
      };

      this.model = result;
      this.status = "ready";

      return result;
    } catch (error) {
      this.status = "error";
      throw error;
    }
  }

  /**
   * 创建 GPU Buffer
   */
  createBuffer(data, extraUsage = 0) {
    assert(this.device, "GPU 尚未初始化");

    const bytes = data.byteLength;

    assert(bytes > 0, "不能创建空 Buffer");

    assert(
      bytes <= this.device.limits.maxBufferSize,
      "Buffer 超过 GPU 最大容量"
    );

    assert(
      bytes <= this.device.limits.maxStorageBufferBindingSize,
      "Buffer 超过 Storage Binding 容量"
    );

    const buffer = this.device.createBuffer({
      size: Math.ceil(bytes / 4) * 4,
      usage:
        GPUBufferUsage.STORAGE |
        GPUBufferUsage.COPY_DST |
        GPUBufferUsage.COPY_SRC |
        extraUsage
    });

    this.device.queue.writeBuffer(
      buffer,
      0,
      data
    );

    this.gpuBuffers.add(buffer);

    return buffer;
  }

  /**
   * 真实 GPU 计算探针
   */
  async runComputeTest() {
    assert(this.device, "GPU 尚未初始化");

    const input = new Float32Array([
      1, 2, 3, 4,
      5, 6, 7, 8
    ]);

    const inputBuffer = this.createBuffer(input);

    const outputBuffer = this.device.createBuffer({
      size: input.byteLength,
      usage:
        GPUBufferUsage.STORAGE |
        GPUBufferUsage.COPY_SRC
    });

    const readBuffer = this.device.createBuffer({
      size: input.byteLength,
      usage:
        GPUBufferUsage.COPY_DST |
        GPUBufferUsage.MAP_READ
    });

    const shader = `
      @group(0) @binding(0)
      var<storage, read> input: array<f32>;

      @group(0) @binding(1)
      var<storage, read_write> output: array<f32>;

      @compute @workgroup_size(64)
      fn main(
        @builtin(global_invocation_id) id: vec3<u32>
      ) {
        let i = id.x;

        if (i >= 8u) {
          return;
        }

        output[i] = input[i] * 2.0;
      }
    `;

    const module = this.device.createShaderModule({
      code: shader
    });

    const pipeline = await this.device.createComputePipelineAsync({
      layout: "auto",
      compute: {
        module,
        entryPoint: "main"
      }
    });

    const bindGroup = this.device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [
        {
          binding: 0,
          resource: { buffer: inputBuffer }
        },
        {
          binding: 1,
          resource: { buffer: outputBuffer }
        }
      ]
    });

    const encoder = this.device.createCommandEncoder();

    const pass = encoder.beginComputePass();

    pass.setPipeline(pipeline);
    pass.setBindGroup(0, bindGroup);
    pass.dispatchWorkgroups(1);
    pass.end();

    encoder.copyBufferToBuffer(
      outputBuffer,
      0,
      readBuffer,
      0,
      input.byteLength
    );

    this.device.queue.submit([
      encoder.finish()
    ]);

    await this.device.queue.onSubmittedWorkDone();

    await readBuffer.mapAsync(GPUMapMode.READ);

    const result = new Float32Array(
      readBuffer.getMappedRange().slice(0)
    );

    readBuffer.unmap();

    const expected = input.map(value => value * 2);

    let passed = true;

    for (let i = 0; i < expected.length; i++) {
      if (result[i] !== expected[i]) {
        passed = false;
        break;
      }
    }

    outputBuffer.destroy();
    readBuffer.destroy();

    return {
      success: passed,
      input: Array.from(input),
      result: Array.from(result),
      expected: Array.from(expected)
    };
  }

  /**
   * 生图接口占位保护
   *
   * 不伪造生成结果。
   * 完整 UNet / Text Encoder / Scheduler / VAE
   * 接通后再实现这里。
   */
  async generate(options = {}) {
    throw new Error(
      "DreamLite 完整本地生图链尚未接通。" +
      "当前运行时已支持模型分块读取和 GPU 计算，" +
      "但尚未完成 Text Encoder、完整 UNet、Scheduler 和 VAE 前向推理。"
    );
  }

  getStatus() {
    return {
      status: this.status,
      databaseConnected: !!this.db,
      webgpuReady: !!this.device,
      modelLoaded: !!this.model,
      modelWeightsFullyLoaded: false,
      files: this.files.length,
      chunks: this.chunks.length
    };
  }

  /**
   * 释放资源
   */
  destroy() {
    for (const buffer of this.gpuBuffers) {
      try {
        buffer.destroy();
      } catch (_) {}
    }

    this.gpuBuffers.clear();

    if (this.device) {
      try {
        this.device.destroy();
      } catch (_) {}
    }

    if (this.db) {
      try {
        this.db.close();
      } catch (_) {}
    }

    this.device = null;
    this.adapter = null;
    this.db = null;

    this.files = [];
    this.chunks = [];
    this.readers.clear();
    this.headers.clear();

    this.model = null;
    this.status = "disposed";
  }

  async dispose() {
    this.destroy();
  }
}

export default WebGPURuntime;
