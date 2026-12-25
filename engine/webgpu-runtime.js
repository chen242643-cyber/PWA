<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>DreamLite Runtime Test</title>
<style>
body {
  background: #100f18;
  color: white;
  font-family: Arial, sans-serif;
  padding: 24px;
}
button {
  background: #a78bfa;
  color: white;
  border: 0;
  padding: 14px 22px;
  border-radius: 10px;
  font-size: 16px;
}
#result {
  margin-top: 20px;
  padding: 16px;
  background: #242132;
  border-radius: 12px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
</head>
<body>

<h2>DreamLite GPU Runtime 测试</h2>
<button onclick="testRuntime()">开始测试</button>
<div id="result">等待测试...</div>

<script type="module">
import { WebGPURuntime } from "./engine/webgpu-runtime.js";

window.testRuntime = async function() {
  const output = document.getElementById("result");
  output.textContent = "正在初始化 GPU...";

  const runtime = new WebGPURuntime();

  try {
    const init = await runtime.init();
    output.textContent = init.message + "\n正在执行计算...";

    const result = await runtime.runComputeTest();

    output.textContent +=
      "\n计算完成！" +
      "\nGPU 结果：" + result.result +
      "\n测试状态：" + (result.success ? "成功" : "失败");

  } catch (error) {
    output.textContent =
      "测试失败：\n" + error.name + "\n" + error.message;
  } finally {
    runtime.destroy();
  }
};
</script>

</body>
</html>