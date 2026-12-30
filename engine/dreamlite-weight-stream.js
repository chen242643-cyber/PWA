/**
 * DreamLite Weight Stream
 * Version 1.0.0
 *
 * 低内存 Safetensors 权重分块读取引擎
 * - 复用现有 IndexedDB
 * - 不重新导入模型
 * - 不整块展开 4.25GB Text Encoder
 * - 支持 BF16 / F16 / F32
 * - 分块读取并转换为 Float32
 * - GPU Buffer 自动检查设备限制
 */

"use strict";

const VERSION = "1.0.0";
const DEFAULT_TILE_BYTES = 16 * 1024 * 1024;

function assert(value, message) {
  if (!value) throw new Error(message);
}

function product(shape) {
  let n = 1;

  for (const d of shape) {
    assert(
      Number.isSafeInteger(d) && d >= 0,
      "Tensor shape 非法"
    );

    n *= d;

    assert(
      Number.isSafeInteger(n),
      "Tensor 元素数量超出安全范围"
    );
  }

  return n;
}

function bytesPerElement(dtype) {
  if (dtype === "BF16" || dtype === "F16") return 2;
  if (dtype === "F32") return 4;

  throw new Error("不支持的 Tensor 类型：" + dtype);
}

/**
 * BF16 / F16 / F32 转 Float32
 */
