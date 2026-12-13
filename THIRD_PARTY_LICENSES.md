# Third-party licences

ControlDesk itself is released under the [MIT License](LICENSE). It is built on the open-source software below, each under its own licence. All of it is permissive: you may use, modify and redistribute it under the terms in each package's own licence file.

This list covers the libraries bundled into the app (production dependencies). Development tools such as TypeScript, Vite and Vitest are used to build it but are not distributed with it.

## Direct dependencies

| Package | Version | Licence |
|---|---|---|
| [better-sqlite3](http://github.com/WiseLibs/better-sqlite3) | 13.2.0 | MIT |
| [chokidar](https://github.com/paulmillr/chokidar) | 4.0.3 | MIT |
| [dompurify](https://github.com/cure53/DOMPurify) | 3.4.17 | (MPL-2.0 OR Apache-2.0) |
| [katex](https://katex.org) | 0.19.0 | MIT |
| [marked](https://marked.js.org) | 18.1.0 | MIT |
| [pdf-lib](https://pdf-lib.js.org) | 1.17.1 | MIT |
| [pdfjs-dist](https://mozilla.github.io/pdf.js/) | 4.10.38 | Apache-2.0 |
| [uuid](https://github.com/uuidjs/uuid) | 11.1.1 | MIT |

## Transitive dependencies

| Package | Version | Licence |
|---|---|---|
| [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas) | 0.1.100 | MIT |
| [@napi-rs/canvas-linux-x64-gnu](https://github.com/Brooooooklyn/canvas) | 0.1.100 | MIT |
| [@napi-rs/canvas-linux-x64-musl](https://github.com/Brooooooklyn/canvas) | 0.1.100 | MIT |
| [@pdf-lib/standard-fonts](https://github.com/Hopding/standard-fonts) | 1.0.0 | MIT |
| [@pdf-lib/upng](https://github.com/Hopding/upng) | 1.0.1 | MIT |
| [@types/trusted-types](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/trusted-types) | 2.0.7 | MIT |
| [commander](https://github.com/tj/commander.js) | 15.0.0 | MIT |
| [node-addon-api](https://github.com/nodejs/node-addon-api) | 8.9.2 | MIT |
| [pako](https://github.com/nodeca/pako) | 1.0.11 | (MIT AND Zlib) |
| [readdirp](https://github.com/paulmillr/readdirp) | 4.1.2 | MIT |
| [tslib](https://www.typescriptlang.org/) | 1.14.1 | 0BSD |

DOMPurify is offered under either the Mozilla Public License 2.0 or the Apache License 2.0; ControlDesk uses it under the Apache License 2.0.

## Electron and Chromium

The packaged app includes the [Electron](https://www.electronjs.org/) runtime (MIT) and the Chromium and Node.js components it is built from, which are under their own open-source licences. The full texts ship with every installed copy of the app, next to the executable, in `LICENSE.electron.txt` and `LICENSES.chromium.html`.

## Regenerating this file

The tables are generated from the dependency tree. After changing production dependencies, regenerate them from `npm ls --omit=dev --all` and each package's `package.json`.
