/* Browsers do not let the public http:// site reach a server on your own computer,
   so live corpus data only works in the copy that computer serves itself. */
(function () {
  if (!/(^|\.)masorah\.io$/.test(location.hostname) || document.getElementById('liveLink')) return;
  function add() {
    var d = document.createElement('div'); d.id = 'liveLink';
    d.style.cssText = 'background:#fff8e8;border-bottom:1px solid #d4a020;color:#3a2a10;font:14px/1.5 "EB Garamond",serif;padding:8px 28px;text-align:center';
    var a = document.createElement('a');
    a.href = 'http://localhost:8000/static/' + (location.pathname.split('/').pop() || 'index.html') + location.search;
    a.textContent = 'Open the live version'; a.style.cssText = 'color:#6e5210;font-weight:600';
    d.append('This is the public copy. Live corpus data runs only on the project computer. ', a);
    document.body.prepend(d);
  }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
