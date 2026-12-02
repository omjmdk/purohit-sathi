// Read a list aloud with the phone's own voice. One icon turns it on and off.
// Stops by itself when the list is closed, the screen goes off or another app is opened.
(function () {
  const ss = window.speechSynthesis;
  let on = false, listeners = [];
  const notify = () => listeners.forEach((f) => { try { f(on); } catch (e) {} });
  function voices() { return ss ? ss.getVoices() : []; }
  function hasOdia() { return voices().some((v) => /^or/i.test(v.lang)); }
  function stop() { if (ss) ss.cancel(); if (on) { on = false; notify(); } }
  // items: [{en, od, qEn, qOd, blank}], title: {en, od}, lang: 'en'|'or'|'both'
  function start(items, title, lang) {
    if (!ss) return 'none';
    ss.cancel();
    const vs = voices();
    const od = vs.find((v) => /^or/i.test(v.lang));
    const en = vs.find((v) => /en-IN/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang));
    const useOd = lang !== 'en' && !!od;
    const lines = [useOd ? title.od + ' ସାମଗ୍ରୀ ତାଲିକା' : title.en + ' samagri list'];
    items.forEach((x, i) => lines.push((i + 1) + '. ' + (useOd ? x.od + (x.blank ? '' : ', ' + x.qOd) : x.en + (x.blank ? '' : ', ' + x.qEn))));
    on = true; notify();
    lines.forEach((s, i) => {
      const u = new SpeechSynthesisUtterance(s);
      if (useOd) { u.voice = od; u.lang = od.lang; } else { if (en) u.voice = en; u.lang = 'en-IN'; }
      u.rate = 0.9;
      if (i === lines.length - 1) u.onend = () => { on = false; notify(); };
      u.onerror = () => { if (i === lines.length - 1) { on = false; notify(); } };
      ss.speak(u);
    });
    return lang !== 'en' && !od ? 'english' : 'ok';
  }
  function toggle(items, title, lang) { if (on) { stop(); return 'stopped'; } return start(items, title, lang); }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') stop(); });
  window.addEventListener('pagehide', stop);
  window.addEventListener('beforeunload', stop);
  window.addEventListener('hashchange', stop);
  if (ss) { ss.getVoices(); if ('onvoiceschanged' in ss) ss.onvoiceschanged = () => {}; ss.cancel(); }
  window.PS_SPEAK = { toggle, stop, isOn: () => on, onChange: (f) => listeners.push(f), supported: !!ss, hasOdia };
})();
