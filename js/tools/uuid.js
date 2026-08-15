/* DevForge — tools/uuid.js */
window.DFModules = window.DFModules || {};

DFModules.uuid = {
  meta: { id: "uuid", title: "UUID Generator", icon: "◈", group: "Toolbox",
    desc: "Generate RFC 4122 version 4 UUIDs using the browser's crypto API." },

  render(container) {
    const { el, copyText, downloadText } = DFUtils;

    function genUUID() {
      if (crypto.randomUUID) return crypto.randomUUID();
      // fallback
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
        const r = (crypto.getRandomValues(new Uint8Array(1))[0]) % 16;
        const v = c === "x" ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    }

    const countInput = el("input", { type: "number", value: "1", min: "1", max: "500", style: "max-width:100px" });
    const output = el("div", { class: "output" }, "Click generate to create UUIDs.");
    let current = [];

    function run() {
      const n = Math.min(500, Math.max(1, parseInt(countInput.value, 10) || 1));
      current = Array.from({ length: n }, genUUID);
      output.className = "output ok";
      output.textContent = current.join("\n");
      DFStorage.bumpToolCount();
    }

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Toolbox / UUID"),
        el("h2", {}, "UUID Generator"),
        el("p", {}, "Generate one or many UUID v4 values locally using the Web Crypto API."),
      ]),
      el("div", { class: "panel" }, [
        el("div", { class: "field-row" }, [
          el("div", { class: "field" }, [el("label", {}, "How many?"), countInput]),
        ]),
        el("div", { class: "toolbar" }, [
          el("button", { class: "btn btn--primary", onclick: run }, "Generate"),
          el("button", { class: "btn btn--ghost", onclick: () => copyText(current.join("\n")) }, "Copy all"),
          el("button", { class: "btn btn--ghost", onclick: () => downloadText("uuids.txt", current.join("\n")) }, "Download"),
        ]),
        el("div", { class: "field" }, [el("label", {}, "Result"), output]),
      ])
    );
    run();
  }
};
