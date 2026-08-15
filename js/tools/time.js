/* DevForge — tools/time.js */
window.DFModules = window.DFModules || {};

DFModules.time = {
  meta: { id: "time", title: "Time Lab", icon: "◷", group: "Toolbox",
    desc: "Convert between Unix timestamps, dates, and relative time." },

  render(container) {
    const { el, copyText } = DFUtils;

    const tsInput = el("input", { type: "text", placeholder: "e.g. 1723545600", value: String(Math.floor(Date.now() / 1000)) });
    const tsOut = el("div", { class: "output" }, "—");
    const dateInput = el("input", { type: "text", placeholder: "e.g. 2026-08-14T10:00:00" });
    const dateOut = el("div", { class: "output" }, "—");
    const nowClock = el("div", { class: "output ok" });
    const relOut = el("div", { class: "output" }, "—");

    function fmtFull(d) {
      return [
        `ISO 8601: ${d.toISOString()}`,
        `Local: ${d.toString()}`,
        `UTC: ${d.toUTCString()}`,
        `Unix seconds: ${Math.floor(d.getTime() / 1000)}`,
        `Unix ms: ${d.getTime()}`,
        `Timezone offset: UTC${d.getTimezoneOffset() <= 0 ? "+" : "-"}${Math.abs(d.getTimezoneOffset() / 60)}`,
      ].join("\n");
    }

    function relTime(d) {
      const diffMs = d.getTime() - Date.now();
      const abs = Math.abs(diffMs);
      const units = [["year", 31536000000], ["month", 2592000000], ["day", 86400000], ["hour", 3600000], ["minute", 60000], ["second", 1000]];
      for (const [name, ms] of units) {
        if (abs >= ms || name === "second") {
          const val = Math.round(abs / ms);
          return `${val} ${name}${val === 1 ? "" : "s"} ${diffMs >= 0 ? "from now" : "ago"}`;
        }
      }
    }

    function fromTs() {
      const raw = tsInput.value.trim();
      if (!raw) { tsOut.textContent = "—"; return; }
      let n = Number(raw);
      if (isNaN(n)) { tsOut.className = "output error"; tsOut.textContent = "Not a number."; return; }
      if (String(Math.trunc(n)).length <= 10) n *= 1000; // treat as seconds
      const d = new Date(n);
      if (isNaN(d.getTime())) { tsOut.className = "output error"; tsOut.textContent = "Out of range."; return; }
      tsOut.className = "output ok";
      tsOut.textContent = fmtFull(d);
      relOut.textContent = relTime(d);
    }

    function fromDate() {
      const raw = dateInput.value.trim();
      if (!raw) { dateOut.textContent = "—"; return; }
      const d = new Date(raw);
      if (isNaN(d.getTime())) { dateOut.className = "output error"; dateOut.textContent = "Could not parse that date."; return; }
      dateOut.className = "output ok";
      dateOut.textContent = fmtFull(d);
    }

    function tickClock() {
      nowClock.textContent = fmtFull(new Date());
    }

    tsInput.addEventListener("input", DFUtils.debounce(fromTs, 200));
    dateInput.addEventListener("input", DFUtils.debounce(fromDate, 200));

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Toolbox / Time"),
        el("h2", {}, "Time Lab"),
        el("p", {}, "Convert Unix timestamps to dates and back, and see relative time."),
      ]),
      el("div", { class: "panel" }, [
        el("div", { class: "field" }, [el("label", {}, "Right now"), nowClock]),
      ]),
      el("div", { class: "grid grid--2", style: "margin-top:16px" }, [
        el("div", { class: "panel" }, [
          el("div", { class: "field" }, [el("label", {}, "Unix timestamp (seconds or ms)"), tsInput]),
          el("div", { class: "field" }, [el("label", {}, "Result"), tsOut]),
          el("div", { class: "field" }, [el("label", {}, "Relative"), relOut]),
        ]),
        el("div", { class: "panel" }, [
          el("div", { class: "field" }, [el("label", {}, "Date string (ISO, or anything Date() parses)"), dateInput]),
          el("div", { class: "field" }, [el("label", {}, "Result"), dateOut]),
        ]),
      ])
    );
    fromTs();
    tickClock();
    setInterval(tickClock, 1000);
  }
};
