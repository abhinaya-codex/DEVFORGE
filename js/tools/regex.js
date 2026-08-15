/* DevForge — tools/regex.js */
window.DFModules = window.DFModules || {};

const REGEX_PRESETS = [
  { name: "Email", pattern: "[\\w.+-]+@[\\w-]+\\.[\\w.-]+", flags: "g" },
  { name: "URL", pattern: "https?:\\/\\/[^\\s]+", flags: "g" },
  { name: "IPv4 address", pattern: "\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b", flags: "g" },
  { name: "Hex color", pattern: "#(?:[0-9a-fA-F]{3}){1,2}\\b", flags: "g" },
  { name: "Whitespace runs", pattern: "\\s{2,}", flags: "g" },
  { name: "Digits only", pattern: "\\d+", flags: "g" },
];

const REGEX_TOKEN_GLOSSARY = [
  ["\\d", "any digit (0–9)"], ["\\w", "word character (letters, digits, _)"],
  ["\\s", "whitespace"], [".", "any character except newline"],
  ["*", "0 or more of the previous token"], ["+", "1 or more of the previous token"],
  ["?", "0 or 1 of the previous token — or 'lazy' modifier"], ["^", "start of string/line"],
  ["$", "end of string/line"], ["[...]", "character class"], ["(...)", "capture group"],
  ["(?:...)", "non-capturing group"], ["|", "alternation (or)"], ["{n,m}", "between n and m repetitions"],
];

DFModules.regex = {
  meta: { id: "regex", title: "Regex Lab", icon: ".*", group: "Toolbox",
    desc: "Test regular expressions against sample text with live match highlighting." },

  render(container) {
    const { el, escapeHtml, debounce } = DFUtils;

    const patternInput = el("input", { type: "text", id: "re-pattern", placeholder: "e.g. \\b\\w+@\\w+\\.\\w+\\b" });
    const flagsInput = el("input", { type: "text", id: "re-flags", value: "g", style: "max-width:90px" });
    const testText = el("textarea", { id: "re-text", placeholder: "Paste text to test against…", style: "min-height:160px" });
    const highlighted = el("div", { class: "output", id: "re-highlighted" }, "Matches will be highlighted here.");
    const groupsOut = el("div", { class: "output", id: "re-groups" }, "Capture groups will appear here.");
    const matchCount = el("span", { class: "tag tag--amber" }, "0 matches");

    function run() {
      const pattern = patternInput.value;
      const flags = flagsInput.value.replace(/[^gimsuy]/g, "");
      const text = testText.value;
      highlighted.classList.remove("error");
      if (!pattern) { highlighted.textContent = "Enter a pattern to begin."; groupsOut.textContent = ""; matchCount.textContent = "0 matches"; return; }
      let re;
      try { re = new RegExp(pattern, flags.includes("g") ? flags : flags + "g"); }
      catch (e) { highlighted.classList.add("error"); highlighted.textContent = "Invalid regex: " + e.message; groupsOut.textContent = ""; return; }

      let lastIndex = 0, html = "", count = 0, groupBlocks = [];
      let m;
      re.lastIndex = 0;
      while ((m = re.exec(text)) !== null) {
        count++;
        html += escapeHtml(text.slice(lastIndex, m.index));
        html += `<mark class="tag tag--amber" style="padding:1px 3px;border-radius:3px;">${escapeHtml(m[0] || "")}</mark>`;
        lastIndex = m.index + (m[0]?.length || 0);
        if (m.length > 1) {
          groupBlocks.push(`Match ${count}: ` + m.slice(1).map((g, i) => `$${i + 1}=${g === undefined ? "∅" : JSON.stringify(g)}`).join(", "));
        }
        if (m[0] === "") re.lastIndex++; // avoid infinite loop on zero-length match
        if (count > 5000) break;
      }
      html += escapeHtml(text.slice(lastIndex));
      highlighted.innerHTML = html || "<span style='color:var(--text-faint)'>No text.</span>";
      groupsOut.textContent = groupBlocks.length ? groupBlocks.join("\n") : "No capture groups in this pattern (or no matches).";
      matchCount.textContent = `${count} match${count === 1 ? "" : "es"}`;
      DFStorage.bumpToolCount();
    }

    const presetsRow = el("div", { class: "toolbar" },
      REGEX_PRESETS.map(p => el("button", { class: "btn btn--sm", onclick: () => { patternInput.value = p.pattern; flagsInput.value = p.flags; run(); } }, p.name))
    );

    const glossary = el("div", { class: "panel" }, [
      el("div", { class: "eyebrow" }, "Quick token reference"),
      el("div", { class: "grid grid--2" }, REGEX_TOKEN_GLOSSARY.map(([tok, desc]) =>
        el("div", { style: "display:flex;gap:8px;font-size:.82rem;" }, [
          el("code", { class: "tag", style: "min-width:64px;text-align:center" }, tok),
          el("span", { style: "color:var(--text-dim)" }, desc),
        ])
      )),
    ]);

    [patternInput, flagsInput, testText].forEach(i => i.addEventListener("input", debounce(run, 200)));

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Toolbox / Regex"),
        el("h2", {}, "Regex Lab"),
        el("p", {}, "Build and test regular expressions with live highlighting and capture-group inspection."),
      ]),
      el("div", { class: "panel" }, [
        el("div", { class: "field-row" }, [
          el("div", { class: "field", style: "flex:3" }, [el("label", {}, "Pattern"), patternInput]),
          el("div", { class: "field", style: "flex:1" }, [el("label", {}, "Flags"), flagsInput]),
        ]),
        el("div", { class: "field" }, [el("label", {}, "Common patterns"), presetsRow]),
        el("div", { class: "field" }, [el("label", {}, "Test text"), testText]),
        el("div", { class: "toolbar" }, [matchCount]),
        el("div", { class: "field" }, [el("label", {}, "Highlighted matches"), highlighted]),
        el("div", { class: "field" }, [el("label", {}, "Capture groups"), groupsOut]),
      ]),
      glossary
    );
  }
};
