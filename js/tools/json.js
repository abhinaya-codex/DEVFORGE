/* DevForge — tools/json.js */
window.DFModules = window.DFModules || {};

DFModules.json = {
  meta: { id: "json", title: "JSON Formatter", icon: "{ }", group: "Toolbox",
    desc: "Format, validate, minify, and explore JSON entirely in your browser." },

  render(container) {
    const { el, escapeHtml, copyText, downloadText, debounce } = DFUtils;

    const input = el("textarea", { id: "json-in", placeholder: '{"paste":"your JSON here"}' });
    const output = el("div", { class: "output", id: "json-out" }, "Output will appear here.");
    const stats = el("div", { class: "toolbar" });

    function jsonToTS(obj, name = "Root") {
      const seen = {};
      function typeOf(v) {
        if (v === null) return "null";
        if (Array.isArray(v)) {
          if (v.length === 0) return "any[]";
          return `${typeOf(v[0])}[]`;
        }
        if (typeof v === "object") return buildInterface(v, name);
        return typeof v;
      }
      function buildInterface(o, nm) {
        const iName = nm.charAt(0).toUpperCase() + nm.slice(1);
        if (seen[iName]) return iName;
        seen[iName] = true;
        let body = `interface ${iName} {\n`;
        for (const k of Object.keys(o)) {
          body += `  ${k}: ${typeOf(o[k]) === "object" ? buildInterface(o[k], k) : typeOf(o[k])};\n`;
        }
        body += `}`;
        extra.push(body);
        return iName;
      }
      const extra = [];
      const rootType = typeOf(obj);
      if (typeof obj !== "object" || obj === null) return `type ${name} = ${rootType};`;
      return extra.reverse().join("\n\n");
    }

    function flattenForCSV(data) {
      if (!Array.isArray(data)) throw new Error("CSV export needs a JSON array of flat objects.");
      const cols = [...new Set(data.flatMap(row => Object.keys(row || {})))];
      const lines = [cols.join(",")];
      data.forEach(row => {
        lines.push(cols.map(c => {
          const v = row?.[c];
          const s = v === undefined || v === null ? "" : String(v).replace(/"/g, '""');
          return /[",\n]/.test(s) ? `"${s}"` : s;
        }).join(","));
      });
      return lines.join("\n");
    }

    function renderTree(value, depth = 0) {
      const pad = "  ".repeat(depth);
      if (value === null) return `<span class="tag">null</span>`;
      if (Array.isArray(value)) {
        if (!value.length) return "[]";
        return "[\n" + value.map(v => pad + "  " + renderTree(v, depth + 1)).join(",\n") + "\n" + pad + "]";
      }
      if (typeof value === "object") {
        const keys = Object.keys(value);
        if (!keys.length) return "{}";
        return "{\n" + keys.map(k =>
          `${pad}  <span class="tag tag--violet">${escapeHtml(k)}</span>: ${renderTree(value[k], depth + 1)}`
        ).join(",\n") + "\n" + pad + "}";
      }
      if (typeof value === "string") return `<span class="tag tag--green">"${escapeHtml(value)}"</span>`;
      return `<span class="tag tag--amber">${escapeHtml(String(value))}</span>`;
    }

    let lastParsed = null;

    function run(mode) {
      const raw = input.value.trim();
      if (!raw) { output.className = "output"; output.textContent = "Paste some JSON to get started."; return; }
      try {
        const parsed = JSON.parse(raw);
        lastParsed = parsed;
        output.classList.remove("error"); output.classList.add("ok");

        if (mode === "format") { output.innerHTML = ""; output.textContent = JSON.stringify(parsed, null, 2); }
        else if (mode === "minify") { output.innerHTML = ""; output.textContent = JSON.stringify(parsed); }
        else if (mode === "tree") { output.innerHTML = renderTree(parsed); }
        else if (mode === "ts") { output.innerHTML = ""; output.textContent = jsonToTS(parsed, "Root") || "type Root = " + typeof parsed + ";"; }
        else if (mode === "csv") {
          try { output.innerHTML = ""; output.textContent = flattenForCSV(parsed); }
          catch (e) { output.classList.add("error"); output.textContent = e.message; }
        }
        stats.textContent = "";
        const size = new Blob([raw]).size;
        stats.appendChild(el("span", { class: "tag" }, `${DFUtils.formatBytes(size)} input`));
        DFStorage.bumpToolCount();
      } catch (e) {
        lastParsed = null;
        output.className = "output error";
        output.textContent = "Invalid JSON: " + e.message;
      }
    }

    const btns = el("div", { class: "toolbar" }, [
      el("button", { class: "btn btn--primary", onclick: () => run("format") }, "Format"),
      el("button", { class: "btn", onclick: () => run("minify") }, "Minify"),
      el("button", { class: "btn", onclick: () => run("tree") }, "Tree View"),
      el("button", { class: "btn", onclick: () => run("ts") }, "→ TypeScript"),
      el("button", { class: "btn", onclick: () => run("csv") }, "→ CSV"),
      el("button", { class: "btn btn--ghost", onclick: () => copyText(output.textContent || output.innerText) }, "Copy"),
      el("button", { class: "btn btn--ghost", onclick: () => downloadText("output.json", output.textContent || output.innerText) }, "Download"),
    ]);

    input.addEventListener("input", debounce(() => run("format"), 500));

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Toolbox / JSON"),
        el("h2" ), 
        el("p", {}, "Format, validate, minify and explore JSON — plus quick conversion to TypeScript interfaces or CSV. Nothing leaves your browser."),
      ]),
      el("div", { class: "panel" }, [
        el("div", { class: "field" }, [el("label", {}, "Input"), input]),
        btns,
        stats,
        el("div", { class: "field" }, [el("label", {}, "Output"), output]),
      ])
    );
    container.querySelector("h2").textContent = "JSON Formatter";
  }
};
