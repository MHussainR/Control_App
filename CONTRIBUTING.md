# Contributing to ControlDesk

Thanks for your interest in ControlDesk! It is a local-first Linux desktop workspace for Control Systems Engineering students. Bug reports, ideas and pull requests are all welcome.

## Ground rules

- **Local-first and private.** ControlDesk works fully offline and sends no telemetry. Changes must not add network calls or cloud dependencies for core features.
- **User files are the source of truth.** The app indexes and annotates files in place; it must never modify or move a user's original files.
- **Data safety first.** Anything that writes to the database or disk needs validation and a test.

## Getting started

Requirements: Linux, Node.js 20+, npm, and build tools for native modules (`build-essential`, `python3`).

```bash
git clone https://github.com/MHussainR/Control_App.git
cd Control_App
npm install
npm run electron:dev
```

See [DEVELOPMENT.md](DEVELOPMENT.md) for the workflow and [ARCHITECTURE.md](ARCHITECTURE.md) for how the main process, IPC bridge and UI fit together.

## Before you open a pull request

Run all of these; CI runs them too:

```bash
npm run typecheck
npm test
npm run build
```

`npm test` rebuilds `better-sqlite3` for Node, runs the suite, then rebuilds it for Electron again.

## Pull requests

1. Open an issue first for larger changes so we can agree on the approach.
2. Keep each PR focused on one change.
3. Add or update tests, especially for validation, file handling and anything security-related (`tests/security.test.ts`).
4. Use conventional commit prefixes:

   ```
   feat: add course management
   fix: handle missing files on rescan
   test: add search service tests
   docs: update architecture
   ```

5. Fill in the pull request template.

## Adding a feature

1. Define types in `shared/types.ts`.
2. Add repository methods if persistence is needed (new migrations go in `electron/infrastructure/database/migrations/` and are never edited once released).
3. Create the service in `electron/application/`.
4. Add the IPC channel in `shared/ipc.ts`, the handler in `electron/main.ts`, and expose it in `electron/preload.ts`.
5. Build the UI in `src/ui/`.
6. Add tests in `tests/`.

## Security

Never put secrets or personal data in code, tests or issues. Report vulnerabilities privately; see [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
