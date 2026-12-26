# butterfly-voice-changer

打字，让软件替你在游戏和 Discord 里说话。

在悬浮框里输入文字并回车，软件会把它合成语音，送进一个虚拟麦克风，队友就能听到。目前只支持 Windows。

```
打字 → 合成语音 → CABLE Input（虚拟扬声器） → CABLE Output（虚拟麦克风） → 游戏 / Discord
```

## 1. 安装 VB-CABLE

VB-CABLE 是一个虚拟声卡，相当于一根虚拟音频线。

1. 从 [VB-Audio 官网](https://vb-audio.com/Cable/) 下载 VB-CABLE 并解压。
2. 右键 `VBCABLE_Setup_x64.exe`，选择**以管理员身份运行**。
3. 重启电脑。

## 2. 申请免费的 Azure 语音 key（可选）

不填 key 也能用，软件会改用 Windows 自带的 Microsoft Huihui 语音（需要系统装有中文语音包）。Azure 的音色更自然。

1. 注册 [Azure 账户](https://azure.microsoft.com/free/)，注册时可能需要绑定银行卡验证身份。
2. 在 [Azure 门户](https://portal.azure.com/) 搜索并创建 **Speech**（语音服务）资源。
3. **Region** 选 `East US`、`West Europe` 或 `Southeast Asia`，默认音色只在部分区域提供。
4. **Pricing tier** 选 **Free F0**。
5. 创建完成后，打开资源的 **Keys and Endpoint** 页面，复制 `KEY 1` 和 `Location/Region`。

### 免费层（F0）的限制

| 项目 | 限制 |
|---|---|
| 每月额度 | 50 万字符。**一个汉字算两个字符**，纯中文大约 25 万字 |
| 请求频率 | 每 60 秒最多 20 次，也就是一分钟最多发 20 句 |
| 超出额度 | 请求会被限流或拒绝，不会自动扣费，下个月恢复 |

- 只有 F0 是免费的。选成 **Standard S0** 会按用量收费。
- 微软的价格页没有写明 HD Flash 音色（本软件的默认音色）是否计入 F0 的免费额度。
- 以上信息查于 2026 年 12 月，请以微软的[价格页](https://azure.microsoft.com/pricing/details/speech/)和[配额页](https://learn.microsoft.com/azure/ai-services/speech-service/speech-services-quotas-and-limits)为准。
- 使用 Azure 时，你输入的文字会发送到微软服务器。

## 3. 填写 key

把 `.env.example` 复制一份，改名为 `.env`，填入 key 和区域：

```ini
AZURE_SPEECH_KEY=你的 key
AZURE_SPEECH_REGION=eastus
AZURE_SPEECH_VOICE=zh-CN-Xiaoke:DragonHDFlashLatestNeural
```

- 区域必须和资源所在区域一致，写成小写无空格的形式，如 `eastus`、`westeurope`、`southeastasia`。
- 默认音色是晓可（女声）。想换音色就改 `AZURE_SPEECH_VOICE`，例如男声云希 `zh-CN-Yunxi:DragonHDFlashLatestNeural`，更多音色见[微软文档](https://learn.microsoft.com/azure/ai-services/speech-service/high-definition-voices)。
- key 相当于密码，不要发给别人。`.env` 已被 git 忽略，不会被提交。

修改 `.env` 后要重启软件才会生效。

## 4. 启动

需要先安装 [Node.js](https://nodejs.org/) 22.12 或更高版本。在项目目录打开终端：

```
npm install
npm start
```

`npm install` 只需要在第一次运行。

| 操作 | 方法 |
|---|---|
| 打开 / 关闭输入框 | `Ctrl+Shift+Space` |
| 发送 | 回车，发送后输入框保持打开 |
| 关闭输入框 | 点击 `×` |
| 退出软件 | 右键托盘图标，选择"退出" |

输入框下方会显示当前的音色和输出设备，出错时显示红字。

## 5. 设置输入和输出

记住一点：**软件往 `CABLE Input` 播放，游戏从 `CABLE Output` 收音。**

| 位置 | 设为 |
|---|---|
| Windows 默认**输出**（扬声器） | 你自己的耳机或音箱 |
| 游戏 / Discord 的**输入**（麦克风） | `CABLE Output (VB-Audio Virtual Cable)` |
| 游戏 / Discord 的**输出** | 你自己的耳机或音箱 |

- 不要把 `CABLE Input` 设为 Windows 默认输出，否则游戏声和音乐也会传给队友。
- 游戏里不能选麦克风时，把 Windows 默认**输入**设为 `CABLE Output`。此时使用默认麦克风的软件收不到你的真实声音，用完记得改回来。
- 语音模式选**开放麦**或**语音激活**，不要用按键说话。
- 游戏建议用**无边框窗口**模式，独占全屏可能会挡住输入框。

### 自己也想听到

默认只有队友能听到。想自己也听到：

1. 按 `Win+R`，输入 `mmsys.cpl` 并回车。
2. 在 **Recording（录制）** 标签双击 **CABLE Output**。
3. 在 **Listen（侦听）** 标签勾选 **Listen to this device（侦听此设备）**。
4. **Playback through this device（通过此设备播放）** 选你的耳机，点 OK。

## 常见问题

| 现象 | 处理 |
|---|---|
| 提示没有找到 CABLE Input | 安装 VB-CABLE 并重启电脑 |
| 提示 key 无效 | 检查 `.env` 里的 key 和区域是否来自同一个资源 |
| 提示请求太频繁或额度已用完 | 等一分钟再试；仍然不行可能是本月额度用完，清空 key 并重启可改用 Windows 语音 |
| 队友听不见 | 确认麦克风选的是 `CABLE Output`，且不是按键说话 |
| Discord 里声音断断续续 | 关闭降噪（Krisp），调低语音激活的灵敏度阈值 |
| 提示热键注册失败 | 快捷键被其他程序占用，可以从托盘图标打开输入框 |

想换输出设备，把环境变量 `BUTTERFLY_OUTPUT_DEVICE` 设为设备名的一部分（如 `Headphones`），也可以写在 `.env` 里。
