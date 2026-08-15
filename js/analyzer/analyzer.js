/* DevForge — analyzer/analyzer.js
   Reads a project folder entirely client-side via <input webkitdirectory>.
   Nothing is uploaded anywhere — File objects never leave the browser.
   A folder picker is used instead of ZIP upload so no unzip library is
   needed to stay dependency-free; the effect (local-only analysis) is the same. */
window.DFModules = window.DFModules || {};

const DFAnalyzerCore = (() => {
  let files = []; // { path, size, text|null, ext }
  const TEXT_EXT = new Set(["js","jsx","ts","tsx","py","java","c","cpp","h","hpp","cs","go","rb","php","html","css","scss","md","json","yml","yaml","toml","txt","sh","rs","swift","kt"]);
  const CODE_EXT = new Set(["js","jsx","ts","tsx","py","java","c","cpp","h","hpp","cs","go","rb","php","rs","swift","kt"]);

  async function loadFileList(fileList) {
    files = [];
    const arr = Array.from(fileList);
    for (const f of arr) {
      const path = f.webkitRelativePath || f.name;
      const ext = (path.split(".").pop() || "").toLowerCase();
      let text = null;
      if (TEXT_EXT.has(ext) && f.size < 2_000_000) {
        try { text = await f.text(); } catch { text = null; }
      }
      files.push({ path, size: f.size, ext, text });
    }
    return files;
  }

  function has(pattern) { return files.some(f => pattern.test(f.path)); }
  function find(pattern) { return files.find(f => pattern.test(f.path)); }

  function structureReport() {
    const total = files.length;
    const totalSize = files.reduce((s, f) => s + f.size, 0);
    const byExt = {};
    files.forEach(f => { byExt[f.ext || "(none)"] = (byExt[f.ext || "(none)"] || 0) + 1; });

    const flags = {
      readme: has(/(^|\/)README(\.md)?$/i),
      license: has(/(^|\/)LICENSE(\.[a-z]+)?$/i),
      gitignore: has(/(^|\/)\.gitignore$/i),
      tests: has(/(^|\/)(tests?|__tests__|spec)(\/|$)/i) || has(/\.(test|spec)\.(js|ts|py)$/i),
      ci: has(/\.github\/workflows\//i) || has(/\.gitlab-ci\.ya?ml$/i) || has(/(^|\/)Jenkinsfile$/i),
      packageFile: find(/(^|\/)(package\.json|requirements\.txt|pyproject\.toml|pom\.xml|go\.mod|Cargo\.toml)$/i),
      contributing: has(/(^|\/)CONTRIBUTING\.md$/i),
      envDocs: has(/(^|\/)\.env\.example$/i) || has(/(^|\/)\.env\.sample$/i),
      docsFolder: has(/(^|\/)docs?\//i),
      config: has(/(^|\/)\.eslintrc|(^|\/)tsconfig\.json|(^|\/)\.prettierrc/i),
    };
    return { total, totalSize, byExt, flags };
  }

  function healthScore() {
    const { flags } = structureReport();
    const scores = {
      Documentation: (flags.readme ? 60 : 0) + (flags.docsFolder ? 25 : 0) + (flags.envDocs ? 15 : 0),
      Structure: files.length ? Math.min(100, 40 + (new Set(files.map(f => f.path.split("/")[0])).size >= 3 ? 40 : 20) + (flags.config ? 20 : 0)) : 0,
      Maintainability: (flags.gitignore ? 25 : 0) + (flags.config ? 25 : 0) + (flags.tests ? 30 : 0) + (flags.ci ? 20 : 0),
      "Open Source Readiness": (flags.license ? 40 : 0) + (flags.readme ? 30 : 0) + (flags.contributing ? 30 : 0),
      Testing: flags.tests ? (flags.ci ? 100 : 70) : 0,
    };
    const overall = Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / Object.keys(scores).length);
    return { overall, scores };
  }

  function codeStats() {
    let codeLines = 0, commentLines = 0, blankLines = 0, totalLines = 0;
    const langLines = {};
    const sizes = [];
    files.forEach(f => {
      sizes.push(f);
      if (f.text == null || !CODE_EXT.has(f.ext)) return;
      const lines = f.text.split("\n");
      totalLines += lines.length;
      langLines[f.ext] = (langLines[f.ext] || 0) + lines.length;
      let inBlock = false;
      lines.forEach(line => {
        const t = line.trim();
        if (!t) { blankLines++; return; }
        if (inBlock) { commentLines++; if (t.includes("*/")) inBlock = false; return; }
        if (t.startsWith("/*")) { commentLines++; if (!t.includes("*/")) inBlock = true; return; }
        if (t.startsWith("//") || t.startsWith("#")) { commentLines++; return; }
        codeLines++;
      });
    });
    const largest = [...sizes].sort((a, b) => b.size - a.size).slice(0, 8);
    return { totalLines, codeLines, commentLines, blankLines, langLines, largest };
  }

  function dependencies() {
    const out = [];
    const pkg = find(/(^|\/)package\.json$/i);
    if (pkg?.text) {
      try {
        const j = JSON.parse(pkg.text);
        Object.entries(j.dependencies || {}).forEach(([k, v]) => out.push({ name: k, version: v, category: "dependency" }));
        Object.entries(j.devDependencies || {}).forEach(([k, v]) => out.push({ name: k, version: v, category: "devDependency" }));
      } catch {}
    }
    const req = find(/(^|\/)requirements\.txt$/i);
    if (req?.text) {
      req.text.split("\n").map(l => l.trim()).filter(Boolean).forEach(line => {
        const m = line.match(/^([A-Za-z0-9_.\-]+)\s*([=<>!~]+.*)?$/);
        if (m) out.push({ name: m[1], version: m[2] || "(unpinned)", category: "python" });
      });
    }
    const pyproject = find(/(^|\/)pyproject\.toml$/i);
    if (pyproject?.text) {
      const m = pyproject.text.match(/\[tool\.poetry\.dependencies\]([\s\S]*?)(\n\[|$)/);
      if (m) {
        m[1].split("\n").map(l => l.trim()).filter(l => l.includes("=")).forEach(line => {
          const [name, ver] = line.split("=").map(s => s.trim().replace(/["']/g, ""));
          if (name && name !== "python") out.push({ name, version: ver, category: "python (poetry)" });
        });
      }
    }
    return out;
  }

  function readinessChecklist() {
    const { flags } = structureReport();
    return [
      ["README.md", flags.readme],
      ["LICENSE", flags.license],
      [".gitignore", flags.gitignore],
      ["Documentation folder", flags.docsFolder],
      ["Tests", flags.tests],
      ["CI/CD config", flags.ci],
      [".env.example", flags.envDocs],
      ["CONTRIBUTING.md", flags.contributing],
    ];
  }

  return { loadFileList, structureReport, healthScore, codeStats, dependencies, readinessChecklist, hasFiles: () => files.length > 0 };
})();

function dfAnalyzerUploader(onLoaded) {
  const { el } = DFUtils;
  const input = el("input", { type: "file", webkitdirectory: "", directory: "", multiple: "", style: "display:none" });
  const status = el("div", { class: "toolbar" }, el("span", { class: "tag" }, DFAnalyzerCore.hasFiles() ? "Project loaded" : "No project loaded yet"));
  input.addEventListener("change", async (e) => {
    if (!e.target.files.length) return;
    status.innerHTML = "";
    status.appendChild(el("span", { class: "tag tag--amber" }, "Reading files locally…"));
    await DFAnalyzerCore.loadFileList(e.target.files);
    status.innerHTML = "";
    status.appendChild(el("span", { class: "tag tag--green" }, `Loaded ${e.target.files.length} files — analyzed locally, nothing uploaded`));
    onLoaded();
  });
  const btn = el("button", { class: "btn btn--primary", onclick: () => input.click() }, "Select project folder…");
  return el("div", { class: "panel", style: "margin-bottom:18px" }, [
    el("div", { class: "eyebrow" }, "Load a project"),
    el("p", {}, "DevForge reads your project folder directly in the browser using the File System Access APIs. Files are never uploaded anywhere — there is no server to upload to."),
    el("div", { class: "toolbar" }, [btn, input]),
    status,
  ]);
}

function dfEmptyState(msg) {
  return DFUtils.el("div", { class: "output" }, msg);
}

// ---- Project Analyzer (structure + health score) ----
DFModules["project-analyzer"] = {
  meta: { id: "project-analyzer", title: "Project Analyzer", icon: "◧", group: "Analyze",
    desc: "Drop a project folder and get a heuristic health score — computed entirely in your browser." },
  render(container) {
    const { el } = DFUtils;
    const body = el("div");
    function draw() {
      body.innerHTML = "";
      if (!DFAnalyzerCore.hasFiles()) { body.appendChild(dfEmptyState("Select a project folder above to see its structure and health score.")); return; }
      const { total, totalSize, byExt, flags } = DFAnalyzerCore.structureReport();
      const { overall, scores } = DFAnalyzerCore.healthScore();
      body.append(
        el("div", { class: "grid grid--4" }, [
          el("div", { class: "stat-card" }, [el("div", { class: "stat-card__val" }, String(total)), el("div", { class: "stat-card__label" }, "Files")]),
          el("div", { class: "stat-card" }, [el("div", { class: "stat-card__val" }, DFUtils.formatBytes(totalSize)), el("div", { class: "stat-card__label" }, "Total size")]),
          el("div", { class: "stat-card" }, [el("div", { class: "stat-card__val", style: `color:${overall >= 70 ? "var(--green)" : overall >= 40 ? "var(--amber)" : "var(--red)"}` }, `${overall}/100`), el("div", { class: "stat-card__label" }, "Health score")]),
          el("div", { class: "stat-card" }, [el("div", { class: "stat-card__val" }, String(Object.keys(byExt).length)), el("div", { class: "stat-card__label" }, "File types")]),
        ]),
        el("div", { class: "panel", style: "margin-top:16px" }, [
          el("div", { class: "eyebrow" }, "Category breakdown (heuristic, not a professional audit)"),
          el("div", { class: "grid grid--2" }, Object.entries(scores).map(([k, v]) => el("div", {}, [
            el("div", { class: "toolbar", style: "margin:0 0 4px" }, [el("span", {}, k), el("span", { class: "tag tag--amber", style: "margin-left:auto" }, `${v}%`)]),
            el("div", { class: "progress-track" }, el("div", { class: "progress-fill", style: `width:${v}%` })),
          ]))),
        ]),
      );
    }
    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Analyze / Project Analyzer"),
        el("h2", {}, "Project Analyzer"),
        el("p", {}, "A heuristic health score based on structure signals — README, LICENSE, tests, CI, and more. This is not a professional code audit."),
      ]),
      dfAnalyzerUploader(draw),
      body
    );
    draw();
  }
};

// ---- Code Statistics ----
DFModules["code-statistics"] = {
  meta: { id: "code-statistics", title: "Code Statistics", icon: "▦", group: "Analyze",
    desc: "Lines of code, comments, blanks, language distribution, largest files." },
  render(container) {
    const { el } = DFUtils;
    const body = el("div");
    function draw() {
      body.innerHTML = "";
      if (!DFAnalyzerCore.hasFiles()) { body.appendChild(dfEmptyState("Select a project folder above to see code statistics.")); return; }
      const s = DFAnalyzerCore.codeStats();
      const maxLang = Math.max(1, ...Object.values(s.langLines));
      body.append(
        el("div", { class: "grid grid--4" }, [
          el("div", { class: "stat-card" }, [el("div", { class: "stat-card__val" }, String(s.totalLines)), el("div", { class: "stat-card__label" }, "Total lines")]),
          el("div", { class: "stat-card" }, [el("div", { class: "stat-card__val" }, String(s.codeLines)), el("div", { class: "stat-card__label" }, "Code lines")]),
          el("div", { class: "stat-card" }, [el("div", { class: "stat-card__val" }, String(s.commentLines)), el("div", { class: "stat-card__label" }, "Comment lines")]),
          el("div", { class: "stat-card" }, [el("div", { class: "stat-card__val" }, String(s.blankLines)), el("div", { class: "stat-card__label" }, "Blank lines")]),
        ]),
        el("div", { class: "panel", style: "margin-top:16px" }, [
          el("div", { class: "eyebrow" }, "Language distribution (by lines, text/code files only)"),
          Object.keys(s.langLines).length
            ? el("div", {}, Object.entries(s.langLines).sort((a,b)=>b[1]-a[1]).map(([ext, n]) => el("div", { style: "margin-bottom:8px" }, [
                el("div", { class: "toolbar", style: "margin:0 0 4px" }, [el("span", { class: "tag" }, "." + ext), el("span", { style: "margin-left:auto" }, `${n} lines`)]),
                el("div", { class: "progress-track" }, el("div", { class: "progress-fill", style: `width:${Math.round((n / maxLang) * 100)}%` })),
              ])))
            : dfEmptyState("No recognized source files found."),
        ]),
        el("div", { class: "panel", style: "margin-top:16px" }, [
          el("div", { class: "eyebrow" }, "Largest files"),
          el("div", {}, s.largest.map(f => el("div", { class: "checklist-row" }, [el("span", {}, f.path), el("span", { class: "tag" }, DFUtils.formatBytes(f.size))]))),
        ]),
      );
    }
    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Analyze / Statistics"),
        el("h2", {}, "Code Statistics"),
        el("p", {}, "Line counts, language distribution, and the largest files in your project — computed locally."),
      ]),
      dfAnalyzerUploader(draw),
      body
    );
    draw();
  }
};

