// Stay Delusional website: sign-in screen, account switching and connecting the app to Supabase.
// Load order (build.py does this): config.js + auth-early.js in <head>; supabase-js, supabase-adapter.js, auth.js at the end.
(function () {
  const C = window.MC_CONFIG, $ = id => document.getElementById(id);
  if (!window.supabase || !window.connectMainCharacter) {   // the sign-in library didn't load (offline or blocked)
    if (!document.documentElement.classList.contains('mc-gate')) return;   // already signed in on this phone: carry on offline, it syncs next time
    const g = document.createElement('div'); g.id = 'mcgate';
    g.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:24px;background:#060607;color:#f5f2eb;text-align:center';
    g.innerHTML = '<p>Can\'t reach the server right now.<br>Check your connection, then <a href="" style="color:#d6b56d">try again</a>.</p>';
    document.body.appendChild(g); document.documentElement.classList.add('mc-gate'); const l = document.getElementById('mcload'); if (l) l.remove(); return;
  }
  const SYNC_RX = /^(tb\.|ds\.|sn\.|ml\.|hub\.|wfplan|sg\.|lg\.)/;   // keep the same as the hub's
  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  window.MC_SB = sb;
  const here = location.origin + location.pathname;
  const hash = v => { let h = 2166136261; for (let i = 0; i < v.length; i++) { h ^= v.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + ':' + v.length; };
  const appKeys = () => { const a = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (SYNC_RX.test(k)) a.push(k); } return a; };

  // ---------- sign-in screen ----------
  const css = `
#mcgate{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:24px;background:var(--bg,#060607);color:var(--ink,#f5f2eb);overflow:auto}
#mcgate .card{width:100%;max-width:380px}
#mcgate .mark{width:44px;height:44px;border-radius:12px;background:var(--metal);margin-bottom:18px;box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
#mcgate h1{font-size:28px;letter-spacing:-.02em;margin:0 0 6px}
#mcgate p{color:var(--soft,#9b9fa7);margin:0 0 20px;line-height:1.45}
#mcgate label{display:block;font-size:13px;color:var(--soft);margin:12px 0 6px}
#mcgate input{width:100%;min-height:48px;border-radius:10px;border:1px solid var(--line,#272a2f);background:var(--s1,#0e0f11);color:inherit;padding:0 14px;font:inherit;font-size:16px}
#mcgate input:focus{outline:2px solid var(--brass,#d6b56d);outline-offset:1px}
#mcgate .pwbox{position:relative}#mcgate .pwbox input{padding-right:72px}#mcgate .eye{position:absolute;right:0;top:0;height:48px;min-width:64px;border:0;background:none;color:var(--brass,#d6b56d);font:inherit;font-size:14px}
#mcgate .row{display:flex;gap:10px;margin-top:20px}
#mcgate .row .btn{flex:1}
#mcgate .link{background:none;border:0;color:var(--soft);font:inherit;font-size:14px;padding:12px 0;text-decoration:underline;text-underline-offset:3px}
#mcgate .btn{touch-action:manipulation;transition:transform .12s}#mcgate .btn:active{transform:scale(.96)}#mcgate .btn.busy{color:transparent;position:relative}#mcgate .btn.busy::after{content:'';position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;border:2.5px solid rgba(0,0,0,.2);border-top-color:#171208;animation:mcspin .7s linear infinite}@keyframes mcspin{to{transform:rotate(360deg)}}
#mcgate .msg{min-height:22px;margin-top:14px;font-size:14px;color:var(--brass)}
#mcgate .msg.err{color:var(--risk,#e6a49c)}
#mcacct{border-top:1px solid var(--line);margin-top:18px;padding-top:14px}
#mcacct .small{display:block;margin-bottom:10px}
#mcacct .pwf{margin-top:14px}#mcacct .pwf[hidden]{display:none}#mcacct .pwf input{width:100%;min-height:48px;border-radius:10px;border:1px solid var(--line,#272a2f);background:var(--s1,#0e0f11);color:inherit;padding:0 14px;font:inherit;font-size:16px;margin-bottom:10px}#mcacct .pwm{margin:10px 0 0;color:var(--brass,#d6b56d)}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  let mode = 'in';   // in | up | reset (the new password itself is chosen on reset.html): everyone lands on Sign in, with Create account one tap away
  // someone new who tapped a friend's profile link: they have no account yet, so start on Create account and say who sent it
  let from = '';
  try { const v = JSON.parse(localStorage.getItem('mc.invite') || 'null'); if (v && v.u && Date.now() - v.at < 7 * 864e5 && !localStorage.getItem('mc.known')) { mode = 'up'; from = /^[0-9a-f-]{30,}$/i.test(v.u) ? 'Your mate' : String(v.u).slice(0, 20).replace(/[<>&"']/g, ''); } } catch (e) {}
  const loaded = () => { const l = document.getElementById('mcload'); if (l) l.remove(); };
  function gate(show, note) {
    loaded();
    let g = $('mcgate');
    if (!show) { if (g) g.remove(); document.documentElement.classList.remove('mc-gate'); return; }
    document.documentElement.classList.add('mc-gate');
    if (!g) { g = document.createElement('div'); g.id = 'mcgate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-label', 'Sign in'); document.body.appendChild(g); }
    const T = {
      in: ['Welcome back', 'Sign in to pick up where you left off.', 'Sign in'],
      up: ['Stay Delusional', 'Your training, food, habits, money and faith in one place. Free.', 'Create account'],
      reset: ['Reset password', "Enter your email and we'll send you a link.", 'Send link'],
    }[mode];
    g.innerHTML = `<form class="card" novalidate>
      <div class="mark" aria-hidden="true"></div>
      <h1>${T[0]}</h1><p>${mode === 'up' && from ? from + " is on here. Create a free account and you'll land on their profile." : T[1]}</p>
      <label for="mcem">Email</label><input id="mcem" type="email" autocomplete="email" inputmode="email" required>
      ${mode !== 'reset' ? `<label for="mcpw">Password</label><div class="pwbox"><input id="mcpw" type="password" minlength="8" autocomplete="${mode === 'in' ? 'current-password' : 'new-password'}" autocapitalize="off" autocorrect="off" spellcheck="false" required><button class="eye" type="button" aria-controls="mcpw">Show</button></div>` : ''}
      <div class="row"><button class="btn" type="submit">${T[2]}</button></div>
      <div class="msg" id="mcmsg" role="status">${note || ''}</div>
      ${mode === 'in' ? '<button class="link" type="button" data-m="up">New here? Create an account</button><br><button class="link" type="button" data-m="reset">Forgot password?</button>' : ''}
      ${mode === 'up' || mode === 'reset' ? '<button class="link" type="button" data-m="in">Already have an account? Sign in</button>' : ''}
      ${mode === 'up' ? '<p style="font-size:12px;margin:14px 0 0">Posts you make public can be seen by anyone signed in. Everything else stays yours. <a href="privacy.html" style="color:var(--brass)">Privacy</a></p>' : ''}
    </form>`;
    const f = g.querySelector('form');
    f.addEventListener('submit', e => { e.preventDefault(); submit(f); });
    g.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { const em = $('mcem') && $('mcem').value; mode = b.dataset.m; gate(true); if (em && $('mcem')) $('mcem').value = em; }));
    // see what you typed: a slip here when signing up locks you out later
    const eye = g.querySelector('.eye'); if (eye) eye.addEventListener('click', () => { const i = $('mcpw'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; eye.textContent = on ? 'Hide' : 'Show'; });
    const first = g.querySelector('input'); if (first) setTimeout(() => first.focus(), 50);
  }
  function say(t, err) { const m = $('mcmsg'); if (m) { m.textContent = t; m.className = 'msg' + (err ? ' err' : ''); } }
  const nice = e => {
    const m = (e && e.message) || String(e);
    if (/invalid login/i.test(m)) return 'Wrong email or password.';
    if (/email not confirmed/i.test(m)) return 'Confirm your email first: check your inbox for the link.';
    if (/already registered|already been registered/i.test(m)) return 'That email already has an account. Sign in instead.';
    if (/password should be|at least/i.test(m)) return 'Use a password of at least 8 characters.';
    if (/only request this after/i.test(m)) return 'An email went out moments ago. Check your inbox for the newest one, or wait a minute and try again.';
    if (/email rate limit/i.test(m)) return 'Too many reset emails have gone out. Try again in an hour.';
    if (/rate limit|too many/i.test(m)) return 'Too many tries. Wait a minute and try again.';
    if (/failed to fetch|load failed|network|connection|timed? ?out/i.test(m)) return "Can't reach the server. Check your connection.";
    return m;
  };
  async function submit(f) {
    const b = f.querySelector('[type=submit]'), em = $('mcem') ? $('mcem').value.trim() : '', pw = $('mcpw') ? $('mcpw').value : '';
    if (!/^\S+@\S+\.\S+$/.test(em)) return say('Enter your email.', 1);
    if (mode !== 'reset' && pw.length < 8) return say('Use a password of at least 8 characters.', 1);
    b.disabled = true; b.classList.add('busy'); say('');
    try {
      if (mode === 'in') {
        const { error } = await sb.auth.signInWithPassword({ email: em, password: pw }); if (error) throw error;
      } else if (mode === 'up') {
        const { data, error } = await sb.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: here } }); if (error) throw error;
        if (!data.session) { mode = 'in'; gate(true, 'Nearly there: tap the link we emailed you, then sign in.'); if ($('mcem')) $('mcem').value = em; return; }
      } else if (mode === 'reset') {
        const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: new URL('reset.html', here).href }); if (error) throw error;
        say('If that email has an account, a reset link is on its way. Check junk too.');
      }
    } catch (e) { say(nice(e), 1); }
    b.disabled = false; b.classList.remove('busy');
  }

  // ---------- account on this device ----------
  // The app keeps everything on the device and syncs it. When a different account signs in here,
  // the previous account's copy is cleared from this device first (it's safe in that account's cloud save).
  async function adopt(user) {
    const owner = localStorage.getItem('mc.owner');
    const { data, error } = await sb.from('saves').select('key,value,at').eq('user_id', user.id);
    if (error) throw error;
    if (owner && owner !== user.id) appKeys().forEach(k => localStorage.removeItem(k));
    const meta = {};
    try { Object.assign(meta, JSON.parse(localStorage.getItem('hub.sync.v1') || '{}')); } catch (e) {}
    // the cloud save wins for every key it has; anything only on this device gets uploaded after the reload
    (data || []).forEach(r => {
      if (!SYNC_RX.test(r.key) || r.key === 'hub.sync.v1') return;
      if (r.value == null) { localStorage.removeItem(r.key); meta[r.key] = { h: null, at: Number(r.at), del: 1 }; }
      else { localStorage.setItem(r.key, r.value); meta[r.key] = { h: hash(r.value), at: Number(r.at) }; }
    });
    localStorage.setItem('hub.sync.v1', JSON.stringify(meta));
    localStorage.setItem('mc.owner', user.id);
    localStorage.setItem('mc.known', '1');
    location.reload();   // reload so the app reads the right account's save (replace() to the same URL + #hash doesn't reload)
  }

  let started = false;
  async function start(user) {
    if (started) return;
    if (localStorage.getItem('mc.owner') !== user.id) { started = true; return adopt(user).catch(e => { started = false; gate(true, nice(e)); }); }
    started = true;
    gate(false);
    loaded();
    try { await connectMainCharacter(sb, user); }
    catch (e) { console.error('Stay Delusional: could not connect', e); }
    addAccountRow(user);
  }

  async function signOut() {
    // signing out clears this device, so make sure the account has everything first
    const Y = window.MainCharacterSync, waiting = () => Object.values((Y && Y.meta) || {}).some(m => m && m.dirty), until = Date.now() + 8000;
    try {
      Y.scan();
      while (waiting() && Date.now() < until && navigator.onLine !== false) {
        await Promise.race([Y.push(), new Promise(r => setTimeout(r, 4000))]);
        if (waiting()) await new Promise(r => setTimeout(r, 400));
      }
    } catch (e) {}
    if (waiting() && !confirm("Some of what you've logged hasn't reached your account yet, most likely because you're offline. If you sign out now, it's gone from this device for good. Sign out anyway?")) return;
    let bad = null;
    try { bad = (await sb.auth.signOut({ scope: 'local' })).error; } catch (e) { bad = e; }   // this device only: your other phone stays signed in
    if (bad) Object.keys(localStorage).filter(k => /^sb-.*-auth-token/.test(k)).forEach(k => localStorage.removeItem(k));
    appKeys().forEach(k => localStorage.removeItem(k));
    localStorage.removeItem('mc.owner');
    location.replace(here);
  }
  window.MCAuth = { signOut, sb };

  // A small "Account" block at the bottom of Settings: who's signed in, and sign out.
  function addAccountRow(user) {
    const p = $('setp'); if (!p) return;
    const put = () => {
      if (!p.firstChild || $('mcacct')) return;
      const d = document.createElement('div'); d.id = 'mcacct';
      d.innerHTML = '<span class="small muted"></span><button class="btn g s" type="button" data-a="pw">Change password</button> <button class="btn g s" type="button" data-a="out">Sign out</button>'
        + '<form class="pwf" novalidate hidden><label class="small" for="mcnew">New password (at least 8 characters)</label><input id="mcnew" type="text" autocomplete="new-password" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="btn s" type="submit">Save password</button><div class="small pwm" role="status"></div></form>';
      d.querySelector('span').textContent = 'Signed in as ' + (user.email || 'you');
      const pf = d.querySelector('.pwf'), pi = d.querySelector('#mcnew'), pm = d.querySelector('.pwm');
      d.querySelector('[data-a=pw]').addEventListener('click', () => { pf.hidden = !pf.hidden; pm.textContent = ''; if (!pf.hidden) pi.focus(); });
      // no email needed: you're already signed in here
      pf.addEventListener('submit', async e => {
        e.preventDefault(); const b = pf.querySelector('button'); if (b.disabled) return;
        if (pi.value.length < 8) { pm.textContent = 'Use a password of at least 8 characters.'; return; }
        b.disabled = true; pm.textContent = 'Saving…';
        try {
          const { error } = await sb.auth.updateUser({ password: pi.value });
          if (error && error.code !== 'same_password') throw error;
          pi.value = ''; pm.textContent = 'Password saved. Use it to sign in anywhere else.';
        } catch (x) { pm.textContent = nice(x); }
        b.disabled = false;
      });
      d.querySelector('[data-a=out]').addEventListener('click', () => { if (confirm('Sign out on this device?')) signOut(); });
      p.appendChild(d);
    };
    new MutationObserver(put).observe(p, { childList: true }); put();
  }

  // ---------- go ----------
  sb.auth.onAuthStateChange((ev, session) => {
    if (session && session.user && (ev === 'SIGNED_IN' || ev === 'INITIAL_SESSION')) setTimeout(() => start(session.user), 0);
    // back online after opening without internet: connect now
    if (session && session.user && ev === 'TOKEN_REFRESHED' && !started) setTimeout(() => start(session.user), 0);
    if (ev === 'INITIAL_SESSION' && !session) {
      // no internet also ends up here. The sign-in is still saved on this phone (a real sign-out removes it), so keep the app open
      const ref = (C.SUPABASE_URL.match(/\/\/([^.]+)\./) || [])[1];
      if (!document.documentElement.classList.contains('mc-gate') && localStorage.getItem('sb-' + ref + '-auth-token')) return;
      gate(true);
    }
  });
})();
