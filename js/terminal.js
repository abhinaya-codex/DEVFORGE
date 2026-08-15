/* DevForge — terminal.js */
const DFTerminal = (() => {
  let open = false;
  const VERSION = "1.0.0";

  function line(text, cls = "") {
    const body = document.getElementById("term-body");
    const l = DFUtils.el("div", { class: `l ${cls}` }, text);
    body.appendChild(l);
    body.scrollTop = body.scrollHeight;
  }

  const COMMANDS = {
    help: () => {
      line("Available commands:");
      Object.keys(COMMANDS).forEach(c => line("  " + c));
    },
    about: () => {
      line("DEVFORGE — the offline developer workspace.");
      line("Created by Abhinaya Tripathee — CoDeX.");
      line("100% client-side. No API keys, no backend, no tracking.");
    },
    tools: () => line("Toolbox: JSON · Regex · JWT · Encoding · UUID · Hash · Time · Color · Diff · Minifier"),
    learn: () => { line("Opening Learning Center…"); DFRouter.go("roadmaps"); },
    projects: () => { line("Opening Build Lab…"); DFRouter.go("readme"); },
    analyze: () => { line("Opening Project Analyzer…"); DFRouter.go("project-analyzer"); },
    github: () => {
      line("Opening CoDeX GitHub...", "ok");
      window.open("https://github.com/abhinaya-codex", "_blank", "noopener");
    },
    clear: () => { document.getElementById("term-body").innerHTML = ""; },
    theme: () => { DFApp.toggleTheme(); line("Theme toggled.", "ok"); },
    version: () => line(`devforge v${VERSION}`),
    konami: () => line("You already know the sequence, don't you? ↑↑↓↓←→←→BA"),
    whoami: () => line("A developer, probably debugging something at an odd hour."),
    sudo: () => line("Nice try. DevForge has no server to escalate privileges on — that's the whole point."),
  };

  function run(raw) {
    const cmd = raw.trim().toLowerCase();
    line("devforge> " + raw, "cmd");
    if (!cmd) return;
    if (COMMANDS[cmd]) COMMANDS[cmd]();
    else line(`Unknown command: "${cmd}". Type "help" for a list.`);
  }

  function toggle(forceOpen) {
    open = forceOpen !== undefined ? forceOpen : !open;
    document.getElementById("term").hidden = !open;
    if (open) {
      setTimeout(() => document.getElementById("term-input").focus(), 10);
      if (!document.getElementById("term-body").childElementCount) {
        line("DevForge terminal — type 'help' to get started.");
      }
    }
  }

  // Konami code easter egg
  const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let konamiProgress = 0;

  function init() {
    document.getElementById("term-close").addEventListener("click", () => toggle(false));
    document.getElementById("term-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const val = e.target.value;
        e.target.value = "";
        run(val);
      } else if (e.key === "Escape") {
        toggle(false);
      }
    });
    document.addEventListener("keydown", (e) => {
      const tag = (e.target.tagName || "").toLowerCase();
      const typing = tag === "input" || tag === "textarea";

      if (!typing && e.key.toLowerCase() === "c" && !e.ctrlKey && !e.metaKey) {
        toggle();
      }
      if (!typing && e.key.toLowerCase() === "t" && !e.ctrlKey && !e.metaKey) {
        DFApp.toggleTheme();
      }

      const expectedKey = KONAMI[konamiProgress];
      const gotKey = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (gotKey === expectedKey) {
        konamiProgress++;
        if (konamiProgress === KONAMI.length) {
          konamiProgress = 0;
          document.body.style.animation = "none";
          void document.body.offsetWidth;
          DFUtils.toast("⭐ Konami code! You found a secret. CoDeX salutes you.");
        }
      } else {
        konamiProgress = (gotKey === KONAMI[0]) ? 1 : 0;
      }
    });
  }

  return { init, toggle, run };
})();