// ---- Dependency Viewer ----
DFModules["dependency-viewer"] = {
  meta: { id: "dependency-viewer", title: "Dependency Viewer", icon: "◆", group: "Analyze",
    desc: "Extract dependencies from package.json, requirements.txt, or pyproject.toml." },
  render(container) {
    const { el } = DFUtils;
    const body = el("div");
    function draw() {
      body.innerHTML = "";
      if (!DFAnalyzerCore.hasFiles()) { body.appendChild(dfEmptyState("Select a project folder above to extract dependencies.")); return; }
      const deps = DFAnalyzerCore.dependencies();
      if (!deps.length) { body.appendChild(dfEmptyState("No recognizable dependency files (package.json, requirements.txt, pyproject.toml) were found.")); return; }
      body.appendChild(el("div", { class: "panel" }, [
        el("div", { class: "eyebrow" }, `${deps.length} dependencies found`),
        el("div", {}, deps.map(d => el("div", { class: "checklist-row" }, [
          el("span", {}, d.name),
          el("span", { class: "tag" }, d.version || "—"),
          el("span", { class: "tag tag--violet" }, d.category),
        ]))),
      ]));
    }
    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Analyze / Dependencies"),
        el("h2", {}, "Dependency Viewer"),
        el("p", {}, "Reads package.json, requirements.txt, and pyproject.toml directly — no package-registry API calls."),
      ]),
      dfAnalyzerUploader(draw),
      body
    );
    draw();
  }
};

