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
    if (!nav) return;
    window.MasorahNav(nav, 's:' + here);
  }
  function stick() {
    var css = document.createElement('style'); css.textContent = '#apiPill{display:none!important}@media(min-width:761px){.banner{position:sticky!important;top:0;z-index:100}}.banner-row{height:auto!important;min-height:56px;max-width:none!important;gap:12px!important;padding-top:3px!important;padding-bottom:3px!important}.banner{height:auto!important;padding-left:18px!important;padding-right:18px!important}.brand{padding-right:12px!important;gap:9px!important;flex:none}.brand-glyph{font-size:30px!important}.brand h1{font-size:16px!important}.brand p,.brand-text p{display:none!important}.status-cluster{flex:none;gap:7px!important}@media(max-width:1250px){.status-cluster>*:not(.pill):not(.font-ctrl){display:none}}@media(max-width:1000px){.status-cluster .font-ctrl{display:none}}'; document.head.appendChild(css);
  }
  ready(function () {
    stick(); buildNav();
    wireBrandClick();
    injectFontCtrl(); feedback(); chips();
    var s = document.createElement('script'); s.src = 'live-link.js'; document.body.appendChild(s);
  });

  // ── The same line of chips on every page: services, graphics card, AI models, Juri. Each one opens the page behind it.
  function chips() {
    if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || window.MasorahAdmin === false || (window.MasorahJuri || []).indexOf((location.pathname.split('/').pop() || '').toLowerCase()) < 0) return; var ban = document.querySelector('.banner'); if (!ban) return;
    var css = document.createElement('style'); css.textContent = '.mchips{display:flex;gap:7px;padding:0 2px 6px;overflow-x:auto;scrollbar-width:none;align-items:center}.mchips::-webkit-scrollbar{display:none}.mchips a{flex:none;font:500 12px/1.5 "JetBrains Mono",monospace;padding:2px 10px;border:1px solid #e2d3a6;border-radius:20px;background:#fff;color:#6a5a30;text-decoration:none;white-space:nowrap}.mchips a.on{border-color:#2e7d32;background:#e8f5e9;color:#1b5e20}.mchips a.no{border-color:#c07000;background:#fff3e0;color:#8a4b00}.mchips a:hover{border-color:#B8860B}@media print{.mchips{display:none}}'; document.head.appendChild(css);
    var d = document.createElement('div'); d.className = 'mchips'; d.setAttribute('aria-label', 'State of the services'); ban.appendChild(d); var G = 'http://127.0.0.1:8080/ui#', A = location.port === '8000' ? '' : 'http://localhost:8000';
    function put(L) { d.innerHTML = ''; L.forEach(function (x) { var a = document.createElement('a'); a.href = x[2]; a.className = x[1]; a.textContent = x[0]; if (x[3]) a.title = x[3]; d.appendChild(a); }); window.dispatchEvent(new Event('resize')); }
    function ask() { fetch(A + '/api/v1/state', { signal: AbortSignal.timeout(9000) }).then(function (r) { return r.json(); }).then(function (s) { put([['Gateway ' + (s.gateway ? 'active' : 'stopped'), s.gateway ? 'on' : 'no', G + 'gateway/dash'], ['masorah.io active', 'on', G + 'registry'], [s.gpu ? 'GPU: ' + s.gpu.agent : 'GPU free', s.gpu ? 'on' : '', G + 'juri', s.gpu ? s.gpu.what : ''], ['AI models ' + s.models_ready + ' of ' + s.models, s.models_ready > 1 ? 'on' : 'no', G + 'gateway/keys', 'Add free keys here'], ['Juri: ' + s.working + ' at work', s.working ? 'on' : '', G + 'juri'], [s.seven_pct ? 'Seven witnesses ' + s.seven_pct + '%' : 'Sassoon ' + (s.surviving_pct || s.aligned_pct || 0) + '%', '', G + 'align/now', 'Words aligned, of the text on the surviving leaves read so far. Goal 99%']]); }).catch(function () { put([['masorah.io is not answering', 'no', G + 'juri']]); }); }
    ask(); setInterval(function () { if (!document.hidden) ask(); }, 30000);
  }

  // ── Feedback: on every page. It goes to the project computer, where Juri shows it. The public copy has no such place, so it gives the text back to copy.
  function feedback() {
    var css = document.createElement('style'); css.textContent = '#fbB{padding:5px 12px;border:1px solid #e2d3a6;border-radius:20px;background:#fff;color:#7a5c14;font:500 14.5px "EB Garamond",serif;cursor:pointer;white-space:nowrap}#fbB:hover{background:#fff8e8;border-color:#B8860B}@media(max-width:900px){#fbB{display:none}}#fbD{border:1px solid #B8860B;border-radius:10px;padding:18px 20px;width:min(560px,94vw);margin:auto;color:#1a1208;background:#fff;font:1.03rem/1.5 "EB Garamond",serif}#fbD::backdrop{background:rgba(26,18,8,.45)}#fbD h2{font:600 1.25rem Cinzel,serif;margin-bottom:10px}#fbD label{display:block;margin:9px 0 3px;font-weight:600;white-space:normal}#fbD input[type=text],#fbD textarea{width:100%;padding:7px 10px;border:1px solid #c9b98a;border-radius:7px;font:inherit;background:#fff;color:inherit}#fbD .r{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin-top:14px}#fbD .r button{padding:7px 14px;border:1px solid #B8860B;border-radius:7px;background:#fff;color:#7a5c14;font:600 13px Cinzel,serif;cursor:pointer}#fbD .r button.p{background:#7a5c14;color:#fff}@media print{#fbB{display:none}}'; document.head.appendChild(css);
    var b = document.createElement('button'); b.id = 'fbB'; b.type = 'button'; b.textContent = 'Feedback'; var cl = document.querySelector('.status-cluster'); if (cl) cl.insertBefore(b, cl.firstChild); else return;
    var d = document.createElement('dialog'); d.id = 'fbD'; d.setAttribute('aria-labelledby', 'fbH');
    d.innerHTML = '<form method="dialog"><h2 id="fbH">Feedback</h2><label style="display:inline"><input type="radio" name="fbk" value="problem" checked> A problem</label> &nbsp; <label style="display:inline"><input type="radio" name="fbk" value="idea"> An idea</label><label for="fbt">Short title</label><input type="text" id="fbt" maxlength="160"><label for="fbx">What happened, or what would help</label><textarea id="fbx" rows="6" maxlength="4000"></textarea><label for="fbm">Your e-mail, if you want an answer</label><input type="text" id="fbm" maxlength="120"><p id="fbs" role="status" style="margin-top:8px"></p><div class="r"><button type="button" class="p" id="fbo">Send</button><button value="x">Close</button></div></form>';
    document.body.appendChild(d); var $ = function (i) { return document.getElementById(i); }, local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    function open() { $('fbs').textContent = ''; $('fbo').disabled = false; d.showModal(); $('fbt').focus(); }
    b.onclick = open; document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-feedback]')) { e.preventDefault(); open(); } });
    if (!local) $('fbo').textContent = 'Copy the message';
    $('fbo').onclick = function () {
      var m = { kind: d.querySelector('[name=fbk]:checked').value, title: $('fbt').value.trim(), text: $('fbx').value.trim(), mail: $('fbm').value.trim(), page: location.pathname.split('/').pop() + location.search, browser: navigator.userAgent.slice(0, 200) };
      if (m.title.length < 3 || m.text.length < 5) { $('fbs').textContent = 'Please write a short title and a sentence or two.'; return; }
      if (!local) return navigator.clipboard.writeText(m.title + '\n\n' + m.text + '\n\nPage: ' + m.page).then(function () { $('fbs').innerHTML = 'Copied. Send it with <a href="login.html">Request access</a> or to <a href="mailto:mark.corley@fau.de">mark.corley@fau.de</a>.'; }, function () { $('fbs').textContent = 'The browser did not allow copying. Select the text and copy it.'; });
      $('fbo').disabled = true;
      fetch((location.port === '8000' ? '' : 'http://localhost:8000') + '/api/v1/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) }).then(function (r) { if (!r.ok) throw 0; $('fbs').textContent = 'Saved. Thank you.'; $('fbt').value = $('fbx').value = ''; }).catch(function () { $('fbs').textContent = 'It could not be saved. The masorah.io service may still be starting. Your text is still here, so try again in a minute.'; $('fbo').disabled = false; });
    };
  }

  // ── 1. Brand click ──────────────────────────────────────────
  function wireBrandClick() {
    var brand = document.querySelector('.brand');
    if (!brand) return;
    var here = (location.pathname.split('/').pop() || '').toLowerCase();
    var target = 'index.html';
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
  // Three levels. First: open to every visitor. Second: the workbench, in the order of the research. Third: Juri, for the administrator only.
  // An entry without an address is a heading inside a menu.
  var ITEMS = [
    ["Start", "s:index.html"], ["Manuscripts", "s:manuscripts.html"], ["Scriptorium", "s:scriptorium.html"], ["Reader", "s:reader.html"], ["Map", "s:map.html"], ["Glyphs", "s:fonts.html"], ["About", "s:about.html"], "|",
    ["Workbench", "s:workbench.html", [
      ["1 Read", ""], ["Overview", "s:workbench.html"], ["Archives", "s:archives.html"], ["Transcriber", "s:transcriber.html"], ["Annotate", "s:annotate.html"], ["Paleography", "s:paleography.html"], ["Provenance", "s:provenance.html"],
      ["2 Check", ""], ["Quick check", "g:quick"], ["Letters", "g:chars"], ["Words", "g:words"], ["Phrases", "g:phrases"], ["Masorah notes", "g:notes"], ["Review sheets", "g:align/sheets"],
      ["3 Align", ""], ["The seven in full", "s:seven.html"], ["Alignment, progress", "g:align/now"], ["Side by side", "g:align/read"], ["Every manuscript", "s:progress.html"], ["Principia", "s:principia.html"],
      ["4 Compare", ""], ["Any witnesses", "s:compare.html"], ["Dead Sea Scrolls", "s:scrolls.html"], ["Scripts and spelling", "s:analysis.html"], ["Coherence", "s:coherence.html"], ["Agreement graph", "s:graph.html"],
      ["5 Explain", ""], ["Variants and scribes", "s:variants.html"], ["Findings", "g:align/breuer"], ["CBGM, step by step", "g:align/cbgm"], ["Family tree", "g:align/more"], ["For Münster", "s:intf.html"]]],
    ["Juri", "g:juri", [
      ["Agents", ""], ["Juri and Hina", "g:juri"], ["Control", "g:control"], ["Skills", "g:skills"], ["Research AI", "g:deep"],
      ["Operate", ""], ["Dashboard", "g:gateway/dash"], ["Approvals", "g:gateway/calls"], ["Keys and routes", "g:gateway/keys"], ["Pipeline", "s:pipeline.html"],
      ["Govern", ""], ["Registry and policies", "g:registry"], ["Costs", "g:cost"], ["Governance", "g:gov"], ["Architecture", "s:architecture.html"],
      ["Publish", ""], ["Write a paper", "s:publish.html"], ["Results", "s:output.html"], ["Findings of Hina", "g:hina"], ["masorah.io", "g:publish"]], "admin"]
  ];
  // Everything under Juri is for the administrator: on the page of the Gateway, which this computer gives only to its owner, and on the site for a user of level 4. The agents have their own token.
  function admin() { if (location.port === "8080") return true; if (!LOCAL) return false; try { var u = JSON.parse(sessionStorage.getItem("masorah_user") || "null"); return !u || +u.level >= 4; } catch (e) { return false; } }
  var ADMIN = window.MasorahAdmin = admin(), CLOSED = ["architecture.html", "chat.html", "pipeline.html", "publish.html"];
  window.MasorahJuri = ["architecture.html", "chat.html", "pipeline.html", "pipeline-classic.html", "publish.html", "output.html"];
  if (!ADMIN) { ITEMS = ITEMS.filter(function (x) { return x[3] !== "admin"; }).map(function (x) { return !x[2] ? x : [x[0], x[1], x[2].filter(function (y) { return y[1].charAt(0) !== "g"; })]; }); if (CLOSED.indexOf((location.pathname.split("/").pop() || "").toLowerCase()) >= 0) { var shut_ = function () { document.body.innerHTML = '<main style="max-width:640px;margin:18vh auto;padding:0 20px;font:20px/1.5 Georgia,serif;color:#3a2a10"><h1 style="font-size:28px">Only for the administrator</h1><p>This page belongs to the running of the agents. Sign in with an administrator account on the project computer.</p><p><a href="index.html" style="color:#7a5c14">To the first page</a></p></main>'; }; if (document.body) shut_(); else document.addEventListener("DOMContentLoaded", shut_); return window.MasorahNav = function (h) { h.remove(); }; } }
  if (!LOCAL) ITEMS = ITEMS.filter(function (x) { return x === "|" || x[1].charAt(0) !== "g" || x[2]; }).map(function (x) { return !x[2] ? x : [x[0], x[1], x[2].filter(function (y) { return y[1].charAt(0) !== "g" && y[1] !== "s:intf.html"; }).filter(function (y, i, a) { return y[1] || a[i + 1] && a[i + 1][1]; })]; });
  function url(a) { return a.charAt(0) === "g" ? G + a.slice(2) : S + a.slice(2); }
  var css = '.mnav{display:flex;flex:1 1 0;min-width:0;align-items:center;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;gap:0}.mnav::-webkit-scrollbar{display:none}' +
    '.mnav a,.mnav button{flex:none;background:none;border:0;border-bottom:3px solid transparent;padding:9px var(--np,10px) 7px;font:500 var(--nf,15.5px)/1.3 "EB Garamond",Georgia,serif;color:#3a2a10;text-decoration:none;white-space:nowrap;cursor:pointer;border-radius:7px 7px 0 0}' +
    '.mnav a:hover,.mnav button:hover,.mnav [aria-expanded=true]{background:#fff8e8;color:#7a5c14}.mnav .on{color:#7a5c14;border-bottom-color:#B8860B;font-weight:700}' +
    '.mnav .ch::after{content:"";display:inline-block;width:5px;height:5px;margin-left:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-3px) rotate(45deg)}' +
    '.mmenu{position:fixed;z-index:1000;background:#fff;border:1px solid #e2d3a6;border-top:2px solid #B8860B;border-radius:0 0 9px 9px;box-shadow:0 10px 26px rgba(90,65,10,.2);padding:6px;min-width:210px;max-height:80vh;overflow:auto;display:none}.mmenu.open{display:block}' +
    '.mmenu a{display:block;padding:8px 12px;font:500 16px/1.3 "EB Garamond",Georgia,serif;color:#3a2a10;text-decoration:none;border-radius:6px}.mmenu a:hover,.mmenu a:focus{background:#fff8e8;color:#7a5c14}.mmenu a.on{font-weight:700;color:#7a5c14}.mmenu b{display:block;padding:9px 12px 3px;font:700 12.5px/1.2 "Cinzel",serif;letter-spacing:.05em;color:#7a5c14;break-after:avoid;break-inside:avoid}.mmenu a{break-inside:avoid}.mmenu.wide{columns:5 160px;column-gap:14px;column-rule:1px solid #f0e7cc;width:min(980px,96vw);padding:10px 12px 14px}.mnav .sep{flex:none;width:1px;height:24px;margin:0 8px;background:#e2d3a6}' +
    '.banner-row{flex-wrap:nowrap!important}@media(max-width:760px){.banner-row .brand h1,.banner-row .brand p{display:none}}';
  window.MasorahNav = function (host, here) {
    if (!document.getElementById("mnav-css")) { var st = document.createElement("style"); st.id = "mnav-css"; st.textContent = css; document.head.appendChild(st); }
    var bar = document.createElement("nav"); bar.className = "mnav"; bar.setAttribute("aria-label", "All pages"); var menu = document.createElement("div"); menu.className = "mmenu"; menu.id = "mmenu"; document.body.appendChild(menu); var openAt = -1, timer = 0;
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

/*dl.js*/
/* Every table and every graph on every page can be downloaded: a table as CSV, a graph as PNG or SVG, everything together as one Excel file. Pages may add their full data with window.figures. */
(function () {
  "use strict";
  if (window.MasorahFigures) return; var LIB = (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && location.port !== "8000" ? "http://localhost:8000/static/" : "") + "assets/lib/xlsx.full.min.js", day = function () { return new Date().toISOString().slice(0, 10); };
  var css = document.createElement("style"); css.textContent = ".dlb{display:flex;justify-content:flex-end;gap:6px;margin:0 0 4px}.dlb button,.dlm button{border:1px solid #e2d3a6;background:#fff;color:#7a5c14;border-radius:6px;font:600 12px/1 'Cinzel',serif;padding:5px 9px;cursor:pointer}.dlb button:hover,.dlm button:hover{background:#fff8e8}.dlo{flex:none;border:1px solid #B8860B;background:#fff8e8;color:#7a5c14;border-radius:20px;font:600 12.5px/1 'Cinzel',serif;padding:6px 12px;cursor:pointer}.dlm{position:fixed;z-index:1200;right:18px;top:96px;width:min(440px,94vw);max-height:76vh;overflow:auto;background:#fff;border:1px solid #B8860B;border-radius:10px;box-shadow:0 14px 40px rgba(60,40,5,.3);padding:14px 16px;font:16px/1.4 'EB Garamond',serif;color:#1a1208}.dlm h3{font:600 1.05rem 'Cinzel',serif;margin:0 0 8px;color:#1a1208}.dlm div.r{display:flex;gap:7px;align-items:center;padding:6px 0;border-bottom:1px solid #f0e7cc}.dlm div.r span{flex:1;min-width:0}@media print{.dlb,.dlo,.dlm{display:none!important}}"; document.head.appendChild(css);
  function clean(t) { return String(t || "").replace(/\s+/g, " ").trim(); }
  function label(e) {
    var n = e.getAttribute("data-name") || e.tagName !== "TABLE" && e.getAttribute("aria-label"); if (n) return clean(n); var x = e;
    while (x && x !== document.body) { var p = x; while ((p = p.previousElementSibling)) { var h = /^H[1-4]$|^SUMMARY$/.test(p.tagName) ? p : p.querySelector && p.querySelector("h1,h2,h3,h4"); if (h && clean(h.textContent)) return clean(h.textContent); } x = x.parentElement; if (x && x.tagName === "DETAILS") { var s = x.querySelector("summary"); if (s) return clean(s.textContent); } }
    return clean(document.title.replace(/^.*—\s*/, "")) || "Table";
  }
  function rows(t) { return Array.from(t.rows, function (r) { var o = []; Array.from(r.cells).forEach(function (c) { var i = c.querySelector("input[type=text],select"); o.push(i ? i.value : clean(c.innerText === undefined ? c.textContent : c.innerText)); for (var k = 1; k < c.colSpan; k++) o.push(""); }); return o; }); }
  function num(v) { return /^-?\d{1,3}(,\d{3})+(\.\d+)?$|^-?\d+(\.\d+)?$/.test(v) ? +String(v).replace(/,/g, "") : v; }
  function name(n, x) { return "Masorah " + clean(n).replace(/[^\p{L}\p{N} ._-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 80) + " " + day() + "." + x; }
  function give(b, n) { var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  function csv(R, n) { give(new Blob(["\ufeff" + R.map(function (r) { return r.map(function (v) { v = v == null ? "" : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(","); }).join("\r\n")], { type: "text/csv;charset=utf-8" }), name(n, "csv")); }
  var KEEP = ["fill", "fill-opacity", "stroke", "stroke-width", "stroke-opacity", "stroke-dasharray", "opacity", "font-family", "font-size", "font-weight", "font-style", "text-anchor", "paint-order"];
  function drawing(s) { var c = s.cloneNode(true), A = [s].concat(Array.from(s.querySelectorAll("*"))), B = [c].concat(Array.from(c.querySelectorAll("*"))), r = s.getBoundingClientRect(); A.forEach(function (e, i) { var q = getComputedStyle(e), o = ""; KEEP.forEach(function (k) { var v = q.getPropertyValue(k); if (v) o += k + ":" + v + ";"; }); B[i].setAttribute("style", o + (q.display === "none" ? "display:none" : "")); }); c.setAttribute("xmlns", "http://www.w3.org/2000/svg"); if (!c.getAttribute("viewBox")) c.setAttribute("viewBox", "0 0 " + r.width + " " + r.height); c.setAttribute("width", r.width); c.setAttribute("height", r.height); var bg = document.createElementNS("http://www.w3.org/2000/svg", "rect"); bg.setAttribute("width", "100%"); bg.setAttribute("height", "100%"); bg.setAttribute("fill", "#fffdf6"); var vb = c.getAttribute("viewBox").split(/[ ,]+/); bg.setAttribute("x", vb[0]); bg.setAttribute("y", vb[1]); c.insertBefore(bg, c.firstChild); return { t: new XMLSerializer().serializeToString(c), w: r.width, h: r.height }; }
  function svg(s, n) { give(new Blob([drawing(s).t], { type: "image/svg+xml" }), name(n, "svg")); }
  function png(s, n) { var d = drawing(s), i = new Image(); i.onload = function () { var c = document.createElement("canvas"); c.width = d.w * 2; c.height = d.h * 2; var g = c.getContext("2d"); g.scale(2, 2); g.drawImage(i, 0, 0, d.w, d.h); c.toBlob(function (b) { give(b, name(n, "png")); }); }; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(d.t); }
  function seen(e) { return e.getClientRects().length > 0 || e.closest("details"); }
  function tables() { return Array.from(document.querySelectorAll("table")).filter(function (t) { return t.rows.length > 2 && !t.closest(".dlm,[data-nodl]") && seen(t); }); }
  function graphs() { return Array.from(document.querySelectorAll("svg")).filter(function (s) { var r = s.getBoundingClientRect(); return r.width > 260 && r.height > 120 && s.childNodes.length && !s.querySelector("image") && !s.closest(".gv,#stage,#view,button,a,.dlm") && s.id !== "ov"; }); }
  function more() { try { return (window.figures ? window.figures() : []).filter(function (x) { return x && x.rows && x.rows.length > 1; }); } catch (e) { return []; } }
  function excel(done) {
    var go = function () {
      var W = XLSX.utils.book_new(), used = {}, add = function (n, R) { var k = clean(n).replace(/[\\\/?*\[\]:]/g, " ").slice(0, 27) || "Table", b = k, i = 2; while (used[b.toLowerCase()]) b = k.slice(0, 24) + " " + i++; used[b.toLowerCase()] = 1; XLSX.utils.book_append_sheet(W, XLSX.utils.aoa_to_sheet(R.map(function (r) { return r.map(function (v) { return typeof v === "string" ? num(v) : v; }); })), b); };
      add("About", [["Masorah", clean(document.title)], ["Address", location.href], ["Downloaded", new Date().toLocaleString("en-GB")], ["Note", "Figures from machine readings unless the table says otherwise. Agreement is not descent."]]); more().forEach(function (x) { add(x.name, x.rows); }); tables().forEach(function (t) { add(label(t), rows(t)); });
      give(new Blob([XLSX.write(W, { type: "array", bookType: "xlsx" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), name(document.title.replace(/^.*—\s*/, "") + " figures", "xlsx")); if (done) done();
    }; if (window.XLSX) return go(); var s = document.createElement("script"); s.src = LIB; s.onload = go; s.onerror = function () { if (done) done("The Excel part could not be loaded. The CSV files work."); }; document.head.appendChild(s);
  }
  function menu() {
    var o = document.querySelector(".dlm"); if (o) return o.remove(); var m = document.createElement("div"); m.className = "dlm"; m.setAttribute("role", "dialog"); m.setAttribute("aria-label", "Download figures"); var T = tables(), G = graphs(), M = more(), row = function (n, b) { return '<div class="r"><span></span>' + b + "</div>"; };
    m.innerHTML = '<h3>Download the figures of this page</h3><div class="r"><span><b>Everything in one Excel file</b></span><button data-x="1">Excel</button></div><div id="dll"></div><p style="margin:10px 0 0;color:#6a5a30;font-size:.92rem">Tables hold what you see now. Change the filters first if you want other rows.</p><p style="margin:8px 0 0"><button data-c="1">Close</button></p>'; var l = m.querySelector("#dll");
    [[M, "m"], [T, "t"], [G, "g"]].forEach(function (z) { z[0].forEach(function (e, i) { l.insertAdjacentHTML("beforeend", row("", z[1] === "g" ? '<button data-g="' + i + '" data-f="png">PNG</button><button data-g="' + i + '" data-f="svg">SVG</button>' : '<button data-' + z[1] + '="' + i + '">CSV</button>')); l.lastChild.firstChild.textContent = z[1] === "m" ? e.name + ", " + (e.rows.length - 1).toLocaleString() + " rows" : label(e) + (z[1] === "t" ? ", " + (e.rows.length - 1).toLocaleString() + " rows" : ", graph"); }); }); if (!l.children.length) l.innerHTML = "<p>No table or graph is on this page yet.</p>";
    m.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; var d = b.dataset; if (d.c) return m.remove(); if (d.x) { b.disabled = true; return excel(function (er) { b.disabled = false; if (er) b.parentNode.firstChild.textContent = er; }); } if (d.m) return csv(M[d.m].rows, M[d.m].name); if (d.t) return csv(rows(T[d.t]), label(T[d.t])); if (d.g) (d.f === "png" ? png : svg)(G[d.g], label(G[d.g])); }; document.body.appendChild(m);
  }
  function mark() {        // a small button at each table and graph
    tables().forEach(function (t) { var h = t.parentElement && /^(sc|tb|mx)$/.test(t.parentElement.className) ? t.parentElement : t; if (h.previousElementSibling && h.previousElementSibling.classList.contains("dlb")) return; var d = document.createElement("div"); d.className = "dlb"; d.innerHTML = "<button>Download CSV</button>"; d.firstChild.onclick = function () { var q = h === t ? t : h.querySelector("table"); if (q) csv(rows(q), label(h)); }; h.parentNode.insertBefore(d, h); });
    graphs().forEach(function (s) { if (s.previousElementSibling && s.previousElementSibling.classList.contains("dlb")) return; var d = document.createElement("div"); d.className = "dlb"; d.innerHTML = "<button>PNG</button><button>SVG</button>"; d.firstChild.onclick = function () { png(s, label(s)); }; d.lastChild.onclick = function () { svg(s, label(s)); }; s.parentNode.insertBefore(d, s); });
  }
  var tm = 0; function soon() { clearTimeout(tm); tm = setTimeout(start, 500); }
  function put(host, first) { if (!host || host.querySelector(".dlo")) return; var b = document.createElement("button"); b.className = "dlo"; b.type = "button"; b.textContent = "Download figures"; b.onclick = menu; host.insertBefore(b, first ? host.firstChild : null); }
  function start() { var a = document.querySelector(".status-cluster") || (document.getElementById("p-gate") || {}).parentNode; put(a, true); var b = a && a.querySelector(".dlo"), c = document.querySelector(".mchips"); if (c && b && !b.getClientRects().length) put(c, true); mark(); }
  window.MasorahFigures = { menu: menu, csv: csv, png: png, svg: svg, excel: excel, start: start }; if (/[?&]pane=/.test(location.search)) return;
  setTimeout(start, 1200); setTimeout(start, 4000); new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true });
})();

