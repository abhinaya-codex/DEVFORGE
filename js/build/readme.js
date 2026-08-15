/* DevForge — build/readme.js */
window.DFModules = window.DFModules || {};

const README_TEMPLATES = {
  web: { badge: "Web Application", installHint: "npm install\nnpm run dev", usageHint: "Open http://localhost:3000 in your browser." },
  ai: { badge: "AI Project", installHint: "pip install -r requirements.txt", usageHint: "python main.py --input your-data.json" },
  python: { badge: "Python Project", installHint: "pip install -r requirements.txt", usageHint: "python main.py" },
  javascript: { badge: "JavaScript Project", installHint: "npm install", usageHint: "npm start" },
  api: { badge: "API", installHint: "npm install\nnpm run start", usageHint: "curl http://localhost:PORT/api/v1/resource" },
  cli: { badge: "CLI Tool", installHint: "npm install -g your-package", usageHint: "your-cli --help" },
  library: { badge: "Open-Source Library", installHint: "npm install your-library", usageHint: "import { thing } from 'your-library';" },
};

DFModules.readme = {
  meta: { id: "readme", title: "README Architect", icon: "▤", group: "Build",
    desc: "Generate a polished README.md from a short form — nothing leaves your browser." },

  render(container) {
    const { el, copyText, downloadText, debounce } = DFUtils;

    const f = {
      type: el("select", {}, Object.entries(README_TEMPLATES).map(([k, v]) => el("option", { value: k }, v.badge))),
      name: el("input", { type: "text", placeholder: "DevForge" }),
      desc: el("textarea", { placeholder: "A short, punchy description of the project.", style: "min-height:70px" }),
      features: el("textarea", { placeholder: "One feature per line", style: "min-height:90px" }),
      install: el("textarea", { placeholder: "Install commands", style: "min-height:70px" }),
      usage: el("textarea", { placeholder: "Usage example", style: "min-height:70px" }),
      tech: el("input", { type: "text", placeholder: "HTML, CSS, JavaScript" }),
      screenshots: el("input", { type: "text", placeholder: "path/to/screenshot.png (optional)" }),
      author: el("input", { type: "text", placeholder: "Your name" }),
      license: el("select", {}, ["MIT", "Apache-2.0", "GPL-3.0", "BSD-3-Clause", "None"].map(l => el("option", { value: l }, l))),
    };

    const output = el("div", { class: "output" }, "");

    function build() {
      const t = README_TEMPLATES[f.type.value];
      const name = f.name.value.trim() || "Project Name";
      const install = f.install.value.trim() || t.installHint;
      const usage = f.usage.value.trim() || t.usageHint;
      const features = f.features.value.split("\n").map(s => s.trim()).filter(Boolean);
      const tech = f.tech.value.split(",").map(s => s.trim()).filter(Boolean);

      let md = `# ${name}\n\n`;
      md += `${f.desc.value.trim() || "_A short description of what this project does and why it exists._"}\n\n`;
      md += `\`${t.badge}\`\n\n`;

      if (f.screenshots.value.trim()) md += `![screenshot](${f.screenshots.value.trim()})\n\n`;

      if (features.length) {
        md += `## Features\n\n`;
        features.forEach(feat => md += `- ${feat}\n`);
        md += `\n`;
      }

      md += `## Installation\n\n\`\`\`bash\n${install}\n\`\`\`\n\n`;
      md += `## Usage\n\n\`\`\`bash\n${usage}\n\`\`\`\n\n`;

      if (tech.length) {
        md += `## Built with\n\n`;
        tech.forEach(tItem => md += `- ${tItem}\n`);
        md += `\n`;
      }

      md += `## License\n\n`;
      md += f.license.value === "None" ? `This project does not currently specify a license.\n\n` : `Distributed under the ${f.license.value} License. See \`LICENSE\` for details.\n\n`;

      md += `## Author\n\n${f.author.value.trim() || "Your Name"}\n`;

      output.className = "output ok";
      output.textContent = md;
      DFStorage.bumpToolCount();
      return md;
    }

    Object.values(f).forEach(input => input.addEventListener("input", debounce(build, 200)));

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Build / README"),
        el("h2", {}, "README Architect"),
        el("p", {}, "Fill in the basics and get a clean, ready-to-commit README.md."),
      ]),
      el("div", { class: "grid grid--2" }, [
        el("div", { class: "panel" }, [
          el("div", { class: "field" }, [el("label", {}, "Project type"), f.type]),
          el("div", { class: "field" }, [el("label", {}, "Project name"), f.name]),
          el("div", { class: "field" }, [el("label", {}, "Description"), f.desc]),
          el("div", { class: "field" }, [el("label", {}, "Features (one per line)"), f.features]),
          el("div", { class: "field" }, [el("label", {}, "Install instructions"), f.install]),
          el("div", { class: "field" }, [el("label", {}, "Usage example"), f.usage]),
          el("div", { class: "field" }, [el("label", {}, "Technologies (comma-separated)"), f.tech]),
          el("div", { class: "field" }, [el("label", {}, "Screenshot path (optional)"), f.screenshots]),
          el("div", { class: "field-row" }, [
            el("div", { class: "field" }, [el("label", {}, "Author"), f.author]),
            el("div", { class: "field" }, [el("label", {}, "License"), f.license]),
          ]),
        ]),
        el("div", { class: "panel" }, [
          el("div", { class: "toolbar" }, [
            el("button", { class: "btn btn--primary", onclick: build }, "Generate"),
            el("button", { class: "btn btn--ghost", onclick: () => copyText(output.textContent) }, "Copy Markdown"),
            el("button", { class: "btn btn--ghost", onclick: () => downloadText("README.md", output.textContent, "text/markdown") }, "Download README.md"),
          ]),
          el("div", { class: "field" }, [el("label", {}, "Preview (Markdown source)"), output]),
        ]),
      ])
    );
    build();
  }
};
