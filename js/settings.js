/* DevForge — settings.js */
window.DFModules = window.DFModules || {};

DFModules.settings = {
  meta: { id: "settings", title: "Settings", icon: "⚙", group: "Settings", desc: "Theme, local data, and privacy." },

  render(container) {
    const { el, downloadText, toast } = DFUtils;

    const importFile = el("input", { type: "file", accept: "application/json", style: "display:none" });
    importFile.addEventListener("change", async () => {
      const f = importFile.files[0];
      if (!f) return;
      try {
        const text = await f.text();
        const n = DFStorage.importAll(text);
        toast(`Imported ${n} setting(s). Reloading…`);
        setTimeout(() => location.reload(), 900);
      } catch (e) {
        toast("Import failed: " + e.message);
      }
    });

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Settings"),
        el("h2", {}, "Settings"),
        el("p", {}, "Everything here is stored only on this device."),
      ]),

      el("div", { class: "panel", style: "margin-bottom:16px" }, [
        el("h3", {}, "Appearance"),
        el("div", { class: "toolbar" }, [
          el("button", { class: "btn", onclick: () => DFApp.setTheme("dark") }, "Dark"),
          el("button", { class: "btn", onclick: () => DFApp.setTheme("light") }, "Light"),
        ]),
      ]),

      el("div", { class: "panel", style: "margin-bottom:16px" }, [
        el("h3", {}, "Your local data"),
        el("p", {}, "Roadmap progress, BugLab stats, recent tools, and preferences are stored in this browser's localStorage. Export a backup, or move it to another browser."),
        el("div", { class: "toolbar" }, [
          el("button", { class: "btn btn--primary", onclick: () => downloadText("devforge-backup.json", DFStorage.exportAll(), "application/json") }, "Export data"),
          el("button", { class: "btn", onclick: () => importFile.click() }, "Import data"),
          importFile,
          el("button", { class: "btn btn--ghost", onclick: () => {
            if (confirm("Clear all locally saved DevForge data (progress, stats, recents, preferences)? This can't be undone.")) {
              DFStorage.allKeys().forEach(k => localStorage.removeItem(k));
              toast("Local data cleared. Reloading…");
              setTimeout(() => location.reload(), 700);
            }
          } }, "Clear all local data"),
        ]),
      ]),

      el("div", { class: "panel" }, [
        el("h3", {}, "Privacy"),
        el("p", {}, "DevForge runs locally in your browser. Your code and any project you analyze are not sent to a server, because there is no server. No analytics, no tracking, no accounts."),
        el("p", {}, "The one exception is the API Playground, which — only when you explicitly use it — sends requests to whatever URL you type in, directly from your browser to that API."),
      ])
    );
  }
};
