# lingo-relay

Write and read in your own language, whatever language the other side uses. The other side can be a terminal agent, such as Codex or Claude Code, or a person.

```text
$ lingo-relay codex
> 这个项目是做什么的？
  What does this project do?
  Waiting for an answer...
< 这是一个仓库预约网站，使用 Node.js 和 PostgreSQL。
```

Every message is saved with its original and its translation, so you can check the translations later.

## What you need

- macOS or Windows, with [Node.js](https://nodejs.org) 24 or newer. The tool uses no other packages.
- Something that translates: a [DeepSeek](https://platform.deepseek.com) key, a local model, or any service that accepts OpenAI-style chat requests.
- The agent you want to talk to, signed in and available as a command. If `codex --version` or `claude --version` doesn't work in your terminal, install that command, or put its full path in the [settings](#settings). A desktop app alone may not be enough.

## Install

macOS (Terminal):

```zsh
git clone https://github.com/FJMJKK/lingo-relay.git
cd lingo-relay
npm install -g .
```

Windows (PowerShell):

```powershell
git clone https://github.com/FJMJKK/lingo-relay.git
cd lingo-relay
npm install -g .
```

Keep the folder afterwards, because the installed command points to it. If PowerShell says that running scripts is disabled, use `npm.cmd` and `lingo-relay.cmd` instead of `npm` and `lingo-relay`.

## Choose what translates

### DeepSeek (the default)

Save your key as an environment variable, then open a new window.

macOS:

```zsh
echo 'export DEEPSEEK_API_KEY="your key"' >> ~/.zshrc
```

Windows:

```powershell
[Environment]::SetEnvironmentVariable('DEEPSEEK_API_KEY', 'your key', 'User')
```

### A local model

Install [Ollama](https://ollama.com/download), then download the model (8.1 GB). The commands are the same on macOS and Windows:

```text
ollama pull translategemma:12b
lingo-relay codex --service local
```

This model can only translate, so `lingo-relay review` needs another service to look for mistakes.

## Use it

| Command | What it does |
|---|---|
| `lingo-relay codex` | Talk to Codex in the current folder |
| `lingo-relay claude` | Talk to Claude Code in the current folder |
| `lingo-relay` | Talk to a person, who uses the second window |
| `lingo-relay other` | Open the second window, in the other side's language |
| `lingo-relay review` | Show the latest conversation side by side and look for mistakes |

Add `--continue` to go on with the latest conversation. If you switch to a different agent, it starts without knowing the earlier messages. Add `--me` and `--other` to change the languages, for example `--me zh-Hant --other es`.

To talk to someone who isn't at your computer, paste their messages into the second window, and copy the translations into whatever app you use.

Press Ctrl+C to leave. That also stops an agent that is still working.

## Settings

You only need this to change something. Create `~/.lingo-relay/settings.json` (on Windows, `%USERPROFILE%\.lingo-relay\settings.json`) and put in just the parts you want to change:

```json
{
  "me": "zh-Hant",
  "other": "en",
  "service": "openai",
  "services": {
    "openai": {
      "url": "https://api.openai.com/v1",
      "model": "the model you want",
      "keyEnv": "OPENAI_API_KEY"
    }
  },
  "agents": {
    "claude-edits": {
      "first": "claude -p --permission-mode acceptEdits --session-id {session}",
      "next": "claude -p --permission-mode acceptEdits --resume {session}"
    }
  }
}
```

- **Languages** are codes such as `en`, `es`, `ja`, `zh-Hans` (Simplified Chinese) and `zh-Hant` (Traditional Chinese).
- **Services** need an address and a model. `keyEnv` is the name of the environment variable that holds the key, never the key itself. `extra` can hold any other fields to send with each request.
- **Agents** can be any command that reads a message from stdin and prints its answer. `first` starts a session and `next` continues it. `{session}` becomes a new ID for each conversation.

## What an agent may do

The agent runs in the background, so it can't ask you to approve anything. It keeps its own limits instead:

- **Codex** can only read files by default. It also refuses to run outside a Git repository, unless you add `--skip-git-repo-check` to its commands.
- **Claude Code** refuses anything that needs approval and isn't already allowed in your Claude Code settings.

Only start an agent in folders you trust. In the background, Claude Code runs a project's own hooks and MCP servers without asking you first.

To allow more, add an agent with other options, like `claude-edits` above. Keep in mind that a mistranslated instruction could then change the wrong file.

## How translations are checked

- The translator sees up to six earlier messages, so names and terms stay the same. TranslateGemma, the local model above, is the exception: it only sees the message itself.
- After each translation, the tool checks that numbers, links and code are unchanged and that the text is in the right writing system. A line starting with `!` marks anything doubtful.
- Those checks can't notice a wrong meaning. `lingo-relay review` asks the translation service to look for that in a saved conversation.

The translation rules are in [prompts/translate.md](prompts/translate.md), and you can edit them.

## Privacy

- Conversations are plain text files in `~/.lingo-relay/conversations`. To delete a conversation, delete its file.
- The translation service receives every message, together with up to six earlier ones. A local model keeps them on your computer.
- The agent receives the translated messages and keeps its own history.

## Limits

- You see the conversation, not the agent's own screen. An answer appears once the agent has finished.
- Codex continues the latest session in the folder. Use `--continue` in the same folder as before, and don't use another Codex there at the same time.
- A future version of Claude Code will by default stop using your claude.ai login for background runs, as [its documentation](https://code.claude.com/docs/en/headless) says. You may then need an API key, or other options in the agent's commands.
- The automated tests run on macOS and Windows, but real use on Windows is not yet verified on real hardware.
- Tried on macOS with the real Claude Code (2.1.358) and the real Codex (0.180.0). For Codex, a stand-in played the model behind it.

## Development

`npm test` runs every test on both systems. The tests use stand-ins, so they need no key and no agent.

| File | What it does |
|---|---|
| `bin/lingo-relay.js` | Reads the command, then opens a window or starts a review |
| `src/window.js` | One window: typing, sending and showing messages |
| `src/translate.js` | Builds a translation request from the rules in `prompts/` |
| `src/service.js` | The only code that talks to a translation service |
| `src/agent.js` | Runs an agent's command |
| `src/check.js` | Compares numbers, links, code and writing system |
| `src/conversation.js` | Saves a conversation and follows new messages |
| `src/review.js` | Looks for mistakes in a saved conversation |
| `src/settings.js` | The built-in settings, and your changes to them |

## License

[MIT](LICENSE)
