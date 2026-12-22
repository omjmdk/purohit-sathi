// Saves the priest's profile and bookings on the phone (localStorage).
// Yodha 6 (data guard): one automatic copy per day is kept on the phone (last 3 days), and if the saved
// data is ever damaged the app opens the latest good copy instead of starting empty.
(function () {
  const KEY = 'ps.data.v1', SNAP = 'ps.snap.v1', KEEP = 3;
  const DEFAULT = {
    profile: { nameEn: '', nameOd: '', phone: '', area: '', city: 'bhubaneswar', ink: '#C8102E', header: true },
    lang: 'both',
    bookings: []
  };
  let data, recovered = null;
  // Small fast checksum (not secret) so a damaged backup or copy is noticed.
  function sum(str) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }
  const readSnaps = () => { try { const a = JSON.parse(localStorage.getItem(SNAP)); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  function normalize(d) {
    d.profile = Object.assign({}, DEFAULT.profile, d.profile || {});
    d.bookings = d.bookings || [];
    d.lang = d.lang || 'both';
    return d;
  }
  function load() {
    const raw = localStorage.getItem(KEY);
    try { data = JSON.parse(raw); } catch (e) { data = null; }
    if (raw && (!data || typeof data !== 'object')) {
      // Damaged: open the newest good daily copy.
      const good = readSnaps().find((x) => { try { return sum(x.json) === x.sum && JSON.parse(x.json); } catch (e) { return false; } });
      if (good) { data = JSON.parse(good.json); recovered = good.day; try { localStorage.setItem(KEY, good.json); } catch (e) {} }
    }
    if (!data) data = JSON.parse(JSON.stringify(DEFAULT));
    return normalize(data);
  }
  function snapshot(json) {
    const day = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
    let snaps = readSnaps();
    if (snaps[0] && snaps[0].day === day) return;
    snaps.unshift({ day, sum: sum(json), json });
    snaps = snaps.slice(0, KEEP);
    // If the phone's storage is nearly full, keep fewer copies rather than failing.
    while (snaps.length) { try { localStorage.setItem(SNAP, JSON.stringify(snaps)); return; } catch (e) { snaps.pop(); } }
    try { localStorage.removeItem(SNAP); } catch (e) {}
  }
  function save() {
    const json = JSON.stringify(data);
    // Before the first change of each day, keep a copy of the data as it was (so "go back to the start of that day" works).
    const before = localStorage.getItem(KEY);
    if (before && before !== json) { try { const o = JSON.parse(before); if ((o.bookings || []).length || (o.families || []).length) snapshot(before); } catch (e) {} }
    try { localStorage.setItem(KEY, json); } catch (e) {
      // Storage full: the daily copies give way to today's data.
      try { localStorage.removeItem(SNAP); localStorage.setItem(KEY, json); } catch (e2) { alert('Could not save on this phone (storage full?)'); }
    }
  }
  function get() { return data || load(); }
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function upsertBooking(b) {
    const d = get();
    if (!b.id) { b.id = newId(); b.created = Date.now(); d.bookings.push(b); }
    else { const i = d.bookings.findIndex((x) => x.id === b.id); if (i >= 0) d.bookings[i] = b; else d.bookings.push(b); }
    save(); return b;
  }
  function deleteBooking(id) { const d = get(); d.bookings = d.bookings.filter((x) => x.id !== id); save(); }

  // Backup carries everything needed on a new phone: data, license and app settings (not the PIN).
  const readLs = (k) => { try { return JSON.parse(localStorage.getItem(k)) || null; } catch (e) { return null; } };
  function exportJson() {
    const lic = readLs('ps.license.v1') || {}, lock = readLs('ps.lock.v1') || {};
    const extra = {
      license: lic.key ? { key: lic.key, phone: lic.phone, trialStart: lic.trialStart } : { trialStart: lic.trialStart },
      settings: { splash: lock.splash, suka: lock.suka }
    };
    const json = JSON.stringify(get());
    return JSON.stringify({ app: 'purohit-sathi', v: 2, exported: new Date().toISOString(), sum: sum(json), extra, data: JSON.parse(json) }, null, 1);
  }
  // Reads a backup without changing anything: { data, extra, exported, damaged }
  function readBackup(text) {
    const o = JSON.parse(text);
    if (!o || o.app !== 'purohit-sathi' || !o.data) throw new Error('Not a Purohit Sathi backup');
    const damaged = !!(o.sum && sum(JSON.stringify(o.data)) !== o.sum);
    return { data: o.data, extra: o.extra || {}, exported: o.exported, damaged };
  }
  function importJson(text) {
    const b = typeof text === 'string' ? readBackup(text) : text;
    data = normalize(b.data); save();
    const x = b.extra || {};
    try {
      const lic = readLs('ps.license.v1') || {};
      if (x.license) {
        if (x.license.key && !lic.key) { lic.key = x.license.key; lic.phone = x.license.phone; }
        // The free trial keeps its original start date on a new phone.
        if (x.license.trialStart && (!lic.trialStart || x.license.trialStart < lic.trialStart)) lic.trialStart = x.license.trialStart;
        localStorage.setItem('ps.license.v1', JSON.stringify(lic));
      }
      if (x.settings) {
        const lock = readLs('ps.lock.v1') || {};
        ['splash', 'suka'].forEach((k) => { if (x.settings[k] != null) lock[k] = x.settings[k]; });
        localStorage.setItem('ps.lock.v1', JSON.stringify(lock));
      }
    } catch (e) {}
  }
  const snapshots = () => readSnaps().map((x) => { let n = 0, f = 0; try { const d = JSON.parse(x.json); n = (d.bookings || []).length; f = (d.families || []).length; } catch (e) {} return { day: x.day, bookings: n, families: f, ok: sum(x.json) === x.sum }; });
  function restoreSnapshot(day) {
    const x = readSnaps().find((s) => s.day === day);
    if (!x || sum(x.json) !== x.sum) throw new Error('This copy is damaged');
    data = normalize(JSON.parse(x.json));
    localStorage.setItem(KEY, x.json);
  }
  const wasRecovered = () => recovered;
  window.PS_STORE = { get, save, load, upsertBooking, deleteBooking, exportJson, importJson, readBackup, snapshots, restoreSnapshot, wasRecovered, newId };
})();
