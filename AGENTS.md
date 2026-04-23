# AI Agent 使用说明（简要）

本文件为 AI 编码代理提供最低量、可操作的仓库背景信息，帮助快速定位重要文件与常见任务。遵循“链接而非复制”的原则——更详细的说明请查看仓库已有文档。

**快速概览**
- **项目类型**: Chrome / Edge 浏览器扩展（思源笔记的剪藏扩展）。
- **主要入口文件**: manifest.json、background.js、content.js、popup.js、options.html。
- **本地库**: [lib](lib/) 目录包含 `mathjax.js` 与 `Readability.js` 等第三方脚本。
- **多语言**: `_locales/` 目录下包含各语言的 `messages.json`。

**构建 / 运行 / 测试**
- 本仓库以浏览器扩展为主，通常使用“Load unpacked”方式在浏览器中加载测试扩展；仓库未包含通用的构建脚本或测试框架（详见 README）。
- 交互式检查: 在 Chrome/Edge 扩展管理页加载扩展后，使用扩展 UI、右键菜单和快捷键验证功能。

**代理（AI）应该做的事**
- **定位入口**: 首先查看 [manifest.json](manifest.json) 以理解权限、脚本注入点和命令。
- **优先阅读**: 打开 [README_zh_CN.md](README_zh_CN.md) 或 [README.md](README.md) 以获取用户层面的使用说明与配置项（例如 API token 的说明）。
- **不要复制大段文档**: 当需要更多细节，引用或链接到现有 README 或文档，而不是把它们完整嵌入到回复中。
- **语言注意**: 仓库包含多语言资源，修改 i18n 文本请仅变更对应 `_locales/*/messages.json`。

**常见任务提示**
- 添加或修改右键菜单逻辑：检查 `background.js` 与 `manifest.json` 中的 `contextMenus` 定义。
- 排查剪藏失败：检查 `content.js` 与页面选择/剪藏逻辑，以及与外部 API 的网络请求。
- 本地调试：建议在浏览器扩展页打开开发者工具观察 background/extension 脚本日志。

**参考与文档链接**
- 项目自述（中文）: [README_zh_CN.md](README_zh_CN.md)
- 项目自述（English）: [README.md](README.md)
- GitHub 仓库: [siyuan-note/siyuan-chrome-plus](https://github.com/siyuan-note/siyuan-chrome-plus)

---
如果需要，我可以：
- 生成更详细的 `.github/copilot-instructions.md` （将保留 AGENTS.md 的精简原则）
- 为常见任务创建单独的 skill/agent 模板（例如 i18n 检查、打包/发布脚本、右键菜单变更检测）

请告诉我想优先自动化或记录的任务。  
