# Security Policy

## Supported versions

ControlDesk is pre-1.0. Only the latest release (currently 0.1.x) receives security fixes; they are made on the `main` branch and published in the next version.

## Reporting a vulnerability

**Please do not open a public issue for security problems.**

Report privately through GitHub: go to the repository's **Security** tab and choose **Report a vulnerability** (private vulnerability reporting).

Include:

- what you found and which part of the app it affects,
- steps to reproduce (a minimal file, note or input is ideal),
- the impact you expect (for example reading or deleting files outside the app).

You can expect an acknowledgement within a few days. Fixes are developed privately and credited to you in the release notes if you want.

## Scope and design

ControlDesk is a desktop app that reads files you register and stores notes locally. Areas of particular interest:

- the Electron IPC bridge (`electron/main.ts`, `electron/preload.ts`),
- rendering of untrusted note or PDF content,
- file and path handling (course folders, notebook assets, import and export),
- the custom `mastersos://` protocol.

The security model is described in [ARCHITECTURE.md](ARCHITECTURE.md#security-model). Regression tests live in `tests/security.test.ts`.
