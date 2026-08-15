/* DevForge — tools/jwt.js */
window.DFModules = window.DFModules || {};

DFModules.jwt = {
  meta: { id: "jwt", title: "JWT Decoder", icon: "⚿", group: "Toolbox",
    desc: "Decode a JWT's header and payload locally. Does not verify signatures." },

  render(container) {
    const { el, debounce } = DFUtils;

    function b64urlDecode(str) {
      str = str.replace(/-/g, "+").replace(/_/g, "/");
      while (str.length % 4) str += "=";
      const bin = atob(str);
      try {
        return decodeURIComponent(bin.split("").map(c => "%" + c.charCodeAt(0).toString(16).padStart(2, "0")).join(""));
      } catch { return bin; }
    }

    const input = el("textarea", { placeholder: "Paste a JWT — eyJhbGciOi...", style: "min-height:100px" });
    const headerOut = el("div", { class: "output" }, "—");
    const payloadOut = el("div", { class: "output" }, "—");
    const sigNote = el("div", { class: "output" }, "—");
    const claimsInfo = el("div", { class: "toolbar" });

    const KNOWN_CLAIMS = {
      iss: "Issuer", sub: "Subject", aud: "Audience", exp: "Expiration time",
      nbf: "Not valid before", iat: "Issued at", jti: "JWT ID",
    };

    function run() {
      const raw = input.value.trim();
      if (!raw) { headerOut.textContent = payloadOut.textContent = "—"; claimsInfo.innerHTML = ""; return; }
      const parts = raw.split(".");
      if (parts.length < 2) {
        headerOut.className = "output error"; headerOut.textContent = "This doesn't look like a JWT (expected header.payload.signature).";
        payloadOut.textContent = ""; claimsInfo.innerHTML = "";
        return;
      }
      try {
        const header = JSON.parse(b64urlDecode(parts[0]));
        const payload = JSON.parse(b64urlDecode(parts[1]));
        headerOut.className = "output ok"; headerOut.textContent = JSON.stringify(header, null, 2);
        payloadOut.className = "output ok"; payloadOut.textContent = JSON.stringify(payload, null, 2);

        claimsInfo.innerHTML = "";
        Object.keys(payload).filter(k => KNOWN_CLAIMS[k]).forEach(k => {
          let val = payload[k];
          if ((k === "exp" || k === "iat" || k === "nbf") && typeof val === "number") {
            const d = new Date(val * 1000);
            val = d.toISOString();
            if (k === "exp") {
              const expired = d.getTime() < Date.now();
              claimsInfo.appendChild(el("span", { class: `tag ${expired ? "tag--red" : "tag--green"}` }, expired ? "expired" : "not yet expired"));
            }
          }
          claimsInfo.appendChild(el("span", { class: "tag" }, `${KNOWN_CLAIMS[k]}: ${val}`));
        });

        sigNote.className = "output";
        sigNote.textContent = parts[2]
          ? `Signature segment present (${parts[2].length} chars) — but DevForge cannot verify it. Signature verification requires the issuer's secret or public key, which never belongs in a client-side tool.`
          : "No signature segment found on this token.";
        DFStorage.bumpToolCount();
      } catch (e) {
        headerOut.className = "output error";
        headerOut.textContent = "Could not decode: " + e.message;
        payloadOut.textContent = ""; claimsInfo.innerHTML = "";
      }
    }

    input.addEventListener("input", debounce(run, 200));

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Toolbox / JWT"),
        el("h2", {}, "JWT Decoder"),
        el("p", {}, "Paste a JSON Web Token to inspect its header and payload."),
      ]),
      el("div", { class: "panel" }, [
        el("div", { class: "output error", style: "margin-bottom:14px;" }, "⚠ Decoding a JWT does NOT verify its signature. Anyone can read the contents of a JWT — never trust its claims without server-side verification."),
        el("div", { class: "field" }, [el("label", {}, "Token"), input]),
        el("div", { class: "grid grid--2" }, [
          el("div", { class: "field" }, [el("label", {}, "Header"), headerOut]),
          el("div", { class: "field" }, [el("label", {}, "Payload"), payloadOut]),
        ]),
        el("div", { class: "field" }, [el("label", {}, "Known claims"), claimsInfo]),
        el("div", { class: "field" }, [el("label", {}, "Signature"), sigNote]),
      ])
    );
  }
};
