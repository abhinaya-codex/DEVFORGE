/* DevForge — tools/hash.js */
window.DFModules = window.DFModules || {};

DFModules.hash = {
  meta: { id: "hash", title: "Hash Lab", icon: "#", group: "Toolbox",
    desc: "Generate SHA-256 / SHA-384 / SHA-512 digests using the browser's Web Crypto API." },

  render(container) {
    const { el, copyText, debounce } = DFUtils;
    const algos = ["SHA-256", "SHA-384", "SHA-512"];
    const input = el("textarea", { placeholder: "Type text to hash…", style: "min-height:110px" });
    const results = {};
    const rows = el("div");

    algos.forEach(a => {
      const out = el("div", { class: "output" }, "—");
      results[a] = out;
      rows.appendChild(el("div", { class: "field" }, [
        el("label", {}, [a, el("button", { class: "btn btn--sm btn--ghost", style: "float:right", onclick: () => copyText(out.textContent) }, "Copy")]),
        out,
      ]));
    });

    async function run() {
      const text = input.value;
      if (!text) { algos.forEach(a => results[a].textContent = "—"); return; }
      const enc = new TextEncoder().encode(text);
      for (const algo of algos) {
        try {
          const digest = await crypto.subtle.digest(algo, enc);
          const hex = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
          results[algo].className = "output ok";
          results[algo].textContent = hex;
        } catch (e) {
          results[algo].className = "output error";
          results[algo].textContent = "Unavailable in this browser context (Web Crypto may require HTTPS or localhost).";
        }
      }
      DFStorage.bumpToolCount();
    }

    input.addEventListener("input", debounce(run, 250));

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Toolbox / Hash"),
        el("h2", {}, "Hash Lab"),
        el("p", {}, "Generate cryptographic hashes locally using the Web Crypto API — nothing is transmitted."),
      ]),
      el("div", { class: "panel" }, [
        el("div", { class: "field" }, [el("label", {}, "Input"), input]),
        rows,
      ])
    );
  }
};
