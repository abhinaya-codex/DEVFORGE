/* DevForge — api-playground.js
   The site itself needs no API — this lets users test APIs they already
   have permission to call, directly from their own browser. */
window.DFModules = window.DFModules || {};

DFModules.apiPlayground = {
  meta: { id: "api-playground", title: "API Playground", icon: "▶", group: "Build",
    desc: "Send requests to APIs you have access to, and see the equivalent curl / fetch / Python code." },

  render(container) {
    const { el, copyText } = DFUtils;

    const method = el("select", {}, ["GET", "POST", "PUT", "PATCH", "DELETE"].map(m => el("option", { value: m }, m)));
    const url = el("input", { type: "text", placeholder: "https://api.example.com/v1/resource" });
    const headers = el("textarea", { placeholder: "One per line: Header-Name: value", style: "min-height:80px" });
    const body = el("textarea", { placeholder: '{\n  "key": "value"\n}', style: "min-height:120px" });

    const statusTag = el("span", { class: "tag" }, "Ready");
    const durationTag = el("span", { class: "tag" }, "");
    const respHeaders = el("div", { class: "output" }, "—");
    const respBody = el("div", { class: "output" }, "—");
    const codeOut = el("div", { class: "output" }, "");

    function parseHeaders() {
      const out = {};
      headers.value.split("\n").forEach(line => {
        const idx = line.indexOf(":");
        if (idx > -1) out[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
      });
      return out;
    }

    function genCode() {
      const h = parseHeaders();
      const hEntries = Object.entries(h);
      const m = method.value, u = url.value || "https://api.example.com/v1/resource";
      const b = body.value.trim();

      let curl = `curl -X ${m} "${u}"`;
      hEntries.forEach(([k, v]) => curl += ` \\\n  -H "${k}: ${v}"`);
      if (b && m !== "GET") curl += ` \\\n  -d '${b.replace(/'/g, "\\'")}'`;

      let fetchCode = `fetch("${u}", {\n  method: "${m}",\n  headers: ${JSON.stringify(h, null, 2).replace(/\n/g, "\n  ")}${b && m !== "GET" ? `,\n  body: ${JSON.stringify(b)}` : ""}\n})\n  .then(r => r.json())\n  .then(console.log);`;

      let pyHeaders = hEntries.length ? `headers = ${JSON.stringify(h, null, 4)}\n` : "";
      let python = `import requests\n\n${pyHeaders}response = requests.request(\n    "${m}", "${u}"${hEntries.length ? ",\n    headers=headers" : ""}${b && m !== "GET" ? `,\n    json=${b}` : ""}\n)\nprint(response.status_code, response.text)`;

      codeOut.innerHTML = "";
      [["cURL", curl], ["JavaScript fetch", fetchCode], ["Python requests", python]].forEach(([label, code]) => {
        codeOut.appendChild(el("div", { style: "margin-bottom:14px" }, [
          el("div", { class: "eyebrow" }, label),
          el("pre", { style: "white-space:pre-wrap;margin:0" }, code),
        ]));
      });
    }

    async function send() {
      statusTag.className = "tag"; statusTag.textContent = "Sending…";
      respBody.className = "output"; respBody.textContent = "Waiting for response…";
      respHeaders.textContent = "";
      const started = performance.now();
      try {
        const h = parseHeaders();
        const opts = { method: method.value, headers: h };
        if (method.value !== "GET" && method.value !== "DELETE" && body.value.trim()) opts.body = body.value;
        const res = await fetch(url.value, opts);
        const duration = Math.round(performance.now() - started);
        durationTag.textContent = `${duration} ms`;
        statusTag.className = `tag ${res.ok ? "tag--green" : "tag--red"}`;
        statusTag.textContent = `${res.status} ${res.statusText}`;

        let hLines = [];
        res.headers.forEach((v, k) => hLines.push(`${k}: ${v}`));
        respHeaders.textContent = hLines.join("\n") || "(no headers exposed)";

        const text = await res.text();
        try { respBody.textContent = JSON.stringify(JSON.parse(text), null, 2); }
        catch { respBody.textContent = text || "(empty body)"; }
        respBody.className = "output ok";
        DFStorage.bumpToolCount();
      } catch (e) {
        const duration = Math.round(performance.now() - started);
        durationTag.textContent = `${duration} ms`;
        statusTag.className = "tag tag--red"; statusTag.textContent = "Request failed";
        respBody.className = "output error";
        respBody.textContent = `${e.message}\n\nThis is often a CORS restriction: the target API must explicitly allow browser requests from this origin. DevForge can't work around that — it's a browser security boundary, not a DevForge limitation. Try an API that allows CORS, or test from a backend/CLI instead.`;
        respHeaders.textContent = "—";
      }
    }

    [method, url, headers, body].forEach(i => i.addEventListener("input", genCode));
    method.addEventListener("change", genCode);

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Build / API Playground"),
        el("h2", {}, "API Playground"),
        el("p", {}, "DevForge itself needs no API — this lets you test one you already have access to, straight from your browser. Cross-origin (CORS) restrictions are enforced by the browser and apply here just like anywhere else."),
      ]),
      el("div", { class: "panel" }, [
        el("div", { class: "field-row" }, [
          el("div", { class: "field", style: "flex:0 0 110px" }, [el("label", {}, "Method"), method]),
          el("div", { class: "field", style: "flex:4" }, [el("label", {}, "URL"), url]),
        ]),
        el("div", { class: "field" }, [el("label", {}, "Headers"), headers]),
        el("div", { class: "field" }, [el("label", {}, "Body (JSON)"), body]),
        el("div", { class: "toolbar" }, [
          el("button", { class: "btn btn--primary", onclick: send }, "Send request"),
          statusTag, durationTag,
        ]),
        el("div", { class: "grid grid--2" }, [
          el("div", { class: "field" }, [el("label", {}, "Response headers"), respHeaders]),
          el("div", { class: "field" }, [el("label", {}, "Response body"), respBody]),
        ]),
        el("div", { class: "divider" }),
        el("div", { class: "field" }, [
          el("label", {}, ["Equivalent code", el("button", { class: "btn btn--sm btn--ghost", style: "float:right", onclick: () => copyText(codeOut.innerText) }, "Copy all")]),
          codeOut,
        ]),
      ])
    );
    genCode();
  }
};
