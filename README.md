# Studio AI Ultimate PWA

一个可安装的 PWA 前端工作台，包含 AI 对话、图片提示词工坊、视频扩展入口、写作、编程、文件读取、模型/LoRA 文件管理、历史记录与云端 API 设置。

## 快速运行
PWA 的 Service Worker 必须运行在 HTTPS 或 localhost 安全上下文中。不能直接双击 `index.html`。

### 本机测试
在项目目录运行：
```bash
python -m http.server 8080
```
然后访问 `http://localhost:8080`。

### 发布到 GitHub Pages
1. 将本目录所有文件上传到 GitHub 仓库根目录。
2. 进入仓库 Settings → Pages。
3. 选择部署分支与根目录并保存。
4. 等待 GitHub Pages 发布后，用 HTTPS 地址打开。
5. iPhone Safari 点分享 → 添加到主屏幕。

## 云端模型
设置页填写兼容 OpenAI Chat Completions 的 Base URL、API Key、模型名。当前前端直接请求服务商；如果服务商不允许浏览器跨域（CORS），需要部署自己的后端代理。正式使用不建议将长期 API Key 直接存放在前端。

## 本地模型与设备限制
模型中心可把文件存入浏览器 IndexedDB，但“导入文件”不等于模型已经能推理。要启用本地聊天，需要接入对应运行时（例如支持 WebGPU 的 WebLLM）并选择兼容模型。iOS Safari 的 WebGPU、内存与文件存储能力受系统版本和设备限制。
Stable Diffusion / SDXL 等本地图片生成还需要专门的扩散推理引擎、模型格式转换和足够的内存；普通 PWA 不能直接调用 Apple Core ML。Core ML 推理需原生 iOS App。视频生成通常需要高性能云端服务或桌面级算力。

## 当前版本诚实边界
- 已实现：PWA 外壳、响应式界面、离线静态资源缓存、云端聊天 API 接口、浏览器本地聊天历史、文本文件读取、模型文件存储、提示词工作流。
- 尚未实现：本地 LLM 推理引擎、扩散图片推理引擎、视频生成引擎、PDF 解析、云端安全代理。
- 云端功能需用户自行配置合法服务与密钥。未配置时不会假装生成成功。
