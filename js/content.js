// Rakshya Kavach · ରକ୍ଷା କବଚ — signed updates from OMJMDKS.
// content.json (puja/event lists, notice) and revoked.json (blocked license numbers) are signed with the
// OMJMDKS private key. The app accepts them only when the signature matches the public key inside the app,
// so a changed or fake file is ignored and the built-in lists keep working.
(function () {
  const LS_C = 'ps.content.v1', LS_R = 'ps.revoked.v1', LS_K = 'ps.kavach.v1';
  const listeners = [];
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || null; } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  function b64uDecode(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const bin = atob(s), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  // Returns the inner data object when the signature is good, otherwise null.
  async function verify(signed, type) {
    if (!signed || typeof signed.data !== 'string' || typeof signed.sig !== 'string') return null;
    if (!window.PS_PUBLIC_KEY || !window.crypto || !crypto.subtle) return null;
    try {
      const pub = await crypto.subtle.importKey('jwk', window.PS_PUBLIC_KEY, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, b64uDecode(signed.sig), new TextEncoder().encode(signed.data));
      if (!ok) return null;
      const d = JSON.parse(signed.data);
      if (!d || d.app !== 'purohit-sathi' || d.type !== type || typeof d.seq !== 'number') return null;
      return d;
    } catch (e) { return null; }
  }

  function noteBad(what) {
    const k = read(LS_K) || {};
    k.bad = (k.bad || 0) + 1; k.lastBad = what + ' ' + new Date().toISOString();
    write(LS_K, k);
  }

  // Lists saved earlier were checked before saving, so they can be used straight away (also offline).
  function applyStored() {
    const c = read(LS_C);
    if (c && c.lists && window.PS_DATA && PS_DATA.applyLists) {
      try { PS_DATA.applyLists(c.lists, c.gloss); } catch (e) {}
    }
  }
  applyStored();

  async function getJson(name) {
    const res = await fetch(name + '?t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  }

  let busy = null;
  async function refresh() {
    if (busy) return busy;
    busy = (async () => {
      const changed = [];
      if (!window.PS_PUBLIC_KEY) return changed;
      // Puja / event lists
      try {
        const j = await getJson('content.json');
        if (j && j.sig) {
          const d = await verify(j, 'content');
          if (!d) noteBad('content');
          else {
            const cur = read(LS_C);
            if (!cur || d.seq > (cur.seq || 0)) {
              if (d.lists && typeof d.lists === 'object') {
                write(LS_C, { seq: d.seq, date: d.date || '', lists: d.lists, gloss: d.gloss || {}, notice: d.notice || null, headlines: Array.isArray(d.headlines) ? d.headlines.map(String).slice(0, 8) : [] });
                applyStored();
                changed.push('content');
              }
            }
          }
        }
      } catch (e) {}
      // Blocked licenses
      try {
        const j = await getJson('revoked.json');
        if (j && j.sig) {
          const d = await verify(j, 'revoked');
          if (!d) noteBad('revoked');
          else {
            const cur = read(LS_R);
            if (!cur || d.seq > (cur.seq || 0)) {
              write(LS_R, { seq: d.seq, serials: (d.serials || []).map(Number).filter((n) => n > 0) });
              changed.push('revoked');
            }
          }
        }
      } catch (e) {}
      const k = read(LS_K) || {}; k.lastCheck = Date.now(); write(LS_K, k);
      if (changed.length) listeners.forEach((fn) => { try { fn(changed); } catch (e) {} });
      return changed;
    })();
    try { return await busy; } finally { busy = null; }
  }

  // For the family page: wait (max a few seconds) for the newest lists before drawing.
  function ready(ms) {
    return Promise.race([refresh().catch(() => []), new Promise((r) => setTimeout(() => r([]), ms || 4000))]);
  }

  window.PS_CONTENT = {
    refresh, ready, verify,
    onChange: (fn) => listeners.push(fn),
    revoked: () => ((read(LS_R) || {}).serials || []),
    headlines: () => { const c = read(LS_C); return c && Array.isArray(c.headlines) ? c.headlines.filter((x) => x && x.trim()).map((x) => x.slice(0, 160)) : []; },
    notice: () => { const c = read(LS_C); return c && c.notice && (c.notice.en || c.notice.od) ? c.notice : null; },
    info: () => ({ content: read(LS_C) ? { seq: read(LS_C).seq, date: read(LS_C).date } : null, revoked: read(LS_R), kavach: read(LS_K) })
  };
})();
