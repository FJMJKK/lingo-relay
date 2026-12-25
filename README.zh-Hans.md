# lingo-relay

[English](README.md) · [Español](README.es.md) · [繁體中文](README.zh-Hant.md) · **简体中文** · [日本語](README.ja.md) · [한국어](README.ko.md)

用你自己的语言，使用终端里的任何程序：Claude Code、Codex、Gemini，或者其他任何程序。

你用自己的语言输入，程序收到的是译文。程序显示的内容，几秒后你就能用自己的语言读到。例如：

| | lingo-relay 窗口：<br>你在这里输入和阅读 | 终端窗口：<br>程序在这里运行 |
|---|---|---|
| **你** | `> 请创建一个名为 notes.txt 的文件` | `❯ Create a file called notes.txt` |
| **程序** | `< 要创建 notes.txt 吗？`<br>`❯ 1. 是`<br>`2. 否` | `Do you want to create notes.txt?`<br>`❯ 1. Yes`<br>`2. No` |
| **你** | `> 1` | |
| **程序** | `< 完成了，已创建 notes.txt。` | `Done. I created notes.txt.` |

lingo-relay 会读取终端屏幕上的文字，并像真人一样把文字输入进去。所以任何程序都能用，程序本身也不会改变。

lingo-relay 本身显示的消息是英文，你会用到的，这份说明都有解释。

## 安装

你需要：

