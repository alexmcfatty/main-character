// iPhone app only: the things Apple's review rules ask for that the website doesn't have yet.
// 1. Delete your account from inside the app (5.1.1 v). 2. Agree to the rules and confirm you're 16 or over at sign-up. 3. Stop slurs and threats being posted (1.2).
(function () {
  const $ = id => document.getElementById(id), say = (t, z) => { try { toast(t, z || 'hq'); } catch (e) { alert(t.replace(/<[^>]+>/g, ' ')); } };
  // ---------- sign-up ----------
  const RULES = '<label class="agree"><input type="checkbox" id="mcok"> <span>I\'m 16 or over and I agree to the <a href="terms.html">rules</a> and <a href="privacy.html">privacy page</a>. No abuse, no hate, no nudity. Break that and you\'re out.</span></label>';
  document.head.insertAdjacentHTML('beforeend', '<style>#mcgate .agree{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45;margin:16px 0 0}#mcgate .agree input{width:24px;height:24px;min-height:0;flex:none;margin:0;accent-color:var(--brass,#d6b56d)}#mcgate .agree a{color:var(--brass,#d6b56d)}#mcdel{margin-top:14px}#mcdel .btn{color:var(--risk,#e6a49c)}</style>');
  const gate = () => {
    const f = document.querySelector('#mcgate form'); if (!f || $('mcok')) return;
    const pw = $('mcpw'); if (!pw || pw.autocomplete !== 'new-password') return;
    f.querySelector('.row').insertAdjacentHTML('beforebegin', RULES);
  };
  document.addEventListener('submit', e => {
    const c = $('mcok'); if (!c || !e.target.closest('#mcgate') || c.checked) return;
    e.preventDefault(); e.stopImmediatePropagation(); const m = $('mcmsg'); if (m) { m.className = 'msg err'; m.textContent = 'Tick the box to agree first. You need to be 16 or over.'; }
  }, true);
  // ---------- delete my account ----------
  const acct = () => {
    const a = $('mcacct'); if (!a || $('mcdel')) return;
    a.insertAdjacentHTML('beforeend', '<div id="mcdel"><button class="btn g s" type="button">Delete my account</button><p class="small muted" style="margin:8px 0 0">Everything goes for good: your logs, photos, posts, messages and sign-in.</p></div>');
    const b = a.querySelector('#mcdel .btn'), p = a.querySelector('#mcdel p');
    b.addEventListener('click', async () => {
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to delete everything'; setTimeout(() => { if (b.isConnected && !b.disabled) { delete b.dataset.sure; b.textContent = 'Delete my account'; } }, 6000); return; }
      b.disabled = true; b.textContent = 'Deleting…';
      try {
        const sb = window.MC_SB, s = (await sb.auth.getSession()).data.session; if (!s) throw new Error('Sign in again first.');
        const r = await fetch(MC_CONFIG.SUPABASE_URL + '/functions/v1/delete-account', { method: 'POST', headers: { Authorization: 'Bearer ' + s.access_token, apikey: MC_CONFIG.SUPABASE_KEY, 'Content-Type': 'application/json' }, body: '{}' });
        const j = await r.json().catch(() => ({})); if (!r.ok || !j.ok) throw new Error(j.error || 'That didn\'t work.');
        // the account is gone, so clear this phone without trying to save to it first
        try { await SDN.plan([]); } catch (e) {}
        localStorage.clear(); sessionStorage.clear(); (await indexedDB.databases()).forEach(d => indexedDB.deleteDatabase(d.name));
        location.replace('index.html');
      } catch (e) { b.disabled = false; delete b.dataset.sure; b.textContent = 'Delete my account'; p.textContent = /load failed/i.test(e.message) ? "Couldn't reach the server. Nothing was deleted. Check your signal and try again." : e.message + ' Nothing on this phone was removed.'; }
    });
  };
  new MutationObserver(() => { gate(); acct(); }).observe(document.body, { childList: true, subtree: true }); gate(); acct();
  // ---------- nothing hateful gets posted ----------
  const plain = t => String(t).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[@4]/g, 'a').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/0/g, 'o').replace(/[5$]/g, 's').replace(/(.)\1{2,}/g, '$1$1');
  const BAD = /\b(n[i]gg(er|a)s?|f[a]gg?(ot)?s?|k[i]kes?|ch[i]nks?|sp[i]cs?|tr[a]nn(y|ies)|coons?|abos?|ret[a]rd(s|ed)?|p[a]kis?|kill (yo)?ur ?self|kys|i('| wi)?ll kill (you|u)|rape (you|u|her|him))\b/;
  window.__bad = t => BAD.test(plain(t));
  const stop = (e, box) => { const L = [...box.querySelectorAll('input:not([type]),input[type=text],textarea')].filter(i => i.offsetParent && window.__bad(i.value)); if (!L.length) return; e.preventDefault(); e.stopImmediatePropagation(); L[0].focus(); say('<b>Not posting that</b>take out the abuse and try again'); };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'), w = b && b.closest('#v-wire,.fsheet,[role=dialog]'); if (w && !/cancel|close|delete|back|report|block/i.test(b.textContent + ' ' + (b.getAttribute('aria-label') || ''))) stop(e, w); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest && e.target.closest('#v-wire')) stop(e, e.target.closest('#v-wire')); }, true);
})();
