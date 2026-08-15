/* DevForge — command-palette.js */
const DFCommandPalette = (() => {
  let selIndex = 0;
  let currentResults = [];

  function open() {
    const cmdk = document.getElementById("cmdk");
    cmdk.hidden = false;
    const input = document.getElementById("cmdk-input");
    input.value = "";
    renderResults("");
    setTimeout(() => input.focus(), 10);
  }
  function close() {
    document.getElementById("cmdk").hidden = true;
  }

  function allEntries() {
    return DFRouter.allModules().map(m => ({ id: m.id, title: m.title, group: m.group, icon: m.icon }));
  }

  function renderResults(query) {
    const resultsEl = document.getElementById("cmdk-results");
    const q = query.trim().toLowerCase();
    const entries = allEntries();
    currentResults = q
      ? entries.filter(e => e.title.toLowerCase().includes(q) || (e.group || "").toLowerCase().includes(q))
      : entries;
    selIndex = 0;
    resultsEl.innerHTML = "";
    if (!currentResults.length) {
      resultsEl.appendChild(DFUtils.el("div", { class: "cmdk__item" }, "No matches."));
      return;
    }
    currentResults.forEach((r, i) => {
      const item = DFUtils.el("div", {
        class: `cmdk__item ${i === selIndex ? "sel" : ""}`,
        onclick: () => { DFRouter.go(r.id); close(); },
      }, [
        DFUtils.el("span", {}, r.icon || "▸"),
        DFUtils.el("span", {}, r.title),
        DFUtils.el("small", {}, r.group || ""),
      ]);
      resultsEl.appendChild(item);
    });
  }

  function move(delta) {
    if (!currentResults.length) return;
    selIndex = (selIndex + delta + currentResults.length) % currentResults.length;
    [...document.querySelectorAll(".cmdk__item")].forEach((el, i) => el.classList.toggle("sel", i === selIndex));
    document.querySelectorAll(".cmdk__item")[selIndex]?.scrollIntoView({ block: "nearest" });
  }

  function select() {
    if (currentResults[selIndex]) { DFRouter.go(currentResults[selIndex].id); close(); }
  }

  function init() {
    document.getElementById("cmdk-trigger").addEventListener("click", open);
    document.getElementById("cmdk-scrim").addEventListener("click", close);
    document.getElementById("cmdk-input").addEventListener("input", (e) => renderResults(e.target.value));
    document.getElementById("cmdk-input").addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter") { e.preventDefault(); select(); }
      else if (e.key === "Escape") { close(); }
    });
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("cmdk").hidden ? open() : close();
      }
    });
  }

  return { init, open, close };
})();
