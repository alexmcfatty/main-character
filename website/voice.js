// iPhone app only: a stand-in for Safari's speech recognition that uses the phone's own (ios/App/Voice.swift).
// website/build.py --ios puts this at the top of every page in the app, so the languages and the Lab's voice box work as written.
(function () {
  const h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.sd;
  if (!h || window.SDVOICE) return;
  window.SDVOICE = 1;
  const send = (m, a) => h.postMessage({ m, a: a || {} }).catch(() => {});
  let N = Math.floor(Math.random() * 1e6) * 1000, now = null;   // every frame numbers its own listens
  class Hear extends EventTarget {
    constructor() { super(); this.lang = ''; this.continuous = false; this.interimResults = false; this.maxAlternatives = 1; this._id = 0; }
    start() {
      if (this._id) throw new DOMException('already started', 'InvalidStateError');
      if (now && now !== this) now._fire('end');
      now = this; this._id = ++N;
      send('hear', { id: this._id, lang: this.lang || document.documentElement.lang || navigator.language, continuous: !!this.continuous, max: this.maxAlternatives | 0 || 1 });
    }
    stop() { if (this._id) send('hearStop', { id: this._id }); }
    abort() { if (this._id) send('hearStop', { id: this._id, drop: true }); }
    _fire(type, more) {
      if (type === 'end') { if (!this._id) return; this._id = 0; if (now === this) now = null; }
      const e = Object.assign(new Event(type), more);
      const f = this['on' + type]; if (typeof f === 'function') try { f.call(this, e); } catch (x) { setTimeout(() => { throw x; }); }
      this.dispatchEvent(e);
    }
  }
  window.__sdHearNow = r => { now = r; };   // for the tests
  window.__sdHear = (id, type, a, fin) => {
    const r = now; if (!r || r._id !== id) return;
    if (type === 'error') return r._fire('error', { error: a });
    if (type !== 'result') return r._fire(type);
    if (!fin && !r.interimResults) return;
    const results = a.map(alts => { const x = alts.map(t => ({ transcript: t, confidence: .9 })); x.isFinal = !!fin; x.item = i => x[i]; return x; });
    results.item = i => results[i];
    r._fire('result', { results, resultIndex: 0 });
  };
  window.SpeechRecognition = window.webkitSpeechRecognition = Hear;
  if (!navigator.vibrate) navigator.vibrate = () => { send('buzz'); return true; };
})();
