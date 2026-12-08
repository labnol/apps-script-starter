# Google Apps Script Starter Kit

[![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-V8-blue)](https://developers.google.com/apps-script)
[![MIT License](https://img.shields.io/badge/license-MIT-green)](https://github.com/labnol/apps-script-starter/blob/master/LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/labnol/apps-script-starter/pulls)

Write Google Apps Script in VS Code with modern JavaScript, ES modules, tests and linting. Vite bundles your code into one file, and [clasp](https://github.com/google/clasp) uploads it to your Apps Script project. [Digital Inspiration](https://digitalinspiration.com/) uses this kit to build [Mail Merge](https://workspace.google.com/marketplace/app/mail_merge_with_attachments/223404411203), [Form Notifications](https://workspace.google.com/marketplace/app/email_notifications_for_google_forms/984866591130) and [Document Studio](https://workspace.google.com/marketplace/app/document_studio/429444628321).

![Google Apps Script Development with ES6](https://raw.githubusercontent.com/labnol/apps-script-starter/master/images/google-apps-script-development.png)

## Quick start

You need [Node.js](https://nodejs.org/) 20.19+ or 22.12+, and the Apps Script API turned on in your [Apps Script settings](https://script.google.com/home/usersettings). clasp cannot create or push projects without it.

```bash
npx degit labnol/apps-script-starter my-project
cd my-project
npm install
npx clasp login
npx clasp create --type sheets --title "My Project" --rootDir dist
npm run deploy
npx clasp open-script
```

`clasp create` makes a new Google Sheet with a bound script and writes `.clasp.json`. Use `--type standalone` for a script without a file, or `npx clasp clone <scriptId> --rootDir dist` to use a project you already have.

To see the sample run, open the new Sheet (`npx clasp open-container`) and reload it. Choose **Starter Kit > Show Gmail aliases** to open a sidebar that lists your Gmail send-as addresses. Google asks for permission the first time.

## How it works

Apps Script can only call top-level global functions. Vite bundles `src/` into `dist/code.js`, and a small plugin ([`vite-plugins/gas-expose.js`](https://github.com/labnol/apps-script-starter/blob/master/vite-plugins/gas-expose.js)) adds a global function for **each export of `src/index.js`**. If a function is not exported there, Apps Script cannot call it.

```js
// src/index.js
import { getGmailAliases } from './server/gmail.js';
import { onOpen, showSidebar } from './server/sidebar.js';
import { doGet } from './server/webapp.js';

// onOpen adds a menu to the Sheet, and its menu item calls showSidebar by name.
// doGet serves the web app. The HTML calls getGmailAliases with google.script.run.
// Add other triggers such as onEdit to this list the same way.
export { doGet, getGmailAliases, onOpen, showSidebar };
```

Some files are copied into `dist/` as they are, without bundling:

- `functions/*.js`: [custom functions](https://github.com/labnol/apps-script-starter/blob/master/FUNCTIONS.md) for Google Sheets, such as `=DOUBLE(A1)`. Sheets needs them as plain global functions with a JSDoc `@customfunction` tag.
- `src/html/*.html`: HTML for web apps, sidebars and dialogs. Load them by file name, for example `HtmlService.createHtmlOutputFromFile('index')`.
- `appsscript.json`: the project manifest, with the scopes, advanced services and web app settings.

## Commands

| Command                 | What it does                                                      |
| ----------------------- | ----------------------------------------------------------------- |
| `npm run dev`           | Rebuilds `dist/` when a file changes. It does not upload.         |
| `npm run deploy`        | Builds `dist/`, runs the tests and pushes to Apps Script.         |
| `npm test`              | Runs the Node.js tests (`*.test.js`, next to the code they test). |
| `npm run lint`          | Checks the code with ESLint.                                      |
| `npm run format`        | Formats the code with Prettier.                                   |
| `npx clasp open-script` | Opens the project in the Apps Script editor.                      |
| `npx clasp open-logs`   | Opens the execution logs.                                         |
| `npx clasp deploy`      | Creates a versioned deployment, for example to publish a web app. |

To upload on every save, run `npm run dev` in one terminal and `npx clasp push --watch` in another.

Tests run in Node, where Apps Script services such as `SpreadsheetApp` do not exist. Keep the logic in plain functions you can test, as [`http.test.js`](https://github.com/labnol/apps-script-starter/blob/master/src/server/http.test.js) does, or mock the services, as [`gmail.test.js`](https://github.com/labnol/apps-script-starter/blob/master/src/server/gmail.test.js) does.

## Project layout

```
src/index.js         Exports that become global functions
src/server/          Server-side code
src/html/            HTML files, copied as-is
functions/           Sheets custom functions, copied as-is
test/                Tests for the build output and the custom functions
appsscript.json      Manifest: scopes, services, libraries, web app settings
vite.config.js       Build settings (output folder, minify, copied files)
eslint.config.js     Lint rules from @labnol/js-config, plus local overrides
jsconfig.json        Editor settings: Apps Script types and the @ alias for src/
```

## Edit the manifest first

The sample [`appsscript.json`](https://github.com/labnol/apps-script-starter/blob/master/appsscript.json) fits the sample code. Change it to fit yours before you deploy:

- **`oauthScopes`**: list every scope your code needs. When this field is set, Apps Script grants only these scopes. The sample lists the three its code uses. See [scopes.md](https://github.com/labnol/apps-script-starter/blob/master/scopes.md) for the full list.
- **`timeZone`**: set your own time zone. The sample uses `Asia/Calcutta`.
- **`webapp`**: the sample web app is private. Only you can open it, and it runs as you. Change `access` to share it.
- **`enabledAdvancedServices`**: the sample turns on the advanced Gmail service for `getGmailAliases`. Remove it if you don't use it.
- **`libraries`**: add Apps Script libraries such as [OAuth2](https://github.com/googleworkspace/apps-script-oauth2) under `dependencies.libraries`.

## Linting and formatting

ESLint and Prettier settings come from [`@labnol/js-config`](https://github.com/labnol/js-config). Its Apps Script preset already knows globals such as `SpreadsheetApp` and `google.script.run`. Install the [VS Code extension pack](https://marketplace.visualstudio.com/items?itemName=labnol.google-apps-script) to see lint errors and format on save.

## License

MIT. See [LICENSE](https://github.com/labnol/apps-script-starter/blob/master/LICENSE). Built by [Amit Agarwal](https://www.labnol.org/about) at [Digital Inspiration](https://digitalinspiration.com/). The [video tutorial](https://www.youtube.com/watch?v=KxdCIbeO4Uk) is from 2019 and shows an older webpack version of this kit.
