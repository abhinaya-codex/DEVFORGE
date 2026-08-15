# DEVFORGE

### The Offline Developer Workspace

**Build. Debug. Learn. Analyze. Ship.**

DevForge is a single-page developer workspace that runs entirely in your browser. There's no backend, no database, no API keys, no accounts, and no tracking — clone it, open `index.html`, and everything works.

Created by **Abhinaya Tripathee — CoDeX**
GitHub: [github.com/abhinaya-codex](https://github.com/abhinaya-codex)

---

## Why

Developers reach for a dozen different single-purpose websites during a normal day — a JSON formatter here, a regex tester there, a README generator somewhere else — most of which quietly send your text to a server you don't control. DevForge puts a useful set of those tools behind one coherent interface, and none of them leave your machine.

## Features

**🧰 Toolbox** — JSON formatter/validator/minifier/tree-view/→TypeScript/→CSV, Regex Lab with live highlighting, JWT decoder (decode-only, with an explicit no-verification warning), an Encoding Lab (Base64/URL/HTML entities/Unicode), a UUID v4 generator, a Hash Lab (SHA-256/384/512 via Web Crypto), a Time Lab (Unix ⇄ date, relative time), a Color Lab (HEX/RGB/HSL), a Diff Lab (line + word diff), and a lightweight HTML/CSS/JS Minifier.

**🚀 Build** — a README Architect with templates for web/AI/Python/JS/API/CLI/library projects, a `.gitignore` Generator, a License Generator (MIT / Apache-2.0 / GPL-3.0 / BSD-3-Clause), a Project Structure Generator, an API Playground (test any API you already have access to, with generated cURL/fetch/Python snippets), and an Open-Source Assistant (CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, issue & PR templates).

**🧠 Learn** — interactive Developer Roadmaps across nine tracks with progress saved locally, a rule-based Code Explorer that annotates common code patterns (explicitly *not* AI — it's honest about what it can and can't do), and BugLab: real, executable JavaScript debugging challenges you fix and test in-browser.

**🔍 Analyze** — point the Project Analyzer at a local project folder (read directly via the browser's file APIs — nothing is uploaded) to get a heuristic health score, Code Statistics (lines, language mix, largest files), a Dependency Viewer (`package.json` / `requirements.txt` / `pyproject.toml`), and a Project Health readiness checklist with concrete next steps.

**Also included:** a global command palette (`Ctrl/Cmd+K`), a hidden terminal (press `C`), a theme toggle (press `T`), local-only progress/stats with export & import, and a Konami-code easter egg.

## Installation

No build step, no `npm install`, no dependencies.

```bash
git clone https://github.com/abhinaya-codex/devforge.git
cd devforge
```

Then either:
- **Just open it** — double-click `index.html`. (A few tools that read local project folders need the page served over `http://` or `https://` rather than `file://`, due to normal browser sandboxing — see below.)
- **Or serve it locally** for full functionality:
  ```bash
  python3 -m http.server 8080
  # then visit http://localhost:8080
  ```

## Deploying to GitHub Pages

1. Push this repository to GitHub.
2. In your repo settings, go to **Pages**.
3. Set the source to the `main` branch, root folder.
4. Your workspace will be live at `https://<your-username>.github.io/<repo-name>/`.

## Privacy

> DevForge runs locally in your browser. Your code and any project you analyze are not sent to our server, because there is no server.

No analytics. No tracking. No forced login. The one deliberate exception: the **API Playground**, which — only when you type a URL in and click Send — makes a request from your browser directly to that URL. That's the same thing your browser does visiting any website; DevForge just shows you the equivalent cURL/fetch/Python code alongside it.

## Architecture

Plain HTML/CSS/JS, no framework, no bundler:

```text
devforge/
├── index.html
├── css/style.css
└── js/
    ├── app.js            — boot, theme, session clock
    ├── router.js         — nav structure + module mounting
    ├── storage.js        — localStorage wrapper (export/import)
    ├── utils.js           — shared DOM/formatting helpers
    ├── command-palette.js
    ├── terminal.js
    ├── dashboard.js
    ├── settings.js
    ├── tools/            — JSON, Regex, JWT, Encoding, UUID, Hash, Time, Color, Diff, Minifier
    ├── build/             — README, .gitignore, License, Structure, Open-Source Assistant
    ├── api-playground.js
    ├── learning/          — Roadmaps, Code Explorer, BugLab
    └── analyzer/          — Project Analyzer, Statistics, Dependencies, Health
```

Each module is a self-contained object with `meta` (id/title/icon/group) and a `render(container)` function, registered on `window.DFModules`. Adding a new tool means adding one file and one line in `router.js`.

### A couple of deliberate design calls

- **Project Analyzer uses a folder picker, not a ZIP.** Reading a ZIP client-side needs an unzip implementation, and pulling in a library for that would break the "no unnecessary dependencies" spirit of the project. The browser's directory picker (`<input webkitdirectory>`) reads files directly and keeps everything dependency-free — same local-only guarantee, less code.
- **Data lives in JS, not fetched JSON files.** If you open `index.html` straight from disk (`file://`), `fetch()` of local JSON is blocked by the browser in some setups. Keeping roadmap/challenge data inline in the relevant module avoids that trap entirely.
- **The Code Explorer is honest about being pattern-matching, not understanding.** It says so directly in the UI.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Roadmap

Ideas for future contributions: more BugLab challenges (and Python/Java execution via WASM runtimes), more roadmap tracks, IndexedDB-backed snippet storage, additional minifier passes, and expanded Code Explorer pattern coverage.

## License

MIT — see [LICENSE](LICENSE).

## Creator

**Abhinaya Tripathee — CoDeX**
Developer, student, and creator of DevForge.
GitHub: [github.com/abhinaya-codex](https://github.com/abhinaya-codex)

If DevForge is useful to you, a star is always appreciated. ⭐