- **macOS 或 Windows**。Windows 尚未在真机上验证。较早的版本通过了 Windows 上的自动测试，但[一个窗口](#一个窗口)的用法还没有在 Windows 上测试过。
- **[Node.js](https://nodejs.org)** 24 或更高版本，以及 **[Git](https://git-scm.com)**。
- **[DeepSeek API 密钥](https://platform.deepseek.com/api_keys)**。DeepSeek 是付费服务，所以账户里要有余额。你也可以[改用其他服务，或者在自己的电脑上翻译](#设置)。
- **你想使用的程序**，例如 Claude Code。

所有命令都在终端里输入。打开终端的方法：

- **macOS**：按 Command+空格键，输入 `Terminal`，再按 Enter。
- **Windows**：按 Windows 键，输入 `PowerShell`，再按 Enter。

### 1. 检查 Node.js 和 Git

两个命令都应显示版本号，而且 Node.js 必须是 `v24` 或更高版本：

```text
node --version
git --version
```

### 2. 保存密钥

把 `你的密钥` 换成你自己的密钥。

macOS（如果你使用 Bash，请把 `~/.zshrc` 改成 `~/.bash_profile`）：

```zsh
echo 'export DEEPSEEK_API_KEY="你的密钥"' >> ~/.zshrc
```

Windows PowerShell：

```powershell
[Environment]::SetEnvironmentVariable('DEEPSEEK_API_KEY', '你的密钥', 'User')
```

然后关闭终端，再打开一个新的。之前就打开的窗口还读不到这个密钥。

### 3. 安装 lingo-relay

两个系统的命令相同：

```text
git clone https://github.com/FJMJKK/lingo-relay.git
cd lingo-relay
npm install
npm install -g .
```

请保留这时生成的 `lingo-relay` 文件夹，因为命令是从这个文件夹运行的。

### 4. 确认可以使用

运行下面这行，应该会看到一份命令列表：

```text
lingo-relay --help
```

如果有步骤失败，请看[遇到问题时](#遇到问题时)。

### 更新或卸载

- **更新**：在 `lingo-relay` 文件夹里运行 `git pull`，再运行 `npm install`。
- **卸载**：运行 `npm uninstall -g lingo-relay`，再删除文件夹。你的[设置和对话](#设置)会保留下来，不需要时请另外删除。

## 两种使用方式

| | 两个窗口 | 一个窗口 |
|---|---|---|
| **启动命令** | `lingo-relay` | `lingo-relay one` |
| **你会看到** | 只有你的语言，原文在另一个窗口 | 原文，译文就在正下方 |
| **在哪里输入** | lingo-relay 窗口 | 直接在程序里 |
| **适合** | 只想用自己的语言工作 | 对照两种文字，或者[学习语言](#语言) |

不知道选哪一种？先从两个窗口开始。

## 两个窗口

### 开始使用

1. 打开终端，进入你要工作的文件夹，例如输入 `cd my-project`。
2. 运行 `lingo-relay`。第一次使用时，它会问你想用哪种语言阅读。输入“简体中文”前面的数字，再按 Enter。
3. 第二个窗口会自动打开，这就是**终端窗口**，而第一个窗口成为 **lingo-relay 窗口**。请等到 lingo-relay 窗口显示 `Connected.`（已连接）。
4. 在终端窗口里照常启动你的程序，例如输入 `claude`、`codex` 或 `gemini`。
5. 回到 lingo-relay 窗口，用你的语言输入，再按 Enter。从这时起，所有操作都能在这个窗口完成。

### 可以做什么

在 lingo-relay 窗口里：

| 你想要 | 这样做 |
|---|---|
| 给程序发消息 | 输入后按 Enter。用任何语言都可以 |
| 回答问题或菜单 | 输入数字或字母，例如 `1` 或 `y`，再按 Enter |
| 在菜单里移动 | 输入行为空时，按方向键，再按 Enter |
| 取消或中断 | 输入行为空时，按 Esc |
| 在程序里使用 Tab 或 Shift+Tab | 输入行为空时，按该按键 |
| 使用程序自己的命令，例如 `/model` | 输入后按 Enter。以 `/` 开头的文字不会翻译 |
| 把多行文字作为一条消息发送 | 粘贴后按 Enter |
| 同时看到原文 | 看终端窗口，或者用 `lingo-relay --both` 启动 |
| 停止翻译 | 按 Ctrl+C。你的程序会继续在终端窗口里运行。要重新连接，就运行 `lingo-relay` |
| 结束 | 关闭终端窗口 |

### 符号的意思

| 符号 | 意思 |
|---|---|
| `>` | 你输入的内容，下面是程序收到的译文 |
| `<` | 程序说的话，已翻译成你的语言 |
| `!` | 这段译文可能有错，请看[检查翻译](#检查翻译) |
| 红色文字 | 有内容没有发送或没有翻译，文字里会说明原因 |

### 补充说明

- **你随时可以直接在终端窗口输入。** 在那里输入的文字会原封不动地发给程序。
- **想用 Ctrl+C 停止程序**，请在终端窗口里按。在 lingo-relay 窗口里，Ctrl+C 会关闭 lingo-relay。
- **有些文字会略过**：状态行、计时器和小提示。代码和很长的列表只会简短提到。这些内容在终端窗口里都看得到。
- **把终端窗口拉高一点。** 占用整个窗口的程序（例如 Claude Code）回答很长时，可能会漏掉放不下的几行。
- **想同时使用多个程序**，就在另一个窗口再运行一次 `lingo-relay`。每个 lingo-relay 窗口对应一个终端窗口。
- **想使用其他终端应用**，例如 iTerm2，就在那个应用里运行 `lingo-relay here`，再到另一个窗口运行 `lingo-relay`。如果终端不是通过 lingo-relay 打开的，就无法连接。

## 一个窗口

### 开始使用

1. 打开终端，进入你要工作的文件夹，然后运行 `lingo-relay one`。
2. 在同一个窗口里启动你的程序，例如输入 `claude`。
3. 直接在程序里用你的语言输入，再按 Enter。

每段译文都会出现在原文的正下方：

```text
❯ Create a file called notes.txt
  请创建一个名为 notes.txt 的文件

Do you want to create notes.txt?
要创建 notes.txt 吗？
❯ 1. Yes
  1. 是
  2. No
  2. 否

lingo-relay · English + Simplified Chinese
```

第一行原本是你自己的消息。按下 Enter 后，译文会取代它，你写的文字则移到下面一行。最后一行属于 lingo-relay，显示它正在做什么。

### 可以做什么

| 你想要 | 这样做 |
|---|---|
| 回答问题或菜单 | 照常用数字、字母或方向键回答 |
| 使用程序自己的命令，例如 `/model` | 照常输入 |
| 在发送前停止翻译 | 按 Esc。你的文字会留在原处 |
| 看已经放不下的内容 | 滚动鼠标滚轮 |
| 用鼠标选择文字 | 在 macOS 自带的终端按住 Fn，在 iTerm2 按住 Option，在 Windows Terminal 按住 Shift |
| 结束 | 退出你的程序，输入 `exit`，再按 Enter |

### 补充说明

- **翻译失败时，什么都不会发送。** 这时最后一行会以 `Not sent:`（未发送）开头，并说明原因。
- **已经是程序所用语言的文字不会翻译。** 如果两种语言使用相同的字母，例如西班牙语和英语，只输入一个单词也不会翻译。
- **终端本身的命令**，例如 `cd my-project`，在 macOS 上会保持原样。在 Windows 上，lingo-relay 分不清命令和消息，所以由翻译服务判断。

## 语言

想改用其他语言阅读，就运行 `lingo-relay language`，从列表中选择，再重新启动 lingo-relay。列表上没有的语言，请输入它的代码，例如意大利语是 `it`，越南语是 `vi`。

你也可以在启动时指定语言。这两个选项都会记住：

- `--me` 是你读的语言。
- `--terminal` 是程序收到的语言，你的消息会翻译成这种语言。在你更改之前，都是英语。

| 你读 | 程序收到 | 命令 |
|---|---|---|
| 简体中文 | 英语 | `lingo-relay --me zh-Hans --terminal en` |
| 简体中文 | 日语 | `lingo-relay --me zh-Hans --terminal ja` |
| 简体中文 | 英语，使用一个窗口 | `lingo-relay one --me zh-Hans --terminal en` |

列表上各语言的代码：`en` 英语、`es` 西班牙语、`fr` 法语、`de` 德语、`pt` 葡萄牙语、`ja` 日语、`ko` 韩语、`zh-Hans` 简体中文、`zh-Hant` 繁体中文。

**想学习语言**，就用一个窗口，让程序收到你想学的语言。运行 `lingo-relay one --terminal en` 后，Claude Code 这类 AI 智能体会收到英语消息，通常也会用英语回答，而你在每段文字下面都能看到译文。使用两个窗口时，`--both` 会在每段译文上面显示原文。

## 检查翻译

lingo-relay 会把每段译文和原文比对。如果有地方不对劲，例如数字变了，你会看到像这样的黄色文字：

```text
! Check this one: number changed or missing: 15
```

意思是“请检查这一段：数字 15 变了或丢失了”。请先对照译文和原文，再继续操作。这项检查只看数字、链接、代码和文字的种类，所以无法找出所有错误。

想回顾整段对话，就运行 `lingo-relay review`。它会显示最近一次的对话，每段文字下面都有译文，并请翻译服务找出错误。想看更早的对话，就加上文件的路径：`lingo-relay review <文件>`。这些文件放在[设置文件夹](#设置)的 `conversations` 里。

## 所有命令

| 命令 | 作用 |
|---|---|
| `lingo-relay` | 用两个窗口开始，或者连接到还开着的终端窗口 |
| `lingo-relay one` | 用一个窗口开始 |
| `lingo-relay language` | 更改你读的语言 |
| `lingo-relay here` | 把你当前所在的窗口当作终端窗口 |
| `lingo-relay review` | 显示最近一次的对话，并查找错误 |
| `lingo-relay --help` | 显示所有命令和选项（英语） |

| 选项 | 作用 | 会记住 |
|---|---|---|
| `--me <代码>` | 指定你读的语言 | 是 |
| `--terminal <代码>` | 指定程序收到的语言 | 是 |
| `--both` | 使用两个窗口时，在每段译文上面显示原文 | 否 |
| `--service <名称>` | 使用其他[翻译服务](#设置) | 否 |

## 设置

只有想使用其他翻译服务，或者想让某个选项一直有效时，才需要看这一节。

lingo-relay 把你的设置和对话保存在这个文件夹：

- **macOS**：`~/.lingo-relay`。运行 `open ~/.lingo-relay` 就能打开它。
- **Windows**：`%USERPROFILE%\.lingo-relay`。在 PowerShell 里运行 `explorer "$env:USERPROFILE\.lingo-relay"` 就能打开它。

用文本编辑器打开里面的 `settings.json`，只加入你想更改的项目。这个例子使用 OpenAI 翻译：

```json
{
  "me": "zh-Hans",
  "terminal": "en",
  "both": false,
  "service": "openai",
  "services": {
    "openai": {
      "url": "https://api.openai.com/v1",
      "model": "你想用的模型",
      "keyEnv": "OPENAI_API_KEY"
    }
  }
}
```

| 设置 | 意思 |
|---|---|
| `me`、`terminal`、`both` | 和选项 `--me`、`--terminal`、`--both` 相同 |
| `service` | 负责翻译的服务：`deepseek`（默认）、`local`，或者 `services` 里的名称 |
| `services` | 你自己的服务。只要能接受 OpenAI 格式的聊天请求，都可以使用 |
| `url`、`model` | 服务的网址，以及要使用的模型 |
| `keyEnv` | 存放密钥的环境变量名称，绝对不要写密钥本身。请照[步骤 2](#2-保存密钥) 的方法，用这个名称保存密钥 |

**在自己的电脑上翻译**不用付费，也不会把文字发送到任何服务：

1. 安装 [Ollama](https://ollama.com/download) 并打开它。
2. 运行 `ollama pull translategemma:12b`。这会下载 8.1 GB。
3. 用 `lingo-relay --service local` 启动。想每次都使用它，就在 `settings.json` 里写上 `"service": "local"`。

这样不需要密钥。不过这个模型连状态行也会翻译，而且无法用 `lingo-relay review` 查找错误。

## 隐私

- **会发送什么**：lingo-relay 连接期间，终端里的文字会发送到翻译服务，包括连接之前就在屏幕上的文字。请不要在那个屏幕上显示机密信息。如果一定要显示，请[在自己的电脑上翻译](#设置)。
- **会保存什么**：所有对话都以纯文本保存在[设置文件夹](#设置)的 `conversations` 里。不想保留的文件请删除。
- **密码**：使用两个窗口时，请在终端窗口里输入，绝对不要在 lingo-relay 窗口里输入。使用一个窗口时，程序不显示出来的文字（例如密码）不会发送到翻译服务。

## 遇到问题时

| 你看到 | 这样做 |
|---|---|
| `command not found: lingo-relay`，或者 PowerShell 无法识别 `lingo-relay` | 打开一个新的终端窗口。如果还是不行，就在 `lingo-relay` 文件夹里再运行一次 `npm install -g .` |
| 在 macOS 运行 `npm install -g .` 后出现 `EACCES` | 运行 `sudo npm install -g .` |
| PowerShell 提示禁止运行脚本 | 用 `npm.cmd` 和 `lingo-relay.cmd` 代替 `npm` 和 `lingo-relay` |
| `No key found.` | 找不到密钥。请照[步骤 2](#2-保存密钥) 保存密钥，再打开一个新的终端窗口 |
| `The translation service answered 401` | 密钥不正确。请重新保存，再打开一个新的终端窗口 |
| `The translation service answered 402` | 你的 DeepSeek 账户没有余额了，请[充值](https://platform.deepseek.com/top_up) |
| `Can't reach https://…` | 连不上翻译服务。请检查网络连接。使用本地模型时，请确认 Ollama 正在运行 |
| `No window yet.` | 第二个窗口没有打开。请自己再打开一个终端窗口，并在里面运行 `lingo-relay here` |
| `Not sent: the terminal isn't waiting for text.` | 没有发送，因为终端没有在等待文字。程序可能正在显示菜单，请用数字回答，或者在输入行为空时用方向键和 Enter 回答 |
| `There is no command "claude".` | lingo-relay 没有这个命令。请只运行 `lingo-relay`，再到终端窗口里启动 `claude` |

## 开发

`npm test` 会运行所有测试。测试使用服务和程序的替身，所以不需要密钥。翻译规则是 `prompts/` 里的纯文本。

| 文件 | 作用 |
|---|---|
| `bin/lingo-relay.js` | 读取命令 |
| `src/window.js` | lingo-relay 窗口 |
| `src/choose.js` | 询问你读哪种语言 |
| `src/one-window.js` | `lingo-relay one` 的单一窗口 |
| `src/view.js`、`src/memory.js`、`src/typing.js` | 这个窗口显示什么、记得哪些译文，以及你在里面输入了什么 |
| `src/terminal.js` | 终端窗口：运行你的 shell，并在里面输入文字 |
| `src/screen.js` | 找出终端屏幕上的新内容 |
| `src/link.js` | 连接两个窗口 |
| `src/translate.js`、`src/service.js` | 向翻译服务发出请求 |
| `src/languages.js`、`src/prompts.js` | 认识各种语言，并填好翻译规则 |
| `src/check.js`、`src/review.js` | 查找错误 |
| `src/conversation.js`、`src/settings.js` | 保存对话和设置 |

[node-pty](https://github.com/microsoft/node-pty) 负责运行终端，[@xterm/headless](https://github.com/xtermjs/xterm.js) 负责读取它的屏幕。

这份 README 有六种语言。如果你更改其中一份，请一并更改其他几份。

## 许可证

[MIT](LICENSE)
