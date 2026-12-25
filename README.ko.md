# lingo-relay

[English](README.md) · [Español](README.es.md) · [繁體中文](README.zh-Hant.md) · [简体中文](README.zh-Hans.md) · [日本語](README.ja.md) · **한국어**

터미널에서 실행하는 어떤 프로그램이든 내 언어로 사용할 수 있습니다. Claude Code, Codex, Gemini는 물론이고 다른 프로그램도 됩니다.

내 언어로 입력하면 프로그램에는 번역된 글이 전달됩니다. 프로그램이 무언가를 표시하면 몇 초 뒤에 내 언어로 읽을 수 있습니다. 예를 들면 다음과 같습니다.

| | lingo-relay 창:<br>여기에서 입력하고 읽습니다 | 터미널 창:<br>여기에서 프로그램이 실행됩니다 |
|---|---|---|
| **나** | `> notes.txt라는 파일을 만들어 줘` | `❯ Create a file called notes.txt` |
| **프로그램** | `< notes.txt를 만들까요?`<br>`❯ 1. 예`<br>`2. 아니요` | `Do you want to create notes.txt?`<br>`❯ 1. Yes`<br>`2. No` |
| **나** | `> 1` | |
| **프로그램** | `< 완료했습니다. notes.txt를 만들었습니다.` | `Done. I created notes.txt.` |

lingo-relay는 사람처럼 터미널 화면을 읽고 거기에 글자를 입력합니다. 그래서 어떤 프로그램에서도 쓸 수 있고, 프로그램 자체는 바뀌지 않습니다.

lingo-relay가 직접 표시하는 메시지는 영어입니다. 필요한 메시지는 이 문서에서 뜻을 설명합니다.

## 설치

필요한 것:

