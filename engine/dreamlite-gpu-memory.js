/**
 * DreamLite GPU Memory Manager
 * Version 1.0.0
 *
 * DreamLite WebGPU 临时显存管理器
 * - 复用现有 Runtime 和 GPU Device
 * - Buffer 按大小及用途分类复用
 * - 支持批量释放
 * - 等待 GPU 队列完成后才允许复用
 * - 限制缓存池保留容量
 *
 * 注意：
 * 这是显存资源管理模块，不是完整 UNet 推理引擎。
 */

"use strict";

const VERSION = "1.0.0";

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function align4(value) {
  return Math.ceil(value / 4) * 4;
}

function usageKey(usage) {
  return String(Number(usage) >>> 0);
}

export class DreamLiteGPUMemoryManager {
  constructor(runtime, options = {}) {
    assert(
      runtime && runtime.device,
      "需要已经初始化的 WebGPU Runtime"
    );

    assert(
      runtime.status === "ready",
      "Runtime 状态不是 ready"
    );

    this.runtime = runtime;
    this.device = runtime.device;

    this.maxPoolBytes = Math.max(
      0,
      Number(
        options.maxPoolBytes ??
        96 * 1024 * 1024
      )
    );

    this.defaultUsage =
      GPUBufferUsage.STORAGE |
      GPUBufferUsage.COPY_DST |
      GPUBufferUsage.COPY_SRC;

    this.free = new Map();
    this.active = new Map();

    this.destroyed = false;

    this.stats = {
      created: 0,
      reused: 0,
      released: 0,
      destroyed: 0,

      activeBytes: 0,
      pooledBytes: 0,
      peakActiveBytes: 0
    };
  }

  _assertAlive() {
    assert(
      !this.destroyed,
      "GPU Memory Manager 已销毁"
    );

    assert(
      this.runtime &&
      this.runtime.device === this.device,
      "Runtime GPU Device 已更换"
    );

    assert(
      this.device,
      "GPU Device 不存在"
    );
  }

  _validateSize(byteLength, usage) {
    const size = align4(
      Number(byteLength)
    );

    assert(
      Number.isSafeInteger(size) &&
      size > 0,
      "Buffer 大小无效"
    );

    const limits = this.device.limits || {};

    const maxBuffer =
      Number(limits.maxBufferSize || 0);

    const maxStorage =
      Number(
        limits.maxStorageBufferBindingSize || 0
      );

    assert(
      !maxBuffer || size <= maxBuffer,
      "申请大小超过 maxBufferSize：" + size
    );

    if (
      (usage & GPUBufferUsage.STORAGE) !== 0
    ) {
      assert(
        !maxStorage || size <= maxStorage,
        "Storage Buffer 超过设备限制：" + size
      );
    }

    return size;
  }

  _bucketKey(size, usage) {
    return size + ":" + usageKey(usage);
  }

  /**
   * 清理最早释放的缓存 Buffer
   */
  _trimPool(requiredBytes = 0) {
    if (
      this.stats.pooledBytes + requiredBytes <=
      this.maxPoolBytes
    ) {
      return;
    }

    const candidates = [];

    for (const [key, list] of this.free) {
      for (const item of list) {
        candidates.push({
          key,
          item
        });
      }
    }

    candidates.sort(
      (a, b) =>
        a.item.releasedAt -
        b.item.releasedAt
    );

    for (const candidate of candidates) {
      if (
        this.stats.pooledBytes + requiredBytes <=
        this.maxPoolBytes
      ) {
        break;
      }

      const list = this.free.get(
        candidate.key
      );

      const index = list
        ? list.indexOf(candidate.item)
        : -1;

      if (index < 0) continue;

      list.splice(index, 1);

      if (list.length === 0) {
        this.free.delete(candidate.key);
      }

      try {
        candidate.item.buffer.destroy();
      } catch (_) {}

      this.stats.pooledBytes -=
        candidate.item.size;

      this.stats.destroyed++;
    }
  }

  /**
   * 申请 GPU Buffer
   */
  acquire(byteLength, options = {}) {
    this._assertAlive();

    const usage = Number(
      options.usage ?? this.defaultUsage
    ) >>> 0;

    const size = this._validateSize(
      byteLength,
      usage
    );

    const key = this._bucketKey(
      size,
      usage
    );

    const list = this.free.get(key);

    let buffer = null;

    if (list && list.length > 0) {
      const item = list.pop();

      buffer = item.buffer;

      this.stats.pooledBytes -=
        item.size;

      if (list.length === 0) {
        this.free.delete(key);
      }

      this.stats.reused++;

    } else {
      buffer = this.device.createBuffer({
        size,
        usage,
        label:
          options.label ||
          "DreamLite scratch buffer"
      });

      this.stats.created++;
    }

    const record = {
      buffer,
      size,
      usage,

      label: options.label || "",

      acquiredAt: Date.now()
    };

    this.active.set(
      buffer,
      record
    );

    this.stats.activeBytes += size;

    this.stats.peakActiveBytes = Math.max(
      this.stats.peakActiveBytes,
      this.stats.activeBytes
    );

    return buffer;
  }

