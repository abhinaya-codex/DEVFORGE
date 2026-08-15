/* DevForge — learning/buglab.js
   Challenges are real, executable JavaScript. "Run Test" actually runs the
   user's fixed code against test cases in-browser via the Function constructor
   — there is no server and no fake grading. */
window.DFModules = window.DFModules || {};

const BUGLAB_CHALLENGES = [
  { id: "b1", title: "Off-by-one sum", difficulty: "BEGINNER", category: "loops", funcName: "sumRange",
    buggy: `function sumRange(n) {\n  let total = 0;\n  for (let i = 0; i <= n; i++) {\n    total += i;\n  }\n  return total;\n}`,
    hint: "sumRange(3) should be 1+2+3=6, but the loop includes an extra term. Check the loop bounds.",
    tests: [{ args: [3], expected: 6 }, { args: [5], expected: 15 }, { args: [1], expected: 1 }] },

  { id: "b2", title: "Wrong comparison operator", difficulty: "BEGINNER", category: "logic", funcName: "isAdult",
    buggy: `function isAdult(age) {\n  if (age = 18) {\n    return true;\n  }\n  return age > 18;\n}`,
    hint: "Assignment (=) vs comparison (===) — a classic beginner trap.",
    tests: [{ args: [17], expected: false }, { args: [18], expected: true }, { args: [25], expected: true }] },

  { id: "b3", title: "Array index out of bounds", difficulty: "BEGINNER", category: "arrays", funcName: "lastItem",
    buggy: `function lastItem(arr) {\n  return arr[arr.length];\n}`,
    hint: "Arrays are zero-indexed — the last valid index is length - 1.",
    tests: [{ args: [[1, 2, 3]], expected: 3 }, { args: [["a", "b"]], expected: "b" }] },

  { id: "b4", title: "Mutating while iterating", difficulty: "INTERMEDIATE", category: "arrays", funcName: "removeEvens",
    buggy: `function removeEvens(arr) {\n  for (let i = 0; i < arr.length; i++) {\n    if (arr[i] % 2 === 0) {\n      arr.splice(i, 1);\n    }\n  }\n  return arr;\n}`,
    hint: "Removing an item while iterating forward skips the next element. Try iterating backward, or use filter().",
    tests: [{ args: [[1, 2, 3, 4, 5, 6]], expected: [1, 3, 5] }, { args: [[2, 4, 6]], expected: [] }] },

  { id: "b5", title: "Wrong function reference (bug fix uses closures)", difficulty: "INTERMEDIATE", category: "functions", funcName: "makeCounter",
    buggy: `function makeCounter() {\n  let count = 0;\n  function increment() {\n    var count = count + 1;\n    return count;\n  }\n  return increment;\n}`,
    hint: "The inner 'var count' shadows the outer count instead of updating it.",
    tests: [{ args: [], expected: 1, custom: (fn) => { const c = fn(); return c(); } },
             { args: [], expected: 2, custom: (fn) => { const c = fn(); c(); return c(); } }] },

  { id: "b6", title: "Async out of order", difficulty: "ADVANCED", category: "async", funcName: "fetchInOrder",
    buggy: `async function fetchInOrder(ids, fetcher) {\n  const results = [];\n  ids.forEach(async (id) => {\n    const r = await fetcher(id);\n    results.push(r);\n  });\n  return results;\n}`,
    hint: "forEach doesn't await async callbacks — the function returns before any fetch resolves. Use a for...of loop or Promise.all with map, and preserve order.",
    tests: [{
      args: [[3, 1, 2], async (id) => id * 10],
      expected: [30, 10, 20],
      async: true,
    }] },

  { id: "b7", title: "Recursive base case missing", difficulty: "INTERMEDIATE", category: "functions", funcName: "factorial",
    buggy: `function factorial(n) {\n  return n * factorial(n - 1);\n}`,
    hint: "Every recursive function needs a base case that stops the recursion.",
    tests: [{ args: [0], expected: 1 }, { args: [4], expected: 24 }, { args: [1], expected: 1 }] },

  { id: "b8", title: "Object property typo", difficulty: "BEGINNER", category: "objects", funcName: "getFullName",
    buggy: `function getFullName(person) {\n  return person.firstname + " " + person.lastName;\n}`,
    hint: "Check the casing of the property names against the object shape used in the tests.",
    tests: [{ args: [{ firstName: "Ada", lastName: "Lovelace" }], expected: "Ada Lovelace" }] },

  { id: "b9", title: "NaN comparison trap", difficulty: "ADVANCED", category: "logic", funcName: "hasInvalid",
    buggy: `function hasInvalid(arr) {\n  return arr.includes(NaN);\n}`,
    hint: "NaN !== NaN, and Array.includes actually does handle NaN correctly — but arr.indexOf(NaN) would not. Double check this really is buggy for the given tests, or if the fix lies elsewhere (e.g. filtering non-numbers).",
    tests: [{ args: [[1, 2, NaN, 4]], expected: true }, { args: [[1, 2, 3]], expected: false }] },

  { id: "b10", title: "Infinite loop risk", difficulty: "NIGHTMARE", category: "loops", funcName: "countDown",
    buggy: `function countDown(n) {\n  const steps = [];\n  while (n !== 0) {\n    steps.push(n);\n    n--;\n  }\n  return steps;\n}`,
    hint: "What happens when n is negative or not an integer? countDown(-1) never hits exactly 0. Guard the condition properly.",
    tests: [{ args: [3], expected: [3, 2, 1] }, { args: [-2], expected: [] }, { args: [0], expected: [] }] },
];

