// Helpers shared by the app (index.html) and the client page (client.html).
(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let lang = 'both';
  const setLang = (l) => { lang = l; };
  const getLang = () => lang;

  // Bilingual label. mode: 'inline' (English · Odia) or 'stack' (two lines)
  function L(en, od, mode) {
    if (lang === 'en') return esc(en);
    if (lang === 'or') return '<span class="od">' + esc(od) + '</span>';
    if (mode === 'stack') return esc(en) + '<span class="od od-sub">' + esc(od) + '</span>';
    return '<span class="bi">' + esc(en) + ' <span class="od od-inline">' + esc(od) + '</span></span>';
  }
  // Plain-text version (for attributes, alerts, messages)
  function T(en, od) { return lang === 'en' ? en : lang === 'or' ? od : en + ' / ' + od; }

  function b64uEncode(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64uDecode(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const bin = atob(s);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  // Share payload kept short so the QR code stays easy to scan.
  function encodeShare(o) { return b64uEncode(JSON.stringify(o)); }
  function decodeShare(s) { return JSON.parse(b64uDecode(s)); }

  const fmtDate = (iso) => {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return String(d).padStart(2, '0') + '/' + String(m).padStart(2, '0') + '/' + y;
  };
  const fmtTime12 = (hm) => {
    if (!hm) return '';
    let [h, m] = hm.split(':').map(Number);
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + String(m).padStart(2, '0') + ' ' + ap;
  };
  const odNum = (s) => String(s).replace(/[0-9]/g, (d) => '୦୧୨୩୪୫୬୭୮୯'[d]);

  window.PS = { esc, L, T, setLang, getLang, encodeShare, decodeShare, fmtDate, fmtTime12, odNum, b64uEncode };
})();
// Forms never reload the page (works with the Content Security Policy, no inline handlers).
document.addEventListener('submit', (e) => e.preventDefault(), true);
