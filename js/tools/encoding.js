/* DevForge — tools/encoding.js */
window.DFModules = window.DFModules || {};

DFModules.encoding = {
  meta: { id: "encoding", title: "Encoding Lab", icon: "⇄", group: "Toolbox",
    desc: "Base64, URL, HTML entity, and Unicode conversions — all client-side." },

  render(container) {
    const { el, copyText, debounce } = DFUtils;

    const converters = {
      base64: {
        label: "Base64",
        encode: s => btoa(unescape(encodeURIComponent(s))),
        decode: s => { try { return decodeURIComponent(escape(atob(s))); } catch { throw new Error("Not valid Base64"); } },
      },
      url: {
        label: "URL",
        encode: s => encodeURIComponent(s),
        decode: s => decodeURIComponent(s),
      },
      html: {
        label: "HTML entities",
        encode: s => s.replace(/[\u00A0-\u9999<>&'"]/g, c => `&#${c.charCodeAt(0)};`),
        decode: s => { const t = document.createElement("textarea"); t.innerHTML = s; return t.value; },
      },
      unicode: {
        label: "Unicode escapes",
        encode: s => [...s].map(c => c.codePointAt(0) > 127 ? "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0") : c).join(""),
        decode: s => s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))),
      },
    };

    let mode = "base64";
    const input = el("textarea", { placeholder: "Type or paste text…", style: "min-height:130px" });
    const output = el("div", { class: "output" }, "—");

    const tabRow = el("div", { class: "toolbar" });
    function buildTabs() {
      tabRow.innerHTML = "";
      Object.entries(converters).forEach(([key, c]) => {
        tabRow.appendChild(el("button", {
          class: `btn btn--sm ${mode === key ? "btn--primary" : ""}`,
          onclick: () => { mode = key; buildTabs(); run(); },
        }, c.label));
      });
    }

    function run(direction) {
      const c = converters[mode];
      const val = input.value;
      if (!val) { output.textContent = "—"; return; }
      try {
        const result = direction === "decode" ? c.decode(val) : c.encode(val);
        output.className = "output ok";
        output.textContent = result;
        DFStorage.bumpToolCount();
      } catch (e) {
        output.className = "output error";
        output.textContent = e.message;
      }
    }

    buildTabs();
    input.addEventListener("input", DFUtils.debounce(() => run("encode"), 200));

    const actionRow = el("div", { class: "toolbar" }, [
      el("button", { class: "btn btn--primary", onclick: () => run("encode") }, "Encode →"),
      el("button", { class: "btn", onclick: () => run("decode") }, "← Decode"),
      el("button", { class: "btn btn--ghost", onclick: () => copyText(output.textContent) }, "Copy result"),
    ]);

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Toolbox / Encoding"),
        el("h2", {}, "Encoding Lab"),
        el("p", {}, "Convert text between Base64, URL encoding, HTML entities, and Unicode escapes."),
      ]),
      el("div", { class: "panel" }, [
        el("div", { class: "field" }, [el("label", {}, "Format"), tabRow]),
        el("div", { class: "field" }, [el("label", {}, "Input"), input]),
        actionRow,
        el("div", { class: "field" }, [el("label", {}, "Output"), output]),
      ])
    );
  }
};
