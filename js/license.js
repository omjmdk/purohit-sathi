// Trial + license key checks. Keys are signed with your private key (keygen/),
// and the app only holds the matching public key, so it can check keys but not make them.
(function () {
  const EPOCH = Date.UTC(2024, 0, 1);
  const DAY = 86400000;
  const KEY_PREFIX = 'PS1-';
  const PAYLOAD_LEN = 14;
  const SIG_LEN = 64;
  const LS = 'ps.license.v1';

  function b64uDecode(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const bin = atob(s);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function normalizePhone(p) {
    const d = String(p || '').replace(/\D/g, '');
    return d.length >= 10 ? d.slice(-10) : '';
  }

  async function phoneTag(phone) {
    const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ps1:' + normalizePhone(phone))));
    return h.slice(0, 6);
  }

  function cleanKey(key) {
    let k = String(key || '').trim().replace(/\s+/g, '');
    const m = k.match(/activate=([A-Za-z0-9_\-]+)/);
    if (m) k = m[1];
    if (k.toUpperCase().startsWith(KEY_PREFIX)) k = k.slice(KEY_PREFIX.length);
    return k;
  }

  function dayToDate(d) { return new Date(EPOCH + d * DAY); }
  // Uses the latest date this phone has ever seen, so setting the clock back does not extend a license.
  function nowMs() { let m = 0; try { m = (JSON.parse(localStorage.getItem(LS)) || {}).maxSeen || 0; } catch (e) {} return Math.max(Date.now(), m); }
  function todayDay() { return Math.floor((nowMs() - EPOCH) / DAY); }

  async function verifyKey(key, phone) {
    if (!window.crypto || !crypto.subtle) return { valid: false, reason: 'insecure' };
    if (!window.PS_PUBLIC_KEY) return { valid: false, reason: 'nopubkey' };
    let bytes;
    try { bytes = b64uDecode(cleanKey(key)); } catch (e) { return { valid: false, reason: 'format' }; }
    if (bytes.length !== PAYLOAD_LEN + SIG_LEN || bytes[0] !== 1) return { valid: false, reason: 'format' };
    const payload = bytes.slice(0, PAYLOAD_LEN);
    const sig = bytes.slice(PAYLOAD_LEN);
    let ok = false;
    try {
      const pub = await crypto.subtle.importKey('jwk', window.PS_PUBLIC_KEY, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, sig, payload);
    } catch (e) { ok = false; }
    if (!ok) return { valid: false, reason: 'signature' };
    const dv = new DataView(payload.buffer);
    const plan = payload[1];
    const issued = dv.getUint16(2);
    const expires = dv.getUint16(4);
    const tag = payload.slice(6, 12);
    const serial = dv.getUint16(12);
    const want = await phoneTag(phone);
    if (!normalizePhone(phone) || want.some((b, i) => b !== tag[i])) return { valid: false, reason: 'phone', serial };
    const info = {
      plan, serial,
      issued: dayToDate(issued),
      expires: expires === 0 ? null : dayToDate(expires)
    };
    if (expires !== 0 && todayDay() > expires) return Object.assign({ valid: false, reason: 'expired' }, info);
    return Object.assign({ valid: true }, info);
  }

  function readStore() {
    try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; }
  }
  function writeStore(s) { try { localStorage.setItem(LS, JSON.stringify(s)); } catch (e) {} }

  function trialInfo() {
    const s = readStore();
    const now = Date.now();
    if (!s.trialStart) { s.trialStart = now; s.maxSeen = now; writeStore(s); }
    let clockBack = false;
    if (s.maxSeen && now < s.maxSeen - DAY) clockBack = true;
    if (!s.maxSeen || now > s.maxSeen) { s.maxSeen = now; writeStore(s); }
    let days = (window.PS_CONFIG && PS_CONFIG.trialDays) || 15;
    const off = window.PS_CONFIG && PS_CONFIG.trialOffer;
    let offer = false;
    // Offer counts by the date the trial started (end of that day, India time).
    if (off && off.until && off.extraDays && s.trialStart <= Date.parse(off.until + 'T23:59:59+05:30')) { days += off.extraDays; offer = true; }
    const used = Math.floor((Math.max(now, s.maxSeen) - s.trialStart) / DAY);
    const left = clockBack ? 0 : Math.max(0, days - used);
    return { start: new Date(s.trialStart), daysLeft: left, total: days, clockBack, offer, end: new Date(s.trialStart + days * DAY) };
  }

  // Returns { mode: 'licensed' | 'trial' | 'expired', ... }
  async function status() {
    const s = readStore();
    let tamper = false;
    if (s.key && s.phone) {
      const r = await verifyKey(s.key, s.phone);
      const t0 = trialInfo();
      if (r.valid) {
        // Rakshya Kavach: a license number blocked by OMJMDKS (revoked.json) stops working.
        const blocked = window.PS_CONTENT && PS_CONTENT.revoked().includes(r.serial);
        if (blocked) return { mode: 'expired', license: r, trial: t0, blocked: true, clockBack: t0.clockBack };
        return { mode: 'licensed', license: r, phone: s.phone, clockBack: t0.clockBack };
      }
      if (r.reason === 'expired') return { mode: 'expired', license: r, trial: t0, licenseExpired: true, clockBack: t0.clockBack };
      // The saved license was changed by hand (or copied from another phone).
      if (r.reason === 'signature' || r.reason === 'phone' || r.reason === 'format') tamper = true;
    }
    const t = trialInfo();
    return { mode: t.daysLeft > 0 ? 'trial' : 'expired', trial: t, tamper, clockBack: t.clockBack };
  }

  async function activate(key, phone) {
    const r = await verifyKey(key, phone);
    if (r.valid) {
      const s = readStore();
      s.key = 'PS1-' + cleanKey(key);
      s.phone = normalizePhone(phone);
      s.activatedAt = Date.now();
      writeStore(s);
    }
    return r;
  }

  function removeLicense() {
    const s = readStore();
    delete s.key; delete s.phone; delete s.activatedAt;
    writeStore(s);
  }

  // One-time unlock link for a forgotten app lock: payload [3, day(2), phoneTag(6)] + signature, valid for 3 days.
  async function verifyUnlock(token, phone) {
    if (!window.crypto || !crypto.subtle || !window.PS_PUBLIC_KEY) return false;
    let bytes; try { bytes = b64uDecode(token); } catch (e) { return false; }
    if (bytes.length !== 9 + SIG_LEN || bytes[0] !== 3) return false;
    const payload = bytes.slice(0, 9), sig = bytes.slice(9);
    try {
      const pub = await crypto.subtle.importKey('jwk', window.PS_PUBLIC_KEY, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, sig, payload)) return false;
    } catch (e) { return false; }
    const day = new DataView(payload.buffer).getUint16(1);
    if (Math.abs(todayDay() - day) > 3) return false;
    const want = await phoneTag(phone);
    return !!normalizePhone(phone) && want.every((b, i) => b === payload[3 + i]);
  }

  // Plans: 1 = Basic, 2 = Pro. The free trial has every Pro feature.
  const PRO_ONLY = ['accounts', 'bills', 'reminders'];
  function can(st, feature) {
    if (!st || st.mode === 'trial') return true;
    if (st.mode !== 'licensed') return false;
    return st.license.plan >= 2 || !PRO_ONLY.includes(feature);
  }
  function planName(plan) { return plan >= 2 ? ['Pro', 'ପ୍ରୋ'] : ['Basic', 'ବେସିକ୍']; }
  function daysToExpiry(st) {
    if (!st || st.mode !== 'licensed' || !st.license.expires) return null;
    return Math.ceil((st.license.expires.getTime() + DAY - Date.now()) / DAY);
  }

  window.PS_LICENSE = { status, activate, verifyKey, verifyUnlock, removeLicense, normalizePhone, cleanKey, can, planName, daysToExpiry, PRO_ONLY };
})();
