# lingo-relay

Use any program in a terminal in your own language: Claude Code, Codex, Gemini, or anything else.

You get two windows. The program runs in a normal terminal window, in its own language. In the lingo-relay window, you type in your language and read what the program says in your language, a few seconds after it appears.

```text
 lingo-relay window                          terminal window
┌─────────────────────────────────────────┐ ┌──────────────────────────────────────┐
│ > 請建立一個叫 notes.txt 的檔案         │ │ ❯ Create a file called notes.txt     │
│   Create a file called notes.txt        │ │                                      │
│ < 要建立 notes.txt 嗎？                 │ │ Do you want to create notes.txt?     │
│   ❯ 1. 是                               │ │ ❯ 1. Yes                             │
│     2. 否                               │ │   2. No                              │
│ > 1                                     │ │                                      │
└─────────────────────────────────────────┘ └──────────────────────────────────────┘
```

Would you rather have everything in a single window? See [One window](#one-window).

## Install

You need macOS or Windows, [Node.js](https://nodejs.org) 24 or newer, [Git](https://git-scm.com), and a [DeepSeek API key](https://platform.deepseek.com). You can also use [another service or a local model](#settings).

**1. Save your key**, then open a new terminal window.

macOS:

```zsh
echo 'export DEEPSEEK_API_KEY="your key"' >> ~/.zshrc
```

Windows PowerShell:

```powershell
[Environment]::SetEnvironmentVariable('DEEPSEEK_API_KEY', 'your key', 'User')
```

**2. Install the tool.** The commands are the same on both systems:

```text
git clone https://github.com/FJMJKK/lingo-relay.git
cd lingo-relay
npm install
npm install -g .
```

Keep this folder, because the `lingo-relay` command runs from it. To set up another computer, repeat both steps there.

- **Update:** run `git pull`, then `npm install` in the folder.
- **Remove:** run `npm uninstall -g lingo-relay`, then delete the folder.
- **If npm answers `EACCES` on macOS:** use `sudo npm install -g .`.
- **If PowerShell says that running scripts is disabled:** use `npm.cmd` and `lingo-relay.cmd`.

## Use

1. In a terminal, go to the folder you want to work in and run `lingo-relay`. A second terminal window opens and connects.
2. In that second window, start your program, for example `claude`, `codex` or `gemini`.
3. Type in the lingo-relay window and press Enter.

| In the lingo-relay window | What happens |
|---|---|
| Type a message | It is translated and typed into the terminal |
| Type one letter or digit, such as `1` or `y` | It is pressed as a key, to answer a question or a menu |
| Press an arrow key, Enter, Esc or Tab on an empty line | The key goes to the terminal |
| Type a command, such as `/model` | It goes to the terminal unchanged |
| Press Ctrl+C | lingo-relay closes, and the terminal keeps running. Run `lingo-relay` to connect again |

You can also type in the terminal window itself at any time.

## One window

Run `lingo-relay one`, then start your program in the same window. Each translation appears right under its original:

```text
⏺ Do you want to create notes.txt?
  要建立 notes.txt 嗎？
❯ 1. Yes
  1. 是
  2. No
  2. 否
```

- **Type in your language and press Enter.** The program gets the translation, and your own words stay under it. Press Esc to stop. If the translation fails, nothing is sent.
- **Everything else works as usual:** menus, single keys, and commands such as `/model`. What you type for the shell itself isn't translated on macOS.
- **Lines that no longer fit** are above the window. Use the mouse wheel to see them.
- **To select text with the mouse,** hold Fn in the macOS Terminal, Option in iTerm2, or Shift in Windows Terminal.
- **To stop,** type `exit` in the shell.

## Languages

```text
lingo-relay language
```

This shows a list, and you choose the language you want to read: Korean, Japanese, Simplified Chinese, Spanish and so on. lingo-relay also asks the first time you start it. Your choice is remembered, for one window and for two.

You can also choose when you start it. `--me` is the language you read, and `--terminal` is the language the program gets, which is English until you change it. Both are remembered. You can write in any language.

| You | The program | Command |
|---|---|---|
| Traditional Chinese | English | `lingo-relay --me zh-Hant --terminal en` |
| English | Spanish | `lingo-relay --me en --terminal es` |
| Spanish | Simplified Chinese | `lingo-relay --me es --terminal zh-Hans` |
| Korean | English | `lingo-relay one --me ko --terminal en` |

**To learn a language,** run `lingo-relay one`, or `lingo-relay --both` for two windows. Both show the original text above each translation.

## Check the translations

- A line starting with `!` marks a translation to check, for example because a number changed.
- Every conversation is saved. `lingo-relay review` shows the latest one side by side, and asks the translation service to look for mistakes.

## Settings

The settings file is `~/.lingo-relay/settings.json` (on Windows, `%USERPROFILE%\.lingo-relay\settings.json`). Put in just the parts you want to change:

```json
{
  "me": "zh-Hant",
  "terminal": "en",
  "both": false,
  "service": "openai",
  "services": {
    "openai": {
      "url": "https://api.openai.com/v1",
      "model": "the model you want",
      "keyEnv": "OPENAI_API_KEY"
    }
  }
}
```

Any service that accepts OpenAI-style chat requests works. `keyEnv` is the name of the environment variable that holds the key, never the key itself.

**To translate on your own computer,** install [Ollama](https://ollama.com/download), run `ollama pull translategemma:12b` (8.1 GB), and start `lingo-relay --service local`. This model can't leave out status lines or do reviews.

## Good to know

- **Privacy:** while lingo-relay is connected, new text in that terminal goes to the translation service. Keep secrets off that screen, or use a local model. Conversations are saved as plain text in `~/.lingo-relay/conversations`.
- **Passwords:** type them in the terminal window, never in the lingo-relay window. In a single window, text that the program doesn't show, such as a password, is never sent to the translation service.
- **Your own terminal app:** lingo-relay can't connect to a terminal that is already open. Run `lingo-relay here` in the app you like, then `lingo-relay` in another window.
- **Long code and logs** are only mentioned, because you can see them in the terminal.
- **Long answers:** make the terminal window tall. A program that uses the whole window, such as Claude Code, may skip lines that don't fit.
- **Windows:** the automated tests run there, but it is not yet verified on real hardware.

## Development

`npm test` runs all tests. They use stand-ins, so they need no key. The translation rules are plain text in `prompts/`.

| File | What it does |
|---|---|
| `bin/lingo-relay.js` | Reads the command |
| `src/window.js` | The lingo-relay window |
| `src/choose.js` | Asks which language you read |
| `src/one-window.js` | The single window of `lingo-relay one` |
| `src/view.js`, `src/memory.js`, `src/typing.js` | What it shows, which translations it knows, and what you type in it |
| `src/terminal.js` | The terminal window: runs your shell and types into it |
| `src/screen.js` | Works out what is new on the terminal's screen |
| `src/link.js` | Connects the two windows |
| `src/translate.js`, `src/service.js` | Ask the translation service |
| `src/check.js`, `src/review.js` | Look for mistakes |
| `src/conversation.js`, `src/settings.js` | Save conversations and settings |

[node-pty](https://github.com/microsoft/node-pty) runs the terminal, and [@xterm/headless](https://github.com/xtermjs/xterm.js) reads its screen.

## License

[MIT](LICENSE)
