/**
 * DreamLite WebGPU Runtime
 * Version: 18.0.0
 *
 * V18:
 * 1. IndexedDB 数据库结构诊断
 * 2. 检查 objectStoreNames
 * 3. 检查 files / chunks 数据表
 * 4. 详细输出 transaction 错误
 * 5. 不删除、不重建、不清空已有数据库
 * 6. 保留 Safetensors 分块读取和 GPU 功能
 */

"use strict";

const DB_NAME = "dreamlite-chunk-store-v1";
const EXPECTED_UNET_SIZE = 780074688;

function assert(value, message) {
  if (!value) throw new Error(message);
}

function errorDetails(error) {
  if (!error) return "未知错误";

  return [
    "name=" + (error.name || "Unknown"),
    "message=" + (error.message || String(error)),
    "code=" + (error.code || 0)
  ].join(" | ");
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

/**
 * 安全打开数据库。
 * 不指定版本，避免触发不必要的数据库升级。
 */
function openDatabase() {
  return new Promise((resolve, reject) => {
    let request;

    try {
      request = indexedDB.open(DB_NAME);
    } catch (error) {
      reject(new Error(
        "IndexedDB open 调用失败：" + errorDetails(error)
      ));
      return;
    }

    request.onsuccess = () => {
      const db = request.result;

      if (!db) {
        reject(new Error("IndexedDB 返回空数据库对象"));
        return;
      }

      db.onversionchange = () => {
        console.warn(
          "[DreamLite] IndexedDB versionchange，数据库连接需要关闭"
        );
        try {
          db.close();
        } catch (_) {}
      };

      resolve(db);
    };

    request.onerror = () => {
      reject(new Error(
        "IndexedDB 打开失败：" +
        errorDetails(request.error)
      ));
    };

    request.onblocked = () => {
      reject(new Error(
        "IndexedDB 打开被阻塞：可能有其他页面正在升级数据库"
      ));
    };
  });
}

/**
 * 获取数据库结构。
 */
function inspectDatabase(db) {
  const stores = [];

  for (let i = 0; i < db.objectStoreNames.length; i++) {
    stores.push(db.objectStoreNames.item(i));
  }

  return {
    name: db.name,
    version: db.version,
    stores,
    hasFiles: db.objectStoreNames.contains("files"),
    hasChunks: db.objectStoreNames.contains("chunks")
  };
}

/**
 * 检查数据库结构。
 *
 * 注意：
 * 这里绝不自动创建或删除数据表。
 */
function validateDatabaseSchema(db) {
  const info = inspectDatabase(db);

  console.info("[DreamLite DB] 数据库名称：", info.name);
  console.info("[DreamLite DB] 数据库版本：", info.version);
  console.info("[DreamLite DB] 数据表：", info.stores);

  if (!info.hasFiles || !info.hasChunks) {
    const missing = [];

    if (!info.hasFiles) missing.push("files");
    if (!info.hasChunks) missing.push("chunks");

    throw new Error(
      "IndexedDB 数据库结构不匹配。" +
      "缺少数据表：" + missing.join(", ") +
      "。实际数据表：" +
      (info.stores.join(", ") || "(空)") +
      "。为保护模型数据，本程序没有创建、删除或重建数据库。"
    );
  }

  return info;
}

/**
 * 安全读取一个数据表。
 */
function getAllRecords(db, storeName) {
  return new Promise((resolve, reject) => {
    let transaction;
    let request;

    try {
      if (!db.objectStoreNames.contains(storeName)) {
        throw new Error(
          "数据库缺少数据表：" + storeName
        );
      }

      transaction = db.transaction(
        [storeName],
        "readonly"
      );

      request = transaction
        .objectStore(storeName)
        .getAll();

    } catch (error) {
      reject(new Error(
        "创建 " + storeName +
        " readonly transaction 失败：" +
        errorDetails(error)
      ));
      return;
    }

    let result = null;
    let requestFinished = false;

    request.onsuccess = () => {
      result = request.result || [];
      requestFinished = true;
    };

    request.onerror = () => {
      reject(new Error(
        storeName + " getAll 失败：" +
        errorDetails(request.error)
      ));
    };

    transaction.oncomplete = () => {
      resolve(result || []);
    };

    transaction.onerror = () => {
      reject(new Error(
        storeName + " transaction error：" +
        errorDetails(transaction.error)
      ));
    };

    transaction.onabort = () => {
      reject(new Error(
        storeName + " transaction abort：" +
        errorDetails(transaction.error)
      ));
    };

    /*
     * 防止某些浏览器请求成功但事务完成事件异常。
     * 正常情况下由 transaction.oncomplete 返回。
     */
    transaction.addEventListener("complete", () => {
      if (!requestFinished) {
        console.warn(
          "[DreamLite DB] transaction 完成，但请求结果未标记"
        );
      }
    });
  });
}

/**
 * 读取两个数据表。
 * 分开创建事务，避免一次事务创建失败时无法区分问题。
 */
async function readDatabaseRecords(db) {
  const schema = validateDatabaseSchema(db);

  console.info("[DreamLite DB] 开始读取 files");

  const files = await getAllRecords(db, "files");

  console.info(
    "[DreamLite DB] files 读取完成：",
    files.length
  );

  console.info("[DreamLite DB] 开始读取 chunks");

  const chunks = await getAllRecords(db, "chunks");

  console.info(
    "[DreamLite DB] chunks 读取完成：",
    chunks.length
  );

  return {
    schema,
    files,
    chunks
  };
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

    const temp = new ArrayBuffer(4);
    const tempView = new DataView(temp);

    for (let i = 0; i < count; i++) {
      const bits = view.getUint16(i * 2, true) << 16;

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
    this.databaseInfo = null;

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
      console.info("========== DREAMLITE RUNTIME V18 ==========");

      console.info("[1/5] 打开 IndexedDB");

      this.db = await openDatabase();

      console.info("[2/5] 检查数据库结构");

      const databaseResult = await readDatabaseRecords(
        this.db
      );

      this.databaseInfo = databaseResult.schema;

      this.files = databaseResult.files;
      this.chunks = databaseResult.chunks;

      console.info(
        "[DreamLite DB] 数据库版本：",
        this.databaseInfo.version
      );

      console.info(
        "[DreamLite DB] 数据表：",
        this.databaseInfo.stores.join(", ")
      );

      console.info(
        "[DreamLite DB] 模型文件：",
        this.files.length
      );

      console.info(
        "[DreamLite DB] 模型分块：",
        this.chunks.length
      );

      assert(
        this.files.length > 0,
        "files 数据表为空，没有找到模型文件"
      );

      assert(
        this.chunks.length > 0,
        "chunks 数据表为空，没有找到模型分块"
      );

      console.info("[3/5] 请求 GPU Adapter");

      this.adapter = await navigator.gpu.requestAdapter();

      assert(this.adapter, "无法获取 GPU Adapter");

      console.info("[4/5] 请求 GPU Device");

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

      console.info("[5/5] Runtime 初始化完成");

      this.status = "ready";

      return {
        success: true,
        message: "DreamLite 本地运行时初始化成功",
        database: DB_NAME,
        databaseVersion: this.databaseInfo.version,
        objectStores: this.databaseInfo.stores,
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

      console.error(
        "[DreamLite Runtime] 初始化失败：",
        error
      );

      console.error(
        "[DreamLite Runtime] 错误详情：",
        errorDetails(error)
      );

      throw error;
    }
  }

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

    const view = new DataView(
      first.buffer,
      first.byteOffset,
      first.byteLength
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

    const offsets = item.data_offsets;

    assert(
      Array.isArray(offsets) &&
      offsets.length === 2,
      "Tensor data_offsets 格式错误"
    );

    const start = model.dataStart + offsets[0];
    const end = model.dataStart + offsets[1];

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

    this.gpuBuffers.delete(outputBuffer);
    this.gpuBuffers.delete(readBuffer);

    return {
      success: passed,
      input: Array.from(input),
      result: Array.from(result),
      expected: Array.from(expected)
    };
  }

  /**
   * 生图接口保护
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
      databaseInfo: this.databaseInfo,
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

    this.databaseInfo = null;
    this.model = null;
    this.status = "disposed";
  }

  async dispose() {
    this.destroy();
  }
}

export default WebGPURuntime;
