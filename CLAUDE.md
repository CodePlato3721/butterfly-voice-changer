Windows 桌面工具：在悬浮框打字，合成语音后播放到虚拟声卡 VB-CABLE，让游戏和 Discord 把它当作麦克风。

## Architecture

- 主进程（`src/main.ts`）负责窗口、快捷键、托盘和调用 TTS；界面（`src/renderer/`）负责输入、播放队列和选择输出设备
- 界面只通过 preload 暴露的 `window.butterfly` 与主进程通信，接口类型定义在 `src/api.d.ts`
- TTS 供应商都实现 `src/tts/types.ts` 的 `Tts` 接口，由 `src/tts/index.ts` 选择；其他代码不感知具体供应商
- 有 Azure key 时用 Azure，否则用 Windows SAPI（常驻 PowerShell 子进程，按先进先出匹配请求和回复）

## Tech Stack

- Electron，TypeScript（strict），只用 `tsc` 编译，没有打包工具和运行时依赖
- 主进程和界面各有一份 tsconfig：主进程输出 CommonJS，界面输出普通脚本

## Commands

- 编译并启动：`npm start`
- 只编译（含类型检查）：`npm run build`
- 目前没有自动化测试，改动后用 `npm start` 实际验证

## Conventions

- 界面文案、错误提示和文档用中文，代码注释用英文
- 语音只播放到指定的输出设备，找不到时报错，让用户知道队友没有听到
- 输入框发送后保持打开，只由快捷键或 `×` 关闭；已打开时的提示不抢游戏焦点
- 界面代码保持为普通脚本：共享类型用 `import('...')` 类型语法或全局声明引入
- 新增的非 TS 运行时文件要登记到 `scripts/copy-assets.mjs`
- 用户可见的行为或配置变化时，同步更新 `README.md` 和 `.env.example`

## Boundaries

- `dist/`：编译产物，改动写在 `src/`
- `.env`：用户的私密 key，配置项的说明和示例写在 `.env.example`
- VB-CABLE：第三方驱动，由用户自行从官网安装，不随项目分发

## Domain Doc Map

| 提到 | 阅读 |
|---|---|
| 安装、Azure 免费额度、音色、输入输出设置、常见问题 | `README.md` |
| 设计背景、自研驱动、反作弊风险、后续路线 | `doc/design.md`（早期讨论稿，与代码不一致时以代码为准） |
