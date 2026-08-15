/* DevForge — app.js
   Boots the shell: theme, session clock, drawer, and hands off to the router. */

const DFApp = (() => {
  const sessionStart = Date.now();

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    document.getElementById("theme-icon").textContent = theme === "dark" ? "◐" : "◑";
    DFStorage.set("theme", theme);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme");
    setTheme(current === "dark" ? "light" : "dark");
  }

  function initTheme() {
    const saved = DFStorage.get("theme", null);
    const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    setTheme(saved || (prefersLight ? "light" : "dark"));
  }

  function tickClock() {
    const elapsed = Date.now() - sessionStart;
    const h = String(Math.floor(elapsed / 3600000)).padStart(2, "0");
    const m = String(Math.floor((elapsed % 3600000) / 60000)).padStart(2, "0");
    const s = String(Math.floor((elapsed % 60000) / 1000)).padStart(2, "0");
    document.getElementById("session-clock").textContent = `${h}:${m}:${s}`;
    document.getElementById("status-tools").textContent = `${DFStorage.get("tool_run_count", 0)} tools run`;
  }

  function initDrawer() {
    const drawer = document.getElementById("drawer");
    document.getElementById("drawer-toggle").addEventListener("click", () => {
      drawer.hidden = false;
      document.getElementById("drawer-toggle").setAttribute("aria-expanded", "true");
    });
    document.getElementById("drawer-scrim").addEventListener("click", () => {
      drawer.hidden = true;
      document.getElementById("drawer-toggle").setAttribute("aria-expanded", "false");
    });
  }

  function initThemeButton() {
    document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
  }

  function boot() {
    // Registered first so even a failure during the rest of boot() is visible,
    // instead of only in the console — especially useful when opening index.html
    // directly via file:// where devtools may not already be open.
    window.addEventListener("error", (e) => {
      console.error(e.error || e.message);
      DFUtils.toast("Something went wrong: " + (e.message || "unknown error") + " — check the console (F12) for details.", 4000);
    });
    window.addEventListener("unhandledrejection", (e) => {
      console.error(e.reason);
      DFUtils.toast("Something went wrong: " + (e.reason?.message || e.reason || "unknown error"), 4000);
    });

    try {
      initTheme();
      initThemeButton();
      initDrawer();
      DFCommandPalette.init();
      DFTerminal.init();

      DFRouter.initFromHash();
      DFRouter.render();

      window.addEventListener("hashchange", () => {
        if (DFRouter.initFromHash()) DFRouter.render();
      });

      tickClock();
      setInterval(tickClock, 1000);
    } finally {
      // However boot() goes, the boot overlay must never be left blocking the page.
      setTimeout(() => document.getElementById("boot").classList.add("hide"), 500);
    }
  }

  return { setTheme, toggleTheme, boot };
})();

document.addEventListener("DOMContentLoaded", DFApp.boot);
