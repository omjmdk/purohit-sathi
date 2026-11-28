// Saves the priest's profile and bookings on the phone (localStorage).
(function () {
  const KEY = 'ps.data.v1';
  const DEFAULT = {
    profile: { nameEn: '', nameOd: '', phone: '', area: '', city: 'bhubaneswar', ink: '#C8102E', header: true },
    lang: 'both',
    bookings: []
  };
  let data;
  function load() {
    try { data = JSON.parse(localStorage.getItem(KEY)); } catch (e) { data = null; }
    if (!data) data = JSON.parse(JSON.stringify(DEFAULT));
    data.profile = Object.assign({}, DEFAULT.profile, data.profile || {});
    data.bookings = data.bookings || [];
    data.lang = data.lang || 'both';
    return data;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { alert('Could not save on this phone (storage full?)'); } }
  function get() { return data || load(); }
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function upsertBooking(b) {
    const d = get();
    if (!b.id) { b.id = newId(); b.created = Date.now(); d.bookings.push(b); }
    else { const i = d.bookings.findIndex((x) => x.id === b.id); if (i >= 0) d.bookings[i] = b; else d.bookings.push(b); }
    save(); return b;
  }
  function deleteBooking(id) { const d = get(); d.bookings = d.bookings.filter((x) => x.id !== id); save(); }
  function exportJson() { return JSON.stringify({ app: 'purohit-sathi', exported: new Date().toISOString(), data: get() }, null, 2); }
  function importJson(text) {
    const o = JSON.parse(text);
    if (!o || o.app !== 'purohit-sathi' || !o.data) throw new Error('Not a Purohit Sathi backup');
    data = o.data; save(); load();
  }
  window.PS_STORE = { get, save, load, upsertBooking, deleteBooking, exportJson, importJson, newId };
})();
