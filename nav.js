/* One navigation line for the Gateway and every masorah.io page. This file is the only list of pages:
   shared-banner.js loads it on the site, and the Gateway page carries a copy that build.py puts there. */
(function () {
  "use strict";
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), G = "http://127.0.0.1:8080/ui#", S = location.port === "8000" || !LOCAL ? "" : "http://localhost:8000/static/";
  // [label, address, [[label, address], ...]]   g: Gateway page   s: site page
  // Three levels. First: open to every visitor. Second: the workbench, in the order of the research. Third: Juri, for the administrator only.
  // An entry without an address is a heading inside a menu.
  var ITEMS = [
    ["Start", "s:index.html"], ["Manuscripts", "s:manuscripts.html"], ["Scriptorium", "s:scriptorium.html"], ["Reader", "s:reader.html"], ["Map", "s:map.html"], ["Glyphs", "s:fonts.html"], ["About", "s:about.html"], "|",
    ["Workbench", "s:workbench.html", [
      ["1 Read", ""], ["Overview", "s:workbench.html"], ["Archives", "s:archives.html"], ["Transcriber", "s:transcriber.html"], ["Annotate", "s:annotate.html"], ["Paleography", "s:paleography.html"], ["Provenance", "s:provenance.html"],
      ["2 Check", ""], ["Quick check", "g:quick"], ["Letters", "g:chars"], ["Words", "g:words"], ["Phrases", "g:phrases"], ["Masorah notes", "g:notes"], ["Review sheets", "g:align/sheets"],
      ["3 Align", ""], ["The seven in full", "s:seven.html"], ["Alignment, progress", "g:align/now"], ["Side by side", "g:align/read"], ["Every manuscript", "s:progress.html"], ["Mikraot Gedolot (05c)", "s:principia.html"],
      ["4 Compare", ""], ["Any witnesses", "s:compare.html"], ["Dead Sea Scrolls", "s:scrolls.html"], ["Scripts and spelling", "s:analysis.html"], ["Coherence", "s:coherence.html"], ["Agreement graph", "s:graph.html"],
      ["5 Explain", ""], ["Variants and scribes", "s:variants.html"], ["Deuteronomy 32:8", "s:deut32.html"], ["Findings", "g:align/breuer"], ["CBGM, step by step", "g:align/cbgm"], ["Family tree", "g:align/more"], ["Next steps", "s:next.html"], ["For Münster", "s:intf.html"]]],
    ["Juri", "g:juri", [
      ["Agents", ""], ["Juri and Hina", "g:juri"], ["Control", "g:control"], ["Skills", "g:skills"], ["Limits of ML", "g:deep"],
      ["Operate", ""], ["Dashboard", "g:gateway/dash"], ["Approvals", "g:gateway/calls"], ["Keys and routes", "g:gateway/keys"], ["Pipeline", "s:pipeline.html"],
      ["Govern", ""], ["Registry and policies", "g:registry"], ["Costs", "g:cost"], ["Access and visits", "g:access"], ["Governance", "g:gov"], ["Architecture", "s:architecture.html"],
      ["Publish", ""], ["Write and typeset", "s:publish.html"], ["Results", "s:output.html"], ["Findings of Hina", "g:hina"], ["masorah.io", "g:publish"]], "admin"]
  ];
  // Everything under Juri is for the administrator: on the page of the Gateway, which this computer gives only to its owner, and on the site for a user of level 4. The agents have their own token.
  function admin() { if (location.port === "8080") return true; if (!LOCAL) return false; try { var u = JSON.parse(sessionStorage.getItem("masorah_user") || "null"); return !u || +u.level >= 4; } catch (e) { return false; } }
  var ADMIN = window.MasorahAdmin = admin(), CLOSED = ["architecture.html", "chat.html", "pipeline.html", "publish.html"];
  window.MasorahJuri = ["architecture.html", "chat.html", "pipeline.html", "pipeline-classic.html", "publish.html", "output.html"];
  if (!ADMIN) { ITEMS = ITEMS.filter(function (x) { return x[3] !== "admin"; }).map(function (x) { return !x[2] ? x : [x[0], x[1], x[2].filter(function (y) { return y[1].charAt(0) !== "g"; })]; }); if (CLOSED.indexOf((location.pathname.split("/").pop() || "").toLowerCase()) >= 0) { var shut_ = function () { document.body.innerHTML = '<main style="max-width:640px;margin:18vh auto;padding:0 20px;font:20px/1.5 Georgia,serif;color:#3a2a10"><h1 style="font-size:28px">Only for the administrator</h1><p>This page belongs to the running of the agents. Sign in with an administrator account on the project computer.</p><p><a href="index.html" style="color:#7a5c14">To the first page</a></p></main>'; }; if (document.body) shut_(); else document.addEventListener("DOMContentLoaded", shut_); return window.MasorahNav = function (h) { h.remove(); }; } }
  if (!LOCAL) ITEMS = ITEMS.filter(function (x) { return x === "|" || x[1].charAt(0) !== "g" || x[2]; }).map(function (x) { return !x[2] ? x : [x[0], x[1], x[2].filter(function (y) { return y[1].charAt(0) !== "g" && y[1] !== "s:intf.html" && y[1] !== "s:deut32.html"; }).filter(function (y, i, a) { return y[1] || a[i + 1] && a[i + 1][1]; })]; });
  // The level this visitor or user is in, with the name, at the far right of the banner, with Sign in or Sign out. Only the current one is shown.
  function user() { try { return JSON.parse(sessionStorage.getItem("masorah_user") || "null"); } catch (e) { return null; } }
  function levels(banner) {
    var row = banner && banner.querySelector(".banner-row"); if (!row || row.querySelector(".mlev")) return; var u = user(), gate = location.port === "8080", have = gate || u && +u.level >= 4 ? 3 : u ? 2 : 1;
    var d = document.createElement("div"), w = document.createElement("span"), b = document.createElement("b"); d.className = "mlev"; d.setAttribute("aria-label", "Your access"); b.innerHTML = "Level " + have + "<i> " + ["Public", "Workbench", "Juri"][have - 1] + "</i>"; d.appendChild(b); d.appendChild(w);
    if (gate) w.textContent = "Mark Corley"; else if (u) { w.textContent = u.name || u.username; var o = document.createElement("button"); o.type = "button"; o.textContent = "Sign out"; o.onclick = function () { ["masorah_user", "masorah_token"].forEach(function (k) { sessionStorage.removeItem(k); }); ["masorah_session", "masorah_session_ts"].forEach(function (k) { localStorage.removeItem(k); }); location.href = S + "index.html"; }; w.appendChild(o); } else w.innerHTML = '<a href="' + S + 'login.html">Sign in</a>';
    row.appendChild(d);
  }
  // The logo: Masorah above the Hebrew word, drawn to exactly the same width. The ink itself is measured, not the boxes of the letters.
  function logo(banner) {
    var br = banner && banner.querySelector(".brand"), g = br && br.querySelector(".brand-glyph"); if (!g || br.querySelector(".mlogo")) return;
    br.textContent = ""; var box = document.createElement("div"), t = document.createElement("div"); box.className = "mlogo"; t.className = "mlt"; t.textContent = "Masorah"; g = document.createElement("div"); g.className = "mlh"; g.lang = "he"; g.dir = "rtl"; g.textContent = "\u05de\u05b8\u05e1\u05d5\u05b9\u05e8\u05b8\u05d4"; box.appendChild(t); box.appendChild(g); br.appendChild(box); br.setAttribute("aria-label", "Masorah, first page");
    var cx = document.createElement("canvas").getContext("2d");
    function ink(e, size) { var c = getComputedStyle(e); cx.font = c.fontWeight + " " + size + "px " + c.fontFamily; cx.textAlign = "left"; cx.direction = "ltr"; var m = cx.measureText(e.textContent); return { l: -m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight, w: m.actualBoundingBoxRight + m.actualBoundingBoxLeft }; }
    function same() { var h = parseFloat(getComputedStyle(g).fontSize), a = ink(g, h * 20), b = ink(t, 400); if (!(a.w > 0 && b.w > 0)) return; var z = 400 * a.w / 20 / b.w; t.style.fontSize = z.toFixed(3) + "px"; t.style.marginLeft = (a.l / 20 - b.l * z / 400).toFixed(2) + "px"; }
    same(); if (document.fonts && document.fonts.load) Promise.all([document.fonts.load("600 26px 'EB Garamond'", "Masorah"), document.fonts.load("400 38px 'Frank Ruhl Libre'", g.textContent)]).then(same, same); setTimeout(same, 1500);
  }
  // The foot of every page: the mark, masorah.io and the version. 1 is the standard, then the year, then the count within the year. A new year begins again at 1.
  var VERSION = { standard: 1, year: 26, count: 42 };
  function version(v) { var y = +new Date(Date.now() + 324e5).toISOString().slice(2, 4); return v.standard + "." + (y > v.year ? y + ".1" : v.year + "." + v.count); }
  function foot() {
    if (document.querySelector(".mfoot") || /[?&]pane=/.test(location.search)) return; var f = document.createElement("footer"); f.className = "mfoot";
    f.innerHTML = '<a href="' + S + 'index.html"><svg viewBox="0 0 64 64" width="22" height="22" aria-hidden="true"><rect width="64" height="64" rx="13" fill="#fdf6e3"/><path transform="translate(9.68 56.50) scale(0.08208 -0.08208)" fill="#7a5c14" d="M118 283 147 340Q150 346 150 351Q150 363 137 364L92 370Q65 374 50 395Q35 416 35 454Q35 495 47 530Q59 564 74 597H93V584Q93 568 100 561Q106 554 118 552L171 544Q202 539 213 518Q224 496 224 457Q224 426 220 410L221 409Q293 445 311 562H322Q339 562 370 545Q402 528 424 508Q468 469 488 404Q509 340 509 269Q509 218 501 152Q493 87 480 0H207L237 184H464Q468 208 468 232Q468 295 434 338Q399 380 330 380Q278 380 246 358Q214 336 189 308Q150 265 133 188Q116 111 116 0H73Q73 107 84 172Q94 236 118 283Z"/></svg>masorah.io</a><span>Version <b></b></span>';
    var b = f.querySelector("b"); b.textContent = version(VERSION); document.body.appendChild(f);
    fetch(S + "assets/version.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (v) { if (v && v.year) b.textContent = version(v); }).catch(function () {});
  }
  window.MasorahFoot = foot;
  function url(a) { return a.charAt(0) === "g" ? G + a.slice(2) : S + a.slice(2); }
  var css = '.mnav{display:flex;flex:1 1 0;min-width:0;align-items:center;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;gap:0}.mnav::-webkit-scrollbar{display:none}' +
    '.mlev{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:3px;padding-left:14px;border-left:1px solid #e2d3a6;font:500 15.5px/1.2 "EB Garamond",Georgia,serif;color:#3a2a10;white-space:nowrap}.mlev b{font:600 12px/1.2 Cinzel,serif;letter-spacing:.04em;color:#7a5c14}.mlev b i{font-style:normal}.mlev a{color:#fff;background:#7a5c14;border-radius:13px;padding:2px 13px;text-decoration:none;font-weight:600}.mlev button{margin-left:9px;border:0;background:none;color:#7a5c14;text-decoration:underline;font:inherit;padding:0;cursor:pointer}@media(max-width:560px){.mlev b i{display:none}.mlev{padding-left:8px}.mlev button{margin-left:6px}}@media print{.mlev{display:none}}' +
    '.mfoot{display:flex;justify-content:center;align-items:center;gap:16px;flex-wrap:wrap;padding:16px 20px 18px;border-top:1px solid #e2d3a6;background:#fdfaf2;color:#6a5a30;font:500 15.5px/1.3 "EB Garamond",Georgia,serif}.mfoot a{display:inline-flex;align-items:center;gap:8px;color:#7a5c14;font-weight:600;text-decoration:none}.mfoot a:hover{text-decoration:underline}.mfoot b{font-weight:600}' +
    '.mnav a,.mnav button{flex:none;background:none;border:0;border-bottom:3px solid transparent;padding:12px var(--np,12px) 9px;font:500 var(--nf,17.5px)/1.3 "EB Garamond",Georgia,serif;color:#3a2a10;text-decoration:none;white-space:nowrap;cursor:pointer;border-radius:7px 7px 0 0}' +
    '.mnav a:hover,.mnav button:hover,.mnav [aria-expanded=true]{background:#fff8e8;color:#7a5c14}.mnav .on{color:#7a5c14;border-bottom-color:#B8860B;font-weight:700}' +
    '.mnav .ch::after{content:"";display:inline-block;width:5px;height:5px;margin-left:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-3px) rotate(45deg)}' +
    '.mmenu{position:fixed;z-index:1000;background:#fff;border:1px solid #e2d3a6;border-top:2px solid #B8860B;border-radius:0 0 9px 9px;box-shadow:0 10px 26px rgba(90,65,10,.2);padding:6px;min-width:210px;max-height:80vh;overflow:auto;display:none}.mmenu.open{display:block}' +
    '.mmenu a{display:block;padding:8px 12px;font:500 16px/1.3 "EB Garamond",Georgia,serif;color:#3a2a10;text-decoration:none;border-radius:6px}.mmenu a:hover,.mmenu a:focus{background:#fff8e8;color:#7a5c14}.mmenu a.on{font-weight:700;color:#7a5c14}.mmenu b{display:block;padding:9px 12px 3px;font:700 12.5px/1.2 "Cinzel",serif;letter-spacing:.05em;color:#7a5c14;break-after:avoid;break-inside:avoid}.mmenu a{break-inside:avoid}.mmenu.wide{columns:5 160px;column-gap:14px;column-rule:1px solid #f0e7cc;width:min(980px,96vw);padding:10px 12px 14px}.mnav .sep{flex:none;width:1px;height:24px;margin:0 8px;background:#e2d3a6}' +
    '.banner-row{flex-wrap:nowrap!important;min-height:76px!important}.mlogo{line-height:1;white-space:nowrap;text-align:left}.mlt{font-family:"EB Garamond",Georgia,serif;font-weight:600;color:#B8860B;line-height:.95;letter-spacing:0;text-transform:none}.mlh{direction:rtl;display:inline-block;font:400 38px/1 "Frank Ruhl Libre",serif;color:#B8860B;margin-top:1px}@media(max-width:760px){.banner-row{min-height:66px!important}.mlh{font-size:32px}}';
  window.MasorahNav = function (host, here) {
    if (!document.getElementById("mnav-css")) { var st = document.createElement("style"); st.id = "mnav-css"; st.textContent = css; document.head.appendChild(st); }
    logo(host.closest(".banner")); levels(host.closest(".banner")); var bar = document.createElement("nav"); bar.className = "mnav"; bar.setAttribute("aria-label", "All pages"); var menu = document.createElement("div"); menu.className = "mmenu"; menu.id = "mmenu"; document.body.appendChild(menu); var openAt = -1, timer = 0;
    ITEMS.forEach(function (x, i) {
      if (x === "|") { var sp = document.createElement("i"); sp.className = "sep"; sp.setAttribute("aria-hidden", "true"); return bar.appendChild(sp); }
      var e = document.createElement(x[2] ? "button" : "a"); e.textContent = x[0]; e.dataset.i = i;
      if (x[2]) { e.type = "button"; e.className = "ch"; e.setAttribute("aria-haspopup", "true"); e.setAttribute("aria-expanded", "false"); e.setAttribute("aria-controls", "mmenu"); e.onclick = function () { if (openAt === i && Date.now() - e._t > 250) shut(); else drop(i, e, true); }; }
      else e.href = url(x[1]);
      e.onmouseenter = function () { clearTimeout(timer); if (x[2] && matchMedia("(hover:hover)").matches) drop(i, e); else shut(); };
      e.onmouseleave = later; bar.appendChild(e);
    });
    menu.onmouseenter = function () { clearTimeout(timer); }; menu.onmouseleave = later; menu.onclick = function () { shut(); };
    function later() { clearTimeout(timer); timer = setTimeout(shut, 260); }
    function shut() { openAt = -1; menu.classList.remove("open"); bar.querySelectorAll("[aria-expanded]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); }); }
    function drop(i, e, focus) {
      if (openAt !== i) { shut(); openAt = i; e._t = Date.now(); menu.innerHTML = ITEMS[i][2].map(function (y) { return !y[1] ? "<b>" + y[0] + "</b>" : '<a href="' + url(y[1]) + '"' + (y[1] === cur ? ' class="on" aria-current="page"' : "") + ">" + y[0] + "</a>"; }).join(""); var r = e.getBoundingClientRect(); menu.classList.toggle("wide", ITEMS[i][2].length > 14); menu.classList.add("open"); menu.style.top = r.bottom + "px"; menu.style.left = Math.max(6, Math.min(r.left, innerWidth - menu.offsetWidth - 8)) + "px"; e.setAttribute("aria-expanded", "true"); }
      if (focus && e.matches(":focus-visible")) menu.querySelector("a").focus();
    }
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") shut(); }); document.addEventListener("pointerdown", function (e) { if (!menu.contains(e.target) && !bar.contains(e.target)) shut(); }); bar.addEventListener("scroll", shut); addEventListener("scroll", shut, { passive: true });
    host.replaceWith(bar); foot(); var cur = "";
    function mark(a) {
      cur = a || ""; var top = cur.split("/")[0], own = ITEMS.findIndex(function (x) { return x !== "|" && !x[2] && x[1] === cur; });
      bar.querySelectorAll("[data-i]").forEach(function (e) { var x = ITEMS[+e.dataset.i], on = own >= 0 ? +e.dataset.i === own : x[1] === cur || x[1] === top || (x[2] || []).some(function (y) { return y[1] === cur; }); e.classList.toggle("on", on); if (on && !x[2]) e.setAttribute("aria-current", "page"); else e.removeAttribute("aria-current"); if (on && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = e.offsetLeft - bar.clientWidth / 2 + e.offsetWidth / 2; });
    }
    function fit() {      // smaller type and spacing before anything has to scroll; never a second line
      var sizes = [[17.5, 12], [17, 10], [16.5, 9], [16, 8], [15.5, 8], [15, 7], [14.5, 7], [14, 6], [13.5, 5], [13, 4]];
      for (var i = 0; i < sizes.length; i++) { bar.style.setProperty("--nf", sizes[i][0] + "px"); bar.style.setProperty("--np", sizes[i][1] + "px"); if (bar.scrollWidth <= bar.clientWidth + 1) break; }
      mark(cur);
    }
    addEventListener("resize", fit); if (window.ResizeObserver) { var bw = 0; new ResizeObserver(function () { if (bar.clientWidth !== bw) { bw = bar.clientWidth; fit(); } }).observe(bar); } if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); mark(here); fit(); setTimeout(fit, 400); return { mark: mark, fit: fit, element: bar };
  };
})();
