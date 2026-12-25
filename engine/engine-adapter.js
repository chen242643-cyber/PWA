/**
 * DreamLite 本地 AI 引擎适配器
 * 负责设备检测、模型加载、图片生成和资源释放。
 */

export class EngineAdapter {
  constructor() {
    this.status = "idle";
    this.runtime = null;
    this.model = null;
  }

  // 检测设备能力
  async checkCapabilities() {
    return {
      webGPU: !!navigator.gpu,
      webAssembly: typeof WebAssembly !== "undefined",
      secureContext: window.isSecureContext,
      deviceMemory: navigator.deviceMemory || null,
      platform: navigator.platform
    };
  }

  // 初始化推理引擎
  async initialize(runtime) {
    if (!runtime) {
      throw new Error("没有提供本地推理运行时");
    }

    if (typeof runtime.generate !== "function") {
      throw new Error("推理运行时缺少 generate 方法");
    }

    this.runtime = runtime;
    this.status = "ready";

    return true;
  }

  // 加载模型
  async loadModel(modelConfig) {
    if (!this.runtime) {
      throw new Error("请先初始化推理引擎");
    }

    this.status = "loading";

    try {
      if (typeof this.runtime.loadModel !== "function") {
        throw new Error("当前运行时不支持模型加载");
      }

      this.model = await this.runtime.loadModel(modelConfig);
      this.status = "ready";

      return this.model;
    } catch (error) {
      this.status = "error";
      throw error;
    }
  }

  // 文字生图
  async generate(options = {}) {
    if (!this.runtime || this.status !== "ready") {
      throw new Error("本地引擎尚未就绪");
    }

    return await this.runtime.generate({
      prompt: options.prompt || "",
      negativePrompt: options.negativePrompt || "",
      width: options.width || 512,
      height: options.height || 512,
      steps: options.steps || 20,
      guidanceScale: options.guidanceScale || 7,
      seed: options.seed ?? -1
    });
  }

  // 释放模型资源
  async unload() {
    if (this.runtime?.dispose) {
      await this.runtime.dispose();
    }

    this.runtime = null;
    this.model = null;
    this.status = "idle";
  }

  getStatus() {
    return {
      status: this.status,
      modelLoaded: !!this.model
    };
  }
}

export default EngineAdapter;