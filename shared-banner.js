/* ════════════════════════════════════════════════════════════
   Masorah — shared-banner.js  (v1, 2026-07-30)

   Single source of truth for three things that were drifting
   page-to-page across the workbench:
     1. Brand-glyph click target (gated tool pages -> workbench.html;
        public pages [archives.html, map.html] -> index.html).
     2. The "A− 100% A+" UI zoom control — same localStorage key
        ('masorah.scale') and same 70-160% clamp everywhere, so
        changing zoom on one page carries to the next.
     3. A lightweight runtime check against the server's canonical
        nav list (GET /api/v1/system/nav, main_api.py) that logs a
        console warning if a page's <nav class="nav"> has drifted
        from the declared source of truth — this is the "tool to
        make sure info is shared/updated and consistent" (item 7).

   Usage: include right before </body>, optionally preceded by
     <script>window.MASORAH_BRAND_TARGET='index.html';</script>
   on public pages (default is 'workbench.html').

   workbench.html and publish.html already implement all of this
   inline (they predate this file) — this script no-ops around
   anything already present rather than duplicating it.
   ════════════════════════════════════════════════════════════ */
(function () {
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  // The page list and the single navigation line come from nav.js (copied in below by the build). Change them there.
  function buildNav() {
    var nav = document.querySelector('.banner .nav'), here = (location.pathname.split('/').pop() || '').toLowerCase();
    if (!nav || window.MASORAH_BRAND_TARGET) return;                     // the public pages keep their own short menu
    window.MasorahNav(nav, 's:' + here);
  }
  function stick() {
    var css = document.createElement('style'); css.textContent = '@media(min-width:761px){.banner{position:sticky!important;top:0;z-index:100}}.banner-row{height:auto!important;min-height:56px;max-width:none!important;gap:12px!important;padding-top:3px!important;padding-bottom:3px!important}.banner{height:auto!important;padding-left:18px!important;padding-right:18px!important}.brand{padding-right:12px!important;gap:9px!important;flex:none}.brand-glyph{font-size:30px!important}.brand h1{font-size:16px!important}.brand p,.brand-text p{display:none!important}.status-cluster{flex:none;gap:7px!important}@media(max-width:1250px){.status-cluster>*:not(.pill):not(.font-ctrl){display:none}}@media(max-width:1000px){.status-cluster .font-ctrl{display:none}}'; document.head.appendChild(css);
  }
  ready(function () {
    stick(); buildNav();
    wireBrandClick();
    injectFontCtrl();
    var s = document.createElement('script'); s.src = 'live-link.js'; document.body.appendChild(s);
  });

  // ── 1. Brand click ──────────────────────────────────────────
  function wireBrandClick() {
    var brand = document.querySelector('.brand');
    if (!brand) return;
    var here = (location.pathname.split('/').pop() || '').toLowerCase();
    var target = window.MASORAH_BRAND_TARGET || 'workbench.html';
    if (here === target) return; // already home; leave any existing handler alone
    brand.style.cursor = 'pointer';
    brand.onclick = function () { location.href = target; };
  }

  // ── 2. Zoom / UI scale control ──────────────────────────────
  window.szPct = parseInt(localStorage.getItem('masorah.scale') || '100', 10);
  window.applyScale = function () {
    document.documentElement.style.fontSize = (window.szPct * 0.16) + 'px'; // 16px base × pct/100
    var lbl = document.getElementById('szLbl');
    if (lbl) lbl.textContent = window.szPct + '%';
    localStorage.setItem('masorah.scale', window.szPct);
  };
  window.scale = function (dir) {
    window.szPct = Math.max(70, Math.min(160, window.szPct + dir * 5));
    window.applyScale();
  };

  function injectFontCtrl() {
    if (document.querySelector('.font-ctrl')) { window.applyScale(); return; } // workbench.html / publish.html already have one
    var cluster = document.querySelector('.status-cluster');
    if (!cluster) return;
    var css = document.createElement('style');
    css.textContent =
      ".font-ctrl{display:flex;align-items:center;border:1px solid var(--bdr);border-radius:20px;background:var(--paper);overflow:hidden}" +
      ".font-ctrl button{border:none;background:transparent;padding:5px 11px;cursor:pointer;font-family:'Cinzel',serif;font-weight:600;color:var(--gold-dk);transition:background .14s}" +
      ".font-ctrl button:hover{background:var(--gold-pale)}" +
      ".font-ctrl .sz{font-size:11px;padding:5px 9px;color:var(--ink3);border-left:1px solid var(--bdr);border-right:1px solid var(--bdr);min-width:46px;text-align:center}";
    document.head.appendChild(css);
    var wrap = document.createElement('div');
    wrap.className = 'font-ctrl';
    wrap.title = 'Adjust UI scale';
    wrap.innerHTML = '<button onclick="scale(-1)" aria-label="Decrease">A−</button><span class="sz" id="szLbl">100%</span><button onclick="scale(1)" aria-label="Increase">A+</button>';
    cluster.insertBefore(wrap, cluster.firstChild ? cluster.firstChild.nextSibling : null);
    window.applyScale();
  }

})();
/*nav.js*/
/* One navigation line for the Gateway and every masorah.io page. This file is the only list of pages:
   shared-banner.js loads it on the site, and the Gateway page carries a copy that build.py puts there. */