// ---- Project Health / Readiness checklist ----
DFModules["project-health"] = {
  meta: { id: "project-health", title: "Project Health", icon: "✚", group: "Analyze",
    desc: "A readiness checklist with suggestions for what to add next." },
  render(container) {
    const { el } = DFUtils;
    const body = el("div");
    const SUGGESTIONS = {
      "README.md": "Add a README describing what the project does, how to install it, and how to use it.",
      "LICENSE": "Add a LICENSE file so others know how they're allowed to use your code.",
      ".gitignore": "Add a .gitignore so build artifacts and secrets don't get committed.",
      "Documentation folder": "Consider a docs/ folder for anything beyond a basic README.",
      "Tests": "Add a test suite — even a few tests dramatically increase confidence in changes.",
      "CI/CD config": "Add a CI workflow (e.g. GitHub Actions) to run tests automatically on every push.",
      ".env.example": "Add a .env.example documenting required environment variables without real secrets.",
      "CONTRIBUTING.md": "Add CONTRIBUTING.md so outside contributors know how to get started.",
    };
    function draw() {
      body.innerHTML = "";
      if (!DFAnalyzerCore.hasFiles()) { body.appendChild(dfEmptyState("Select a project folder above to run the readiness check.")); return; }
      const items = DFAnalyzerCore.readinessChecklist();
      const missing = items.filter(([, ok]) => !ok);
      body.append(
        el("div", { class: "panel" }, items.map(([name, ok]) => el("div", { class: "checklist-row" }, [
          el("span", {}, name),
          el("span", { class: `tag ${ok ? "tag--green" : "tag--red"}` }, ok ? "✅" : "❌"),
        ]))),
        el("div", { class: "panel", style: "margin-top:16px" }, [
          el("div", { class: "eyebrow" }, "Suggested next steps"),
          missing.length
            ? el("div", {}, missing.map(([name]) => el("p", {}, `• ${SUGGESTIONS[name] || `Add ${name}.`}`)))
            : el("p", {}, "Nice — every heuristic check on this list passed. That doesn't guarantee production readiness, but the basics are covered."),
        ])
      );
    }
    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Analyze / Project Health"),
        el("h2", {}, "Project Health"),
        el("p", {}, "A quick readiness checklist with concrete next steps."),
      ]),
      dfAnalyzerUploader(draw),
      body
    );
    draw();
  }
};
