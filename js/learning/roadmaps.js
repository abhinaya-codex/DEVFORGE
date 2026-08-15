/* DevForge — learning/roadmaps.js */
window.DFModules = window.DFModules || {};

const ROADMAPS = {
  "Web Developer": {
    Learn: ["HTML semantics & accessibility", "CSS layout (flexbox, grid)", "JavaScript fundamentals", "The DOM & events", "HTTP basics"],
    Practice: ["Build a static multi-page site", "Make a form with validation", "Fetch and render JSON data", "Debug with browser devtools"],
    Build: ["Personal portfolio site", "A small interactive app (todo list, calculator)", "A responsive layout from a design"],
    Advance: ["Web performance basics", "Accessibility auditing", "Build tooling (bundlers)", "Version control workflows"],
  },
  "Frontend Developer": {
    Learn: ["Modern CSS (grid, custom properties)", "JavaScript ES6+", "Component-based UI concepts", "State management basics", "Browser rendering pipeline"],
    Practice: ["Build reusable components", "Consume a REST API", "Handle loading/error/empty states", "Write component tests"],
    Build: ["A component library", "A dashboard UI with real data", "A responsive design system"],
    Advance: ["Performance profiling", "Accessibility (ARIA, focus management)", "Animation & micro-interactions", "Framework internals (virtual DOM, reactivity)"],
  },
  "Backend Developer": {
    Learn: ["HTTP & REST principles", "A server-side language (Node/Python/Java/etc.)", "Databases (SQL basics)", "Authentication concepts"],
    Practice: ["Build a CRUD API", "Add input validation & error handling", "Write integration tests", "Add logging"],
    Build: ["A REST API with a real database", "An authenticated multi-user backend", "A background job / queue system"],
    Advance: ["Caching strategies", "Rate limiting & security hardening", "Database indexing & query optimization", "Observability (metrics, tracing)"],
  },
  "Python Developer": {
    Learn: ["Python syntax & data structures", "Functions, modules, packages", "Virtual environments", "File I/O & exceptions"],
    Practice: ["Write small scripts to automate tasks", "Use pip and requirements.txt", "Write unit tests with pytest", "Read and fix a stack trace"],
    Build: ["A CLI tool", "A small web app (Flask/FastAPI)", "A data-processing script with pandas"],
    Advance: ["Type hints & static analysis", "Packaging & publishing to PyPI", "Async I/O basics", "Profiling & performance tuning"],
  },
  "JavaScript Developer": {
    Learn: ["Variables, scope, closures", "Prototypes & classes", "Async JS (promises, async/await)", "Modules (ESM/CommonJS)"],
    Practice: ["Implement common array/object utilities from scratch", "Handle async errors properly", "Debounce/throttle a function", "Write tests with a test runner"],
    Build: ["A small npm package", "An app using fetch + async rendering", "A Node.js CLI script"],
    Advance: ["Event loop internals", "Memory leaks & performance", "Bundlers & tree-shaking", "TypeScript migration"],
  },
  "C++ Developer": {
    Learn: ["Syntax, types, pointers & references", "Memory management (stack vs heap)", "Standard Template Library", "Compilation & build basics"],
    Practice: ["Implement a data structure (linked list, stack)", "Use RAII for resource management", "Debug with a debugger (gdb/lldb)", "Write a Makefile or CMake config"],
    Build: ["A command-line utility", "A small game or simulation", "A library with unit tests"],
    Advance: ["Move semantics & smart pointers", "Multithreading basics", "Profiling & optimization", "Undefined behavior & sanitizers"],
  },
  "Full Stack Developer": {
    Learn: ["Frontend fundamentals (HTML/CSS/JS)", "Backend fundamentals (API + database)", "How the browser and server talk (HTTP, cookies, sessions)"],
    Practice: ["Connect a frontend to your own API", "Handle authentication end-to-end", "Deploy a frontend and backend separately"],
    Build: ["A full CRUD app with auth", "A real-time feature (websockets/polling)", "A project with CI running tests"],
    Advance: ["System design basics", "Scaling considerations", "Security across the stack", "Monitoring & incident basics"],
  },
  "AI/ML Beginner": {
    Learn: ["Python for data (numpy, pandas)", "Basic statistics & linear algebra intuition", "Supervised vs unsupervised learning", "Train/test splits & overfitting"],
    Practice: ["Clean and explore a real dataset", "Train a simple classifier", "Evaluate with the right metrics", "Visualize results"],
    Build: ["An end-to-end notebook: data → model → evaluation", "A simple prediction demo"],
    Advance: ["Feature engineering", "Model comparison & tuning", "Understanding bias/variance tradeoffs", "Responsible AI considerations"],
  },
  "DevOps Beginner": {
    Learn: ["Linux command line basics", "Git & branching workflows", "What CI/CD does and why", "Containers (concept level)"],
    Practice: ["Write a CI pipeline that runs tests", "Containerize a small app", "Write a deploy script", "Read and interpret logs"],
    Build: ["A repo with automated tests + lint on every PR", "A containerized app with a documented run command"],
    Advance: ["Infrastructure as code concepts", "Monitoring & alerting basics", "Zero-downtime deploy strategies", "Secrets management"],
  },
};

