/**
 * DreamLite WebGPU Runtime
 * 负责 GPU 初始化、计算任务和资源释放
 */

export class WebGPURuntime {
  constructor() {
    this.adapter = null;
    this.device = null;
    this.ready = false;
  }

  async init() {
    if (!navigator.gpu) {
      throw new Error("当前浏览器没有启用 WebGPU");
    }

    this.adapter = await navigator.gpu.requestAdapter({
      powerPreference: "high-performance"
    });

    if (!this.adapter) {
      throw new Error("无法获取 GPU Adapter");
    }

    this.device = await this.adapter.requestDevice();

    this.device.lost.then(info => {
      this.ready = false;
      console.error("GPU 设备丢失：", info.message);
    });

    this.ready = true;

    return {
      success: true,
      message: "WebGPU Runtime 初始化成功",
      limits: this.device.limits
    };
  }

  checkReady() {
    if (!this.ready || !this.device) {
      throw new Error("GPU 尚未初始化");
    }
  }

  createBuffer(size, usage) {
    this.checkReady();

    return this.device.createBuffer({
      size,
      usage,
      mappedAtCreation: false
    });
  }

  createShader(code) {
    this.checkReady();

    const shader = this.device.createShaderModule({
      code
    });

    return shader;
  }

  async runCompute(shaderCode) {
    this.checkReady();

    const shader = this.createShader(shaderCode);

    const pipeline = await this.device.createComputePipelineAsync({
      layout: "auto",
      compute: {
        module: shader,
        entryPoint: "main"
      }
    });

    return pipeline;
  }

  destroy() {
    if (this.device) {
      this.device.destroy();
    }

    this.adapter = null;
    this.device = null;
    this.ready = false;
  }
}