/* DevForge — router.js
   Defines the nav structure and mounts modules from DFModules into #main. */

const DF_NAV = [
  { label: "TOOLBOX", icon: "🧰", items: ["json", "regex", "jwt", "encoding", "uuid", "hash", "time", "color", "diff", "minifier"] },
  { label: "BUILD", icon: "🚀", items: ["readme", "gitignore", "license", "structure", "api-playground", "oss"] },
  { label: "LEARN", icon: "🧠", items: ["roadmaps", "explorer", "buglab"] },
  { label: "ANALYZE", icon: "🔍", items: ["project-analyzer", "code-statistics", "dependency-viewer", "project-health"] },
];

const DFRouter = (() => {
  let activeId = "dashboard";
  let suppressNextHashRender = false;

  function allModules() {
    const out = [];
    DF_NAV.forEach(group => group.items.forEach(id => {
      if (DFModules[id]) out.push({ ...DFModules[id].meta, group: group.label });
    }));
    return out;
  }

  function buildSidebar() {
    const nav = document.getElementById("sidebar-nav");
    nav.innerHTML = "";

    nav.appendChild(navItem("dashboard", "⌂", "Dashboard"));

    DF_NAV.forEach(group => {
      const groupEl = DFUtils.el("div", { class: "nav-group" }, [
        DFUtils.el("div", { class: "nav-group__label" }, `${group.icon} ${group.label}`),
      ]);
      group.items.forEach(id => {
        const mod = DFModules[id];
        if (!mod) return;
        groupEl.appendChild(navItem(id, mod.meta.icon, mod.meta.title));
      });
      nav.appendChild(groupEl);
    });

    const settingsGroup = DFUtils.el("div", { class: "nav-group" }, [
      DFUtils.el("div", { class: "nav-group__label" }, "⚙ SETTINGS"),
      navItem("settings", "⚙", "Settings"),
    ]);
    nav.appendChild(settingsGroup);
  }

  function navItem(id, icon, title) {
    return DFUtils.el("button", {
      class: `nav-item ${activeId === id ? "active" : ""}`,
      "data-nav-id": id,
      onclick: () => go(id),
    }, [DFUtils.el("span", { class: "nav-item__icon" }, icon), DFUtils.el("span", {}, title)]);
  }

  function buildBottomNav() {
    const nav = document.getElementById("bottom-nav");
    nav.innerHTML = "";
    const PRIMARY = [
      ["dashboard", "⌂", "Home"],
      ["json", "🧰", "Tools"],
      ["readme", "🚀", "Build"],
      ["roadmaps", "🧠", "Learn"],
      ["project-analyzer", "🔍", "Analyze"],
    ];
    PRIMARY.forEach(([id, icon, label]) => {
      nav.appendChild(DFUtils.el("button", {
        class: activeId === id || (id !== "dashboard" && isInSameGroupAsActive(id)) ? "active" : "",
        onclick: () => go(id),
      }, [DFUtils.el("span", {}, icon), DFUtils.el("span", {}, label)]));
    });
  }

  function isInSameGroupAsActive(navId) {
    const groupOf = (id) => DF_NAV.find(g => g.items.includes(id))?.label;
    return groupOf(navId) && groupOf(navId) === groupOf(activeId);
  }

  function buildDrawer() {
    const panel = document.getElementById("drawer-panel");
    panel.innerHTML = "";
    const brand = DFUtils.el("div", { class: "sidebar__brand" }, [
      DFUtils.el("span", { class: "brand-mark" }, "⌂"), DFUtils.el("span", { class: "brand-name" }, "DEVFORGE"),
    ]);
    panel.appendChild(brand);
    const nav = DFUtils.el("div");
    nav.appendChild(navItem("dashboard", "⌂", "Dashboard"));
    DF_NAV.forEach(group => {
      const groupEl = DFUtils.el("div", { class: "nav-group" }, [DFUtils.el("div", { class: "nav-group__label" }, `${group.icon} ${group.label}`)]);
      group.items.forEach(id => { if (DFModules[id]) groupEl.appendChild(navItem(id, DFModules[id].meta.icon, DFModules[id].meta.title)); });
      nav.appendChild(groupEl);
    });
    nav.appendChild(DFUtils.el("div", { class: "nav-group" }, [DFUtils.el("div", { class: "nav-group__label" }, "⚙ SETTINGS"), navItem("settings", "⚙", "Settings")]));
    panel.appendChild(nav);
  }

  function go(id) {
    if (!DFModules[id]) { console.warn("Unknown module:", id); id = "dashboard"; }
    activeId = id;
    const nextHash = id === "dashboard" ? "" : id;
    if (location.hash.replace("#", "") !== nextHash) {
      // Changing location.hash fires a "hashchange" event asynchronously, which would
      // otherwise trigger a second, redundant render() right after this one — skip that.
      suppressNextHashRender = true;
      location.hash = nextHash;
    }
    render();
    document.getElementById("drawer").hidden = true;
    document.getElementById("main").focus();
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  function render() {
    const main = document.getElementById("main");
    main.innerHTML = "";
    const mod = DFModules[activeId];
    if (!mod) return;
    try {
      mod.render(main);
    } catch (e) {
      console.error(e);
      main.appendChild(DFUtils.el("div", { class: "output error" }, "This module hit an error: " + e.message));
      DFUtils.toast && DFUtils.toast("A module failed to render — see console for details.");
    }
    try {
      if (activeId !== "dashboard" && activeId !== "settings") {
        DFStorage.pushRecent({ id: activeId, title: mod.meta.title, icon: mod.meta.icon });
      }
    } catch (e) { console.error("pushRecent failed:", e); }

    // Sidebar/bottom-nav/drawer are cosmetic — a failure in one must never strand
    // the module content that already rendered above.
    try { buildSidebar(); } catch (e) { console.error("buildSidebar failed:", e); }
    try { buildBottomNav(); } catch (e) { console.error("buildBottomNav failed:", e); }
    try { buildDrawer(); } catch (e) { console.error("buildDrawer failed:", e); }
  }

  function initFromHash() {
    if (suppressNextHashRender) { suppressNextHashRender = false; return false; }
    const id = location.hash.replace("#", "") || "dashboard";
    activeId = DFModules[id] ? id : "dashboard";
    return true;
  }

  return { go, render, buildSidebar, buildBottomNav, buildDrawer, initFromHash, allModules, get activeId() { return activeId; } };
})();
