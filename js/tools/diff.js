/* DevForge — tools/diff.js
   Lightweight LCS-based diff (line-level and word-level). No external libs. */
window.DFModules = window.DFModules || {};

function dfLCSDiff(a, b) {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);

  const ops = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { ops.push(["eq", a[i]]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push(["del", a[i]]); i++; }
    else { ops.push(["add", b[j]]); j++; }
  }
  while (i < n) { ops.push(["del", a[i]]); i++; }
  while (j < m) { ops.push(["add", b[j]]); j++; }
  return ops;
}

DFModules.diff = {
  meta: { id: "diff", title: "Diff Lab", icon: "±", group: "Toolbox",
    desc: "Compare two blocks of text — line diff and word diff." },

  render(container) {
    const { el, escapeHtml, debounce, copyText } = DFUtils;
    const a = el("textarea", { placeholder: "Text A (original)", style: "min-height:180px" });
    const b = el("textarea", { placeholder: "Text B (changed)", style: "min-height:180px" });
    const lineOut = el("div", { class: "output" }, "—");
    const wordOut = el("div", { class: "output" }, "—");
    const summary = el("div", { class: "toolbar" });

    function run() {
      const linesA = a.value.split("\n"), linesB = b.value.split("\n");
      const lineOps = dfLCSDiff(linesA, linesB);
      let added = 0, removed = 0;
      lineOut.innerHTML = lineOps.map(([type, line]) => {
        if (type === "add") { added++; return `<div class="diff-add">+ ${escapeHtml(line)}</div>`; }
        if (type === "del") { removed++; return `<div class="diff-del">- ${escapeHtml(line)}</div>`; }
        return `<div>&nbsp;&nbsp;${escapeHtml(line)}</div>`;
      }).join("");

      const wordsA = a.value.split(/(\s+)/), wordsB = b.value.split(/(\s+)/);
      const wordOps = dfLCSDiff(wordsA, wordsB);
      wordOut.innerHTML = wordOps.map(([type, w]) => {
        if (type === "add") return `<span class="diff-add">${escapeHtml(w)}</span>`;
        if (type === "del") return `<span class="diff-del">${escapeHtml(w)}</span>`;
        return escapeHtml(w);
      }).join("");

      summary.innerHTML = "";
      summary.append(
        el("span", { class: "tag tag--green" }, `+${added} lines`),
        el("span", { class: "tag tag--red" }, `−${removed} lines`)
      );
      DFStorage.bumpToolCount();
    }

    [a, b].forEach(t => t.addEventListener("input", debounce(run, 250)));

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Toolbox / Diff"),
        el("h2", {}, "Diff Lab"),
        el("p", {}, "Compare two text blocks with line-level and word-level diffing."),
      ]),
      el("div", { class: "panel" }, [
        el("div", { class: "grid grid--2" }, [
          el("div", { class: "field" }, [el("label", {}, "Text A"), a]),
          el("div", { class: "field" }, [el("label", {}, "Text B"), b]),
        ]),
        summary,
        el("div", { class: "field" }, [
          el("label", {}, [ "Line diff", el("button", { class: "btn btn--sm btn--ghost", style: "float:right", onclick: () => copyText(lineOut.innerText) }, "Copy") ]),
          lineOut,
        ]),
        el("div", { class: "field" }, [el("label", {}, "Word diff"), wordOut]),
      ])
    );
  }
};
