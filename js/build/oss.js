/* DevForge — build/oss.js */
window.DFModules = window.DFModules || {};

function ossTemplates(projectName, email) {
  const name = projectName || "this project";
  const contact = email || "the maintainers (open an issue if no other contact is listed)";
  return {
    "CONTRIBUTING.md": `# Contributing to ${name}

Thanks for considering a contribution! Here's how to get started.

## Getting started

1. Fork the repository and clone your fork.
2. Create a branch: \`git checkout -b feature/your-feature\`.
3. Make your changes, with tests where practical.
4. Commit with a clear message and open a pull request.

## Pull requests

- Keep PRs focused on a single change.
- Describe what changed and why in the PR description.
- Link any related issues.

## Reporting bugs

Open an issue using the bug report template and include steps to reproduce.

## Code style

Match the existing style in the file you're editing. If a linter or formatter is configured, run it before committing.`,

    "CODE_OF_CONDUCT.md": `# Code of Conduct

## Our pledge

We as contributors and maintainers pledge to make participation in ${name} a harassment-free experience for everyone, regardless of age, body size, disability, ethnicity, gender identity and expression, level of experience, nationality, personal appearance, race, religion, or sexual identity and orientation.

## Our standards

Examples of behavior that contributes to a positive environment:
- Using welcoming and inclusive language
- Being respectful of differing viewpoints
- Gracefully accepting constructive criticism

Examples of unacceptable behavior:
- Harassment, insults, or derogatory comments
- Publishing others' private information without permission

## Enforcement

Instances of unacceptable behavior may be reported to ${contact}. All complaints will be reviewed and investigated.

Adapted from the Contributor Covenant, version 2.1.`,

    "SECURITY.md": `# Security Policy

## Reporting a vulnerability

If you discover a security vulnerability in ${name}, please report it privately rather than opening a public issue.

Contact: ${contact}

Please include:
- A description of the vulnerability
- Steps to reproduce
- The potential impact

We'll acknowledge your report and aim to keep you updated as we investigate and fix the issue.

## Supported versions

Document which versions currently receive security updates here.`,

    "ISSUE_TEMPLATE/bug_report.md": `---
name: Bug report
about: Report something that isn't working as expected
---

**Describe the bug**
A clear description of what the bug is.

**To reproduce**
Steps to reproduce the behavior.

**Expected behavior**
What you expected to happen.

**Environment**
- OS:
- Browser/version:
- ${name} version:

**Additional context**
Anything else relevant (screenshots, logs).`,

    "ISSUE_TEMPLATE/feature_request.md": `---
name: Feature request
about: Suggest an idea for ${name}
---

**Is your feature request related to a problem?**
A clear description of the problem.

**Describe the solution you'd like**
What you want to happen.

**Describe alternatives you've considered**
Any alternative solutions or features.

**Additional context**
Anything else relevant.`,

    "PULL_REQUEST_TEMPLATE.md": `## What this changes

Briefly describe the change.

## Why

What problem does this solve?

## Checklist

- [ ] I've tested this change locally
- [ ] I've updated documentation where relevant
- [ ] This PR is focused on a single concern`,
  };
}

DFModules.oss = {
  meta: { id: "oss", title: "Open-Source Assistant", icon: "⚑", group: "Build",
    desc: "Generate CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, and issue/PR templates." },

  render(container) {
    const { el, copyText, downloadText, debounce } = DFUtils;
    const nameInput = el("input", { type: "text", placeholder: "Project name" });
    const emailInput = el("input", { type: "text", placeholder: "Contact email or URL (optional)" });
    const fileList = el("div", { class: "toolbar" });
    const output = el("div", { class: "output" });
    let templates = {};
    let active = "CONTRIBUTING.md";

    function buildTabs() {
      fileList.innerHTML = "";
      Object.keys(templates).forEach(name => {
        fileList.appendChild(el("button", {
          class: `btn btn--sm ${active === name ? "btn--primary" : ""}`,
          onclick: () => { active = name; render(); },
        }, name.split("/").pop()));
      });
    }

    function render() {
      templates = ossTemplates(nameInput.value.trim(), emailInput.value.trim());
      buildTabs();
      output.className = "output ok";
      output.textContent = templates[active];
      DFStorage.bumpToolCount();
    }

    [nameInput, emailInput].forEach(i => i.addEventListener("input", debounce(render, 200)));

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Build / Open Source"),
        el("h2", {}, "Open-Source Assistant"),
        el("p", {}, "Generate the community-health files an open-source repo typically wants — all filled in locally."),
      ]),
      el("div", { class: "panel" }, [
        el("div", { class: "field-row" }, [
          el("div", { class: "field" }, [el("label", {}, "Project name"), nameInput]),
          el("div", { class: "field" }, [el("label", {}, "Contact (for security reports)"), emailInput]),
        ]),
        el("div", { class: "field" }, [el("label", {}, "File"), fileList]),
        el("div", { class: "toolbar" }, [
          el("button", { class: "btn btn--ghost", onclick: () => copyText(output.textContent) }, "Copy"),
          el("button", { class: "btn btn--ghost", onclick: () => downloadText(active.split("/").pop(), output.textContent) }, "Download"),
        ]),
        el("div", { class: "field" }, [el("label", {}, "Preview"), output]),
      ])
    );
    render();
  }
};
