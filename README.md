<p align="center">
  <img src="./build/icon.png" width="112" height="112" alt="Cherry Studio Lite" />
</p>

<h1 align="center">Cherry Studio Lite</h1>

<p align="center">
  基于 <a href="https://github.com/CherryHQ/cherry-studio">CherryHQ/cherry-studio</a> 深度裁剪的个人 Windows 精简版<br />
  聚焦 <strong>对话 · 文本翻译 · 划词助手 · MCP</strong>，无内置云推广、无自动更新、无后台遥测
</p>

<p align="center">
  <a href="https://github.com/leesocool/cherry-studio-my/releases">下载最新安装包（Releases）</a> ·
  <a href="https://github.com/leesocool/cherry-studio-my/actions/workflows/my-lite-build.yml">GitHub Actions 构建</a>
</p>

---

## 核心保留功能

- **多模型对话**：支持 OpenAI、Anthropic、Gemini 及自定义 OpenAI 兼容服务商；支持视觉模型识图（使用 Electron 内置 `nativeImage` 处理）、推理强度调节、Markdown / 代码高亮 / 公式渲染，以及单条消息本地导出（图片 / Markdown / Word）。
- **纯文本翻译**：简洁双栏文本翻译与翻译历史记录（去除 PDF 排版依赖与本地 OCR）。
- **全局划词助手**：支持系统级划词工具栏及快捷翻译/解释弹窗。
- **MCP 服务器管理**：在「设置 → MCP 服务器」统一管理 STDIO / SSE / Streamable HTTP 服务，直接使用系统 `PATH` 中的 `npx` / `uvx` / `uv`（不内置重型工具链，支持自定义镜像源）。
- **本地数据与备份**：SQLite 本地持久化，支持本地目录备份与恢复；删除对话/助手直接永久删除（无归档回收站）。

## 已裁剪模块

- **重型能力与附属应用**：智能体（Agents / Local Agents / ACP / Coding Agent / Sandbox / 内嵌 PTY 终端）、知识库（Knowledge Base）、笔记（Notes）、绘画（Paintings）、语音（ASR/TTS）、小程序（Mini Apps）、API Gateway / 远程控制、内置浏览器、快捷助手、截屏对话。
- **冗余依赖与内置工具**：内置联网搜索（搜索统一通过 MCP 实现）、PDF 翻译与预览（`pdfjs-dist` / `@napi-rs/canvas` / `pdf-parse`）、本地 OCR（`tesseract.js` / `@napi-rs/system-ocr`）、`sharp`（libvips）、`@firecrawl/anydoc`、`quickjs-wasi`、外部应用数据导入、第三方云盘/笔记导出。
- **云端推广与后台外联**：内置 CherryAI / Cherry Cloud 推广模型、自动更新检查、Sentry 崩溃上报、官方埋点（Analytics）、官方公告、后台预设拉取。
- **仓库冗余内容**：上游官网文档、历史开发笔记、测试套件、多编辑器配置、官方插件包及闲置工作区子包（Windows x64 NSIS 安装包体积由 ~299 MB 精简至 ~124 MB）。

## 下载与安装

1. 前往 [GitHub Releases](https://github.com/leesocool/cherry-studio-my/releases) 下载最新版本的 `Cherry-Studio-*-lite.*-win-x64-setup.exe`。
2. 本版本已禁用自动更新；需要升级时手动下载新安装包覆盖安装即可。
3. 若使用 STDIO 类型 MCP 服务器，请确保本机已安装 Node.js（提供 `npx`）或 `uv`（提供 `uvx` / `uv`）并已加入系统 `PATH`。

## 构建方式（GitHub Actions）

所有 Windows 安装包均通过 [.github/workflows/my-lite-build.yml](./.github/workflows/my-lite-build.yml) 自动构建：

- **Tag 触发**：向默认分支 `lite` 推送 `lite-v*` 或 `lite-*` 标签，自动打包无签名 NSIS 安装包并发布为 GitHub Pre-release。
- **手动触发**：在仓库 Actions 页面运行 **Build My Lite**（`workflow_dispatch`），可自选架构（`x64` / `arm64`）、是否执行严格 `typecheck` 以及是否自动创建 Release。

## 免重构更新模型元数据

由于已停用后台自动拉取，应用运行时直接从磁盘读取明文 JSON 注册表：

- 路径：`<安装目录>\resources\provider-registry\`（包含 `models.json`、`provider-models.json`、`providers.json`）

后续如需为新模型补充能力标记、上下文窗口或推理强度档位（`low` / `medium` / `high` / `xhigh` / `max` 等），无需重新打包 `.exe`，直接编辑对应明文 JSON 后重启应用即可生效。

> 若此前运行过旧版且存在 `%APPDATA%\CherryStudio\Runtime\provider-registry-override\` 目录，清空或删除该目录即可确保始终以安装目录下的明文 JSON 为准。

## 仓库结构

```text
.
├── .github/workflows/   # GitHub Actions 精简版 Windows 构建工作流
├── build/               # 应用图标与 Windows NSIS 安装脚本
├── migrations/          # SQLite (Drizzle) 数据库迁移文件
├── native/              # 划词助手与外部应用检测所需的原生模块
├── packages/            # 核心工作区子包（ui、aiCore、provider-registry、protocol 等）
├── patches/             # 依赖补丁（由 pnpm-workspace.yaml 管理）
├── resources/           # 运行时静态资源（data、cherry-studio 等）
├── scripts/             # 构建与打包前后钩子脚本
└── src/                 # Electron 主进程（main）、预加载（preload）、渲染进程（renderer）与共享层（shared）
```

## 许可协议

本项目基于 [CherryHQ/cherry-studio](https://github.com/CherryHQ/cherry-studio) 修改，遵循原仓库的 [LICENSE](./LICENSE) 许可协议。
