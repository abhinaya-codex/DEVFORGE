/* DevForge — tools/color.js */
window.DFModules = window.DFModules || {};

DFModules.color = {
  meta: { id: "color", title: "Color Lab", icon: "◍", group: "Toolbox",
    desc: "Convert between HEX, RGB, and HSL with a live preview." },

  render(container) {
    const { el, copyText } = DFUtils;

    function hexToRgb(hex) {
      hex = hex.replace("#", "");
      if (hex.length === 3) hex = hex.split("").map(c => c + c).join("");
      if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
      const n = parseInt(hex, 16);
      return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    }
    function rgbToHex({ r, g, b }) {
      return "#" + [r, g, b].map(v => v.toString(16).padStart(2, "0")).join("");
    }
    function rgbToHsl({ r, g, b }) {
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h, s, l = (max + min) / 2;
      if (max === min) { h = s = 0; }
      else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    }
    function hslToRgb({ h, s, l }) {
      h /= 360; s /= 100; l /= 100;
      if (s === 0) { const v = Math.round(l * 255); return { r: v, g: v, b: v }; }
      const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1; if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      return {
        r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
        g: Math.round(hue2rgb(p, q, h) * 255),
        b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
      };
    }

    const preview = el("div", { style: "height:120px;border-radius:12px;border:1px solid var(--border);margin-bottom:14px;transition:background .1s;" });
    const hexIn = el("input", { type: "text", value: "#f5a623" });
    const rgbIn = el("input", { type: "text", value: "rgb(245, 166, 35)" });
    const hslIn = el("input", { type: "text", value: "hsl(36, 89%, 55%)" });
    const swatches = el("div", { class: "toolbar" });

    function applyFrom(rgb) {
      preview.style.background = rgbToHex(rgb);
      hexIn.value = rgbToHex(rgb);
      rgbIn.value = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
      const hsl = rgbToHsl(rgb);
      hslIn.value = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
      DFStorage.bumpToolCount();
    }

    hexIn.addEventListener("input", () => { const rgb = hexToRgb(hexIn.value); if (rgb) applyFrom(rgb); });
    rgbIn.addEventListener("input", () => {
      const m = rgbIn.value.match(/(\d+)[,\s]+(\d+)[,\s]+(\d+)/);
      if (m) applyFrom({ r: +m[1], g: +m[2], b: +m[3] });
    });
    hslIn.addEventListener("input", () => {
      const m = hslIn.value.match(/(\d+)[,\s]+(\d+)%?[,\s]+(\d+)%?/);
      if (m) applyFrom(hslToRgb({ h: +m[1], s: +m[2], l: +m[3] }));
    });

    const PALETTE = ["#f5a623", "#8b85f0", "#4fd18b", "#f0616d", "#38bdf8", "#e7ebf3", "#0a0e16"];
    PALETTE.forEach(hex => swatches.appendChild(el("button", {
      class: "btn btn--sm", style: `background:${hex};border-color:${hex};width:34px;padding:0;height:34px;`,
      onclick: () => applyFrom(hexToRgb(hex)),
      title: hex,
    })));

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Toolbox / Color"),
        el("h2", {}, "Color Lab"),
        el("p", {}, "Convert colors between HEX, RGB, and HSL with a live preview."),
      ]),
      el("div", { class: "panel" }, [
        preview,
        el("div", { class: "field" }, [el("label", {}, "Quick palette"), swatches]),
        el("div", { class: "grid grid--3" }, [
          el("div", { class: "field" }, [el("label", {}, "HEX"), hexIn]),
          el("div", { class: "field" }, [el("label", {}, "RGB"), rgbIn]),
          el("div", { class: "field" }, [el("label", {}, "HSL"), hslIn]),
        ]),
      ])
    );
    applyFrom(hexToRgb("#f5a623"));
  }
};