- **macOS 또는 Windows.** Windows는 아직 실제 기기에서 확인하지 않았습니다. 이전 버전은 Windows에서 자동 테스트를 통과했지만, [창 하나로 사용하는 방식](#창-하나로-사용하기)은 아직 Windows에서 테스트하지 않았습니다.
- **[Node.js](https://nodejs.org)** 24 이상과 **[Git](https://git-scm.com)**.
- **[DeepSeek API 키](https://platform.deepseek.com/api_keys).** DeepSeek는 유료 서비스이므로 계정에 잔액이 있어야 합니다. [다른 서비스를 쓰거나 내 컴퓨터에서 번역](#설정)할 수도 있습니다.
- **사용하려는 프로그램.** 예를 들면 Claude Code입니다.

모든 명령은 터미널에 입력합니다. 터미널을 여는 방법:

- **macOS:** Command+스페이스바를 누르고 `Terminal`을 입력한 다음 Enter를 누릅니다.
- **Windows:** Windows 키를 누르고 `PowerShell`을 입력한 다음 Enter를 누릅니다.

### 1. Node.js와 Git 확인하기

두 명령 모두 버전 번호를 표시해야 하고, Node.js는 `v24` 이상이어야 합니다.

```text
node --version
git --version
```

### 2. 키 저장하기

`발급받은 키` 자리에 자신의 키를 넣으세요.

macOS(Bash를 사용한다면 `~/.zshrc` 대신 `~/.bash_profile`을 쓰세요):

```zsh
echo 'export DEEPSEEK_API_KEY="발급받은 키"' >> ~/.zshrc
```

Windows PowerShell:

```powershell
[Environment]::SetEnvironmentVariable('DEEPSEEK_API_KEY', '발급받은 키', 'User')
```

그런 다음 터미널을 닫고 새로 여세요. 이미 열려 있던 창에서는 아직 키를 사용할 수 없습니다.

### 3. lingo-relay 설치하기

명령은 두 시스템에서 똑같습니다.

```text
git clone https://github.com/FJMJKK/lingo-relay.git
cd lingo-relay
npm install
npm install -g .
```

이때 생기는 `lingo-relay` 폴더는 지우지 마세요. 명령이 이 폴더에서 실행됩니다.

### 4. 작동하는지 확인하기

다음을 실행하면 명령 목록이 나와야 합니다.

```text
lingo-relay --help
```

실패하는 단계가 있으면 [문제가 생겼을 때](#문제가-생겼을-때)를 보세요.

### 업데이트 또는 제거

- **업데이트:** `lingo-relay` 폴더에서 `git pull`을 실행한 다음 `npm install`을 실행합니다.
- **제거:** `npm uninstall -g lingo-relay`를 실행한 다음 폴더를 삭제합니다. [설정과 대화](#설정)는 그대로 남으므로 필요 없으면 따로 삭제하세요.

## 두 가지 사용 방법

| | 창 두 개 | 창 하나 |
|---|---|---|
| **시작 명령** | `lingo-relay` | `lingo-relay one` |
| **보이는 것** | 내 언어만. 원문은 다른 창에 있습니다 | 원문과 바로 아래의 번역 |
| **입력하는 곳** | lingo-relay 창 | 프로그램에 직접 |
| **알맞은 용도** | 내 언어로만 작업하기 | 두 글을 비교하기, [언어 배우기](#언어) |

잘 모르겠다면 창 두 개로 시작하세요.

## 창 두 개로 사용하기

### 시작하기

1. 터미널을 열고 작업할 폴더로 이동합니다. 예를 들어 `cd my-project`를 입력합니다.
2. `lingo-relay`를 실행합니다. 처음에는 어떤 언어로 읽을지 묻습니다. '한국어' 앞에 있는 번호를 입력하고 Enter를 누르세요.
3. 두 번째 창이 저절로 열립니다. 이 창이 **터미널 창**이고, 첫 번째 창은 이제 **lingo-relay 창**입니다. lingo-relay 창에 `Connected.`(연결됨)라고 나올 때까지 기다리세요.
4. 터미널 창에서 평소처럼 프로그램을 시작합니다. 예를 들어 `claude`, `codex`, `gemini`를 입력합니다.
5. lingo-relay 창으로 돌아가 내 언어로 입력하고 Enter를 누르세요. 이제부터는 모든 일을 이 창에서 할 수 있습니다.

### 할 수 있는 일

lingo-relay 창에서:

| 하고 싶은 일 | 방법 |
|---|---|
| 프로그램에 말하기 | 입력하고 Enter를 누릅니다. 어떤 언어로 써도 됩니다 |
| 질문이나 메뉴에 답하기 | `1`이나 `y` 같은 번호나 글자를 입력하고 Enter를 누릅니다 |
| 메뉴 안에서 이동하기 | 입력 줄이 비어 있을 때 방향키를 누른 다음 Enter를 누릅니다 |
| 취소하거나 중단하기 | 입력 줄이 비어 있을 때 Esc를 누릅니다 |
| 프로그램에서 Tab이나 Shift+Tab 쓰기 | 입력 줄이 비어 있을 때 그 키를 누릅니다 |
| `/model` 같은 프로그램 명령 쓰기 | 입력하고 Enter를 누릅니다. `/`로 시작하는 글은 번역되지 않습니다 |
| 여러 줄을 메시지 하나로 보내기 | 붙여 넣고 Enter를 누릅니다 |
| 원문도 함께 보기 | 터미널 창을 보거나 `lingo-relay --both`로 시작합니다 |
| 번역 멈추기 | Ctrl+C를 누릅니다. 프로그램은 터미널 창에서 계속 실행됩니다. 다시 연결하려면 `lingo-relay`를 실행하세요 |
| 끝내기 | 터미널 창을 닫습니다 |

### 기호의 뜻

| 기호 | 뜻 |
|---|---|
| `>` | 내가 입력한 글입니다. 그 아래는 프로그램이 받은 번역입니다 |
| `<` | 프로그램이 표시한 내용을 내 언어로 번역한 것입니다 |
| `!` | 이 번역은 틀렸을 수 있습니다. [번역 확인하기](#번역-확인하기)를 보세요 |
| 빨간 글자 | 보내지 못했거나 번역하지 못한 것이 있습니다. 이유도 함께 나옵니다 |

### 알아 두면 좋은 점

- **터미널 창에도 언제든지 직접 입력할 수 있습니다.** 거기에 입력한 글은 그대로 프로그램에 전달됩니다.
- **Ctrl+C로 프로그램을 멈추려면** 터미널 창에서 누르세요. lingo-relay 창에서 Ctrl+C를 누르면 lingo-relay가 종료됩니다.
- **생략되는 글이 있습니다.** 상태 줄, 타이머, 팁입니다. 코드와 긴 목록은 있다는 것만 짧게 알려 줍니다. 모두 터미널 창에서 볼 수 있습니다.
- **터미널 창을 세로로 길게 만드세요.** Claude Code처럼 창 전체를 쓰는 프로그램에서는 긴 답변 중 창에 들어가지 않는 줄이 빠질 수 있습니다.
- **여러 프로그램을 동시에 쓰려면** 다른 창에서 `lingo-relay`를 한 번 더 실행하세요. lingo-relay 창마다 터미널 창이 하나씩 연결됩니다.
- **iTerm2 같은 다른 터미널 앱을 쓰려면** 그 앱에서 `lingo-relay here`를 실행한 다음, 다른 창에서 `lingo-relay`를 실행하세요. lingo-relay 없이 연 터미널에는 연결할 수 없습니다.

## 창 하나로 사용하기

### 시작하기

1. 터미널을 열고 작업할 폴더로 이동한 다음 `lingo-relay one`을 실행합니다.
2. 같은 창에서 프로그램을 시작합니다. 예를 들어 `claude`를 입력합니다.
3. 프로그램에 직접 내 언어로 입력하고 Enter를 누릅니다.

번역은 각 원문의 바로 아래에 나타납니다.

```text
❯ Create a file called notes.txt
  notes.txt라는 파일을 만들어 줘

Do you want to create notes.txt?
notes.txt를 만들까요?
❯ 1. Yes
  1. 예
  2. No
  2. 아니요

lingo-relay · English + Korean
```

첫 줄은 원래 내가 쓴 메시지입니다. Enter를 누르면 그 자리에 번역이 들어가고, 내가 쓴 글은 아래 줄로 옮겨집니다. 마지막 줄은 lingo-relay가 쓰는 줄로, 지금 무엇을 하고 있는지 보여 줍니다.

### 할 수 있는 일

| 하고 싶은 일 | 방법 |
|---|---|
| 질문이나 메뉴에 답하기 | 평소처럼 번호, 글자, 방향키로 답합니다 |
| `/model` 같은 프로그램 명령 쓰기 | 평소처럼 입력합니다 |
| 보내기 전에 번역 멈추기 | Esc를 누릅니다. 입력한 글은 그대로 남습니다 |
| 창에 더 이상 들어가지 않는 줄 보기 | 마우스 휠을 돌립니다 |
| 마우스로 글자 선택하기 | macOS 기본 터미널에서는 Fn, iTerm2에서는 Option, Windows Terminal에서는 Shift를 누른 채 선택합니다 |
| 끝내기 | 프로그램을 끝낸 다음 `exit`를 입력하고 Enter를 누릅니다 |

### 알아 두면 좋은 점

- **번역에 실패하면 아무것도 보내지 않습니다.** 이때 마지막 줄이 `Not sent:`(보내지 않음)로 시작하고 이유가 나옵니다.
- **이미 프로그램의 언어로 쓴 글은 번역되지 않습니다.** 스페인어와 영어처럼 두 언어가 같은 문자를 쓰면, 단어 하나만 입력했을 때도 번역되지 않습니다.
- **터미널 자체의 명령**(예: `cd my-project`)은 macOS에서는 그대로 실행됩니다. Windows에서는 lingo-relay가 명령과 메시지를 구별할 수 없으므로 번역 서비스가 판단합니다.

## 언어

다른 언어로 읽으려면 `lingo-relay language`를 실행해 목록에서 고른 다음 lingo-relay를 다시 시작하세요. 목록에 없는 언어는 코드를 입력합니다. 예를 들어 이탈리아어는 `it`, 베트남어는 `vi`입니다.

시작할 때 언어를 지정할 수도 있습니다. 두 옵션 모두 기억됩니다.

- `--me`는 내가 읽는 언어입니다.
- `--terminal`은 프로그램이 받는 언어입니다. 내 메시지는 이 언어로 번역됩니다. 바꾸기 전까지는 영어입니다.

| 내가 읽는 언어 | 프로그램이 받는 언어 | 명령 |
|---|---|---|
| 한국어 | 영어 | `lingo-relay --me ko --terminal en` |
| 한국어 | 일본어 | `lingo-relay --me ko --terminal ja` |
| 한국어 | 영어, 창 하나로 | `lingo-relay one --me ko --terminal en` |

목록에 있는 언어의 코드는 `en` 영어, `es` 스페인어, `fr` 프랑스어, `de` 독일어, `pt` 포르투갈어, `ja` 일본어, `ko` 한국어, `zh-Hans` 중국어 간체, `zh-Hant` 중국어 번체입니다.

**언어를 배우려면** 창 하나로 쓰면서 배우려는 언어가 프로그램에 전달되게 하세요. `lingo-relay one --terminal en`을 실행하면 Claude Code 같은 AI 에이전트는 영어로 된 메시지를 받고 보통 영어로 대답하며, 모든 글 아래에 번역이 나타납니다. 창 두 개로 쓸 때는 `--both`를 붙이면 각 번역 위에 원문이 나타납니다.

## 번역 확인하기

lingo-relay는 모든 번역을 원문과 비교합니다. 숫자가 바뀌는 등 이상한 점이 있으면 다음과 같은 노란색 줄이 나타납니다.

```text
! Check this one: number changed or missing: 15
```

'이 번역을 확인하세요. 바뀌었거나 빠진 숫자: 15'라는 뜻입니다. 계속하기 전에 번역과 원문을 비교해 보세요. 이 검사는 숫자, 링크, 코드, 문자의 종류만 보므로 모든 오류를 찾아내지는 못합니다.

대화 전체를 살펴보려면 `lingo-relay review`를 실행하세요. 가장 최근 대화의 모든 글과 그 아래에 번역을 보여 주고, 번역 서비스에 오류를 찾아 달라고 요청합니다. 이전 대화를 보려면 파일 경로를 붙이세요: `lingo-relay review <파일>`. 파일은 [설정 폴더](#설정)의 `conversations`에 있습니다.

## 모든 명령

| 명령 | 하는 일 |
|---|---|
| `lingo-relay` | 창 두 개로 시작하거나, 아직 열려 있는 터미널 창에 연결합니다 |
| `lingo-relay one` | 창 하나로 시작합니다 |
| `lingo-relay language` | 내가 읽는 언어를 바꿉니다 |
| `lingo-relay here` | 지금 있는 창을 터미널 창으로 만듭니다 |
| `lingo-relay review` | 가장 최근 대화를 보여 주고 오류를 찾습니다 |
| `lingo-relay --help` | 모든 명령과 옵션을 보여 줍니다(영어) |

| 옵션 | 하는 일 | 기억됨 |
|---|---|---|
| `--me <코드>` | 내가 읽는 언어를 정합니다 | 예 |
| `--terminal <코드>` | 프로그램이 받는 언어를 정합니다 | 예 |
| `--both` | 창 두 개로 쓸 때 각 번역 위에 원문을 보여 줍니다 | 아니요 |
| `--service <이름>` | 다른 [번역 서비스](#설정)를 사용합니다 | 아니요 |

## 설정

다른 번역 서비스를 쓰거나 어떤 옵션을 계속 켜 두고 싶을 때만 이 부분이 필요합니다.

lingo-relay는 설정과 대화를 다음 폴더에 저장합니다.

- **macOS:** `~/.lingo-relay`. `open ~/.lingo-relay`를 실행하면 열립니다.
- **Windows:** `%USERPROFILE%\.lingo-relay`. PowerShell에서 `explorer "$env:USERPROFILE\.lingo-relay"`를 실행하면 열립니다.

그 안의 `settings.json`을 텍스트 편집기로 열고 바꾸고 싶은 것만 추가하세요. 다음 예는 OpenAI로 번역합니다.

```json
{
  "me": "ko",
  "terminal": "en",
  "both": false,
  "service": "openai",
  "services": {
    "openai": {
      "url": "https://api.openai.com/v1",
      "model": "사용할 모델",
      "keyEnv": "OPENAI_API_KEY"
    }
  }
}
```

| 설정 | 뜻 |
|---|---|
| `me`, `terminal`, `both` | 옵션 `--me`, `--terminal`, `--both`와 같습니다 |
| `service` | 번역을 맡는 서비스: `deepseek`(기본값), `local` 또는 `services`에 있는 이름 |
| `services` | 직접 추가하는 서비스입니다. OpenAI 방식의 채팅 요청을 받는 서비스면 됩니다 |
| `url`, `model` | 서비스의 주소와 사용할 모델 |
| `keyEnv` | 키가 들어 있는 환경 변수의 이름입니다. 키 자체는 절대 쓰지 마세요. [2단계](#2-키-저장하기)처럼 이 이름으로 키를 저장하세요 |

**내 컴퓨터에서 번역하려면** 다음과 같이 하세요. 무료이고, 글을 어떤 서비스에도 보내지 않습니다.

1. [Ollama](https://ollama.com/download)를 설치하고 엽니다.
2. `ollama pull translategemma:12b`를 실행합니다. 8.1 GB를 내려받습니다.
3. `lingo-relay --service local`로 시작합니다. 매번 사용하려면 `settings.json`에 `"service": "local"`이라고 쓰세요.

이 방법에는 키가 필요 없습니다. 하지만 이 모델은 상태 줄까지 번역하고, `lingo-relay review`로 오류를 찾을 수 없습니다.

## 개인정보 보호

- **보내는 것:** lingo-relay가 연결되어 있는 동안 터미널의 글은 번역 서비스로 전송됩니다. 연결하기 전부터 화면에 있던 글도 포함됩니다. 비밀 정보는 그 화면에 띄우지 말거나 [내 컴퓨터에서 번역](#설정)하세요.
- **저장하는 것:** 모든 대화가 암호화되지 않은 텍스트로 [설정 폴더](#설정)의 `conversations`에 저장됩니다. 남기고 싶지 않은 파일은 삭제하세요.
- **비밀번호:** 창 두 개로 쓸 때는 터미널 창에 입력하고, lingo-relay 창에는 절대 입력하지 마세요. 창 하나로 쓸 때는 비밀번호처럼 프로그램이 표시하지 않는 글은 번역 서비스로 전송되지 않습니다.

## 문제가 생겼을 때

| 보이는 내용 | 해결 방법 |
|---|---|
| `command not found: lingo-relay`가 나오거나 PowerShell이 `lingo-relay`를 인식하지 못함 | 새 터미널 창을 여세요. 그래도 안 되면 `lingo-relay` 폴더에서 `npm install -g .`를 다시 실행하세요 |
| macOS에서 `npm install -g .` 뒤에 `EACCES`가 나옴 | `sudo npm install -g .`를 실행하세요 |
| PowerShell에서 스크립트를 실행할 수 없다고 나옴 | `npm`과 `lingo-relay` 대신 `npm.cmd`와 `lingo-relay.cmd`를 쓰세요 |
| `No key found.` | 키를 찾을 수 없습니다. [2단계](#2-키-저장하기)처럼 키를 저장한 다음 새 터미널 창을 여세요 |
| `The translation service answered 401` | 키가 잘못되었습니다. 다시 저장한 다음 새 터미널 창을 여세요 |
| `The translation service answered 402` | DeepSeek 계정에 잔액이 없습니다. [충전](https://platform.deepseek.com/top_up)하세요 |
| `Can't reach https://…` | 번역 서비스에 연결할 수 없습니다. 인터넷 연결을 확인하세요. 로컬 모델을 쓴다면 Ollama가 실행 중인지 확인하세요 |
| `No window yet.` | 두 번째 창이 열리지 않았습니다. 직접 다른 터미널 창을 열고 거기에서 `lingo-relay here`를 실행하세요 |
| `Not sent: the terminal isn't waiting for text.` | 터미널이 글을 기다리고 있지 않아서 보내지 않았습니다. 아마 프로그램이 메뉴를 표시하고 있을 것입니다. 번호로 답하거나, 입력 줄이 비어 있을 때 방향키와 Enter로 답하세요 |
| `There is no command "claude".` | lingo-relay에는 그런 명령이 없습니다. `lingo-relay`만 실행한 다음 터미널 창에서 `claude`를 시작하세요 |

## 개발

`npm test`는 모든 테스트를 실행합니다. 서비스와 프로그램의 대역을 사용하므로 키가 필요 없습니다. 번역 규칙은 `prompts/`에 있는 일반 텍스트입니다.

| 파일 | 하는 일 |
|---|---|
| `bin/lingo-relay.js` | 명령을 읽습니다 |
| `src/window.js` | lingo-relay 창 |
| `src/choose.js` | 어떤 언어로 읽을지 묻습니다 |
| `src/one-window.js` | `lingo-relay one`의 창 하나 |
| `src/view.js`, `src/memory.js`, `src/typing.js` | 그 창에 표시할 내용, 기억하는 번역, 입력한 글 |
| `src/terminal.js` | 터미널 창: 셸을 실행하고 거기에 글자를 입력합니다 |
| `src/screen.js` | 터미널 화면에서 새로운 내용을 찾아냅니다 |
| `src/link.js` | 두 창을 연결합니다 |
| `src/translate.js`, `src/service.js` | 번역 서비스에 요청합니다 |
| `src/languages.js`, `src/prompts.js` | 언어의 이름과 문자를 다루고 번역 규칙의 빈칸을 채웁니다 |
| `src/check.js`, `src/review.js` | 오류를 찾습니다 |
| `src/conversation.js`, `src/settings.js` | 대화와 설정을 저장합니다 |

[node-pty](https://github.com/microsoft/node-pty)는 터미널을 실행하고, [@xterm/headless](https://github.com/xtermjs/xterm.js)는 그 화면을 읽습니다.

이 README는 여섯 가지 언어로 되어 있습니다. 하나를 바꾸면 나머지도 함께 바꾸세요.

## 라이선스

[MIT](LICENSE)