  /**
   * 释放单个 Buffer
   */
  release(buffer, options = {}) {
    return this.releaseMany(
      [buffer],
      options
    );
  }

  /**
   * 批量释放 Buffer
   *
   * 默认等待 GPU 队列完成。
   * 这样不会在 GPU 仍使用 Buffer 时提前复用。
   */
  async releaseMany(buffers, options = {}) {
    this._assertAlive();

    const unique = [
      ...new Set(
        (buffers || []).filter(Boolean)
      )
    ];

    const records = unique
      .map(buffer => this.active.get(buffer))
      .filter(Boolean);

    if (records.length === 0) {
      return {
        released: 0
      };
    }

    if (options.wait !== false) {
      await this.device.queue
        .onSubmittedWorkDone();
    }

    for (const record of records) {
      this.active.delete(record.buffer);

      this.stats.activeBytes -=
        record.size;

      this.stats.released++;

      if (
        options.destroy === true ||
        this.maxPoolBytes === 0
      ) {
        try {
          record.buffer.destroy();
        } catch (_) {}

        this.stats.destroyed++;
        continue;
      }

      this._trimPool(record.size);

      if (
        this.stats.pooledBytes +
        record.size >
        this.maxPoolBytes
      ) {
        try {
          record.buffer.destroy();
        } catch (_) {}

        this.stats.destroyed++;
        continue;
      }

      const key = this._bucketKey(
        record.size,
        record.usage
      );

      if (!this.free.has(key)) {
        this.free.set(key, []);
      }

      this.free.get(key).push({
        buffer: record.buffer,
        size: record.size,
        releasedAt: Date.now()
      });

      this.stats.pooledBytes +=
        record.size;
    }

    return {
      released: records.length
    };
  }

  /**
   * 自动申请和释放 Buffer
   */
  async withBuffer(
    byteLength,
    callback,
    options = {}
  ) {
    assert(
      typeof callback === "function",
      "callback 必须是函数"
    );

    const buffer = this.acquire(
      byteLength,
      options
    );

    try {
      return await callback(buffer);

    } finally {
      await this.release(buffer, {
        wait:
          options.waitOnRelease !== false,

        destroy:
          options.destroyOnRelease === true
      });
    }
  }

  /**
   * 获取内存统计
   */
  getStats() {
    return {
      version: VERSION,

      ...this.stats,

      activeBuffers:
        this.active.size,

      pooledBuffers:
        [...this.free.values()]
          .reduce(
            (sum, list) =>
              sum + list.length,
            0
          ),

      maxPoolBytes:
        this.maxPoolBytes
    };
  }

  /**
   * 清空闲置 Buffer
   */
  async clearPool() {
    this._assertAlive();

    await this.device.queue
      .onSubmittedWorkDone();

    for (const list of this.free.values()) {
      for (const item of list) {
        try {
          item.buffer.destroy();
        } catch (_) {}

        this.stats.destroyed++;
      }
    }

    this.free.clear();

    this.stats.pooledBytes = 0;

    return this.getStats();
  }

  /**
   * 销毁管理器及其所有 Buffer
   *
   * 不会销毁 Runtime 本身。
   */
  async destroy(options = {}) {
    if (this.destroyed) return;

    await this.device.queue
      .onSubmittedWorkDone();

    for (const record of this.active.values()) {
      try {
        record.buffer.destroy();
      } catch (_) {}

      this.stats.destroyed++;
    }

    for (const list of this.free.values()) {
      for (const item of list) {
        try {
          item.buffer.destroy();
        } catch (_) {}

        this.stats.destroyed++;
      }
    }

    this.active.clear();
    this.free.clear();

    this.stats.activeBytes = 0;
    this.stats.pooledBytes = 0;

    this.destroyed = true;

    if (options.detachRuntimeReference) {
      this.runtime = null;
      this.device = null;
    }
  }
}

/**
 * 全局入口
 */
if (typeof window !== "undefined") {
  window.DreamLiteGPUMemory = {
    version: VERSION,

    create(runtime, options) {
      return new DreamLiteGPUMemoryManager(
        runtime,
        options
      );
    }
  };
}
