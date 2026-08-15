/* DevForge — learning/explorer.js
   Rule-based (regex/pattern) code annotator. This is NOT an AI and does not
   truly parse an AST — it recognizes common surface patterns line-by-line.
   It will miss or misread unusual code; that limitation is stated in the UI. */
window.DFModules = window.DFModules || {};

const EXPLORER_RULES = {
  JavaScript: [
    [/^\s*(import|export)\b/, "Import/export", "Brings in or exposes code from another module."],
    [/^\s*(const|let|var)\s+\w+/, "Variable declaration", "Creates a named binding to a value."],
    [/^\s*(async\s+)?function\b|=>\s*{?/, "Function", "Defines a reusable block of behavior."],
    [/^\s*class\s+\w+/, "Class", "Defines a blueprint for objects with shared behavior."],
    [/^\s*for\s*\(|^\s*while\s*\(/, "Loop", "Repeats a block of code while a condition holds."],
    [/^\s*if\s*\(|^\s*else\b/, "Conditional", "Branches execution based on a condition."],
    [/\[\s*.*\]/, "Array literal", "An ordered, indexable collection of values."],
    [/\{\s*[\w"'-]+\s*:/, "Object literal", "A collection of key/value pairs."],
  ],
  Python: [
    [/^\s*(import|from)\b/, "Import", "Brings in code from another module."],
    [/^\s*\w+\s*=/, "Variable assignment", "Binds a name to a value."],
    [/^\s*def\s+\w+/, "Function definition", "Defines a reusable block of behavior."],
    [/^\s*class\s+\w+/, "Class", "Defines a blueprint for objects with shared behavior."],
    [/^\s*for\s+\w+\s+in\b|^\s*while\b/, "Loop", "Repeats a block of code."],
    [/^\s*if\s|^\s*elif\s|^\s*else:/, "Conditional", "Branches execution based on a condition."],
    [/\[\s*.*\]/, "List literal", "An ordered, indexable collection of values."],
    [/\{\s*[\w"']+\s*:/, "Dict literal", "A collection of key/value pairs."],
  ],
  "C++": [
    [/^\s*#include\b/, "Include directive", "Brings in a header file."],
    [/^\s*(int|float|double|char|bool|auto|std::\w+)\s+\w+\s*=/, "Variable declaration", "Declares a typed variable."],
    [/^\s*\w[\w:<>]*\s+\w+\s*\([^;]*\)\s*\{/, "Function definition", "Defines a reusable block of behavior."],
    [/^\s*class\s+\w+|^\s*struct\s+\w+/, "Class/struct", "Defines a type with data and behavior."],
    [/^\s*for\s*\(|^\s*while\s*\(/, "Loop", "Repeats a block of code."],
    [/^\s*if\s*\(|^\s*else\b/, "Conditional", "Branches execution based on a condition."],
  ],
  Java: [
    [/^\s*import\b/, "Import", "Brings in a class from another package."],
    [/^\s*(public|private|protected)?\s*(static\s+)?\w+\s+\w+\s*=/, "Field/variable", "Declares a typed variable."],
    [/^\s*(public|private|protected)?\s*(static\s+)?\w+\s+\w+\s*\([^;]*\)\s*\{?/, "Method definition", "Defines a reusable block of behavior."],
    [/^\s*(public\s+)?class\s+\w+/, "Class", "Defines a blueprint for objects."],
    [/^\s*for\s*\(|^\s*while\s*\(/, "Loop", "Repeats a block of code."],
    [/^\s*if\s*\(|^\s*else\b/, "Conditional", "Branches execution based on a condition."],
  ],
};

DFModules.explorer = {
  meta: { id: "explorer", title: "Code Explorer", icon: "◫", group: "Learn",
    desc: "A rule-based (not AI) explainer that annotates common code patterns line by line." },

  render(container) {
    const { el, escapeHtml, debounce } = DFUtils;
    const langSelect = el("select", {}, Object.keys(EXPLORER_RULES).map(l => el("option", { value: l }, l)));
    const input = el("textarea", { placeholder: "Paste code to explore…", style: "min-height:220px" });
    const output = el("div", { class: "output" }, "—");

    function run() {
      const rules = EXPLORER_RULES[langSelect.value];
      const lines = input.value.split("\n");
      if (!input.value.trim()) { output.textContent = "—"; return; }
      const html = lines.map(line => {
        if (!line.trim()) return "";
        for (const [re, label, desc] of rules) {
          if (re.test(line)) {
            return `<div style="margin-bottom:8px;"><span class="tag tag--violet">${label}</span> <code>${escapeHtml(line.trim())}</code><br><span style="color:var(--text-faint);font-family:var(--font-body);font-size:.8rem;">${desc}</span></div>`;
          }
        }
        return `<div style="margin-bottom:8px;"><code>${escapeHtml(line.trim())}</code></div>`;
      }).join("");
      output.className = "output ok";
      output.innerHTML = html;
      DFStorage.bumpToolCount();
    }

    input.addEventListener("input", debounce(run, 250));
    langSelect.addEventListener("change", run);

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Learn / Code Explorer"),
        el("h2", {}, "Code Explorer"),
        el("p", {}, "Paste code and get line-by-line pattern recognition — variables, functions, loops, conditionals, and more."),
      ]),
      el("div", { class: "output error", style: "margin-bottom:16px" }, "⚠ This is pattern matching, not real understanding. It recognizes common shapes of code line by line — it does not parse an AST, doesn't understand context across lines, and will mislabel or skip unusual code. Treat it as a learning aid, not a source of truth."),
      el("div", { class: "panel" }, [
        el("div", { class: "field" }, [el("label", {}, "Language"), langSelect]),
        el("div", { class: "field" }, [el("label", {}, "Code"), input]),
        el("div", { class: "field" }, [el("label", {}, "Annotated"), output]),
      ])
    );
  }
};