function decodeRange(raw, dtype, count) {
  const output = new Float32Array(count);

  const view = new DataView(
    raw.buffer,
    raw.byteOffset,
    raw.byteLength
  );

  if (dtype === "F32") {
    assert(
      raw.byteLength === count * 4,
      "F32 长度不匹配"
    );

    for (let i = 0; i < count; i++) {
      output[i] = view.getFloat32(i * 4, true);
    }

    return output;
  }

  assert(
    raw.byteLength === count * 2,
    dtype + " 长度不匹配"
  );

  if (dtype === "BF16") {
    const bits = new Uint32Array(output.buffer);

    for (let i = 0; i < count; i++) {
      bits[i] =
        view.getUint16(i * 2, true) << 16;
    }

    return output;
  }

  for (let i = 0; i < count; i++) {
    const x = view.getUint16(i * 2, true);

    const sign = (x & 0x8000) ? -1 : 1;
    const exponent = (x >>> 10) & 31;
    const fraction = x & 1023;

    if (exponent === 0) {
      output[i] =
        sign *
        Math.pow(2, -14) *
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

  return output;
}

/**
 * 验证 Tensor 元数据
 */
function resolveTensor(model, tensorName) {
  const item = model.header[tensorName];

  assert(
    item,
    "找不到 Tensor：" + tensorName
  );

  assert(
    Array.isArray(item.data_offsets) &&
    item.data_offsets.length === 2,
    "Tensor data_offsets 无效"
  );

  const count = product(item.shape);
  const bpe = bytesPerElement(item.dtype);

  const expectedBytes = count * bpe;

  const actualBytes =
    Number(item.data_offsets[1]) -
    Number(item.data_offsets[0]);

  assert(
    Number.isSafeInteger(actualBytes) &&
    actualBytes === expectedBytes,
    "Tensor 元数据长度不匹配：" + tensorName
  );

  return {
    item,
    count,
    bpe,
    byteLength: actualBytes
  };
}

/**
 * DreamLite 权重流
 */
export class DreamLiteWeightStream {

  constructor(runtime, options = {}) {
    assert(
      runtime &&
      typeof runtime.readHeader === "function",
      "需要已经初始化的 DreamLite Runtime"
    );

    this.runtime = runtime;

    this.maxTileBytes = Math.max(
      1024 * 1024,
      Math.min(
        Number(options.maxTileBytes) ||
          DEFAULT_TILE_BYTES,
        32 * 1024 * 1024
      )
    );
  }

  /**
   * 获取 Tensor 信息
   */
  async getTensorInfo(modelPath, tensorName) {
    const model =
      await this.runtime.readHeader(modelPath);

    const meta =
      resolveTensor(model, tensorName);

    return {
      name: tensorName,
      dtype: meta.item.dtype,
      shape: meta.item.shape.slice(),
      elements: meta.count,
      byteLength: meta.byteLength,
      dataStart:
        model.dataStart +
        Number(meta.item.data_offsets[0])
    };
  }

  /**
   * 读取原始 Tensor 字节范围
   */
  async readRawRange(
    modelPath,
    tensorName,
    elementOffset,
    elementLength
  ) {
    const model =
      await this.runtime.readHeader(modelPath);

    const meta =
      resolveTensor(model, tensorName);

    assert(
      Number.isSafeInteger(elementOffset) &&
      elementOffset >= 0,
      "elementOffset 非法"
    );

    assert(
      Number.isSafeInteger(elementLength) &&
      elementLength > 0,
      "elementLength 非法"
    );

    assert(
      elementOffset + elementLength <= meta.count,
      "Tensor 读取范围超出边界"
    );

    const byteOffset =
      model.dataStart +
      Number(meta.item.data_offsets[0]) +
      elementOffset * meta.bpe;

    const byteLength =
      elementLength * meta.bpe;

    return model.reader.read(
      byteOffset,
      byteLength
    );
  }

  /**
   * 读取 Float32 范围
   */
  async readFloat32Range(
    modelPath,
    tensorName,
    elementOffset,
    elementLength
  ) {
    const model =
      await this.runtime.readHeader(modelPath);

    const meta =
      resolveTensor(model, tensorName);

    const raw = await this.readRawRange(
      modelPath,
      tensorName,
      elementOffset,
      elementLength
    );

    return decodeRange(
      raw,
      meta.item.dtype,
      elementLength
    );
  }

  /**
   * 逐块读取完整 Tensor
   *
   * 注意：
   * 不会一次性生成整个 Tensor 的 Float32 副本。
   */
  async *readTensorTiles(
    modelPath,
    tensorName,
    options = {}
  ) {
    const info = await this.getTensorInfo(
      modelPath,
      tensorName
    );

    const bpe = bytesPerElement(info.dtype);

    const requested =
      Number(options.tileBytes) ||
      this.maxTileBytes;

    const maxBytes = Math.min(
      requested,
      this.maxTileBytes
    );

    const tileElements = Math.max(
      1,
      Math.floor(maxBytes / bpe)
    );

    for (
      let offset = 0;
      offset < info.elements;
      offset += tileElements
    ) {
      if (options.signal?.aborted) {
        throw new DOMException(
          "读取已取消",
          "AbortError"
        );
      }

      const length = Math.min(
        tileElements,
        info.elements - offset
      );

      const data = await this.readFloat32Range(
        modelPath,
        tensorName,
        offset,
        length
      );

      yield {
        offset,
        length,
        data,
        dtype: info.dtype,
        shape: info.shape
      };
    }
  }

  /**
   * 分块创建 GPU Storage Buffer
   */
  async createStorageBuffer(
    modelPath,
    tensorName,
    elementOffset,
    elementLength,
    options = {}
  ) {
    const device = this.runtime.device;

    assert(
      device &&
      typeof device.createBuffer === "function",
      "GPU Device 尚未就绪"
    );

    const data = await this.readFloat32Range(
      modelPath,
      tensorName,
      elementOffset,
      elementLength
    );

    const size =
      Math.ceil(data.byteLength / 4) * 4;

    const maxBinding =
      Number(device.limits.maxStorageBufferBindingSize);

    const maxBuffer =
      Number(device.limits.maxBufferSize);

    assert(
      size <= maxBinding &&
      size <= maxBuffer,
      "权重块超过 GPU 限制，请缩小 tile"
    );

    const usage =
      GPUBufferUsage.STORAGE |
      GPUBufferUsage.COPY_DST |
      (
        options.copySrc
          ? GPUBufferUsage.COPY_SRC
          : 0
      );

    const buffer = device.createBuffer({
      size,
      usage,
      label:
        options.label ||
        ("DreamLite weight " + tensorName)
    });

    device.queue.writeBuffer(
      buffer,
      0,
      data
    );

    return {
      buffer,
      elementOffset,
      elementLength,
      byteLength: size,
      dtype: "f32",

      destroy() {
        try {
          buffer.destroy();
        } catch (_) {}
      }
    };
  }
}

/**
 * 暴露全局接口
 */
if (typeof window !== "undefined") {
  window.DreamLiteWeightStream = {

    version: VERSION,

    create(runtime, options) {
      return new DreamLiteWeightStream(
        runtime,
        options
      );
    }
  };
}
