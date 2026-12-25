/**
 * DreamLite 引擎管理器
 * 统一管理本地 AI 推理引擎。
 */

import EngineAdapter from "./engine-adapter.js";

export class EngineManager {
  constructor() {
    this.engine = new EngineAdapter();
    this.initialized = false;
  }

  // 检测设备能力
  async checkDevice() {
    return await this.engine.checkCapabilities();
  }

  // 初始化引擎
  async initialize(runtime) {
    await this.engine.initialize(runtime);
    this.initialized = true;
    return true;
  }

  // 加载模型
  async loadModel(config) {
    if (!this.initialized) {
      throw new Error("请先初始化引擎");
    }

    return await this.engine.loadModel(config);
  }

  // 执行图片生成
  async generate(options) {
    if (!this.initialized) {
      throw new Error("引擎尚未初始化");
    }

    return await this.engine.generate(options);
  }

  // 获取引擎状态
  getStatus() {
    return this.engine.getStatus();
  }

  // 释放资源
  async unload() {
    await this.engine.unload();
    this.initialized = false;
  }
}

export default EngineManager;