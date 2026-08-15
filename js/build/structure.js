/* DevForge — build/structure.js */
window.DFModules = window.DFModules || {};

const PROJECT_STRUCTURES = {
  React: {
    tree: `src/\n├── components/\n├── pages/\n├── hooks/\n├── utils/\n├── services/\n└── assets/`,
    notes: {
      "components/": "Reusable UI pieces — buttons, cards, layout fragments.",
      "pages/": "Top-level route views composed from components.",
      "hooks/": "Custom React hooks (useX) for shared stateful logic.",
      "utils/": "Pure helper functions with no framework dependencies.",
      "services/": "API calls and external integrations.",
      "assets/": "Images, fonts, and static files.",
    },
  },
  "Node.js API": {
    tree: `src/\n├── routes/\n├── controllers/\n├── models/\n├── middleware/\n├── services/\n└── config/`,
    notes: {
      "routes/": "Express/Fastify route definitions, grouped by resource.",
      "controllers/": "Request handlers — parse input, call services, shape responses.",
      "models/": "Data models / schema definitions.",
      "middleware/": "Auth, logging, error handling.",
      "services/": "Business logic decoupled from HTTP.",
      "config/": "Environment and app configuration.",
    },
  },
  "Python package": {
    tree: `your_package/\n├── __init__.py\n├── core.py\n├── cli.py\ntests/\n├── test_core.py\npyproject.toml`,
    notes: {
      "your_package/": "Installable package source.",
      "core.py": "Main logic module.",
      "cli.py": "Command-line entry point, if applicable.",
      "tests/": "Unit tests, mirroring the package layout.",
      "pyproject.toml": "Build system and dependency metadata.",
    },
  },
  "CLI tool": {
    tree: `bin/\n├── cli.js\nsrc/\n├── commands/\n├── lib/\npackage.json`,
    notes: {
      "bin/cli.js": "Executable entry point referenced in package.json's bin field.",
      "commands/": "One file per subcommand.",
      "lib/": "Shared logic used across commands.",
    },
  },
  "Full-stack monorepo": {
    tree: `apps/\n├── web/\n├── api/\npackages/\n├── ui/\n├── config/\npackage.json`,
    notes: {
      "apps/web/": "Frontend application.",
      "apps/api/": "Backend service.",
      "packages/ui/": "Shared component library.",
      "packages/config/": "Shared lint/build configuration.",
    },
  },
};

DFModules.structure = {
  meta: { id: "structure", title: "Project Structure Generator", icon: "▥", group: "Build",
    desc: "Scaffold a sensible directory layout for common project types." },

  render(container) {
    const { el, copyText, downloadText } = DFUtils;
    const select = el("select", {}, Object.keys(PROJECT_STRUCTURES).map(k => el("option", { value: k }, k)));
    const treeOut = el("div", { class: "output" });
    const notesOut = el("div");

    function build() {
      const s = PROJECT_STRUCTURES[select.value];
      treeOut.className = "output ok";
      treeOut.textContent = s.tree;
      notesOut.innerHTML = "";
      Object.entries(s.notes).forEach(([path, desc]) => {
        notesOut.appendChild(el("div", { class: "checklist-row" }, [
          el("span", { class: "tag tag--violet" }, path),
          el("span", { style: "color:var(--text-dim);font-family:var(--font-body);flex:1;text-align:right" }, desc),
        ]));
      });
      DFStorage.bumpToolCount();
    }
    select.addEventListener("change", build);

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Build / Structure"),
        el("h2", {}, "Project Structure Generator"),
        el("p", {}, "Pick a project type to get a sensible starting directory layout, with notes on what belongs where."),
      ]),
      el("div", { class: "panel" }, [
        el("div", { class: "field" }, [el("label", {}, "Project type"), select]),
        el("div", { class: "toolbar" }, [
          el("button", { class: "btn btn--ghost", onclick: () => copyText(treeOut.textContent) }, "Copy tree"),
          el("button", { class: "btn btn--ghost", onclick: () => downloadText("structure.txt", treeOut.textContent) }, "Download"),
        ]),
        el("div", { class: "field" }, [el("label", {}, "Tree"), treeOut]),
        el("div", { class: "field" }, [el("label", {}, "What goes where"), notesOut]),
      ])
    );
    build();
  }
};