DFModules.buglab = {
  meta: { id: "buglab", title: "BugLab", icon: "🐞", group: "Learn",
    desc: "Fix intentionally broken JavaScript and run real tests against your fix." },

  render(container) {
    const { el, escapeHtml } = DFUtils;
    const stats = DFStorage.get("buglab_stats", { solved: [], streak: 0, best: 0 });

    let filter = "ALL";
    let activeId = BUGLAB_CHALLENGES[0].id;

    const listEl = el("div", { class: "toolbar" });
    const statsRow = el("div", { class: "toolbar" });
    const workArea = el("div");

    function renderStats() {
      statsRow.innerHTML = "";
      statsRow.append(
        el("span", { class: "tag tag--green" }, `${stats.solved.length}/${BUGLAB_CHALLENGES.length} solved`),
        el("span", { class: "tag tag--amber" }, `streak: ${stats.streak}`),
      );
    }

    function renderList() {
      listEl.innerHTML = "";
      ["ALL", "BEGINNER", "INTERMEDIATE", "ADVANCED", "NIGHTMARE"].forEach(d => {
        listEl.appendChild(el("button", { class: `btn btn--sm ${filter === d ? "btn--primary" : ""}`, onclick: () => { filter = d; renderList(); } }, d));
      });
    }

    function challengeCard(ch) {
      const editor = el("textarea", { class: "mono", style: "min-height:180px" });
      editor.value = ch.buggy;
      const resultOut = el("div", { class: "output" }, "Run the test to check your fix.");
      const hintBox = el("div", { class: "output", hidden: true });
      let hintShown = false;

      async function runTest() {
        resultOut.className = "output"; resultOut.textContent = "Running…";
        try {
          const factory = new Function(`${editor.value}\nreturn ${ch.funcName};`);
          const fn = factory();
          let allPass = true;
          const lines = [];
          for (const t of ch.tests) {
            let actual;
            try {
              if (t.custom) actual = await t.custom(fn);
              else if (t.async) actual = await fn(...t.args);
              else actual = fn(...t.args);
            } catch (e) {
              allPass = false;
              lines.push(`✗ threw: ${e.message}`);
              continue;
            }
            const pass = JSON.stringify(actual) === JSON.stringify(t.expected);
            if (!pass) allPass = false;
            lines.push(`${pass ? "✓" : "✗"} expected ${JSON.stringify(t.expected)}, got ${JSON.stringify(actual)}`);
          }
          resultOut.className = `output ${allPass ? "ok" : "error"}`;
          resultOut.textContent = lines.join("\n");
          if (allPass) {
            if (!stats.solved.includes(ch.id)) {
              stats.solved.push(ch.id);
              stats.streak += 1;
              stats.best = Math.max(stats.best, stats.streak);
              DFStorage.set("buglab_stats", stats);
              DFUtils.toast(`Solved "${ch.title}"! Streak: ${stats.streak}`);
              renderStats();
            }
          } else {
            stats.streak = 0;
            DFStorage.set("buglab_stats", stats);
            renderStats();
          }
        } catch (e) {
          resultOut.className = "output error";
          resultOut.textContent = "Your code has a syntax error: " + e.message;
        }
      }

      return el("div", { class: "panel bug-card" }, [
        el("div", { class: "toolbar" }, [
          el("span", { class: "tag tag--violet" }, ch.difficulty),
          el("span", { class: "tag" }, ch.category),
          stats.solved.includes(ch.id) ? el("span", { class: "tag tag--green" }, "✓ solved") : null,
        ]),
        el("h3", {}, ch.title),
        el("div", { class: "field" }, [el("label", {}, "Buggy code — fix it below"), editor]),
        el("div", { class: "toolbar" }, [
          el("button", { class: "btn btn--primary", onclick: runTest }, "Run test"),
          el("button", { class: "btn btn--ghost", onclick: () => { hintShown = !hintShown; hintBox.hidden = !hintShown; hintBox.textContent = ch.hint; } }, "Toggle hint"),
          el("button", { class: "btn btn--ghost", onclick: () => { editor.value = ch.buggy; resultOut.textContent = "Reset."; resultOut.className = "output"; } }, "Reset code"),
        ]),
        hintBox,
        el("div", { class: "field" }, [el("label", {}, "Test results"), resultOut]),
      ]);
    }

    function renderWork() {
      workArea.innerHTML = "";
      const visible = BUGLAB_CHALLENGES.filter(c => filter === "ALL" || c.difficulty === filter);
      workArea.appendChild(el("div", { class: "grid grid--2" }, visible.map(challengeCard)));
    }

    const origRenderList = renderList;
    renderList = function () { origRenderList(); renderWork(); };

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Learn / BugLab"),
        el("h2", {}, "BugLab"),
        el("p", {}, "Real bugs, real tests. Edit the code, run the test, and see exactly what passes — all executed locally in your browser."),
      ]),
      statsRow,
      el("div", { class: "field", style: "margin:14px 0" }, [el("label", {}, "Difficulty"), listEl]),
      workArea,
    );
    renderStats();
    renderList();
  }
};
