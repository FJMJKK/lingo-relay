# lingo-relay

[English](README.md) · [Español](README.es.md) · **繁體中文** · [简体中文](README.zh-Hans.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

用你自己的語言，操作終端機裡的任何程式：Claude Code、Codex、Gemini，或其他任何程式。

你用自己的語言輸入，程式收到的是翻譯。程式顯示的內容，幾秒後你就能用自己的語言讀到。例如：

| | lingo-relay 視窗：<br>你在這裡輸入和閱讀 | 終端機視窗：<br>程式在這裡執行 |
|---|---|---|
| **你** | `> 請建立一個叫 notes.txt 的檔案` | `❯ Create a file called notes.txt` |
| **程式** | `< 要建立 notes.txt 嗎？`<br>`❯ 1. 是`<br>`2. 否` | `Do you want to create notes.txt?`<br>`❯ 1. Yes`<br>`2. No` |
| **你** | `> 1` | |
| **程式** | `< 完成了，已建立 notes.txt。` | `Done. I created notes.txt.` |

lingo-relay 會讀取終端機畫面上的文字，並像真人一樣把文字輸入進去。所以任何程式都能用，程式本身也不會改變。

lingo-relay 本身顯示的訊息是英文，你會用到的，這份說明都有解釋。

## 安裝

你需要：

- **macOS 或 Windows**。Windows 尚未在實機上驗證。較早的版本通過了 Windows 上的自動測試，但[一個視窗](#一個視窗)的用法還沒有在 Windows 上測試過。
- **[Node.js](https://nodejs.org)** 24 或更新版本，以及 **[Git](https://git-scm.com)**。
- **[DeepSeek API 金鑰](https://platform.deepseek.com/api_keys)**。DeepSeek 是付費服務，所以帳戶裡要有餘額。你也可以[改用其他服務，或在自己的電腦上翻譯](#設定)。
- **你想使用的程式**，例如 Claude Code。

所有指令都在終端機裡輸入。開啟終端機的方法：

- **macOS**：按 Command+空白鍵，輸入 `Terminal`，再按 Enter。
- **Windows**：按 Windows 鍵，輸入 `PowerShell`，再按 Enter。

### 1. 檢查 Node.js 和 Git

兩個指令都要顯示版本號碼，而且 Node.js 必須是 `v24` 以上：

```text
node --version
git --version
```

### 2. 儲存金鑰

把 `你的金鑰` 換成你自己的金鑰。

macOS（如果你使用 Bash，請把 `~/.zshrc` 改成 `~/.bash_profile`）：

```zsh
echo 'export DEEPSEEK_API_KEY="你的金鑰"' >> ~/.zshrc
```

Windows PowerShell：

```powershell
[Environment]::SetEnvironmentVariable('DEEPSEEK_API_KEY', '你的金鑰', 'User')
```

接著關閉終端機，再開一個新的。原本就開著的視窗還讀不到這把金鑰。

### 3. 安裝 lingo-relay

兩個系統的指令相同：

```text
git clone https://github.com/FJMJKK/lingo-relay.git
cd lingo-relay
npm install
npm install -g .
```

請保留這時產生的 `lingo-relay` 資料夾，因為指令是從這個資料夾執行的。

### 4. 確認可以使用

執行下面這行，應該會看到一份指令清單：

```text
lingo-relay --help
```

如果有步驟失敗，請看[遇到問題時](#遇到問題時)。

### 更新或移除

- **更新**：在 `lingo-relay` 資料夾裡執行 `git pull`，再執行 `npm install`。
- **移除**：執行 `npm uninstall -g lingo-relay`，再刪除資料夾。你的[設定和對話](#設定)會保留下來，不需要時請另外刪除。

## 兩種使用方式

| | 兩個視窗 | 一個視窗 |
|---|---|---|
| **啟動指令** | `lingo-relay` | `lingo-relay one` |
| **你會看到** | 只有你的語言，原文在另一個視窗 | 原文，翻譯就在正下方 |
| **在哪裡輸入** | lingo-relay 視窗 | 直接在程式裡 |
| **適合** | 只想用自己的語言工作 | 對照兩種文字，或[學習語言](#語言) |

不知道選哪一種？先從兩個視窗開始。

## 兩個視窗

### 開始使用

1. 開啟終端機，進入你要工作的資料夾，例如輸入 `cd my-project`。
2. 執行 `lingo-relay`。第一次使用時，它會問你想用哪種語言閱讀。輸入「繁體中文」前面的數字，再按 Enter。
3. 第二個視窗會自動開啟，這就是**終端機視窗**，而第一個視窗成為 **lingo-relay 視窗**。請等到 lingo-relay 視窗顯示 `Connected.`（已連線）。
4. 在終端機視窗裡照常啟動你的程式，例如輸入 `claude`、`codex` 或 `gemini`。
5. 回到 lingo-relay 視窗，用你的語言輸入，再按 Enter。從這時起，所有操作都能在這個視窗完成。

### 可以做什麼

在 lingo-relay 視窗裡：

| 你想要 | 這樣做 |
|---|---|
| 傳訊息給程式 | 輸入後按 Enter。用任何語言都可以 |
| 回答問題或選單 | 輸入數字或字母，例如 `1` 或 `y`，再按 Enter |
| 在選單裡移動 | 輸入行空白時，按方向鍵，再按 Enter |
| 取消或中斷 | 輸入行空白時，按 Esc |
| 在程式裡使用 Tab 或 Shift+Tab | 輸入行空白時，按該按鍵 |
| 使用程式自己的指令，例如 `/model` | 輸入後按 Enter。以 `/` 開頭的文字不會翻譯 |
| 把多行文字當成一則訊息送出 | 貼上後按 Enter |
| 同時看到原文 | 看終端機視窗，或用 `lingo-relay --both` 啟動 |
| 停止翻譯 | 按 Ctrl+C。你的程式會繼續在終端機視窗裡執行。要重新連線，就執行 `lingo-relay` |
| 結束 | 關閉終端機視窗 |

### 符號的意思

| 符號 | 意思 |
|---|---|
| `>` | 你輸入的內容，下面是程式收到的翻譯 |
| `<` | 程式說的話，已翻成你的語言 |
| `!` | 這段翻譯可能有錯，請看[檢查翻譯](#檢查翻譯) |
| 紅色文字 | 有內容沒有送出或沒有翻譯，文字裡會說明原因 |

### 補充說明

- **你隨時可以直接在終端機視窗輸入。** 在那裡輸入的文字會原封不動地送給程式。
- **想用 Ctrl+C 停止程式**，請在終端機視窗裡按。在 lingo-relay 視窗裡，Ctrl+C 會關閉 lingo-relay。
- **有些文字會略過**：狀態列、計時器和小提示。程式碼和很長的清單只會簡短提到。這些內容在終端機視窗裡都看得到。
- **把終端機視窗拉高一點。** 使用整個視窗的程式（例如 Claude Code）回答很長時，可能會漏掉放不下的幾行。
- **想同時使用多個程式**，就在另一個視窗再執行一次 `lingo-relay`。每個 lingo-relay 視窗對應一個終端機視窗。
- **想使用其他終端機 App**，例如 iTerm2，就在那個 App 裡執行 `lingo-relay here`，再到另一個視窗執行 `lingo-relay`。如果終端機不是透過 lingo-relay 開啟的，就無法連線。

## 一個視窗

### 開始使用

1. 開啟終端機，進入你要工作的資料夾，然後執行 `lingo-relay one`。
2. 在同一個視窗裡啟動你的程式，例如輸入 `claude`。
3. 直接在程式裡用你的語言輸入，再按 Enter。

每段翻譯都會出現在原文的正下方：

```text
❯ Create a file called notes.txt
  請建立一個叫 notes.txt 的檔案

Do you want to create notes.txt?
要建立 notes.txt 嗎？
❯ 1. Yes
  1. 是
  2. No
  2. 否

lingo-relay · English + Traditional Chinese
```

第一行原本是你自己的訊息。按下 Enter 後，翻譯會取代它，你寫的文字則移到下面一行。最後一行屬於 lingo-relay，顯示它正在做什麼。

### 可以做什麼

| 你想要 | 這樣做 |
|---|---|
| 回答問題或選單 | 照常用數字、字母或方向鍵回答 |
| 使用程式自己的指令，例如 `/model` | 照常輸入 |
| 在送出前停止翻譯 | 按 Esc。你的文字會留在原處 |
| 看已經放不下的內容 | 滾動滑鼠滾輪 |
| 用滑鼠選取文字 | 在 macOS 內建的終端機按住 Fn，在 iTerm2 按住 Option，在 Windows Terminal 按住 Shift |
| 結束 | 離開你的程式，輸入 `exit`，再按 Enter |

### 補充說明

- **翻譯失敗時，什麼都不會送出。** 這時最後一行會以 `Not sent:`（未送出）開頭，並說明原因。
- **已經是程式所用語言的文字不會翻譯。** 如果兩種語言使用相同的字母，例如西班牙文和英文，只輸入一個單字也不會翻譯。
- **終端機本身的指令**，例如 `cd my-project`，在 macOS 上會維持原樣。在 Windows 上，lingo-relay 分不出指令和訊息，所以由翻譯服務判斷。

## 語言

想改用其他語言閱讀，就執行 `lingo-relay language`，從清單中選擇，再重新啟動 lingo-relay。清單上沒有的語言，請輸入它的代碼，例如義大利文是 `it`，越南文是 `vi`。

你也可以在啟動時指定語言。這兩個選項都會記住：

- `--me` 是你讀的語言。
- `--terminal` 是程式收到的語言，你的訊息會翻譯成這種語言。在你更改之前，都是英文。

| 你讀 | 程式收到 | 指令 |
|---|---|---|
| 繁體中文 | 英文 | `lingo-relay --me zh-Hant --terminal en` |
| 繁體中文 | 日文 | `lingo-relay --me zh-Hant --terminal ja` |
| 繁體中文 | 英文，使用一個視窗 | `lingo-relay one --me zh-Hant --terminal en` |

清單上各語言的代碼：`en` 英文、`es` 西班牙文、`fr` 法文、`de` 德文、`pt` 葡萄牙文、`ja` 日文、`ko` 韓文、`zh-Hans` 簡體中文、`zh-Hant` 繁體中文。

**想學習語言**，就用一個視窗，讓程式收到你想學的語言。執行 `lingo-relay one --terminal en` 後，Claude Code 這類 AI 代理會收到英文訊息，通常也會用英文回答，而你在每段文字下面都能看到翻譯。使用兩個視窗時，`--both` 會在每段翻譯上面顯示原文。

## 檢查翻譯

lingo-relay 會把每段翻譯和原文比對。如果有地方不對勁，例如數字變了，你會看到像這樣的黃色文字：

```text
! Check this one: number changed or missing: 15
```

意思是「請檢查這一段：數字 15 變了或不見了」。請先對照翻譯和原文，再繼續操作。這項檢查只看數字、連結、程式碼和文字的種類，所以無法找出所有錯誤。

想回顧整段對話，就執行 `lingo-relay review`。它會顯示最近一次的對話，每段文字下面都有翻譯，並請翻譯服務找出錯誤。想看更早的對話，就加上檔案的路徑：`lingo-relay review <檔案>`。這些檔案放在[設定資料夾](#設定)的 `conversations` 裡。

## 所有指令

| 指令 | 作用 |
|---|---|
| `lingo-relay` | 用兩個視窗開始，或連線到還開著的終端機視窗 |
| `lingo-relay one` | 用一個視窗開始 |
| `lingo-relay language` | 更改你讀的語言 |
| `lingo-relay here` | 把你目前所在的視窗當成終端機視窗 |
| `lingo-relay review` | 顯示最近一次的對話，並尋找錯誤 |
| `lingo-relay --help` | 顯示所有指令和選項（英文） |

| 選項 | 作用 | 會記住 |
|---|---|---|
| `--me <代碼>` | 指定你讀的語言 | 是 |
| `--terminal <代碼>` | 指定程式收到的語言 | 是 |
| `--both` | 使用兩個視窗時，在每段翻譯上面顯示原文 | 否 |
| `--service <名稱>` | 使用其他[翻譯服務](#設定) | 否 |

## 設定

只有想使用其他翻譯服務，或想讓某個選項一直有效時，才需要看這一節。

lingo-relay 把你的設定和對話存在這個資料夾：

- **macOS**：`~/.lingo-relay`。執行 `open ~/.lingo-relay` 就能開啟它。
- **Windows**：`%USERPROFILE%\.lingo-relay`。在 PowerShell 裡執行 `explorer "$env:USERPROFILE\.lingo-relay"` 就能開啟它。

用文字編輯器開啟裡面的 `settings.json`，只加入你想更改的項目。這個例子使用 OpenAI 翻譯：

```json
{
  "me": "zh-Hant",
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

| 設定 | 意思 |
|---|---|
| `me`、`terminal`、`both` | 和選項 `--me`、`--terminal`、`--both` 相同 |
| `service` | 負責翻譯的服務：`deepseek`（預設）、`local`，或 `services` 裡的名稱 |
| `services` | 你自己的服務。只要能接受 OpenAI 格式的聊天請求，都可以使用 |
| `url`、`model` | 服務的網址，以及要使用的模型 |
| `keyEnv` | 存放金鑰的環境變數名稱，絕對不要寫金鑰本身。請照[步驟 2](#2-儲存金鑰) 的方法，用這個名稱儲存金鑰 |

**在自己的電腦上翻譯**不用付費，也不會把文字送到任何服務：

1. 安裝 [Ollama](https://ollama.com/download) 並開啟它。
2. 執行 `ollama pull translategemma:12b`。這會下載 8.1 GB。
3. 用 `lingo-relay --service local` 啟動。想每次都使用它，就在 `settings.json` 裡寫上 `"service": "local"`。

這樣不需要金鑰。不過這個模型連狀態列也會翻譯，而且無法用 `lingo-relay review` 尋找錯誤。

## 隱私

- **會送出什麼**：lingo-relay 連線期間，終端機裡的文字會送到翻譯服務，包括連線之前就在畫面上的文字。請不要在那個畫面上顯示機密資料。如果一定要顯示，請[在自己的電腦上翻譯](#設定)。
- **會儲存什麼**：所有對話都以純文字存在[設定資料夾](#設定)的 `conversations` 裡。不想保留的檔案請刪除。
- **密碼**：使用兩個視窗時，請在終端機視窗裡輸入，絕對不要在 lingo-relay 視窗裡輸入。使用一個視窗時，程式不顯示出來的文字（例如密碼）不會送到翻譯服務。

## 遇到問題時

| 你看到 | 這樣做 |
|---|---|
| `command not found: lingo-relay`，或 PowerShell 無法辨識 `lingo-relay` | 開一個新的終端機視窗。如果還是不行，就在 `lingo-relay` 資料夾裡再執行一次 `npm install -g .` |
| 在 macOS 執行 `npm install -g .` 後出現 `EACCES` | 執行 `sudo npm install -g .` |
| PowerShell 說已停用指令碼執行 | 用 `npm.cmd` 和 `lingo-relay.cmd` 代替 `npm` 和 `lingo-relay` |
| `No key found.` | 找不到金鑰。請照[步驟 2](#2-儲存金鑰) 儲存金鑰，再開一個新的終端機視窗 |
| `The translation service answered 401` | 金鑰不正確。請重新儲存，再開一個新的終端機視窗 |
| `The translation service answered 402` | 你的 DeepSeek 帳戶沒有餘額了，請[儲值](https://platform.deepseek.com/top_up) |
| `Can't reach https://…` | 連不到翻譯服務。請檢查網路連線。使用本機模型時，請確認 Ollama 正在執行 |
| `No window yet.` | 第二個視窗沒有開啟。請自己再開一個終端機視窗，並在裡面執行 `lingo-relay here` |
| `Not sent: the terminal isn't waiting for text.` | 沒有送出，因為終端機沒有在等待文字。程式可能正在顯示選單，請用數字回答，或在輸入行空白時用方向鍵和 Enter 回答 |
| `There is no command "claude".` | lingo-relay 沒有這個指令。請只執行 `lingo-relay`，再到終端機視窗裡啟動 `claude` |

## 開發

`npm test` 會執行所有測試。測試使用服務和程式的替身，所以不需要金鑰。翻譯規則是 `prompts/` 裡的純文字。

| 檔案 | 作用 |
|---|---|
| `bin/lingo-relay.js` | 讀取指令 |
| `src/window.js` | lingo-relay 視窗 |
| `src/choose.js` | 詢問你讀哪種語言 |
| `src/one-window.js` | `lingo-relay one` 的單一視窗 |
| `src/view.js`、`src/memory.js`、`src/typing.js` | 這個視窗顯示什麼、記得哪些翻譯，以及你在裡面輸入了什麼 |
| `src/terminal.js` | 終端機視窗：執行你的 shell，並在裡面輸入文字 |
| `src/screen.js` | 找出終端機畫面上的新內容 |
| `src/link.js` | 連接兩個視窗 |
| `src/translate.js`、`src/service.js` | 向翻譯服務提出請求 |
| `src/languages.js`、`src/prompts.js` | 認識各種語言，並填好翻譯規則 |
| `src/check.js`、`src/review.js` | 尋找錯誤 |
| `src/conversation.js`、`src/settings.js` | 儲存對話和設定 |

[node-pty](https://github.com/microsoft/node-pty) 負責執行終端機，[@xterm/headless](https://github.com/xtermjs/xterm.js) 負責讀取它的畫面。

這份 README 有六種語言。如果你更改其中一份，請一併更改其他幾份。

## 授權

[MIT](LICENSE)
