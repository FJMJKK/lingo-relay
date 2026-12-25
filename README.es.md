# lingo-relay

[English](README.md) · **Español** · [繁體中文](README.zh-Hant.md) · [简体中文](README.zh-Hans.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

Usa cualquier programa de la terminal en tu propio idioma: Claude Code, Codex, Gemini o cualquier otro.

Tú escribes en tu idioma y el programa recibe la traducción. Cuando el programa dice algo, lo lees en tu idioma unos segundos después. Por ejemplo:

| | Ventana de lingo-relay:<br>aquí escribes y lees | Ventana de la terminal:<br>aquí se ejecuta el programa |
|---|---|---|
| **Tú** | `> Crea un archivo llamado notes.txt` | `❯ Create a file called notes.txt` |
| **Programa** | `< ¿Quieres crear notes.txt?`<br>`❯ 1. Sí`<br>`2. No` | `Do you want to create notes.txt?`<br>`❯ 1. Yes`<br>`2. No` |
| **Tú** | `> 1` | |
| **Programa** | `< Listo. He creado notes.txt.` | `Done. I created notes.txt.` |

lingo-relay lee la pantalla de la terminal y escribe en ella, como lo haría una persona. Por eso funciona con cualquier programa, y el programa en sí no cambia.

Los mensajes del propio lingo-relay están en inglés. Aquí se explican los que vas a necesitar.

## Instalación

Necesitas:

- **macOS o Windows.** Windows todavía no se ha verificado en un equipo real. Una versión anterior superó allí las pruebas automáticas, pero el uso con [una ventana](#una-ventana) aún no se ha probado en Windows.
- **[Node.js](https://nodejs.org)** 24 o posterior y **[Git](https://git-scm.com)**.
- **Una [clave de API de DeepSeek](https://platform.deepseek.com/api_keys).** DeepSeek es un servicio de pago, así que tu cuenta necesita saldo. También puedes [usar otro servicio o traducir en tu propio equipo](#configuración).
- **El programa que quieras usar,** como Claude Code.

Todos los comandos se escriben en una terminal. Para abrir una:

- **macOS:** pulsa Comando+Espacio, escribe `Terminal` y pulsa Enter.
- **Windows:** pulsa la tecla Windows, escribe `PowerShell` y pulsa Enter.

### 1. Comprueba Node.js y Git

Los dos comandos deben mostrar un número de versión, y Node.js tiene que ser `v24` o superior:

```text
node --version
git --version
```

### 2. Guarda tu clave

Pon tu propia clave en lugar de `tu clave`.

macOS (si usas Bash, escribe `~/.bash_profile` en lugar de `~/.zshrc`):

```zsh
echo 'export DEEPSEEK_API_KEY="tu clave"' >> ~/.zshrc
```

Windows PowerShell:

```powershell
[Environment]::SetEnvironmentVariable('DEEPSEEK_API_KEY', 'tu clave', 'User')
```

Después cierra la terminal y abre una nueva. Una ventana que ya estaba abierta todavía no conoce la clave.

### 3. Instala lingo-relay

Los comandos son los mismos en los dos sistemas:

```text
git clone https://github.com/FJMJKK/lingo-relay.git
cd lingo-relay
npm install
npm install -g .
```

Conserva la carpeta `lingo-relay` que se crea, porque el comando se ejecuta desde ella.

### 4. Comprueba que funciona

Esto debe mostrar una lista de comandos:

```text
lingo-relay --help
```

Si falla algún paso, consulta [Si algo no funciona](#si-algo-no-funciona).

### Actualizar o desinstalar

- **Actualizar:** ejecuta `git pull` y luego `npm install` en la carpeta `lingo-relay`.
- **Desinstalar:** ejecuta `npm uninstall -g lingo-relay` y borra la carpeta. Tu [configuración y tus conversaciones](#configuración) se conservan hasta que las borres también.

## Dos formas de usarlo

| | Dos ventanas | Una ventana |
|---|---|---|
| **Se inicia con** | `lingo-relay` | `lingo-relay one` |
| **Ves** | Solo tu idioma. El original está en la otra ventana | El original, con la traducción justo debajo |
| **Escribes** | En la ventana de lingo-relay | En el propio programa |
| **Es ideal para** | Trabajar solo en tu idioma | Comparar los dos textos o [aprender un idioma](#idiomas) |

¿No sabes cuál elegir? Empieza con dos ventanas.

## Dos ventanas

### Para empezar

1. Abre una terminal y ve a la carpeta en la que quieres trabajar, por ejemplo con `cd my-project`.
2. Ejecuta `lingo-relay`. La primera vez te pregunta en qué idioma quieres leer. Escribe el número que aparece delante de «español» y pulsa Enter.
3. Se abre sola una segunda ventana. Esa es la **ventana de la terminal**, y la primera pasa a ser la **ventana de lingo-relay**. Espera a que la ventana de lingo-relay diga `Connected.` (conectado).
4. En la ventana de la terminal, inicia tu programa como siempre, por ejemplo con `claude`, `codex` o `gemini`.
5. Vuelve a la ventana de lingo-relay, escribe en tu idioma y pulsa Enter. A partir de aquí puedes hacerlo todo en esta ventana.

### Qué puedes hacer

En la ventana de lingo-relay:

| Quieres | Haz esto |
|---|---|
| Decirle algo al programa | Escríbelo y pulsa Enter. Puedes usar cualquier idioma |
| Responder a una pregunta o a un menú | Escribe el número o la letra, como `1` o `y`, y pulsa Enter |
| Moverte por un menú | Con la línea vacía, pulsa las flechas y luego Enter |
| Cancelar o interrumpir algo | Con la línea vacía, pulsa Esc |
| Usar Tab o Mayús+Tab en el programa | Con la línea vacía, pulsa la tecla |
| Usar un comando del programa, como `/model` | Escríbelo y pulsa Enter. El texto que empieza por `/` no se traduce |
| Enviar varias líneas como un solo mensaje | Pégalas y pulsa Enter |
| Ver también el original | Mira la ventana de la terminal o inicia con `lingo-relay --both` |
| Dejar de traducir | Pulsa Ctrl+C. Tu programa sigue en marcha en la ventana de la terminal. Para volver a conectar, ejecuta `lingo-relay` |
| Terminar | Cierra la ventana de la terminal |

### Qué significan los signos

| Signo | Significado |
|---|---|
| `>` | Lo que has escrito y, debajo, la traducción que ha recibido el programa |
| `<` | Lo que ha dicho el programa, en tu idioma |
| `!` | Esta traducción puede tener un error. Consulta [Revisar las traducciones](#revisar-las-traducciones) |
| Texto rojo | Algo no se ha enviado o no se ha traducido. El texto dice por qué |

### Conviene saber

- **También puedes escribir en la ventana de la terminal** en cualquier momento. Lo que escribas allí llega al programa tal cual.
- **Para detener el programa con Ctrl+C,** púlsalo en la ventana de la terminal. En la ventana de lingo-relay, Ctrl+C cierra lingo-relay.
- **Hay texto que se omite:** líneas de estado, temporizadores y consejos. El código y las listas largas solo se mencionan. Todo ello se ve en la ventana de la terminal.
- **Haz que la ventana de la terminal sea alta.** Un programa que ocupa toda la ventana, como Claude Code, puede saltarse las líneas de una respuesta larga que no caben.
- **Para usar varios programas a la vez,** ejecuta `lingo-relay` de nuevo en otra ventana. A cada ventana de lingo-relay le corresponde una ventana de la terminal.
- **Para usar otra aplicación de terminal,** como iTerm2, ejecuta en ella `lingo-relay here` y después `lingo-relay` en otra ventana. lingo-relay no puede conectarse a una terminal que se abrió sin él.

## Una ventana

### Para empezar

1. Abre una terminal, ve a la carpeta en la que quieres trabajar y ejecuta `lingo-relay one`.
2. Inicia tu programa en esa misma ventana, por ejemplo con `claude`.
3. Escribe en tu idioma, directamente en el programa, y pulsa Enter.

Cada traducción aparece justo debajo de su original:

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

La primera línea era tu propio mensaje. Al pulsar Enter, la traducción ocupa su lugar y tus palabras pasan a la línea de abajo. `2. No` es igual en español, así que aparece una sola vez. La última línea es de lingo-relay y muestra qué está haciendo.

### Qué puedes hacer

| Quieres | Haz esto |
|---|---|
| Responder a una pregunta o a un menú | Responde como siempre, con un número, una letra o las flechas |
| Usar un comando del programa, como `/model` | Escríbelo como siempre |
| Detener una traducción antes de que se envíe | Pulsa Esc. Tu texto se queda donde está |
| Ver líneas que ya no caben | Gira la rueda del ratón |
| Seleccionar texto con el ratón | Mantén pulsada la tecla Fn en la Terminal de macOS, Opción en iTerm2 o Mayús en Windows Terminal |
| Terminar | Sal de tu programa, escribe `exit` y pulsa Enter |

### Conviene saber

- **Si falla una traducción, no se envía nada.** La última línea empieza entonces por `Not sent:` (no enviado) y dice por qué.
- **El texto que ya está en el idioma del programa no se traduce.** Si los dos idiomas usan las mismas letras, como el español y el inglés, tampoco se traduce una palabra suelta.
- **Los comandos de la propia terminal,** como `cd my-project`, se quedan como están en macOS. En Windows, lingo-relay no puede distinguirlos de los mensajes, así que decide el servicio de traducción.

## Idiomas

Para leer en otro idioma, ejecuta `lingo-relay language`, elige uno de la lista y vuelve a iniciar lingo-relay. Si el idioma no está en la lista, escribe su código, como `it` para el italiano o `vi` para el vietnamita.

También puedes indicar los idiomas al iniciar. lingo-relay recuerda los dos:

- `--me` es el idioma que lees.
- `--terminal` es el idioma que recibe el programa. Tus mensajes se traducen a ese idioma. Es el inglés hasta que lo cambies.

| Lees | El programa recibe | Comando |
|---|---|---|
| Español | Inglés | `lingo-relay --me es --terminal en` |
| Español | Japonés | `lingo-relay --me es --terminal ja` |
| Español | Inglés, en una ventana | `lingo-relay one --me es --terminal en` |

Los códigos de los idiomas de la lista son `en` inglés, `es` español, `fr` francés, `de` alemán, `pt` portugués, `ja` japonés, `ko` coreano, `zh-Hans` chino simplificado y `zh-Hant` chino tradicional.

**Para aprender un idioma,** usa una ventana y haz que el programa reciba ese idioma. Con `lingo-relay one --terminal en`, un agente como Claude Code recibe tus mensajes en inglés y normalmente responde en inglés, y tú ves la traducción debajo de cada texto. Con dos ventanas, `--both` muestra el original encima de cada traducción.

## Revisar las traducciones

lingo-relay compara cada traducción con su original. Si algo no cuadra, por ejemplo porque ha cambiado un número, ves una línea amarilla como esta:

```text
! Check this one: number changed or missing: 15
```

Significa: «Revisa esta traducción: el número 15 ha cambiado o falta». Compara la traducción con el original antes de seguir. Esta comprobación solo mira los números, los enlaces, el código y el tipo de letras, así que no puede encontrar todos los errores.

Para repasar una conversación entera, ejecuta `lingo-relay review`. Muestra la más reciente, cada texto con su traducción debajo, y pide al servicio de traducción que busque errores. Para una conversación anterior, añade la ruta de su archivo: `lingo-relay review <archivo>`. Los archivos están en `conversations`, dentro de [la carpeta de configuración](#configuración).

## Todos los comandos

| Comando | Qué hace |
|---|---|
| `lingo-relay` | Empieza con dos ventanas o se conecta a una ventana de la terminal que sigue abierta |
| `lingo-relay one` | Empieza con una ventana |
| `lingo-relay language` | Cambia el idioma que lees |
| `lingo-relay here` | Convierte la ventana en la que estás en la ventana de la terminal |
| `lingo-relay review` | Muestra la conversación más reciente y busca errores |
| `lingo-relay --help` | Muestra todos los comandos y opciones, en inglés |

| Opción | Qué hace | Se recuerda |
|---|---|---|
| `--me <código>` | Establece el idioma que lees | Sí |
| `--terminal <código>` | Establece el idioma que recibe el programa | Sí |
| `--both` | Con dos ventanas, muestra el original encima de cada traducción | No |
| `--service <nombre>` | Usa otro [servicio de traducción](#configuración) | No |

## Configuración

Solo necesitas esta sección para usar otro servicio de traducción o para dejar una opción fija.

lingo-relay guarda tu configuración y tus conversaciones en esta carpeta:

- **macOS:** `~/.lingo-relay`. Para abrirla, ejecuta `open ~/.lingo-relay`.
- **Windows:** `%USERPROFILE%\.lingo-relay`. Para abrirla, ejecuta `explorer "$env:USERPROFILE\.lingo-relay"` en PowerShell.

Abre el archivo `settings.json` de esa carpeta con un editor de texto y añade solo lo que quieras cambiar. Este ejemplo traduce con OpenAI:

```json
{
  "me": "es",
  "terminal": "en",
  "both": false,
  "service": "openai",
  "services": {
    "openai": {
      "url": "https://api.openai.com/v1",
      "model": "el modelo que quieras",
      "keyEnv": "OPENAI_API_KEY"
    }
  }
}
```

| Ajuste | Significado |
|---|---|
| `me`, `terminal`, `both` | Lo mismo que las opciones `--me`, `--terminal` y `--both` |
| `service` | El servicio que traduce: `deepseek` (el predeterminado), `local` o un nombre de `services` |
| `services` | Tus propios servicios. Sirve cualquiera que acepte peticiones de chat al estilo de OpenAI |
| `url`, `model` | La dirección del servicio y el modelo que se usa |
| `keyEnv` | El nombre de la variable de entorno que contiene la clave, nunca la clave misma. Guarda la clave con este nombre como en el [paso 2](#2-guarda-tu-clave) |

**Para traducir en tu propio equipo,** gratis y sin enviar texto a ningún servicio:

1. Instala [Ollama](https://ollama.com/download) y ábrelo.
2. Ejecuta `ollama pull translategemma:12b`. Descarga 8,1 GB.
3. Inicia con `lingo-relay --service local`. Para usarlo siempre, escribe `"service": "local"` en `settings.json`.

Para esto no necesitas ninguna clave. Pero este modelo también traduce las líneas de estado y no puede buscar errores con `lingo-relay review`.

## Privacidad

- **Qué se envía:** mientras lingo-relay está conectado, el texto de la terminal va al servicio de traducción, incluido el que ya estaba antes en la pantalla. No muestres secretos en esa pantalla o [traduce en tu propio equipo](#configuración).
- **Qué se guarda:** todas las conversaciones, como texto sin cifrar, en `conversations`, dentro de [la carpeta de configuración](#configuración). Borra los archivos que no quieras conservar.
- **Contraseñas:** con dos ventanas, escríbelas en la ventana de la terminal, nunca en la de lingo-relay. Con una ventana, el texto que el programa no muestra, como una contraseña, no se envía al servicio de traducción.

## Si algo no funciona

| Ves | Haz esto |
|---|---|
| `command not found: lingo-relay`, o PowerShell no reconoce `lingo-relay` | Abre una nueva ventana de terminal. Si no basta, ejecuta otra vez `npm install -g .` en la carpeta `lingo-relay` |
| `EACCES` después de `npm install -g .` en macOS | Ejecuta `sudo npm install -g .` |
| PowerShell dice que la ejecución de scripts está deshabilitada | Usa `npm.cmd` y `lingo-relay.cmd` en lugar de `npm` y `lingo-relay` |
| `No key found.` | No se encuentra la clave. Guárdala como en el [paso 2](#2-guarda-tu-clave) y abre una nueva ventana de terminal |
| `The translation service answered 401` | La clave es incorrecta. Guárdala otra vez y abre una nueva ventana de terminal |
| `The translation service answered 402` | A tu cuenta de DeepSeek no le queda saldo. [Recárgala](https://platform.deepseek.com/top_up) |
| `Can't reach https://…` | No se puede llegar al servicio. Comprueba tu conexión a internet. Con un modelo local, comprueba que Ollama está en marcha |
| `No window yet.` | La segunda ventana no se ha abierto. Abre tú otra ventana de terminal y ejecuta en ella `lingo-relay here` |
| `Not sent: the terminal isn't waiting for text.` | No se ha enviado, porque la terminal no espera texto. Seguramente el programa muestra un menú. Responde con un número o, con la línea vacía, con las flechas y Enter |
| `There is no command "claude".` | lingo-relay no tiene ese comando. Ejecuta solo `lingo-relay` y luego inicia `claude` en la ventana de la terminal |

## Desarrollo

`npm test` ejecuta todas las pruebas. Usan sustitutos del servicio y de los programas, así que no necesitan ninguna clave. Las reglas de traducción son texto normal y están en `prompts/`.

| Archivo | Qué hace |
|---|---|
| `bin/lingo-relay.js` | Lee el comando |
| `src/window.js` | La ventana de lingo-relay |
| `src/choose.js` | Pregunta qué idioma lees |
| `src/one-window.js` | La ventana única de `lingo-relay one` |
| `src/view.js`, `src/memory.js`, `src/typing.js` | Qué muestra, qué traducciones conoce y qué escribes en ella |
| `src/terminal.js` | La ventana de la terminal: ejecuta tu shell y escribe en ella |
| `src/screen.js` | Averigua qué hay de nuevo en la pantalla de la terminal |
| `src/link.js` | Conecta las dos ventanas |
| `src/translate.js`, `src/service.js` | Consultan al servicio de traducción |
| `src/languages.js`, `src/prompts.js` | Conocen los idiomas y completan las reglas de traducción |
| `src/check.js`, `src/review.js` | Buscan errores |
| `src/conversation.js`, `src/settings.js` | Guardan las conversaciones y la configuración |

[node-pty](https://github.com/microsoft/node-pty) ejecuta la terminal, y [@xterm/headless](https://github.com/xtermjs/xterm.js) lee su pantalla.

Este README existe en seis idiomas. Si cambias uno, cambia también los demás.

## Licencia

[MIT](LICENSE)
