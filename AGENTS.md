# Apps Script Starter

Code here runs on Google Apps Script (V8), not Node. Vite bundles `src/` into one file, `dist/code.js`, and clasp uploads `dist/`. README.md covers setup, commands and layout.

## What the config does not tell you

- **Globals come from `src/index.js`.** Apps Script calls functions by global name: triggers (`onOpen`, `doGet`), menu items, and `google.script.run` from HTML. Only the exports of `src/index.js` become global, so export every such function there.
- **The runtime has Apps Script services in place of Node and browser APIs.** Use `UrlFetchApp` for HTTP, `Utilities` for encoding and sleep, `PropertiesService` for secrets and settings. npm packages work when they are pure JavaScript (`query-string` is the sample).
- **Every service call needs its scope in `appsscript.json`.** `oauthScopes` is an allow-list: when you call a new service, add its scope (scopes.md lists them), and turn on advanced services such as `Gmail` under `enabledAdvancedServices`.
- **`functions/*.js` and `src/html/*.html` are copied to `dist/` unbundled.** Write custom functions as plain global `function` declarations with a `@customfunction` JSDoc tag, and keep each HTML file self-contained: inline script and style, or a CDN link.
- **Tests run in Node with mocked services.** Assign fakes to `globalThis`, as `src/server/gmail.test.js` does. Tests sit next to their code as `*.test.js`, except tests for `functions/`, which live in `test/` so they stay out of `dist/`.
- **`docs/index.md` is the README for the GitHub Pages site**, with absolute GitHub links. Apply every README edit to both files.

## Verifying a change

Run `npm test` and `npm run lint`; both must pass. `npm run build` writes `dist/` locally and is safe to run.

`npm run deploy`, `npm run upload` and `npx clasp push` overwrite the user's live Apps Script project. Run them only when the user asks.
