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
      ["Govern", ""], ["Registry and policies", "g:registry"], ["Costs", "g:cost"], ["Governance", "g:gov"], ["Architecture", "s:architecture.html"],
      ["Publish", ""], ["Write and typeset", "s:publish.html"], ["Results", "s:output.html"], ["Findings of Hina", "g:hina"], ["masorah.io", "g:publish"]], "admin"]
  ];
  // Everything under Juri is for the administrator: on the page of the Gateway, which this computer gives only to its owner, and on the site for a user of level 4. The agents have their own token.
  function admin() { if (location.port === "8080") return true; if (!LOCAL) return false; try { var u = JSON.parse(sessionStorage.getItem("masorah_user") || "null"); return !u || +u.level >= 4; } catch (e) { return false; } }
  var ADMIN = window.MasorahAdmin = admin(), CLOSED = ["architecture.html", "chat.html", "pipeline.html", "publish.html"];
  window.MasorahJuri = ["architecture.html", "chat.html", "pipeline.html", "pipeline-classic.html", "publish.html", "output.html"];
  if (!ADMIN) { ITEMS = ITEMS.filter(function (x) { return x[3] !== "admin"; }).map(function (x) { return !x[2] ? x : [x[0], x[1], x[2].filter(function (y) { return y[1].charAt(0) !== "g"; })]; }); if (CLOSED.indexOf((location.pathname.split("/").pop() || "").toLowerCase()) >= 0) { var shut_ = function () { document.body.innerHTML = '<main style="max-width:640px;margin:18vh auto;padding:0 20px;font:20px/1.5 Georgia,serif;color:#3a2a10"><h1 style="font-size:28px">Only for the administrator</h1><p>This page belongs to the running of the agents. Sign in with an administrator account on the project computer.</p><p><a href="index.html" style="color:#7a5c14">To the first page</a></p></main>'; }; if (document.body) shut_(); else document.addEventListener("DOMContentLoaded", shut_); return window.MasorahNav = function (h) { h.remove(); }; } }
  if (!LOCAL) ITEMS = ITEMS.filter(function (x) { return x === "|" || x[1].charAt(0) !== "g" || x[2]; }).map(function (x) { return !x[2] ? x : [x[0], x[1], x[2].filter(function (y) { return y[1].charAt(0) !== "g" && y[1] !== "s:intf.html" && y[1] !== "s:deut32.html"; }).filter(function (y, i, a) { return y[1] || a[i + 1] && a[i + 1][1]; })]; });
  // The three levels, first line of every page. The account decides which of them is open; the tabs below show only what is.
  function user() { try { return JSON.parse(sessionStorage.getItem("masorah_user") || "null"); } catch (e) { return null; } }
  function levels(banner) {
    if (!banner || banner.querySelector(".mlev")) return; var u = user(), gate = location.port === "8080", have = gate || u && +u.level >= 4 ? 3 : u ? 2 : 1, file = (location.pathname.split("/").pop() || "").toLowerCase(), in3 = gate && !/^#?(quick|chars|words|phrases|notes|align)/.test(location.hash.slice(1)) || window.MasorahJuri.indexOf(file) >= 0, pub = ["", "index.html", "manuscripts.html", "scriptorium.html", "reader.html", "map.html", "fonts.html", "about.html", "login.html"].indexOf(file) >= 0 && !gate, cur = in3 ? 3 : pub ? 1 : 2;
    var d = document.createElement("div"); d.className = "mlev"; d.setAttribute("aria-label", "Access"); var L = [[1, "Public", "s:index.html"], [2, "Workbench", "s:workbench.html"], [3, "Juri", "g:juri"]];
    d.innerHTML = L.map(function (x) { var open = have >= x[0] || x[0] === 2 && LOCAL && gate, to = open && (x[0] < 3 || LOCAL) ? url(x[2]) : S + "login.html?to=" + x[0]; return '<a href="' + to + '"' + (cur === x[0] ? ' class="on" aria-current="true"' : "") + (open ? "" : ' data-shut="1"') + "><b>Level " + x[0] + "</b> " + x[1] + (open ? "" : x[0] === 3 ? ", administrator only" : ", sign in") + "</a>"; }).join("") + '<span class="who"></span>';
    var w = d.querySelector(".who"); if (gate) w.textContent = "Administrator, on this computer"; else if (u) { w.textContent = (u.name || u.username) + ", level " + have + " "; var b = document.createElement("button"); b.type = "button"; b.textContent = "Sign out"; b.onclick = function () { ["masorah_user", "masorah_token"].forEach(function (k) { sessionStorage.removeItem(k); }); ["masorah_session", "masorah_session_ts"].forEach(function (k) { localStorage.removeItem(k); }); location.href = S + "index.html"; }; w.appendChild(b); } else w.innerHTML = '<a href="' + S + 'login.html">Sign in</a>';
    banner.insertBefore(d, banner.firstChild);
  }
  function url(a) { return a.charAt(0) === "g" ? G + a.slice(2) : S + a.slice(2); }
  var css = '.mnav{display:flex;flex:1 1 0;min-width:0;align-items:center;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;gap:0}.mnav::-webkit-scrollbar{display:none}' +
    '.mlev{display:flex;gap:4px;align-items:center;font:500 13.5px/1.2 "EB Garamond",Georgia,serif;color:#6a5a30;border-bottom:1px solid #eee2bd;margin:0 -4px;padding:3px 4px;overflow-x:auto;scrollbar-width:none;white-space:nowrap}.mlev::-webkit-scrollbar{display:none}.mlev a{color:#6a5a30;text-decoration:none;padding:3px 10px;border-radius:14px}.mlev a b{font:600 11px Cinzel,serif;color:#7a5c14}.mlev a:hover{background:#fff8e8}.mlev a.on{background:#7a5c14;color:#fff}.mlev a.on b{color:#fff}.mlev .who{margin-left:auto;padding-left:12px}.mlev .who a{background:#7a5c14;color:#fff;font-weight:600;padding:3px 14px}.mlev .who button{border:1px solid #e2d3a6;background:#fff;color:#7a5c14;border-radius:14px;font:500 13px "EB Garamond",serif;padding:2px 10px;cursor:pointer}@media print{.mlev{display:none}}' +
    '.mnav a,.mnav button{flex:none;background:none;border:0;border-bottom:3px solid transparent;padding:9px var(--np,10px) 7px;font:500 var(--nf,15.5px)/1.3 "EB Garamond",Georgia,serif;color:#3a2a10;text-decoration:none;white-space:nowrap;cursor:pointer;border-radius:7px 7px 0 0}' +
    '.mnav a:hover,.mnav button:hover,.mnav [aria-expanded=true]{background:#fff8e8;color:#7a5c14}.mnav .on{color:#7a5c14;border-bottom-color:#B8860B;font-weight:700}' +
    '.mnav .ch::after{content:"";display:inline-block;width:5px;height:5px;margin-left:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-3px) rotate(45deg)}' +
    '.mmenu{position:fixed;z-index:1000;background:#fff;border:1px solid #e2d3a6;border-top:2px solid #B8860B;border-radius:0 0 9px 9px;box-shadow:0 10px 26px rgba(90,65,10,.2);padding:6px;min-width:210px;max-height:80vh;overflow:auto;display:none}.mmenu.open{display:block}' +
    '.mmenu a{display:block;padding:8px 12px;font:500 16px/1.3 "EB Garamond",Georgia,serif;color:#3a2a10;text-decoration:none;border-radius:6px}.mmenu a:hover,.mmenu a:focus{background:#fff8e8;color:#7a5c14}.mmenu a.on{font-weight:700;color:#7a5c14}.mmenu b{display:block;padding:9px 12px 3px;font:700 12.5px/1.2 "Cinzel",serif;letter-spacing:.05em;color:#7a5c14;break-after:avoid;break-inside:avoid}.mmenu a{break-inside:avoid}.mmenu.wide{columns:5 160px;column-gap:14px;column-rule:1px solid #f0e7cc;width:min(980px,96vw);padding:10px 12px 14px}.mnav .sep{flex:none;width:1px;height:24px;margin:0 8px;background:#e2d3a6}' +
    '.banner-row{flex-wrap:nowrap!important}@media(max-width:760px){.banner-row .brand h1,.banner-row .brand p{display:none}}';
  window.MasorahNav = function (host, here) {
    if (!document.getElementById("mnav-css")) { var st = document.createElement("style"); st.id = "mnav-css"; st.textContent = css; document.head.appendChild(st); }
    levels(host.closest(".banner")); var bar = document.createElement("nav"); bar.className = "mnav"; bar.setAttribute("aria-label", "All pages"); var menu = document.createElement("div"); menu.className = "mmenu"; menu.id = "mmenu"; document.body.appendChild(menu); var openAt = -1, timer = 0;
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
    host.replaceWith(bar); var cur = "";
    function mark(a) {
      cur = a || ""; var top = cur.split("/")[0], own = ITEMS.findIndex(function (x) { return x !== "|" && !x[2] && x[1] === cur; });
      bar.querySelectorAll("[data-i]").forEach(function (e) { var x = ITEMS[+e.dataset.i], on = own >= 0 ? +e.dataset.i === own : x[1] === cur || x[1] === top || (x[2] || []).some(function (y) { return y[1] === cur; }); e.classList.toggle("on", on); if (on && !x[2]) e.setAttribute("aria-current", "page"); else e.removeAttribute("aria-current"); if (on && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = e.offsetLeft - bar.clientWidth / 2 + e.offsetWidth / 2; });
    }
    function fit() {      // smaller type and spacing before anything has to scroll; never a second line
      var sizes = [[15.5, 10], [15, 8], [14.5, 7], [14, 6], [13.5, 5]];
      for (var i = 0; i < sizes.length; i++) { bar.style.setProperty("--nf", sizes[i][0] + "px"); bar.style.setProperty("--np", sizes[i][1] + "px"); if (bar.scrollWidth <= bar.clientWidth + 1) break; }
      mark(cur);
    }
    addEventListener("resize", fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); mark(here); fit(); setTimeout(fit, 400); return { mark: mark, fit: fit, element: bar };
  };
})();
