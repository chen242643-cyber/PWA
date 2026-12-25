/**
 * DreamLite 设备能力检测
 * 检测 iPhone 是否支持本地模型推理所需的功能。
 */

export async function checkDevice() {
  const result = {
    platform: navigator.platform || "Unknown",
    userAgent: navigator.userAgent,
    secureContext: window.isSecureContext,
    webGPU: !!navigator.gpu,
    webAssembly: typeof WebAssembly !== "undefined",
    indexedDB: typeof indexedDB !== "undefined",
    sharedArrayBuffer: typeof SharedArrayBuffer !== "undefined",
    deviceMemory: navigator.deviceMemory || "未知",
    hardwareConcurrency: navigator.hardwareConcurrency || "未知"
  };

  if (navigator.gpu) {
    try {
      const adapter = await navigator.gpu.requestAdapter();

      result.webGPUAvailable = !!adapter;

      if (adapter) {
        result.gpuInfo = adapter.info || "GPU 信息不可读取";
      }
    } catch (error) {
      result.webGPUAvailable = false;
      result.gpuError = error.message;
    }
  } else {
    result.webGPUAvailable = false;
  }

  return result;
}

export default checkDevice;