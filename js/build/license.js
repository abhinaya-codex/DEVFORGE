/* DevForge — build/license.js */
window.DFModules = window.DFModules || {};

const LICENSE_BUILDERS = {
  MIT: (author, year) => `MIT License

Copyright (c) ${year} ${author}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`,

  "Apache-2.0": (author, year) => `Apache License
Version 2.0, January 2004
http://www.apache.org/licenses/

Copyright ${year} ${author}

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.

(This file is a summary header — see apache.org/licenses/LICENSE-2.0.txt for the full legal text.)`,

  "GPL-3.0": (author, year) => `GNU GENERAL PUBLIC LICENSE
Version 3, 29 June 2007

Copyright (C) ${year} ${author}

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

(This file is a summary header — see gnu.org/licenses/gpl-3.0.txt for the full legal text.)`,

  "BSD-3-Clause": (author, year) => `BSD 3-Clause License

Copyright (c) ${year}, ${author}
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its
   contributors may be used to endorse or promote products derived from
   this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
ARE DISCLAIMED.`,
};

DFModules.license = {
  meta: { id: "license", title: "License Generator", icon: "§", group: "Build",
    desc: "Generate MIT, Apache 2.0, GPLv3, or BSD-3-Clause license text." },

  render(container) {
    const { el, copyText, downloadText, debounce } = DFUtils;
    const authorInput = el("input", { type: "text", placeholder: "Your name", value: "" });
    const yearInput = el("input", { type: "text", value: String(new Date().getFullYear()), style: "max-width:120px" });
    const select = el("select", {}, Object.keys(LICENSE_BUILDERS).map(k => el("option", { value: k }, k)));
    const output = el("div", { class: "output" }, "—");

    function build() {
      const author = authorInput.value.trim() || "Your Name";
      const year = yearInput.value.trim() || String(new Date().getFullYear());
      output.className = "output ok";
      output.textContent = LICENSE_BUILDERS[select.value](author, year);
      DFStorage.bumpToolCount();
    }
    [authorInput, yearInput, select].forEach(i => i.addEventListener("input", debounce(build, 150)));
    select.addEventListener("change", build);

    container.append(
      el("div", { class: "module-head" }, [
        el("div", { class: "eyebrow" }, "Build / License"),
        el("h2", {}, "License Generator"),
        el("p", {}, "Generate a ready-to-commit LICENSE file. Apache-2.0 and GPL-3.0 outputs include the standard header; consult the linked canonical text for the complete legal document before publishing."),
      ]),
      el("div", { class: "panel" }, [
        el("div", { class: "field-row" }, [
          el("div", { class: "field" }, [el("label", {}, "License"), select]),
          el("div", { class: "field" }, [el("label", {}, "Author / copyright holder"), authorInput]),
          el("div", { class: "field" }, [el("label", {}, "Year"), yearInput]),
        ]),
        el("div", { class: "toolbar" }, [
          el("button", { class: "btn btn--ghost", onclick: () => copyText(output.textContent) }, "Copy"),
          el("button", { class: "btn btn--ghost", onclick: () => downloadText("LICENSE", output.textContent) }, "Download LICENSE"),
        ]),
        el("div", { class: "field" }, [el("label", {}, "Output"), output]),
      ])
    );
    build();
  }
};
