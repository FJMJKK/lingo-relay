# lingo-relay

**English** · [Español](README.es.md) · [繁體中文](README.zh-Hant.md) · [简体中文](README.zh-Hans.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

Use any program in a terminal in your own language: Claude Code, Codex, Gemini, or anything else.

You write in your language, and the program gets a translation. When the program says something, you read it in your language a few seconds later. For someone who reads Spanish, it looks like this:

| | lingo-relay window:<br>you write and read here | Terminal window:<br>the program runs here |
|---|---|---|
| **You** | `> Crea un archivo llamado notes.txt` | `❯ Create a file called notes.txt` |
| **Program** | `< ¿Quieres crear notes.txt?`<br>`❯ 1. Sí`<br>`2. No` | `Do you want to create notes.txt?`<br>`❯ 1. Yes`<br>`2. No` |
| **You** | `> 1` | |
| **Program** | `< Listo. He creado notes.txt.` | `Done. I created notes.txt.` |

lingo-relay reads the terminal's screen and types into it, as a person would. So it works with any program, and the program itself doesn't change.

## Install

You need:

- **macOS or Windows.** Windows is not yet verified on real hardware. An earlier version passed the automated tests there, but [one window](#one-window) hasn't been tested on Windows yet.
- **[Node.js](https://nodejs.org)** 24 or newer, and **[Git](https://git-scm.com)**.
- **A [DeepSeek API key](https://platform.deepseek.com/api_keys).** DeepSeek is a paid service, so your account needs some balance. You can also [use another service, or translate on your own computer](#settings).
- **The program you want to use,** such as Claude Code.

You type all commands in a terminal. To open one:

- **macOS:** press Command+Space, type `Terminal` and press Enter.
- **Windows:** press the Windows key, type `PowerShell` and press Enter.

### 1. Check Node.js and Git

Both commands should show a version number, and Node.js has to be `v24` or higher:

```text
node --version
git --version
```

### 2. Save your key

Put your own key in place of `your key`.

macOS (if you use Bash, write `~/.bash_profile` instead of `~/.zshrc`):

```zsh
echo 'export DEEPSEEK_API_KEY="your key"' >> ~/.zshrc
```

Windows PowerShell:

```powershell
[Environment]::SetEnvironmentVariable('DEEPSEEK_API_KEY', 'your key', 'User')
```

Then close the terminal and open a new one. A window that was already open doesn't know the key yet.

### 3. Install lingo-relay

The commands are the same on both systems:

```text
git clone https://github.com/FJMJKK/lingo-relay.git
cd lingo-relay
npm install
npm install -g .
```

Keep the `lingo-relay` folder this creates, because the command runs from it.

### 4. Check that it works

This should show a list of commands:

```text
lingo-relay --help
```

If a step fails, see [If something goes wrong](#if-something-goes-wrong).

### Update or remove

- **Update:** run `git pull` and then `npm install` in the `lingo-relay` folder.
- **Remove:** run `npm uninstall -g lingo-relay`, then delete the folder. Your [settings and conversations](#settings) stay until you delete them too.

## Two ways to use it

| | Two windows | One window |
|---|---|---|
| **Start with** | `lingo-relay` | `lingo-relay one` |
| **You see** | Only your language. The original is in the other window | The original, with the translation right under it |
| **You write** | In the lingo-relay window | In the program itself |
| **Good for** | Working only in your language | Comparing both texts, or [learning a language](#languages) |

Not sure? Start with two windows.

## Two windows

### Start

1. Open a terminal and go to the folder you want to work in, for example with `cd my-project`.
2. Run `lingo-relay`. The first time, it asks which language you want to read. Type the number in front of your language and press Enter.
3. A second window opens by itself. This is the **terminal window**, and the first one is now the **lingo-relay window**. Wait until the lingo-relay window says `Connected.`
4. In the terminal window, start your program as usual, for example with `claude`, `codex` or `gemini`.
5. Go back to the lingo-relay window, write in your language and press Enter. From here on, you can do everything in this window.

### What you can do

In the lingo-relay window:

| You want to | Do this |
|---|---|
| Tell the program something | Write it and press Enter. You can use any language |
| Answer a question or a menu | Type the number or letter, such as `1` or `y`, and press Enter |
| Move through a menu | While your line is empty, press the arrow keys, then Enter |
| Cancel or interrupt something | While your line is empty, press Esc |
| Use Tab or Shift+Tab in the program | While your line is empty, press the key |
| Use one of the program's commands, such as `/model` | Type it and press Enter. Text that starts with `/` isn't translated |
| Send several lines as one message | Paste them and press Enter |
| See the original as well | Look in the terminal window, or start with `lingo-relay --both` |
| Stop translating | Press Ctrl+C. Your program keeps running in the terminal window. To connect again, run `lingo-relay` |
| Finish | Close the terminal window |

### What the signs mean

| Sign | Meaning |
|---|---|
| `>` | What you wrote, and below it the translation that the program got |
| `<` | What the program said, in your language |
| `!` | This translation may be wrong. See [Check the translations](#check-the-translations) |
| Red text | Something wasn't sent or translated. The text says why |

### Good to know

- **You can also type in the terminal window,** at any time. What you type there goes to the program as it is.
- **To stop the program with Ctrl+C,** press it in the terminal window. In the lingo-relay window, Ctrl+C closes lingo-relay.
- **Some text is left out:** status lines, timers and tips. Code and long lists are only mentioned. You can see all of it in the terminal window.
- **Make the terminal window tall.** A program that uses the whole window, such as Claude Code, may skip lines of a long answer that don't fit.
- **To use several programs at once,** run `lingo-relay` again in another window. Each lingo-relay window belongs to one terminal window.
- **To use another terminal app,** such as iTerm2, run `lingo-relay here` in it, and then `lingo-relay` in another window. lingo-relay can't connect to a terminal that was opened without it.

## One window

### Start

1. Open a terminal, go to the folder you want to work in, and run `lingo-relay one`.
2. Start your program in the same window, for example with `claude`.
3. Write in your language, directly in the program, and press Enter.

Each translation appears right under its original:

```text
❯ Create a file called notes.txt
  Crea un archivo llamado notes.txt

Do you want to create notes.txt?
¿Quieres crear notes.txt?
❯ 1. Yes
  1. Sí
  2. No

lingo-relay · English + Spanish
```

The first line was your own message. When you press Enter, the translation takes its place, and your words move below it. `2. No` is the same in Spanish, so it appears only once. The last line belongs to lingo-relay and shows what it is doing.

### What you can do

| You want to | Do this |
|---|---|
| Answer a question or a menu | Answer as usual, with a number, a letter or the arrow keys |
| Use one of the program's commands, such as `/model` | Type it as usual |
| Stop a translation before it is sent | Press Esc. Your text stays where it is |
| See lines that no longer fit | Turn the mouse wheel |
| Select text with the mouse | Hold Fn in the macOS Terminal, Option in iTerm2, or Shift in Windows Terminal |
| Finish | Leave your program, then type `exit` and press Enter |

### Good to know

- **If a translation fails, nothing is sent.** The last line then starts with `Not sent:` and says why.
- **Text that is already in the program's language isn't translated.** If both languages use the same letters, such as Spanish and English, a single word isn't translated either.
- **Commands for the terminal itself,** such as `cd my-project`, stay as they are on macOS. On Windows, lingo-relay can't tell them apart from messages, so the translation service decides.

## Languages

To read another language, run `lingo-relay language`, choose from the list, and start lingo-relay again. For a language that isn't on the list, type its code, such as `it` for Italian or `vi` for Vietnamese.

You can also set the languages when you start. Both are remembered:

- `--me` is the language you read.
- `--terminal` is the language the program gets. Your messages are translated into it. It is English until you change it.

| You read | The program gets | Command |
|---|---|---|
| Spanish | English | `lingo-relay --me es --terminal en` |
| English | Japanese | `lingo-relay --me en --terminal ja` |
| Korean | English, in one window | `lingo-relay one --me ko --terminal en` |

The codes of the languages on the list are `en` English, `es` Spanish, `fr` French, `de` German, `pt` Portuguese, `ja` Japanese, `ko` Korean, `zh-Hans` Simplified Chinese and `zh-Hant` Traditional Chinese.

**To learn a language,** use one window and let the program get that language. With `lingo-relay one --terminal es`, an agent such as Claude Code gets your messages in Spanish and usually answers in Spanish, and you see the translation under each text. With two windows, `--both` shows the original above each translation.

## Check the translations

lingo-relay compares each translation with its original. If something looks wrong, for example because a number changed, you see a yellow line like this:

```text
! Check this one: number changed or missing: 15
```

Compare the translation with the original before you go on. This check only looks at numbers, links, code and the kind of letters, so it can't find every mistake.

To go through a whole conversation, run `lingo-relay review`. It shows the latest one, each text with its translation below, and asks the translation service to look for mistakes. For an older conversation, add the path of its file: `lingo-relay review <file>`. The files are in `conversations` in [the settings folder](#settings).

## All commands

| Command | What it does |
|---|---|
| `lingo-relay` | Starts with two windows, or connects to a terminal window that is still open |
| `lingo-relay one` | Starts with one window |
| `lingo-relay language` | Changes the language you read |
| `lingo-relay here` | Makes the window you are in the terminal window |
| `lingo-relay review` | Shows the latest conversation and looks for mistakes |
| `lingo-relay --help` | Shows all commands and options |

| Option | What it does | Remembered |
|---|---|---|
| `--me <code>` | Sets the language you read | Yes |
| `--terminal <code>` | Sets the language the program gets | Yes |
| `--both` | With two windows, shows the original above each translation | No |
| `--service <name>` | Uses another [translation service](#settings) | No |

## Settings

You only need this section to use another translation service, or to keep an option for good.

lingo-relay keeps your settings and conversations in this folder:

- **macOS:** `~/.lingo-relay`. To open it, run `open ~/.lingo-relay`.
- **Windows:** `%USERPROFILE%\.lingo-relay`. To open it, run `explorer "$env:USERPROFILE\.lingo-relay"` in PowerShell.

Open the file `settings.json` in it with a text editor, and add just what you want to change. This example translates with OpenAI:

```json
{
  "me": "es",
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

| Setting | Meaning |
|---|---|
| `me`, `terminal`, `both` | The same as the options `--me`, `--terminal` and `--both` |
| `service` | What translates: `deepseek` (the default), `local`, or a name from `services` |
| `services` | Your own services. Any service that accepts OpenAI-style chat requests works |
| `url`, `model` | The address of the service, and the model to use |
| `keyEnv` | The name of the environment variable that holds the key, never the key itself. Save the key under this name as in [step 2](#2-save-your-key) |

**To translate on your own computer,** for free and without sending text to a service:

1. Install [Ollama](https://ollama.com/download) and open it.
2. Run `ollama pull translategemma:12b`. This downloads 8.1 GB.
3. Start `lingo-relay --service local`. To use it every time, write `"service": "local"` in `settings.json`.

You need no key for this. But this model translates status lines as well, and it can't look for mistakes with `lingo-relay review`.

## Privacy

- **What is sent:** while lingo-relay is connected, the text in the terminal goes to the translation service, including what was on the screen before. Keep secrets off that screen, or [translate on your own computer](#settings).
- **What is saved:** all conversations, as plain text, in `conversations` in [the settings folder](#settings). Delete the files you don't want to keep.
- **Passwords:** with two windows, type them in the terminal window, never in the lingo-relay window. With one window, text that the program doesn't show, such as a password, isn't sent to the translation service.

## If something goes wrong

| You see | Do this |
|---|---|
| `command not found: lingo-relay`, or PowerShell doesn't recognize `lingo-relay` | Open a new terminal window. If that doesn't help, run `npm install -g .` in the `lingo-relay` folder again |
| `EACCES` after `npm install -g .` on macOS | Run `sudo npm install -g .` |
| PowerShell says that running scripts is disabled | Use `npm.cmd` and `lingo-relay.cmd` instead of `npm` and `lingo-relay` |
| `No key found.` | Save your key as in [step 2](#2-save-your-key), then open a new terminal window |
| `The translation service answered 401` | The key is wrong. Save it again, then open a new terminal window |
| `The translation service answered 402` | Your DeepSeek account has no balance left. [Top it up](https://platform.deepseek.com/top_up) |
| `Can't reach https://…` | Check your internet connection. With a local model, check that Ollama is running |
| `No window yet.` | Open another terminal window yourself, and run `lingo-relay here` in it |
| `Not sent: the terminal isn't waiting for text.` | The program probably shows a menu. Answer with a number, or with the arrow keys and Enter while your line is empty |
| `There is no command "claude".` | Run only `lingo-relay`, then start `claude` in the terminal window |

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
| `src/languages.js`, `src/prompts.js` | Know the languages, and fill in the translation rules |
| `src/check.js`, `src/review.js` | Look for mistakes |
| `src/conversation.js`, `src/settings.js` | Save conversations and settings |

[node-pty](https://github.com/microsoft/node-pty) runs the terminal, and [@xterm/headless](https://github.com/xtermjs/xterm.js) reads its screen.

This README exists in six languages. If you change one, change the others too.

## License

[MIT](LICENSE)
