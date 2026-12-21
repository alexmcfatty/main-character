// Runs in <head>, before the app draws anything: hides the app until we know who's signed in.
// The sign-in screen itself is drawn by auth.js at the end of the page.
(function () {
  try {
    var ref = (window.MC_CONFIG.SUPABASE_URL.match(/\/\/([^.]+)\./) || [])[1];
    var tok = JSON.parse(localStorage.getItem('sb-' + ref + '-auth-token') || 'null');
    var uid = tok && tok.user && tok.user.id;
    if (!uid || localStorage.getItem('mc.owner') !== uid) document.documentElement.classList.add('mc-gate');
  } catch (e) { document.documentElement.classList.add('mc-gate'); }
  var st = document.createElement('style');
  st.textContent = 'html.mc-gate body>*:not(#mcgate){visibility:hidden}';
  document.head.appendChild(st);
})();
