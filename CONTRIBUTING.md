# Contributing to ControlDesk

Thanks for your interest in ControlDesk! It is a local-first Linux desktop workspace for Control Systems Engineering students. Bug reports, ideas and pull requests are all welcome.

## Ground rules

- **Local-first and private.** ControlDesk works fully offline and sends no telemetry. Changes must not add network calls or cloud dependencies for core features.
- **User files are the source of truth.** The app indexes and annotates files in place; it must never modify or move a user's original files.
- **Data safety first.** Anything that writes to the database or disk needs validation and a test.

## Getting started

Requirements: Linux, Node.js 22+, npm, and build tools for native modules (`build-essential`, `python3`).

```bash
git clone https://github.com/MHussainR/Control_App.git
cd Control_App
npm install
npm run electron:dev
```

See [DEVELOPMENT.md](DEVELOPMENT.md) for the workflow and [ARCHITECTURE.md](ARCHITECTURE.md) for how the main process, IPC bridge and UI fit together.

## Branches and workflow

| Branch | Purpose |
|--------|---------|
| `main` | Always releasable. Protected: changes arrive only through a pull request from `dev` (or a hotfix). Releases are tagged here. |
| `dev` | Integration branch. Protected: all feature work is merged here through pull requests. |
| `feature/<short-name>` | A new feature. Branch from `dev`, open the PR back into `dev`. |
| `fix/<short-name>` | A bug fix. Branch from `dev`, PR into `dev`. |
| `docs/…`, `chore/…`, `test/…` | Documentation, tooling and test-only changes, same flow as above. |
| `hotfix/<short-name>` | An urgent fix for released code. Branch from `main`, PR into `main`, then merge `main` back into `dev`. |

Day to day:

```bash
git switch dev
git pull
git switch -c feature/transfer-function-editor
# ... commit your work ...
git push -u origin feature/transfer-function-editor
# open a pull request into dev
```

Rules of thumb:

- Never commit directly to `main` or `dev`.
- Keep branches short-lived and focused on one change; update from `dev` before you open the PR (`git merge dev`).
- Squash-merge feature and fix PRs into `dev` to keep history readable.
- To release, open a pull request from `dev` into `main` and use a **merge commit** (not squash) so `dev` and `main` share history. Then tag `main` (`git tag vX.Y.Z`, `git push origin vX.Y.Z`); the Release workflow builds the installers and prepares a draft release. The tag must match the version in `package.json`.

Protection rules are described in [.github/rulesets/README.md](.github/rulesets/README.md).

## Before you open a pull request

Run all of these; CI runs them too:

```bash
npm run typecheck
npm test
npm run build
```

`npm test` rebuilds `better-sqlite3` for Node, runs the suite, then rebuilds it for Electron again.

## Pull requests

1. Target the `dev` branch (see above).
2. Open an issue first for larger changes so we can agree on the approach.
3. Keep each PR focused on one change.
4. Add or update tests, especially for validation, file handling and anything security-related (`tests/security.test.ts`).
5. Use conventional commit prefixes:

   ```
   feat: add course management
   fix: handle missing files on rescan
   test: add search service tests
   docs: update architecture
   ```

6. Fill in the pull request template.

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
