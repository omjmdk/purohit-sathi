// The page a family (yajamana) sees after scanning the priest's QR code.
// Works without the app or a license. Everything comes from the link itself.
(function () {
  const { esc, fmtDate, fmtTime12, odNum } = PS;
  const D = PS_DATA;
  const root = document.getElementById('root');
  const params = new URLSearchParams(location.hash.slice(1));
  let data;
  try { data = PS.decodeShare(params.get('d') || ''); } catch (e) { data = null; }
  if (!data || !D.TEMPLATES[data.t]) {
    root.innerHTML = '<div class="pad"><h1>List not found</h1><p>Please scan the QR code again or ask the priest to resend the link.</p><p class="od">ଦୟାକରି QR କୋଡ୍ ପୁଣି ସ୍କାନ କରନ୍ତୁ।</p></div>';
    return;
  }
  const ink = /^#[0-9A-Fa-f]{6}$/.test(data.k || '') ? data.k : '#C8102E';
  document.documentElement.style.setProperty('--ink', ink);
  const t = D.TEMPLATES[data.t];
  const guests = data.g || t.guests;
  const items = D.buildList(data.t, guests, { excluded: data.x, extras: data.e });
  const storeKey = 'ps.client.' + (params.get('d') || '').slice(-40);
  let ticks = {};
  try { ticks = JSON.parse(localStorage.getItem(storeKey)) || {}; } catch (e) {}
  const st = { lang: ['en', 'or', 'both'].includes(data.l) ? data.l : 'both', view: params.get('pdf') ? 'pdf' : 'list', tab: items[0] ? items[0].section : 'puja' };
  const secs = D.SECTIONS.filter(([k]) => items.some((x) => x.section === k));
  const nameEn = data.n || 'Pandit ji', nameOd = data.o || '';
  const phone = (data.p || '').replace(/\D/g, '');
  const waTo = phone.length === 10 ? '91' + phone : phone;
  // Priest photo: carried in WhatsApp links, or read from this phone when the priest opens his own list.
  let photo = typeof data.ph === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data.ph) ? data.ph : '';
  try {
    const own = JSON.parse(localStorage.getItem('ps.data.v1') || 'null');
    if (own && own.profile && own.profile.photo && own.profile.phone && own.profile.phone === data.p) photo = own.profile.photo;
  } catch (e) {}
  const photoTag = (cls) => photo ? '<img class="' + cls + '" src="' + photo + '" alt="Priest photo">' : '';

  const two = (en, od) => st.lang === 'en' ? esc(en) : st.lang === 'or' ? '<span class="od">' + esc(od) + '</span>' : esc(en) + ' · <span class="od">' + esc(od) + '</span>';
  const qtyText = (x) => st.lang === 'en' ? esc(x.qEn) : st.lang === 'or' ? '<span class="od">' + esc(x.qOd) + '</span>' : esc(x.qEn) + ' · <span class="od">' + esc(x.qOd) + '</span>';
  const ICON = {
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z"/>'
  };
  const icon = (n) => '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICON[n] + '</svg>';

  function header() {
    return '<div class="deco"><img src="img/om.png" alt="Om" class="om-sm">' + (data.j !== 0 ? '<div class="jag od"><img src="img/swastik.png" alt=""> ॥ ଶ୍ରୀ ଜଗନ୍ନାଥ ॥ <img src="img/swastik.png" alt=""></div>' : '') + '</div>' +
      '<div class="priest">' + photoTag('pphoto') + '<div class="grow"><div class="pn">' + esc(nameEn) + '</div>' + (nameOd ? '<div class="pn-od od">' + esc(nameOd) + '</div>' : '') +
      '<div class="small">' + (phone ? '+91 ' + esc(phone) : '') + (data.a ? ' · ' + esc(data.a) : '') + '</div></div>' +
      (phone ? '<div class="contact"><a class="round" href="tel:' + esc(phone) + '" aria-label="Call priest">' + icon('phone') + '</a><a class="round solid" target="_blank" rel="noopener" href="https://wa.me/' + esc(waTo) + '" aria-label="WhatsApp priest">' + icon('chat') + '</a></div>' : '') + '</div>' +
      '<div class="meta"><b>' + two(t.en, t.od) + '</b>' + (data.d ? '<br>' + esc(fmtDate(data.d)) + (data.tm ? ' · ' + esc(fmtTime12(data.tm)) : '') : '') + (data.h ? ' · ' + esc(data.h) : '') + (data.ve ? '<br>' + esc(data.ve) : '') + '</div>';
  }

  function seg(list, cur, on) {
    return '<div class="seg">' + list.map(([k, lbl]) => '<button data-k="' + k + '" data-on="' + on + '" class="' + (cur === k ? 'on' : '') + '">' + lbl + '</button>').join('') + '</div>';
  }

  function listView() {
    const rows = items.filter((x) => x.section === st.tab);
    const sec = D.SECTIONS.find(([k]) => k === st.tab);
    return '<div class="tabs">' + secs.map(([k, , , en, od]) => '<button data-tab="' + k + '" class="' + (st.tab === k ? 'on' : '') + '">' + two(en, od) + '</button>').join('') + '</div>' +
      (st.tab === 'bhoga' ? '<div class="note">' + two((t.bhogaEn || 'Bhoga') + ' — for ' + guests + ' guests', (t.bhogaOd || 'ଭୋଗ') + ' — ' + odNum(guests) + ' ଜଣ') + '</div>' : '') +
      '<div class="items" aria-label="' + esc(sec ? sec[1] : '') + '">' + rows.map((x) => '<label class="item' + (ticks[x.key] ? ' done' : '') + '"><input type="checkbox" data-key="' + esc(x.key) + '"' + (ticks[x.key] ? ' checked' : '') + '>' +
        '<span class="nm">' + (st.lang === 'or' ? '<span class="od">' + esc(x.od) + '</span>' : esc(x.en) + (st.lang === 'both' ? '<span class="od sub">' + esc(x.od) + '</span>' : '')) + '</span>' +
        '<span class="q">' + qtyText(x) + '</span></label>').join('') + '</div>';
  }

  function pdfView() {
    const url = location.href.replace(/&pdf=1|&print=1/g, '');
    let qr = '';
    try { qr = PS_QR.toSvg(url, { color: ink, level: 'L', label: 'QR code for this list' }); } catch (e) { qr = ''; }
    const lang = st.lang;
    const showEn = lang !== 'or', showOd = lang !== 'en';
    // Text in the chosen language only: English, Odia, or both side by side.
    const tx = (en, od, sep) => lang === 'en' ? esc(en) : lang === 'or' ? '<span class="od">' + esc(od) + '</span>' : esc(en) + (sep == null ? ' · ' : sep) + '<span class="od">' + esc(od) + '</span>';
    const num = (n) => lang === 'or' ? odNum(n) : String(n);
    // Phone numbers always stay in English digits.
    const phoneTxt = phone ? '+91 ' + esc(phone) : '';
    const timeOd = (hm) => { const s = fmtTime12(hm); return odNum(s.replace(' AM', ' ପୂର୍ବାହ୍ନ').replace(' PM', ' ଅପରାହ୍ନ')); };
    const dateTxt = data.d ? (lang === 'en' ? esc(fmtDate(data.d)) : lang === 'or' ? '<span class="od">' + esc(odNum(fmtDate(data.d))) + '</span>' : esc(fmtDate(data.d)) + ' · <span class="od">' + esc(odNum(fmtDate(data.d))) + '</span>') : '—';
    const timeTxt = data.tm ? ' · ' + (lang === 'or' ? '<span class="od">' + esc(timeOd(data.tm)) + '</span>' : esc(fmtTime12(data.tm))) : '';
    const nameLine = lang === 'or' ? '<h1 class="od">' + esc(nameOd || nameEn) + '</h1>'
      : lang === 'en' ? '<h1>' + esc(nameEn) + '</h1>'
      : '<h1>' + esc(nameEn) + '</h1>' + (nameOd ? '<div class="doc-od od">' + esc(nameOd) + '</div>' : '');
    const jag = lang === 'en' ? '॥ Sri Jagannath ॥' : lang === 'or' ? '<span class="od">॥ ଶ୍ରୀ ଜଗନ୍ନାଥ ॥</span>' : '<span class="od">॥ ଶ୍ରୀ ଜଗନ୍ନାଥ ॥</span> Sri Jagannath ॥';
    return '<article class="doc" lang="' + (lang === 'en' ? 'en' : 'or') + '"><img class="doc-wm" src="img/om.png" alt="">' +
      '<div class="doc-top"><img class="doc-om" src="img/om.png" alt="Om">' +
      (data.j !== 0 ? '<div class="doc-jag"><img src="img/swastik.png" alt=""> ' + jag + ' <img src="img/swastik.png" alt=""></div>' : '') + '</div>' +
      '<header class="doc-head">' + (photo ? photoTag('doc-photo') : '') + '<div class="grow">' + nameLine +
      '<div>' + tx('Purohit', 'ପୁରୋହିତ') + (data.a ? ' — ' + esc(data.a) : '') + '</div></div>' +
      '<div class="doc-ph"><div class="lbl">' + tx('Mobile', 'ମୋବାଇଲ') + '</div><div class="num">' + phoneTxt + '</div></div><img class="doc-kalash" src="img/kalash.png" alt="Kalash"></header>' +
      '<div class="doc-meta"><div><b>' + tx('Puja', 'ପୂଜା') + ':</b> ' + tx(t.en, t.od) + '</div>' +
      '<div><b>' + tx('Date', 'ତାରିଖ') + ':</b> ' + dateTxt + timeTxt + '</div>' +
      '<div><b>' + tx('Host', 'ଯଜମାନ') + ':</b> ' + esc(data.h || '—') + '</div><div><b>' + tx('Venue', 'ସ୍ଥାନ') + ':</b> ' + esc(data.ve || '—') + '</div></div>' +
      secs.map(([k, en, od], si) => {
        const rows = items.filter((x) => x.section === k);
        const title = k === 'bhoga' ? en + ' — ' + (t.bhogaEn || '') + ', ' + guests + ' guests' : en;
        const titleOd = k === 'bhoga' ? od + ' — ' + (t.bhogaOd || '') + ', ' + odNum(guests) + ' ଜଣ' : od;
        return '<h2>' + num(si + 1) + '. ' + tx(title, titleOd) + '</h2>' +
          '<table><thead><tr><th class="n">#</th>' + (showEn ? '<th>Item</th>' : '') + (showOd ? '<th class="od">ସାମଗ୍ରୀ</th>' : '') + (showEn ? '<th class="r">Qty</th>' : '') + (showOd ? '<th class="r od">ପରିମାଣ</th>' : '') + '</tr></thead><tbody>' +
          rows.map((x, i) => '<tr><td class="n' + (lang === 'or' ? ' od' : '') + '">' + num(i + 1) + '</td>' + (showEn ? '<td>' + esc(x.en) + '</td>' : '') + (showOd ? '<td class="od">' + esc(x.od) + '</td>' : '') + (showEn ? '<td class="r">' + esc(x.qEn) + '</td>' : '') + (showOd ? '<td class="r od">' + esc(x.qOd) + '</td>' : '') + '</tr>').join('') +
          '</tbody></table>';
      }).join('') +
      '<div class="doc-note"><b>' + tx('Note', 'ଧ୍ୟାନ ଦିଅନ୍ତୁ') + ':</b> ' + tx('Please keep all items ready one hour before the puja.', 'ଦୟାକରି ପୂଜାର ଏକ ଘଣ୍ଟା ପୂର୍ବରୁ ସମସ୍ତ ସାମଗ୍ରୀ ପ୍ରସ୍ତୁତ ରଖନ୍ତୁ।', '<br>') + '</div>' +
      '<footer class="doc-foot"><div class="doc-qr">' + qr + '<div><b>' + tx('Scan to see this list on your phone', 'ଫୋନରେ ତାଲିକା ଦେଖିବାକୁ ସ୍କାନ କରନ୍ତୁ', '<br>') + '</b></div></div>' +
      '<div class="sign"><img class="sign-sw" src="img/swastik.png" alt=""><div class="line"></div>' + tx('Signature', 'ଦସ୍ତଖତ') + '</div></footer>' +
      '<div class="made">' + tx('Made with ' + PS_CONFIG.appNameEn, PS_CONFIG.appNameOd + ' ଆପ୍ ରେ ତିଆରି') + '</div></article>';
  }

  function render() {
    const got = items.filter((x) => ticks[x.key]).length;
    root.innerHTML = '<div class="screen-only">' + '<div class="top">' + header() + '</div>' +
      '<div class="controls">' + seg([['list', 'List · ତାଲିକା'], ['pdf', 'PDF']], st.view, 'view') + seg([['en', 'EN'], ['or', 'ଓଡ଼ିଆ'], ['both', 'Both']], st.lang, 'lang') + '</div></div>' +
      (st.view === 'list' ? '<main class="screen-only">' + listView() + '<div class="foot">' + got + ' / ' + items.length + ' ready · <span class="od">ପ୍ରସ୍ତୁତ</span> · Made with ' + esc(PS_CONFIG.appNameEn) + '</div></main>'
        : '<div class="screen-only pdf-actions"><button id="print" class="btn solid">Download PDF / Print</button><span class="small">Choose “Save as PDF” in the print window · <span class="od">“Save as PDF” ବାଛନ୍ତୁ</span></span></div>' + pdfView());
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'print') { window.print(); return; }
    if (b.dataset.tab) st.tab = b.dataset.tab;
    if (b.dataset.on === 'view') st.view = b.dataset.k;
    if (b.dataset.on === 'lang') st.lang = b.dataset.k;
    render();
  });
  root.addEventListener('change', (e) => {
    const k = e.target.dataset.key;
    if (!k) return;
    ticks[k] = e.target.checked;
    try { localStorage.setItem(storeKey, JSON.stringify(ticks)); } catch (err) {}
    render();
  });
  window.addEventListener('beforeprint', () => { if (st.view !== 'pdf') { st.view = 'pdf'; render(); } });
  render();
  if (params.get('print') || params.get('pdf') === 'print') setTimeout(() => window.print(), 600);
})();
