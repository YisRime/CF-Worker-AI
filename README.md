# CF-Worker-AI

<div align="center">
如果这个项目对您有帮助，请给我一个 ⭐️ Star！

**QQ 群**: [855571375](https://qm.qq.com/q/PdLMx9Jowq) - 用户交流、问题反馈
</div>

基于 **Cloudflare Workers AI** 构建的高性能、开箱即用的多功能 AI 开源工具箱平台。免去复杂的本地环境配置，借助 Cloudflare 边缘计算能力，实现秒级响应的 AI 图片生成、翻译、语音识别、语音合成及 OCR 文字识别功能。

---

## 核心功能

### 1. Stable Diffusion 文生图 (`text2img.js`)
- **多模型支持**：内置 **FLUX.1 (schnell)** 等高质量文生图模型，提供精确细节表现。
- **灵活参数**：支持正向提示词、反向提示词、随机提示词生成以及高级自定义选项。
- **舒适体验**：提供深色/浅色模式切换、生成耗时统计、历史记录管理等 UI 功能。

### 2. AI 智能翻译 (`translate.js`)
- **多语种互译**：支持中文、英语等多种主流语言的高精度翻译。
- **全套语音/视觉支持**：整合翻译、语音识别 (ASR)、文字识别 (OCR) 及语音合成 (TTS) 于一体的一站式界面。

### 3. 语音识别 (ASR / Transcribe)
- 基于 OpenAI Whisper 系列模型（如 `@cf/openai/whisper-large-v3-turbo`）。
- 支持上传原始音频文件并快速转换为文本。

### 4. 语音合成 (TTS / Speak)
- 支持将输入文本快速转化为自然流畅的高清语音文件（WAV/MP3 格式）。

### 5. 文字识别 (OCR)
- 支持图像文件解析，自动识别图片中的文字内容并提取输出。

### 6. 安全与权限控制
- 支持设置全局**访问密码 (Password)**，防止接口被恶意滥用或消耗免费额度。

---

## 快速部署

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)，进入 **Workers & Pages**。
2. 创建一个新的 Worker。
3. 将项目中的 `text2img.js` 或 `translate.js` 代码复制粘贴到编辑器中。
4. 在 Worker 的 **设置 (Settings) -> 绑定 (Bindings)** 中：
   * 添加 **Workers AI** 绑定，变量名称设置为 `AI`。
5. （可选）在 **环境变量 (Environment Variables)** 中添加访问密码配置。
6. 点击 **保存并部署 (Save and Deploy)** 即可完成。
