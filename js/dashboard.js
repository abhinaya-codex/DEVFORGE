/* DevForge — dashboard.js */
window.DFModules = window.DFModules || {};

DFModules.dashboard = {
  meta: { id: "dashboard", title: "Dashboard", icon: "⌂", group: null, desc: "Your DevForge home." },

  render(container) {
    const { el } = DFUtils;

    const quick = [
      ["json", "{ }", "JSON Formatter", "Format, validate, minify"],
      ["regex", ".*", "Regex Lab", "Test patterns live"],
      ["jwt", "⚿", "JWT Decoder", "Inspect tokens locally"],
      ["diff", "±", "Diff Lab", "Compare two texts"],
    ];
    const quickGrid = el("div", { class: "grid grid--4" }, quick.map(([id, icon, title, desc]) =>
      el("button", { class: "quick-card", onclick: () => DFRouter.go(id) }, [
        el("span", { class: "quick-card__icon" }, icon),
        el("div", {}, [el("div", { class: "quick-card__title" }, title), el("p", { class: "quick-card__desc" }, desc)]),
      ])
    ));

    // Continue learning
    const progress = DFStorage.get("roadmap_progress", {});
    let learningBody;
    const doneKeys = Object.keys(progress).filter(k => progress[k]);
    if (doneKeys.length === 0) {
      learningBody = el("p", {}, "No roadmap progress yet — pick a path in Learn → Developer Roadmaps.");
    } else {
      const byRoadmap = {};
      doneKeys.forEach(k => { const [rm] = k.split("::"); byRoadmap[rm] = (byRoadmap[rm] || 0) + 1; });
      learningBody = el("div", {}, Object.entries(byRoadmap).map(([rm, n]) =>
        el("div", { class: "checklist-row" }, [el("span", {}, rm), el("span", { class: "tag tag--violet" }, `${n} topics checked`)])
      ));
    }

    // Recent work
    const recents = DFStorage.get("recent_tools", []);
    const recentBody = recents.length
      ? el("div", {}, recents.map(r => el("button", { class: "quick-card", style: "margin-bottom:8px;width:100%", onclick: () => DFRouter.go(r.id) }, [
          el("span", { class: "quick-card__icon" }, r.icon || "▸"),
          el("div", {}, [el("div", { class: "quick-card__title" }, r.title), el("p", { class: "quick-card__desc" }, new Date(r.at).toLocaleString())]),
        ])))
      : el("p", {}, "Tools you use will show up here.");

    // Daily challenge (deterministic pick from BugLab based on today's date)
    const today = new Date().toISOString().slice(0, 10);
    const seed = [...today].reduce((a, c) => a + c.charCodeAt(0), 0);
    const dailyChallenge = BUGLAB_CHALLENGES[seed % BUGLAB_CHALLENGES.length];

    const toolCount = DFStorage.get("tool_run_count", 0);

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Dashboard"),
        el("h2", {}, "Welcome to DevForge"),
        el("p", {}, "Build. Debug. Learn. Analyze. Ship. Everything here runs in your browser — no account, no server, no tracking."),
      ]),

      el("div", { class: "grid grid--4", style: "margin-bottom:20px" }, [
        el("div", { class: "stat-card" }, [el("div", { class: "stat-card__val" }, String(toolCount)), el("div", { class: "stat-card__label" }, "Tool runs, this device")]),
        el("div", { class: "stat-card" }, [el("div", { class: "stat-card__val" }, String(doneKeys.length)), el("div", { class: "stat-card__label" }, "Roadmap topics checked")]),
        el("div", { class: "stat-card" }, [el("div", { class: "stat-card__val" }, String(DFStorage.get("buglab_stats", { solved: [] }).solved.length)), el("div", { class: "stat-card__label" }, "Bugs solved")]),
        el("div", { class: "stat-card" }, [el("div", { class: "stat-card__val" }, "0"), el("div", { class: "stat-card__label" }, "Bytes sent to a server")]),
      ]),

      el("h3", {}, "Quick tools"),
      quickGrid,

      el("div", { class: "grid grid--2", style: "margin-top:24px" }, [
        el("div", { class: "panel" }, [el("h3", {}, "Continue learning"), learningBody, el("button", { class: "btn btn--ghost", style: "margin-top:10px", onclick: () => DFRouter.go("roadmaps") }, "Open Roadmaps →")]),
        el("div", { class: "panel" }, [el("h3", {}, "Recent work"), recentBody]),
      ]),

      el("div", { class: "grid grid--2", style: "margin-top:16px" }, [
        el("div", { class: "panel" }, [
          el("h3", {}, "Project health"),
          el("p", {}, "Point DevForge at a local project folder to get a heuristic health score, statistics, and a readiness checklist."),
          el("button", { class: "btn btn--primary", onclick: () => DFRouter.go("project-analyzer") }, "Analyze a project →"),
        ]),
        el("div", { class: "panel" }, [
          el("h3", {}, "Daily challenge"),
          el("p", {}, [el("span", { class: "tag tag--amber" }, dailyChallenge.difficulty), " ", dailyChallenge.title]),
          el("p", {}, "A new pick from BugLab's bank, chosen deterministically from today's date — same challenge for everyone, all day, no server involved."),
          el("button", { class: "btn btn--primary", onclick: () => DFRouter.go("buglab") }, "Go fix it →"),
        ]),
      ])
    );
  }
};
