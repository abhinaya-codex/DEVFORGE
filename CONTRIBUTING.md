# Contributing to DevForge

Thanks for considering a contribution! DevForge is intentionally dependency-free and 100% client-side — please keep contributions in that spirit.

## Getting started

1. Fork the repository and clone your fork.
2. Serve it locally: `python3 -m http.server 8080`.
3. Create a branch: `git checkout -b feature/your-feature`.
4. Make your changes.
5. Open a pull request describing what changed and why.

## Ground rules

- No API keys, no backend calls, no analytics, no new runtime dependencies (CDN libraries included) without discussion first.
- Every new tool module should be a self-contained file under `js/tools/`, `js/build/`, `js/learning/`, or `js/analyzer/`, following the `{ meta, render(container) }` shape used by existing modules — then registered in `js/router.js`.
- If a feature can't work without a server or an API key, it should be redesigned to work locally, or left out.
- Be honest in the UI about limitations (see the Code Explorer and BugLab modules for the tone to match).

## Reporting bugs

Open an issue with steps to reproduce, your browser/version, and what you expected to happen instead.

## Code style

Vanilla JS, no build step. Match the style already in the file you're editing — small `DFModules.<id>` objects, helpers from `DFUtils`, persistence through `DFStorage`.