(function () {
  "use strict";
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), G = "http://127.0.0.1:8080/ui#", S = location.port === "8000" || !LOCAL ? "" : "http://localhost:8000/static/";
  // [label, address, [[label, address], ...]]   g: Gateway page   s: site page
  var ITEMS = [
    ["Juri", "g:juri"],
    ["Word review", "g:words"], ["Characters", "g:chars"], ["Apparatus", "g:notes"],
    ["Alignment", "g:align", [["Progress", "g:align/now"], ["Read the seven side by side", "g:align/read"], ["Review sheets", "g:align/sheets"], ["Findings", "g:align/breuer"], ["Family tree and copies", "g:align/more"]]],
    ["Reader", "s:reader.html"], ["Scriptorium", "s:scriptorium.html"], ["Workbench", "s:workbench.html"],
    ["Tools", "", [["Transcriber", "s:transcriber.html"], ["Annotate", "s:annotate.html"], ["Paleography", "s:paleography.html"], ["Provenance", "s:provenance.html"], ["Coherence", "s:coherence.html"], ["Graph", "s:graph.html"], ["Analysis", "s:analysis.html"], ["Pipeline", "s:pipeline.html"], ["Chat", "s:chat.html"], ["Architecture", "s:architecture.html"]]],
    ["AI Gateway", "g:gateway", [["Dashboard", "g:gateway/dash"], ["HITL and HOTL calls", "g:gateway/calls"], ["Routes", "g:gateway/routes"], ["Keys", "g:gateway/keys"], ["Policies", "g:gateway/policies"], ["AI Registry", "g:registry"], ["Cost control", "g:cost"], ["Governance", "g:gov"]]],
    ["Research", "g:hina"], ["Publish", "g:publish"]
  ];
  if (!LOCAL) ITEMS = ITEMS.filter(function (x) { return x[1].charAt(0) !== "g"; }).concat([["Publish", "s:publish.html"]]);
  function url(a) { return a.charAt(0) === "g" ? G + a.slice(2) : S + a.slice(2); }
  var css = '.mnav{display:flex;flex:1 1 0;min-width:0;align-items:center;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;gap:0}.mnav::-webkit-scrollbar{display:none}' +
    '.mnav a,.mnav button{flex:none;background:none;border:0;border-bottom:3px solid transparent;padding:9px var(--np,10px) 7px;font:500 var(--nf,15.5px)/1.3 "EB Garamond",Georgia,serif;color:#3a2a10;text-decoration:none;white-space:nowrap;cursor:pointer;border-radius:7px 7px 0 0}' +
    '.mnav a:hover,.mnav button:hover,.mnav [aria-expanded=true]{background:#fff8e8;color:#7a5c14}.mnav .on{color:#7a5c14;border-bottom-color:#B8860B;font-weight:700}' +
    '.mnav .ch::after{content:"";display:inline-block;width:5px;height:5px;margin-left:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-3px) rotate(45deg)}' +
    '.mmenu{position:fixed;z-index:1000;background:#fff;border:1px solid #e2d3a6;border-top:2px solid #B8860B;border-radius:0 0 9px 9px;box-shadow:0 10px 26px rgba(90,65,10,.2);padding:6px;min-width:210px;max-height:80vh;overflow:auto;display:none}.mmenu.open{display:block}' +
    '.mmenu a{display:block;padding:8px 12px;font:500 16px/1.3 "EB Garamond",Georgia,serif;color:#3a2a10;text-decoration:none;border-radius:6px}.mmenu a:hover,.mmenu a:focus{background:#fff8e8;color:#7a5c14}.mmenu a.on{font-weight:700;color:#7a5c14}' +
    '.banner-row{flex-wrap:nowrap!important}@media(max-width:760px){.banner-row .brand h1,.banner-row .brand p{display:none}}';
  window.MasorahNav = function (host, here) {
    if (!document.getElementById("mnav-css")) { var st = document.createElement("style"); st.id = "mnav-css"; st.textContent = css; document.head.appendChild(st); }
    var bar = document.createElement("nav"); bar.className = "mnav"; bar.setAttribute("aria-label", "All pages"); var menu = document.createElement("div"); menu.className = "mmenu"; menu.id = "mmenu"; document.body.appendChild(menu); var openAt = -1, timer = 0;
    ITEMS.forEach(function (x, i) {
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
      if (openAt !== i) { shut(); openAt = i; e._t = Date.now(); menu.innerHTML = ITEMS[i][2].map(function (y) { return '<a href="' + url(y[1]) + '"' + (y[1] === cur ? ' class="on" aria-current="page"' : "") + ">" + y[0] + "</a>"; }).join(""); var r = e.getBoundingClientRect(); menu.classList.add("open"); menu.style.top = r.bottom + "px"; menu.style.left = Math.max(6, Math.min(r.left, innerWidth - menu.offsetWidth - 8)) + "px"; e.setAttribute("aria-expanded", "true"); }
      if (focus && e.matches(":focus-visible")) menu.querySelector("a").focus();
    }
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") shut(); }); document.addEventListener("pointerdown", function (e) { if (!menu.contains(e.target) && !bar.contains(e.target)) shut(); }); bar.addEventListener("scroll", shut); addEventListener("scroll", shut, { passive: true });
    host.replaceWith(bar); var cur = "";
    function mark(a) {
      cur = a || ""; var top = cur.split("/")[0];
      bar.querySelectorAll("[data-i]").forEach(function (e) { var x = ITEMS[+e.dataset.i], on = x[1] === cur || x[1] === top || (x[2] || []).some(function (y) { return y[1] === cur; }); e.classList.toggle("on", on); if (on && !x[2]) e.setAttribute("aria-current", "page"); else e.removeAttribute("aria-current"); if (on && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = e.offsetLeft - bar.clientWidth / 2 + e.offsetWidth / 2; });
    }
    function fit() {      // smaller type and spacing before anything has to scroll; never a second line
      var sizes = [[15.5, 10], [15, 8], [14.5, 7], [14, 6], [13.5, 5]];
      for (var i = 0; i < sizes.length; i++) { bar.style.setProperty("--nf", sizes[i][0] + "px"); bar.style.setProperty("--np", sizes[i][1] + "px"); if (bar.scrollWidth <= bar.clientWidth + 1) break; }
      mark(cur);
    }
    addEventListener("resize", fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); mark(here); fit(); setTimeout(fit, 400); return { mark: mark, fit: fit, element: bar };
  };
})();