DFModules.roadmaps = {
  meta: { id: "roadmaps", title: "Developer Roadmaps", icon: "▲", group: "Learn",
    desc: "Interactive learning paths. Your progress is saved locally — no account needed." },

  render(container) {
    const { el } = DFUtils;
    let current = Object.keys(ROADMAPS)[0];
    const progress = DFStorage.get("roadmap_progress", {});

    const tabRow = el("div", { class: "toolbar" });
    const body = el("div");
    const progressLabel = el("div", { class: "toolbar" });
    const progressBar = el("div", { class: "progress-track" }, el("div", { class: "progress-fill", id: "rm-fill" }));

    function key(roadmap, stage, topic) { return `${roadmap}::${stage}::${topic}`; }

    function computeProgress(roadmap) {
      const stages = ROADMAPS[roadmap];
      const all = Object.values(stages).flat();
      const done = all.filter(t => progress[key(roadmap, findStage(roadmap, t), t)]);
      return { done: done.length, total: all.length };
    }
    function findStage(roadmap, topic) {
      for (const [stage, topics] of Object.entries(ROADMAPS[roadmap])) if (topics.includes(topic)) return stage;
    }

    function buildTabs() {
      tabRow.innerHTML = "";
      Object.keys(ROADMAPS).forEach(name => {
        tabRow.appendChild(el("button", {
          class: `btn btn--sm ${current === name ? "btn--primary" : ""}`,
          onclick: () => { current = name; renderAll(); },
        }, name));
      });
    }

    function renderAll() {
      buildTabs();
      body.innerHTML = "";
      Object.entries(ROADMAPS[current]).forEach(([stage, topics]) => {
        const stageEl = el("div", { class: "roadmap-stage" }, [
          el("h3", {}, stage),
        ]);
        topics.forEach(topic => {
          const k = key(current, stage, topic);
          const done = !!progress[k];
          const cb = el("input", { type: "checkbox" });
          cb.checked = done;
          cb.addEventListener("change", () => {
            progress[k] = cb.checked;
            DFStorage.set("roadmap_progress", progress);
            renderProgress();
            row.classList.toggle("done", cb.checked);
          });
          const row = el("div", { class: `topic-row ${done ? "done" : ""}` }, [cb, el("span", { class: "topic-name" }, topic)]);
          stageEl.appendChild(row);
        });
        body.appendChild(stageEl);
      });
      renderProgress();
    }

    function renderProgress() {
      const { done, total } = computeProgress(current);
      const pct = total ? Math.round((done / total) * 100) : 0;
      progressLabel.innerHTML = "";
      progressLabel.append(
        el("span", { class: "tag tag--amber" }, `${current}`),
        el("span", { class: "tag" }, `${done}/${total} topics · ${pct}%`)
      );
      document.getElementById("rm-fill")?.style && (document.getElementById("rm-fill").style.width = pct + "%");
    }

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Learn / Roadmaps"),
        el("h2", {}, "Developer Roadmaps"),
        el("p", {}, "Pick a path, check off topics as you go. Your progress lives only in this browser."),
      ]),
      el("div", { class: "panel" }, [
        el("div", { class: "field" }, [el("label", {}, "Roadmap"), tabRow]),
        progressLabel,
        progressBar,
        el("div", { style: "margin-top:18px" }, body),
      ])
    );
    renderAll();
  }
};
