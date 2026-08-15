/* DevForge — tools/minifier.js
   Lightweight, regex-based minifiers. Intentionally conservative —
   aggressive JS minification (renaming, dead-code elimination) needs a
   real parser, which is out of scope for a dependency-free tool. */
window.DFModules = window.DFModules || {};

function dfMinifyCSS(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s*([{}:;,])\s*/g, "$1")
    .replace(/;}/g, "}")
    .replace(/\n+/g, "")
    .trim();
}
function dfMinifyHTML(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .trim();
}
function dfMinifyJS(js) {
  // Conservative: strip full-line // comments and /* */ blocks (best-effort,
  // does not understand strings/regex fully — see warning in UI), collapse blank lines.
  return js
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .map(l => l.replace(/(^|[^:])\/\/.*$/, "$1"))
    .map(l => l.trim())
    .filter(Boolean)
    .join("\n");
}

DFModules.minifier = {
  meta: { id: "minifier", title: "Minifier", icon: "▤", group: "Toolbox",
    desc: "Lightweight client-side HTML, CSS, and JS minification." },

  render(container) {
    const { el, copyText, downloadText, debounce } = DFUtils;
    let mode = "css";
    const input = el("textarea", { placeholder: "Paste code…", style: "min-height:200px" });
    const output = el("div", { class: "output" }, "—");
    const tabs = el("div", { class: "toolbar" });
    const modes = { css: dfMinifyCSS, html: dfMinifyHTML, js: dfMinifyJS };

    function buildTabs() {
      tabs.innerHTML = "";
      Object.keys(modes).forEach(k => tabs.appendChild(el("button", {
        class: `btn btn--sm ${mode === k ? "btn--primary" : ""}`, onclick: () => { mode = k; buildTabs(); run(); },
      }, k.toUpperCase())));
    }

    function run() {
      const val = input.value;
      if (!val.trim()) { output.textContent = "—"; return; }
      const before = new Blob([val]).size;
      const result = modes[mode](val);
      const after = new Blob([result]).size;
      output.className = "output ok";
      output.textContent = result;
      output.title = `${before} → ${after} bytes`;
      DFStorage.bumpToolCount();
      sizeTag.textContent = `${DFUtils.formatBytes(before)} → ${DFUtils.formatBytes(after)} (${before ? Math.round(100 - (after / before) * 100) : 0}% smaller)`;
    }

    const sizeTag = el("span", { class: "tag tag--green" }, "");
    input.addEventListener("input", debounce(run, 300));
    buildTabs();

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Toolbox / Minifier"),
        el("h2", {}, "Minifier"),
        el("p", {}, "Shrink HTML, CSS, or JavaScript locally. This is a lightweight, regex-based minifier — for JavaScript in particular, aggressive minification can occasionally alter unusual code (e.g. code that relies on ASI or comment-like strings). Review the output before shipping it."),
      ]),
      el("div", { class: "panel" }, [
        el("div", { class: "field" }, [el("label", {}, "Language"), tabs]),
        el("div", { class: "field" }, [el("label", {}, "Input"), input]),
        el("div", { class: "toolbar" }, [
          el("button", { class: "btn btn--ghost", onclick: () => copyText(output.textContent) }, "Copy"),
          el("button", { class: "btn btn--ghost", onclick: () => downloadText(`minified.${mode}`, output.textContent) }, "Download"),
          sizeTag,
        ]),
        el("div", { class: "field" }, [el("label", {}, "Output"), output]),
      ])
    );
  }
};
