// Runs in <head>, before the app draws anything: hides the app until we know who's signed in.
// The sign-in screen itself is drawn by auth.js at the end of the page.
(function () {
  // A password reset link that landed on the app: hand it to its own page now, before the app rewrites the address and loses the code
  var lk = new URLSearchParams(location.hash.slice(1));
  if ((lk.get('access_token') && lk.get('type') === 'recovery') || lk.get('error_code') === 'otp_expired') { location.replace('reset.html' + location.hash); return; }
  try {
    var ref = (window.MC_CONFIG.SUPABASE_URL.match(/\/\/([^.]+)\./) || [])[1];
    var tok = JSON.parse(localStorage.getItem('sb-' + ref + '-auth-token') || 'null');
    var uid = tok && tok.user && tok.user.id;
    if (!uid || localStorage.getItem('mc.owner') !== uid) document.documentElement.classList.add('mc-gate');
  } catch (e) { document.documentElement.classList.add('mc-gate'); }
  var st = document.createElement('style');
  st.textContent = 'html.mc-gate body>*:not(#mcgate):not(#mcload){visibility:hidden}'
    + '#mcload{position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#060607;color:#9b9fa7;font:14px Inter,system-ui,sans-serif}'
    + '#mcload i{width:38px;height:38px;border-radius:50%;border:3px solid #22252a;border-top-color:#d6b56d;animation:mcspin .8s linear infinite}'
    + '#mcload b{font:700 20px Archivo,Arial,sans-serif;color:#f5f2eb;letter-spacing:-.01em}@keyframes mcspin{to{transform:rotate(360deg)}}';
  document.head.appendChild(st);
  // a loading screen straight away, so nobody stares at a blank page while the sign-in library downloads
  var ld = document.createElement('div'); ld.id = 'mcload'; ld.innerHTML = '<i></i><b>Stay Delusional</b><span>Loading…</span>';
  document.documentElement.appendChild(ld);
  var gated = document.documentElement.classList.contains('mc-gate');
  // already signed in on this phone: the app is usable as soon as the page is parsed
  if (!gated) document.addEventListener('DOMContentLoaded', function () { var l = document.getElementById('mcload'); if (l) l.remove(); });
  setTimeout(function () { var l = document.getElementById('mcload'); if (l) l.remove(); }, 15000);
})();
