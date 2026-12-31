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
    // The level, the name and Sign out stand once, beside the menu. Older pages had their own second badge.
    document.querySelectorAll('.banner [onclick*="masorahLogout"],.banner .logout').forEach(function (b) { b.style.display = 'none'; var u = b.previousElementSibling; if (u && u.tagName !== 'BUTTON') u.style.display = 'none'; });
    wireBrandClick();
    injectFontCtrl(); feedback(); chips();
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

/*dl.js*/
/* Every page can be downloaded: as PDF, as a PowerPoint file, as an Excel file with all tables, and as text. Each table also as CSV, each graph as PNG or SVG. Pages may add their full data with window.figures. */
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
  function graphs() { return Array.from(document.querySelectorAll("svg")).filter(function (s) { var r = s.getBoundingClientRect(); return r.width > 260 && r.height > 120 && s.childNodes.length && !s.querySelector("image") && !s.closest(".gv,#stage,#view,button,a,.dlm,.duo,#meet,.face,[data-nodl]") && s.id !== "ov"; }); }
  function more() { try { return (window.figures ? window.figures() : []).filter(function (x) { return x && x.rows && x.rows.length > 1; }); } catch (e) { return []; } }
  function excel(done) {
    var go = function () {
      var W = XLSX.utils.book_new(), used = {}, add = function (n, R) { var k = clean(n).replace(/[\\\/?*\[\]:]/g, " ").slice(0, 27) || "Table", b = k, i = 2; while (used[b.toLowerCase()]) b = k.slice(0, 24) + " " + i++; used[b.toLowerCase()] = 1; XLSX.utils.book_append_sheet(W, XLSX.utils.aoa_to_sheet(R.map(function (r) { return r.map(function (v) { return typeof v === "string" ? num(v) : v; }); })), b); };
      add("About", [["Masorah", clean(document.title)], ["Address", location.href], ["Downloaded", new Date().toLocaleString("en-GB")], ["Note", "Figures from OCR readings unless the table says otherwise. Agreement is not descent."]]); more().forEach(function (x) { add(x.name, x.rows); }); tables().forEach(function (t) { add(label(t), rows(t)); });
      give(new Blob([XLSX.write(W, { type: "array", bookType: "xlsx" })], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), name(document.title.replace(/^.*—\s*/, "") + " figures", "xlsx")); if (done) done();
    }; if (window.XLSX) return go(); var s = document.createElement("script"); s.src = LIB; s.onload = go; s.onerror = function () { if (done) done("The Excel part could not be loaded. The CSV files work."); }; document.head.appendChild(s);
  }
  /* PDF: the print view of the browser, which keeps Hebrew text as text. The bars and buttons stay out. */
  function pdf() { var d = document.querySelector(".dlm"); if (d) d.remove(); var st = document.createElement("style"); st.textContent = "@page{size:A4;margin:16mm 14mm}@media print{.banner,.bar,#dict,.strip,.dlb,.dlo,.mchips,button,select,input,#fbB,#tmenu,nav.jump{display:none!important}body{background:#fff!important}main{max-width:none!important;padding:0!important}.card,table,svg,figure{break-inside:avoid}tr{break-inside:avoid}thead{display:table-header-group}h2,h3{break-after:avoid}.lay,.two,.two2,.wr{display:block!important}*{overflow:visible!important;max-height:none!important}a{color:inherit;text-decoration:none}main::after{content:'" + location.href.replace(/'/g, "").split("?")[0] + ", " + day() + "';display:block;margin-top:14px;font-size:11px;color:#555}}"; document.head.appendChild(st); var o = Array.from(document.querySelectorAll("details:not([open])")).filter(function (x) { return x.closest("main"); }).slice(0, 60); o.forEach(function (x) { x.open = true; }); setTimeout(function () { window.print(); setTimeout(function () { st.remove(); o.forEach(function (x) { x.open = false; }); }, 1500); }, 250); }
  /* PowerPoint: a small file made here in the browser. One slide for the page, one for each graph, one or more for each table, as real text that can be edited. */
  var X = function (t) { return String(t == null ? "" : t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }, HEB = /[\u0590-\u05ff\u0700-\u074f]/;
  function run(t, z, o) { o = o || {}; return '<a:p><a:pPr algn="' + (o.c ? "ctr" : HEB.test(t) && !/[a-z]{3}/i.test(t) ? "r" : "l") + '"' + (HEB.test(t) && !/[a-z]{3}/i.test(t) ? ' rtl="1"' : "") + '/><a:r><a:rPr lang="' + (HEB.test(t) ? "he-IL" : "en-GB") + '" sz="' + z + '"' + (o.b ? ' b="1"' : "") + '><a:solidFill><a:srgbClr val="' + (o.k || "1A1208") + '"/></a:solidFill><a:latin typeface="Georgia"/><a:cs typeface="Times New Roman"/></a:rPr><a:t>' + X(t) + "</a:t></a:r></a:p>"; }
  function box(i, x, y, w, h, P) { return '<p:sp><p:nvSpPr><p:cNvPr id="' + i + '" name="Text ' + i + '"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="' + x + '" y="' + y + '"/><a:ext cx="' + w + '" cy="' + h + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square"><a:normAutofit/></a:bodyPr><a:lstStyle/>' + P + "</p:txBody></p:sp>"; }
  function grid(i, R, W) { var c = Math.max.apply(0, R.map(function (r) { return r.length; })), len = Array.from({ length: c }, function (_, k) { return Math.max(5, Math.min(44, Math.max.apply(0, R.map(function (r) { return String(r[k] || "").length; })))); }), sum = len.reduce(function (a, b) { return a + b; }, 0), z = c > 7 ? 900 : c > 5 ? 1050 : 1200; return '<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="' + i + '" name="Table ' + i + '"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="457200" y="1143000"/><a:ext cx="' + W + '" cy="' + R.length * 370000 + '"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1"/><a:tblGrid>' + len.map(function (l) { return '<a:gridCol w="' + Math.floor(W * l / sum) + '"/>'; }).join("") + "</a:tblGrid>" + R.map(function (r, n) { return '<a:tr h="370000">' + len.map(function (_, k) { return "<a:tc><a:txBody><a:bodyPr/><a:lstStyle/>" + run(String(r[k] == null ? "" : r[k]).slice(0, 160), z, { b: !n, k: n ? "1A1208" : "FFFFFF" }) + '</a:txBody><a:tcPr marL="60000" marR="60000" marT="30000" marB="30000"><a:lnB w="6350"><a:solidFill><a:srgbClr val="E2D3A6"/></a:solidFill></a:lnB><a:solidFill><a:srgbClr val="' + (n ? "FFFFFF" : "7A5C14") + '"/></a:solidFill></a:tcPr></a:tc>'; }).join("") + "</a:tr>"; }).join("") + "</a:tbl></a:graphicData></a:graphic></p:graphicFrame>"; }
  function crc(b) { var t = crc.t || (crc.t = Array.from({ length: 256 }, function (_, n) { for (var k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; })), c = 0xffffffff; for (var i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function zip(F) { var e = new TextEncoder(), out = [], dir = [], at = 0, u2 = function (v) { return [v & 255, v >> 8 & 255]; }, u4 = function (v) { return [v & 255, v >>> 8 & 255, v >>> 16 & 255, v >>> 24 & 255]; }; F.forEach(function (f) { var nm = e.encode(f[0]), b = typeof f[1] === "string" ? e.encode(f[1]) : f[1], h = [].concat(u2(20), u2(0x800), u2(0), u2(0), u2(0x5c21), u4(crc(b)), u4(b.length), u4(b.length), u2(nm.length), u2(0)); out.push(new Uint8Array([0x50, 0x4b, 3, 4].concat(h)), nm, b); dir.push(new Uint8Array([0x50, 0x4b, 1, 2].concat(u2(20), h, u2(0), u2(0), u2(0), u4(0), u4(at))), nm); at += 30 + nm.length + b.length; }); var d = dir.reduce(function (a, x) { return a + x.length; }, 0); return new Blob(out.concat(dir, [new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0].concat(u2(F.length), u2(F.length), u4(d), u4(at), u2(0)))]), { type: "application/vnd.openxmlformats-officedocument.presentationml.presentation" }); }
  function image(s) { return new Promise(function (ok) { var d = drawing(s), i = new Image(); i.onload = function () { var c = document.createElement("canvas"); c.width = d.w * 2; c.height = d.h * 2; var g = c.getContext("2d"); g.scale(2, 2); g.drawImage(i, 0, 0, d.w, d.h); c.toBlob(function (b) { b.arrayBuffer().then(function (a) { ok({ b: new Uint8Array(a), w: d.w, h: d.h }); }); }); }; i.onerror = function () { ok(null); }; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(d.t); }); }
  function pptx(done) {
    var W = 12192000, H = 6858000, IW = W - 914400, S = [], pics = [], ns = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"', head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', title = clean((document.querySelector("main h1,h1.t,#title") || {}).textContent) || clean(document.title.replace(/^.*—\s*/, "")), lead = clean((document.querySelector("main .lead,main p") || {}).textContent).slice(0, 420);
    var foot = function (i) { return box(i, 457200, H - 420000, IW, 300000, run("Masorah, masorah.io, " + day(), 1000, { k: "6A5A30" })); }, slide = function (b, rel) { S.push({ x: head + "<p:sld " + ns + '><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>' + b + "</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>", rel: rel }); }, ttl = function (t) { return box(2, 457200, 330000, IW, 700000, run(t.slice(0, 110), 2400, { b: 1, k: "7A5C14" })); };
    var nums = Array.from(document.querySelectorAll("main .st a,main .nums .num,main .fig>div")).map(function (e) { return clean(e.innerText); }).filter(Boolean).slice(0, 8);
    slide(box(2, 685800, 1500000, W - 1371600, 1300000, run(title, 3600, { b: 1, k: "7A5C14" })) + box(3, 685800, 2900000, W - 1371600, 2900000, run(lead, 1800) + nums.map(function (t) { return run(t.slice(0, 150), 1300, { k: "3A2A10" }); }).join("")) + foot(4));
    var T = more().map(function (x) { return [x.name, x.rows.slice(0, 1)[0].length ? x.rows : []]; }).concat(tables().map(function (t) { return [label(t), rows(t)]; })).filter(function (x) { return x[1].length > 1; }).slice(0, 24), G = graphs().slice(0, 12);
    Promise.all(G.map(image)).then(function (I) {
      I.forEach(function (m, k) { if (!m) return; pics.push(m.b); var q = Math.min(IW / m.w, (H - 1700000) / m.h), w = Math.round(m.w * q), h = Math.round(m.h * q); slide(ttl(label(G[k])) + '<p:pic><p:nvPicPr><p:cNvPr id="3" name="Graph" descr="' + X(label(G[k])) + '"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="' + Math.round((W - w) / 2) + '" y="1143000"/><a:ext cx="' + w + '" cy="' + h + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>' + foot(4), pics.length); });
      T.forEach(function (t) { var hd = t[1][0].slice(0, 9), B = t[1].slice(1, 53), N = Math.ceil(B.length / 13); for (var i = 0; i < N; i++) slide(ttl(t[0] + (N > 1 ? ", " + (i + 1) + " of " + N : "") + (t[1].length > 53 && i === N - 1 ? ". All " + (t[1].length - 1).toLocaleString() + " rows are in the Excel file" : "")) + grid(3, [hd].concat(B.slice(i * 13, i * 13 + 13).map(function (r) { return r.slice(0, 9); })), IW) + foot(4)); });
      var ct = "http://schemas.openxmlformats.org/package/2006/", od = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/", pm = "application/vnd.openxmlformats-officedocument.presentationml.", clr = function (n, v) { return "<a:" + n + '><a:srgbClr val="' + v + '"/></a:' + n + ">"; }, tree = '<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>', rels = function (L) { return head + '<Relationships xmlns="' + ct + 'relationships">' + L.map(function (l, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + od + l[0] + '" Target="' + l[1] + '"/>'; }).join("") + "</Relationships>"; }, fill = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>', ln = '<a:ln w="6350">' + fill + "</a:ln>";
      var F = [["[Content_Types].xml", head + '<Types xmlns="' + ct + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/ppt/presentation.xml" ContentType="' + pm + 'presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="' + pm + 'slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="' + pm + 'slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>' + S.map(function (_, i) { return '<Override PartName="/ppt/slides/slide' + (i + 1) + '.xml" ContentType="' + pm + 'slide+xml"/>'; }).join("") + "</Types>"],
        ["_rels/.rels", rels([["officeDocument", "ppt/presentation.xml"]])], ["ppt/_rels/presentation.xml.rels", rels([["slideMaster", "slideMasters/slideMaster1.xml"]].concat(S.map(function (_, i) { return ["slide", "slides/slide" + (i + 1) + ".xml"]; }), [["theme", "theme/theme1.xml"]]))],
        ["ppt/presentation.xml", head + "<p:presentation " + ns + '><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>' + S.map(function (_, i) { return '<p:sldId id="' + (256 + i) + '" r:id="rId' + (i + 2) + '"/>'; }).join("") + '</p:sldIdLst><p:sldSz cx="' + W + '" cy="' + H + '"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>'],
        ["ppt/slideMasters/slideMaster1.xml", head + "<p:sldMaster " + ns + ">" + tree + '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>'], ["ppt/slideMasters/_rels/slideMaster1.xml.rels", rels([["slideLayout", "../slideLayouts/slideLayout1.xml"], ["theme", "../theme/theme1.xml"]])],
        ["ppt/slideLayouts/slideLayout1.xml", head + "<p:sldLayout " + ns + ' type="blank" preserve="1">' + tree.replace("<p:cSld>", '<p:cSld name="Blank">') + "<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>"], ["ppt/slideLayouts/_rels/slideLayout1.xml.rels", rels([["slideMaster", "../slideMasters/slideMaster1.xml"]])],
        ["ppt/theme/theme1.xml", head + '<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Masorah"><a:themeElements><a:clrScheme name="Masorah">' + [["dk1", "1A1208"], ["lt1", "FFFFFF"], ["dk2", "7A5C14"], ["lt2", "FDFAF2"], ["accent1", "B8860B"], ["accent2", "4F8F5B"], ["accent3", "B3261E"], ["accent4", "2A78D6"], ["accent5", "7A4FC9"], ["accent6", "8FA9C9"], ["hlink", "7A5C14"], ["folHlink", "6A5A30"]].map(function (c) { return clr(c[0], c[1]); }).join("") + '</a:clrScheme><a:fontScheme name="Masorah"><a:majorFont><a:latin typeface="Georgia"/><a:ea typeface=""/><a:cs typeface="Times New Roman"/></a:majorFont><a:minorFont><a:latin typeface="Georgia"/><a:ea typeface=""/><a:cs typeface="Times New Roman"/></a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst>' + fill + fill + fill + "</a:fillStyleLst><a:lnStyleLst>" + ln + ln + ln + "</a:lnStyleLst><a:effectStyleLst>" + Array(4).join("<a:effectStyle><a:effectLst/></a:effectStyle>") + "</a:effectStyleLst><a:bgFillStyleLst>" + fill + fill + fill + "</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>"]];
      S.forEach(function (s, i) { F.push(["ppt/slides/slide" + (i + 1) + ".xml", s.x], ["ppt/slides/_rels/slide" + (i + 1) + ".xml.rels", rels([["slideLayout", "../slideLayouts/slideLayout1.xml"]].concat(s.rel ? [["image", "../media/image" + s.rel + ".png"]] : []))]); }); pics.forEach(function (b, i) { F.push(["ppt/media/image" + (i + 1) + ".png", b]); });
      give(zip(F), name(title, "pptx")); if (done) done();
    }).catch(function (e) { if (done) done("The PowerPoint file could not be made: " + e.message); });
  }
  function words() { var m = document.querySelector("main") || document.body; give(new Blob(["\ufeff" + m.innerText.replace(/\n{3,}/g, "\n\n") + "\n\n" + location.href + ", " + day() + "\n"], { type: "text/plain;charset=utf-8" }), name(document.title.replace(/^.*—\s*/, ""), "txt")); }
  function menu() {
    var o = document.querySelector(".dlm"); if (o) return o.remove(); var m = document.createElement("div"); m.className = "dlm"; m.setAttribute("role", "dialog"); m.setAttribute("aria-label", "Download this page"); var T = tables(), G = graphs(), M = more(), row = function (n, b) { return '<div class="r"><span></span>' + b + "</div>"; };
    m.innerHTML = '<h3>Download this page</h3><div class="r"><span><b>The whole page</b>, to print or to send</span><button data-k="pdf">PDF</button></div><div class="r"><span><b>Slides</b>: every graph and table, to edit</span><button data-k="pptx">PowerPoint</button></div><div class="r"><span><b>All tables</b> in one file</span><button data-x="1">Excel</button></div><div class="r"><span>The text only</span><button data-k="txt">Text</button></div><p id="dle" class="err" style="margin:0"></p><div id="dll"></div><p style="margin:10px 0 0;color:#6a5a30;font-size:.92rem">Tables hold what you see now. Change the filters first if you want other rows.</p><p style="margin:8px 0 0"><button data-c="1">Close</button></p>'; var l = m.querySelector("#dll");
    [[M, "m"], [T, "t"], [G, "g"]].forEach(function (z) { z[0].forEach(function (e, i) { l.insertAdjacentHTML("beforeend", row("", z[1] === "g" ? '<button data-g="' + i + '" data-f="png">PNG</button><button data-g="' + i + '" data-f="svg">SVG</button>' : '<button data-' + z[1] + '="' + i + '">CSV</button>')); l.lastChild.firstChild.textContent = z[1] === "m" ? e.name + ", " + (e.rows.length - 1).toLocaleString() + " rows" : label(e) + (z[1] === "t" ? ", " + (e.rows.length - 1).toLocaleString() + " rows" : ", graph"); }); }); if (!l.children.length) l.innerHTML = "<p>No table or graph is on this page yet.</p>";
    m.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; var d = b.dataset; if (d.c) return m.remove(); if (d.k === "pdf") return pdf(); if (d.k === "txt") return words(); if (d.k === "pptx") { b.disabled = true; return pptx(function (er) { b.disabled = false; if (er) m.querySelector("#dle").textContent = er; }); } if (d.x) { b.disabled = true; return excel(function (er) { b.disabled = false; if (er) b.parentNode.firstChild.textContent = er; }); } if (d.m) return csv(M[d.m].rows, M[d.m].name); if (d.t) return csv(rows(T[d.t]), label(T[d.t])); if (d.g) (d.f === "png" ? png : svg)(G[d.g], label(G[d.g])); }; document.body.appendChild(m);
  }
  function mark() {        // a small button at each table and graph
    tables().forEach(function (t) { var h = t.parentElement && /^(sc|tb|mx)$/.test(t.parentElement.className) ? t.parentElement : t; if (h.previousElementSibling && h.previousElementSibling.classList.contains("dlb")) return; var d = document.createElement("div"); d.className = "dlb"; d.innerHTML = "<button>Download CSV</button>"; d.firstChild.onclick = function () { var q = h === t ? t : h.querySelector("table"); if (q) csv(rows(q), label(h)); }; h.parentNode.insertBefore(d, h); });
    graphs().forEach(function (s) { if (s.previousElementSibling && s.previousElementSibling.classList.contains("dlb")) return; var d = document.createElement("div"); d.className = "dlb"; d.innerHTML = "<button>PNG</button><button>SVG</button>"; d.firstChild.onclick = function () { png(s, label(s)); }; d.lastChild.onclick = function () { svg(s, label(s)); }; s.parentNode.insertBefore(d, s); });
  }
  var tm = 0; function soon() { clearTimeout(tm); tm = setTimeout(start, 500); }
  function put(host, first) { if (!host || host.querySelector(".dlo")) return; var b = document.createElement("button"); b.className = "dlo"; b.type = "button"; b.textContent = "Download"; b.onclick = menu; host.insertBefore(b, first ? host.firstChild : null); }
  function start() { var a = document.querySelector(".status-cluster") || (document.getElementById("p-gate") || {}).parentNode; put(a, true); var b = a && a.querySelector(".dlo"), c = document.querySelector(".mchips"); if (c && b && !b.getClientRects().length) put(c, true); mark(); }
  window.MasorahFigures = { menu: menu, csv: csv, png: png, svg: svg, excel: excel, pdf: pdf, pptx: pptx, start: start }; if (/[?&]pane=/.test(location.search)) return;
  setTimeout(start, 1200); setTimeout(start, 4000); new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true });
})();

