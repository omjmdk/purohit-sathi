// v1.4 screens: share (PDF / image / QR / WhatsApp / listen), families, App lock settings, backup,
// terms of use, install help, feedback & referral, settings.
(function () {
  const A = window.PSA, S = PS_STORE, D = PS_DATA;
  const { esc, L, T, fmtDate, fmtTime12, odNum } = PS;
  const { $, icon, act, btnAttr, field, toast, go } = A;
  const render = () => A.render();
  const X = window.PSX = window.PSX || {};
  const H = window.PSX_HOOKS = window.PSX_HOOKS || {};
  const back = (href) => '<a class="icon-btn" aria-label="Back" href="' + href + '">' + icon('back', 22) + '</a>';
  const head = (href, en, od, sub) => '<div class="page-head">' + back(href) + '<div class="grow"><h1>' + L(en, od) + '</h1>' + (sub ? '<div class="small muted">' + sub + '</div>' : '') + '</div></div>';
  const settings = () => { const d = S.get(); d.settings = d.settings || {}; return d.settings; };
  const OD_D = '୦୧୨୩୪୫୬୭୮୯';

  // ================= SHARE =================
  function shareSource(parts) {
    let src;
    if (parts[1] === 'b') {
      const b = S.get().bookings.find((x) => x.id === parts[2]);
      if (!b) return null;
      const fam = A.familyOf(b);
      src = { b, checks: b.checks || {}, tpl: b.tpl, items: A.listFor(b), famName: b.host, famId: fam ? fam.id : (b.familyId || ''), date: b.date, time: b.time, venue: b.venue, back: '#/booking/' + encodeURIComponent(b.id), waTo: (() => { const ph = A.cleanMobile(b.hostPhone); return ph.length === 10 ? '91' + ph : ''; })() };
    } else {
      const tpl = parts[2], t = D.TEMPLATES[tpl];
      if (!t) return null;
      const g = Number(parts[3]) || t.guests;
      const st = (A.tplState && A.tplState[tpl]) || { checks: {}, excluded: [], extras: [] };
      src = { b: { excluded: st.excluded, extras: st.extras }, checks: st.checks || {}, tpl, items: D.buildList(tpl, g, { excluded: st.excluded, extras: st.extras, defaults: A.myDefaults(tpl) }), famName: '', famId: '', back: '#/list/' + tpl, waTo: '' };
    }
    // Only the items the purohit ticked go to the family. Nothing ticked = the whole list.
    src.all = src.items;
    src.picked = src.all.filter((x) => src.checks[x.key]);
    src.onlyPicked = src.picked.length > 0 && A.ui.sharePick !== 'all';
    if (src.onlyPicked) src.items = src.picked;
    return src;
  }
  const itemName = (x, lang) => lang === 'en' ? x.en : lang === 'or' ? x.od : x.od;
  const itemSub = (x, lang) => lang === 'both' && x.en !== x.od ? x.en : '';
  const itemQty = (x, lang) => x.blank ? '' : lang === 'en' ? x.qEn : x.qOd;
  const pName = (lang) => { const p = A.profile(); return lang === 'or' ? (p.nameOd || p.nameEn) : lang === 'en' ? (p.nameEn || p.nameOd) : [p.nameEn, p.nameOd].filter(Boolean).join(' · '); };

  function listText(src, lang, items) {
    const t = D.TEMPLATES[src.tpl], p = A.profile();
    const title = lang === 'en' ? t.en : lang === 'or' ? t.od : t.od + ' · ' + t.en;
    const lines = ['🙏 ' + title + (lang === 'en' ? ' samagri list' : ' ସାମଗ୍ରୀ ତାଲିକା')];
    if (src.famName) lines.push((lang === 'en' ? 'For: ' : 'ଯଜମାନ: ') + src.famName + (src.famId ? ' (' + src.famId + ')' : ''));
    if (src.date) lines.push((lang === 'en' ? 'Date: ' : 'ତାରିଖ: ') + fmtDate(src.date) + (src.time ? ' · ' + fmtTime12(src.time) : ''));
    lines.push('');
    (items || src.items).forEach((x, i) => {
      const n = lang === 'or' ? odNum(i + 1) : i + 1;
      const q = itemQty(x, lang);
      lines.push(n + '. ' + itemName(x, lang) + (lang === 'both' && x.en !== x.od ? ' (' + x.en + ')' : '') + (q ? ' — ' + q : ''));
    });
    lines.push('');
    lines.push((lang === 'en' ? 'Purohit: ' : 'ପୁରୋହିତ: ') + pName(lang) + (p.phone ? ' · ' + p.phone : ''));
    return lines.join('\n');
  }
  function docFor(src, lang) {
    const p = A.profile();
    return PS_DOCS.listDoc({ tpl: src.tpl, items: src.items, lang, p: { nameEn: p.nameEn, nameOd: p.nameOd, phone: p.phone, area: p.area, photo: p.photo, ink: p.ink, header: p.header, upi: p.upi },
      famName: src.famName, famId: src.famId, date: src.date, time: src.time, venue: src.venue, appUrl: A.appBase(), today: A.todayIso() });
  }
  // One short link for the QR: the list is rebuilt on the family's phone from the app's own lists (no phone numbers inside).
  function viewLink(src, lang) {
    const p = A.profile(), b = src.b || {};
    const q = {};
    src.items.forEach((x) => { if ((x.edited || x.master) && !x.extra) q[x.key] = lang === 'en' ? x.qEn : x.qOd; });
    const o = { t: src.tpl, l: lang, n: p.nameEn || undefined, o: p.nameOd || undefined, p: p.phone || undefined, a: p.area || undefined, k: p.ink && p.ink !== '#C8102E' ? p.ink : undefined, j: p.header ? 1 : undefined, u: p.upi || undefined,
      f: src.famName || undefined, i: src.famId || undefined, d: src.date || undefined, tm: src.time || undefined, g: b.guests || undefined,
      x: b.excluded && b.excluded.length ? b.excluded : undefined, e: b.extras && b.extras.length ? b.extras : undefined, q: Object.keys(q).length ? q : undefined, s: A.todayIso() };
    if (src.onlyPicked) {
      // Send the shorter of: the ticked items (y) or the left-out items (x).
      const keep = new Set(src.items.map((x) => x.key));
      const base = src.all.filter((x) => !x.extra);
      const y = base.filter((x) => keep.has(x.key)).map((x) => x.key);
      const xx = (b.excluded || []).concat(base.filter((x) => !keep.has(x.key)).map((x) => x.key));
      if (JSON.stringify(y).length < JSON.stringify(xx).length) { o.y = y; delete o.x; } else { o.x = xx.length ? xx : undefined; }
      const ex = (b.extras || []).filter((e, i) => keep.has('x' + i));
      o.e = ex.length ? ex : undefined;
      if (!y.length) o.y = []; // only extra items ticked
    }
    return A.appBase() + 'list.html#' + PS.encodeShare(o);
  }
  // Split long list text into several QR codes (Odia letters take 3 bytes each).
  function qrChunks(text, maxBytes) {
    const enc = new TextEncoder();
    const lines = text.split('\n'); const out = []; let cur = '';
    lines.forEach((l) => { const t = cur ? cur + '\n' + l : l; if (enc.encode(t).length > maxBytes && cur) { out.push(cur); cur = l; } else cur = t; });
    if (cur) out.push(cur);
    return out.length > 1 ? out.map((c, i) => '(' + (i + 1) + '/' + out.length + ')\n' + c) : out;
  }
  X.share = function (parts) {
    const src = shareSource(parts);
    if (!src) return '<div class="empty">Not found</div>';
    const t = D.TEMPLATES[src.tpl], p = A.profile();
    const lang = A.ui.shareLang || (S.get().lang === 'en' ? 'en' : S.get().lang === 'or' ? 'or' : 'both');
    const ink = p.ink || '#C8102E';
    const text = listText(src, lang);
    const busy = (fn) => async () => { toast(T('Preparing…', 'ପ୍ରସ୍ତୁତ ହେଉଛି…')); try { await fn(); } catch (e) { alert(e.message || e); } };
    const fileBase = (t.en + (src.famId ? '-' + src.famId : '')).replace(/[^A-Za-z0-9\-]+/g, '-');
    const pdf = busy(async () => { const pages = await PS_DOCS.render(docFor(src, lang)); const blob = await PS_DOCS.toPdf(pages); await PS_DOCS.shareFile(blob, fileBase + '.pdf', T(t.en + ' list', t.od + ' ତାଲିକା')); });
    const image = busy(async () => { const pages = await PS_DOCS.render(docFor(src, lang)); const c = PS_DOCS.toImage(pages); await PS_CARDS.shareOrDownload(c, fileBase + '.png', T(t.en + ' list', t.od + ' ତାଲିକା')); });
    const print = busy(async () => { const pages = await PS_DOCS.render(docFor(src, lang)); if (!PS_DOCS.printPages(pages)) alert(T('Allow pop-ups to print.', 'ପ୍ରିଣ୍ଟ ପାଇଁ ପପ୍-ଅପ୍ ଅନୁମତି ଦିଅନ୍ତୁ।')); });
    // QR codes with the list itself inside (no web link)
    const qrText = listText(src, lang === 'both' ? 'or' : lang);
    const chunks = qrChunks(qrText, lang === 'en' ? 1400 : 1000);
    const qrs = chunks.map((c, i) => { let svg = ''; try { svg = PS_QR.toSvg(c, { level: 'L', color: ink, label: 'QR ' + (i + 1) }); } catch (e) { svg = ''; } return svg; });
    const vcard = 'BEGIN:VCARD\nVERSION:3.0\nFN:' + (p.nameEn || 'Purohit') + '\nN:' + (p.nameEn || 'Purohit') + ';;;;\n' + (p.phone ? 'TEL;TYPE=CELL:+91' + p.phone + '\n' : '') + 'NOTE:Purohit' + (p.area ? ' · ' + p.area : '') + '\nEND:VCARD';
    const upi = p.upi ? 'upi://pay?pa=' + encodeURIComponent(p.upi) + '&pn=' + encodeURIComponent(p.nameEn || 'Purohit') + '&cu=INR' : '';
    const wa = 'https://wa.me/' + (src.waTo || '') + '?text=' + encodeURIComponent(text + '\n\n' + T('Get the app: ', 'ଆପ୍: ') + A.appBase());
    const listen = act(() => speak(src, lang));
    const vlink = viewLink(src, lang);
    let mainQr = ''; try { mainQr = PS_QR.toSvg(vlink, { level: 'M', color: ink, label: 'QR code: scan to see the list' }); } catch (e) { mainQr = '<p class="small">' + L('List too long for one QR. Remove some extra items.', 'QR ପାଇଁ ତାଲିକା ବହୁତ ଲମ୍ବା।') + '</p>'; }
    const saveQr = busy(async () => { const cv = document.createElement('canvas'); await PS_CARDS.qrCard(cv, p, vlink, T(t.en, t.od)); await PS_CARDS.shareOrDownload(cv, fileBase + '-QR.png', T(t.en + ' list — scan the QR', t.od + ' ତାଲିକା — QR ସ୍କାନ କରନ୍ତୁ')); });
    return head(src.back, 'Share list', 'ତାଲିକା ପଠାନ୍ତୁ', L(t.en, t.od) + (src.famName ? ' · ' + esc(src.famName) + (src.famId ? ' (' + esc(src.famId) + ')' : '') : '')).replace(/<\/div><\/div>$/, '</div>' + A.speakBtn(src.items, src.tpl, lang) + '</div>') +
      '<div class="label pad">' + L('Language of the list', 'ତାଲିକାର ଭାଷା') + '</div><div class="chips">' +
      [['en', 'English'], ['or', 'ଓଡ଼ିଆ'], ['both', 'Both · ଦୁହେଁ']].map(([k, lbl]) => '<button class="chip ' + (lang === k ? 'on' : '') + '" ' + btnAttr(() => { A.ui.shareLang = k; render(); }) + '>' + lbl + '</button>').join('') + '</div>' +
      '<div class="label pad">' + L('Which items', 'କେଉଁ ଜିନିଷ') + '</div>' +
      (src.picked.length ? '<div class="chips">' +
        '<button class="chip ' + (src.onlyPicked ? 'on' : '') + '" ' + btnAttr(() => { A.ui.sharePick = 'picked'; render(); }) + '>' + L('Ticked items only', 'କେବଳ ଟିକ୍ ଥିବା') + ' (' + src.picked.length + ')</button>' +
        '<button class="chip ' + (!src.onlyPicked ? 'on' : '') + '" ' + btnAttr(() => { A.ui.sharePick = 'all'; render(); }) + '>' + L('All items', 'ସବୁ ଜିନିଷ') + ' (' + src.all.length + ')</button></div>'
        : '<p class="small muted pad">' + L('All ' + src.all.length + ' items will be sent. To send only some, go back and tick the items you want.', 'ସବୁ ' + odNum(src.all.length) + 'ଟି ଜିନିଷ ଯିବ। କିଛି ମାତ୍ର ପଠାଇବାକୁ ପଛକୁ ଯାଇ ଦରକାରୀ ଜିନିଷରେ ଟିକ୍ ଦିଅନ୍ତୁ।') + '</p>') +
      '<p class="small muted pad">' + icon('key', 12) + ' ' + L('The family\'s phone number is never included. Only the name and family ID are shown.', 'ଯଜମାନଙ୍କ ଫୋନ ନମ୍ବର କେବେ ଯାଏ ନାହିଁ। କେବଳ ନାମ ଓ ID।') + '</p>' +
      '<div class="card menu">' +
      '<button ' + btnAttr(pdf) + '>' + icon('file', 20) + '<span class="grow">' + L('Send as PDF file', 'ପିଡିଏଫ୍ ଫାଇଲ ପଠାନ୍ତୁ') + '</span><span class="small muted">A4</span></button>' +
      '<button ' + btnAttr(image) + '>' + icon('image', 20) + '<span class="grow">' + L('Send as picture', 'ଛବି ଭାବେ ପଠାନ୍ତୁ') + '</span><span class="small muted">PNG</span></button>' +
      '<button ' + btnAttr(print) + '>' + icon('print', 20) + '<span class="grow">' + L('Print', 'ପ୍ରିଣ୍ଟ') + '</span></button>' +
      '<button ' + btnAttr(async () => { try { await navigator.clipboard.writeText(text); toast(T('List copied', 'ତାଲିକା କପି ହେଲା')); } catch (e) { prompt('Copy', text); } }) + '>' + icon('copy', 20) + '<span class="grow">' + L('Copy list as text', 'ଲେଖା କପି କରନ୍ତୁ') + '</span></button>' +
      '</div>' +
      '<section class="qr-card" style="--ink:' + esc(ink) + '"><div class="qr-top"><img class="qr-om" src="img/om.png" alt="Om" width="48" height="48"></div>' +
      '<div class="qr-box">' + mainQr + '</div><div class="qr-name">' + esc(p.nameEn || '') + (p.nameOd ? ' · <span class="od">' + esc(p.nameOd) + '</span>' : '') + '</div>' +
      '<div class="qr-hint">' + L('Scan to see the full list (PDF)', 'ସ୍କାନ କରି ପୂରା ତାଲିକା ଦେଖନ୍ତୁ (PDF)') + '</div>' +
      '<button class="btn ghost small-btn" ' + btnAttr(saveQr) + '>' + icon('image', 16) + L('Save / send this QR', 'ଏହି QR ସେଭ୍ / ପଠାନ୍ତୁ') + '</button></section>' +
      '<p class="small muted pad">' + L('The family scans it with the phone camera and the list opens like the PDF, with a Download PDF button. Needs internet on their phone.', 'ଯଜମାନ କ୍ୟାମେରାରେ ସ୍କାନ କଲେ PDF ପରି ତାଲିକା ଖୋଲିବ, PDF ଡାଉନଲୋଡ୍ ବଟନ ସହ। ଇଣ୍ଟରନେଟ ଦରକାର।') + '</p>' +
      (A.ui.textQr ? '<section class="card qr-list" style="--ink:' + esc(ink) + '"><h2 class="mt0">' + L('QR with the list text (no internet)', 'ଲେଖା ଥିବା QR (ଇଣ୍ଟରନେଟ ବିନା)') + '</h2>' +
        '<p class="small muted">' + (chunks.length > 1 ? L('This list needs ' + chunks.length + ' QR codes.', 'ଏହି ତାଲିକା ପାଇଁ ' + odNum(chunks.length) + 'ଟି QR।') : '') + '</p>' +
        '<div class="qr-grid">' + qrs.map((svg, i) => '<figure>' + svg + '<figcaption>' + (chunks.length > 1 ? (i + 1) + ' / ' + chunks.length : '') + '</figcaption></figure>').join('') + '</div></section>'
        : '<button class="link center-block" ' + btnAttr(() => { A.ui.textQr = true; render(); }) + '>' + L('No internet at the family\'s place? Show QR with the list text', 'ଇଣ୍ଟରନେଟ ନାହିଁ? ଲେଖା ଥିବା QR ଦେଖାନ୍ତୁ') + '</button>') +
      '<section class="card qr-list"><h2 class="mt0">' + L('Other QR codes', 'ଅନ୍ୟ QR') + '</h2><div class="qr-grid">' +
      '<figure>' + PS_QR.toSvg(vcard, { level: 'M', label: 'Save contact' }) + '<figcaption>' + L('Save purohit\'s contact', 'ପୁରୋହିତଙ୍କ ନମ୍ବର ସେଭ୍') + '</figcaption></figure>' +
      (upi ? '<figure>' + PS_QR.toSvg(upi, { level: 'M', label: 'UPI dakshina' }) + '<figcaption>' + L('Dakshina by UPI', 'UPI ରେ ଦକ୍ଷିଣା') + '<br>' + esc(p.upi) + '</figcaption></figure>' : '<p class="small muted">' + L('Add your UPI ID in Profile to show a dakshina QR.', 'ପ୍ରୋଫାଇଲରେ UPI ID ଦିଅନ୍ତୁ।') + '</p>') +
      '</div></section>' +
      '<div class="sticky-actions"><a class="btn whatsapp full" target="_blank" rel="noopener" href="' + esc(wa) + '">' + icon('chat', 20) + L('Send list on WhatsApp', 'ହ୍ୱାଟସଆପରେ ତାଲିକା ପଠାନ୍ତୁ') + '</a></div>';
  };

  // ---- Listen: shared 🔊 icon (js/speak.js) ----
  function speak(src, lang) {
    if (!window.PS_SPEAK || !PS_SPEAK.supported) { alert(T('This phone cannot read aloud.', 'ଏହି ଫୋନ ପଢ଼ି ଶୁଣାଇ ପାରିବ ନାହିଁ।')); return; }
    const t = D.TEMPLATES[src.tpl];
    const r = PS_SPEAK.toggle(src.items, { en: t.en, od: t.od }, lang);
    if (r === 'english') toast(T('No Odia voice on this phone — reading in English.', 'ଓଡ଼ିଆ ସ୍ୱର ନାହିଁ — ଇଂରାଜୀରେ ପଢ଼ୁଛି।'));
  }

  // ================= FAMILIES =================
  X.families = function () {
    const q = (A.ui.famQ || '').toLowerCase();
    const all = A.families().slice().sort((a, b) => a.name.localeCompare(b.name));
    const rows = all.filter((f) => !q || f.name.toLowerCase().includes(q) || f.id.toLowerCase().includes(q) || (f.phone || '').includes(q));
    const count = (f) => S.get().bookings.filter((b) => b.familyId === f.id).length;
    afterSearch();
    return head('#/profile', 'Families (jajman)', 'ଯଜମାନ ତାଲିକା', all.length + ' ' + L('families', 'ପରିବାର')) +
      '<input id="famq" class="search" placeholder="' + esc(T('Search name, ID or number', 'ନାମ, ID କିମ୍ବା ନମ୍ବର ଖୋଜନ୍ତୁ')) + '" value="' + esc(A.ui.famQ || '') + '">' +
      (rows.length ? rows.map((f) => '<a class="row-card" href="#/family/' + esc(f.id) + '"><span class="badge">' + esc(f.id) + '</span><div class="grow"><div class="title">' + esc(f.name) + '</div><div class="small muted">' + count(f) + ' ' + L('bookings', 'ବୁକିଂ') + '</div></div><span class="chev">›</span></a>').join('')
        : '<div class="empty">' + L('No families yet. They are added when you save a booking.', 'ବୁକିଂ ସେଭ୍ କଲେ ଯଜମାନ ଯୋଡ଼ି ହୁଏ।') + '</div>') +
      '<p class="small muted pad">' + L('Numbers are kept on this phone only and are never shared or exported in bulk.', 'ନମ୍ବର କେବଳ ଏହି ଫୋନରେ ରହେ।') + '</p>';
  };
  function afterSearch() {
    A.afterRender.push(() => { const el = $('#famq'); if (!el) return; el.addEventListener('input', () => { A.ui.famQ = el.value; const pos = el.selectionStart; render(); const n = $('#famq'); n.focus(); n.setSelectionRange(pos, pos); }); });
  }
  const RASHI = [['Mesha', 'ମେଷ'], ['Brusha', 'ବୃଷ'], ['Mithuna', 'ମିଥୁନ'], ['Karkata', 'କର୍କଟ'], ['Simha', 'ସିଂହ'], ['Kanya', 'କନ୍ୟା'],
    ['Tula', 'ତୁଳା'], ['Brushchika', 'ବୃଶ୍ଚିକ'], ['Dhanu', 'ଧନୁ'], ['Makara', 'ମକର'], ['Kumbha', 'କୁମ୍ଭ'], ['Meena', 'ମୀନ']];
  const opts = (list, sel) => '<option value="">—</option>' + list.map((x, i) => '<option value="' + i + '"' + (String(sel) === String(i) ? ' selected' : '') + '>' + esc(x[1]) + ' · ' + esc(x[0]) + '</option>').join('');
  // Family members: kept in a draft while editing, so adding a row never loses what was typed.
  function readMembers() {
    return [...document.querySelectorAll('.fm-mem')].map((r) => ({
      name: r.querySelector('[data-f=name]').value.trim(), rel: r.querySelector('[data-f=rel]').value.trim(),
      rashi: r.querySelector('[data-f=rashi]').value, nak: r.querySelector('[data-f=nak]').value
    }));
  }
  X.family = function (parts) {
    const f = A.families().find((x) => x.id === parts[1]);
    if (!f) return '<div class="empty">Not found</div>';
    const bs = S.get().bookings.filter((b) => b.familyId === f.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const dr = A.ui.famDraft && A.ui.famDraft.id === f.id ? A.ui.famDraft : (A.ui.famDraft = { id: f.id, members: JSON.parse(JSON.stringify(f.members || [])) });
    const keepTyped = () => { dr.members = readMembers(); dr.gotra = $('#fm-gotra').value; dr.name = $('#fm-name').value; dr.alt = $('#fm-alt').value; dr.addr = $('#fm-addr').value; dr.notes = $('#fm-notes').value; };
    const v = (k, base) => (dr[k] != null ? dr[k] : base || '');
    const saveF = act(() => {
      const nm = $('#fm-name').value.trim(), alt = A.cleanMobile($('#fm-alt').value);
      if (!nm) { toast(T('Enter a name', 'ନାମ ଦିଅନ୍ତୁ')); return; }
      if (alt && A.mobileProblem(alt)) { const pr = A.mobileProblem(alt); toast(T(pr[0], pr[1])); return; }
      f.name = nm; f.alt = alt; f.address = $('#fm-addr').value.trim(); f.notes = $('#fm-notes').value;
      f.gotra = $('#fm-gotra').value.trim();
      f.members = readMembers().filter((m) => m.name);
      S.get().bookings.forEach((b) => { if (b.familyId === f.id) b.host = nm; });
      A.ui.famDraft = null;
      S.save(); toast(T('Saved', 'ସେଭ୍ ହେଲା')); render();
    });
    const NAK = PS_PANJI.NAK;
    const mem = dr.members.length ? dr.members : [];
    return head('#/families', f.name, f.name, esc(f.id)) +
      '<section class="card"><div class="grid3">' +
      '<a class="btn ghost" href="tel:' + esc(f.phone) + '">' + icon('phone', 16) + L('Call', 'କଲ୍') + '</a>' +
      '<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/91' + esc(f.phone) + '">' + icon('chat', 16) + 'WhatsApp</a>' +
      '<a class="btn ghost" href="#/booking/new">' + icon('plus', 16) + L('Booking', 'ବୁକିଂ') + '</a></div></section>' +
      '<form class="card form">' +
      field(L('Family name', 'ଯଜମାନଙ୍କ ନାମ'), '<input id="fm-name" value="' + esc(v('name', f.name)) + '">') +
      field(L('Mobile (main)', 'ମୋବାଇଲ'), A.maskedPhone(f.phone)) +
      field(L('Other mobile (optional)', 'ଅନ୍ୟ ମୋବାଇଲ'), '<input id="fm-alt" type="tel" value="' + esc(v('alt', f.alt)) + '">') +
      field(L('Address (optional)', 'ଠିକଣା'), '<input id="fm-addr" value="' + esc(v('addr', f.address)) + '">') +
      field(L('Gotra', 'ଗୋତ୍ର'), '<input id="fm-gotra" class="od" placeholder="' + esc(T('e.g. Kashyapa', 'ଯେପରି କାଶ୍ୟପ')) + '" value="' + esc(v('gotra', f.gotra)) + '">') +
      '<div class="label">' + L('Family members (for Sankalpa)', 'ପରିବାର ସଦସ୍ୟ (ସଙ୍କଳ୍ପ ପାଇଁ)') + '</div>' +
      mem.map((m, i) => '<div class="fm-mem card inner">' +
        '<div class="two"><input data-f="name" class="od" placeholder="' + esc(T('Name', 'ନାମ')) + '" value="' + esc(m.name || '') + '">' +
        '<input data-f="rel" class="od" placeholder="' + esc(T('Relation (wife, son…)', 'ସମ୍ପର୍କ (ପତ୍ନୀ, ପୁଅ…)')) + '" value="' + esc(m.rel || '') + '"></div>' +
        '<div class="two"><select data-f="rashi" aria-label="Rashi">' + opts(RASHI, m.rashi) + '</select><select data-f="nak" aria-label="Nakshatra">' + opts(NAK, m.nak) + '</select></div>' +
        '<button type="button" class="link" ' + btnAttr(() => { keepTyped(); dr.members.splice(i, 1); render(); }) + '>' + L('Remove', 'ବାହାର କରନ୍ତୁ') + '</button></div>').join('') +
      '<button type="button" class="btn ghost full" ' + btnAttr(() => { keepTyped(); dr.members.push({ name: '', rel: '', rashi: '', nak: '' }); render(); }) + '>' + icon('plus', 16) + L('Add a family member', 'ସଦସ୍ୟ ଯୋଡ଼ନ୍ତୁ') + '</button>' +
      '<p class="small muted">' + L('Rashi and nakshatra are optional. They appear on the Sankalpa sheet of every booking of this family.', 'ରାଶି ଓ ନକ୍ଷତ୍ର ଇଚ୍ଛାଧୀନ। ଏହି ପରିବାରର ପ୍ରତି ବୁକିଂର ସଙ୍କଳ୍ପ ପତ୍ରରେ ଦେଖାଯିବ।') + '</p>' +
      field(L('Notes', 'ଟିପ୍ପଣୀ'), '<textarea id="fm-notes" rows="2">' + esc(v('notes', f.notes)) + '</textarea>') +
      '<button type="button" class="btn primary full" data-act="' + saveF + '">' + L('Save', 'ସେଭ୍') + '</button></form>' +
      '<div class="section-head"><h2>' + L('Bookings', 'ବୁକିଂ') + '</h2></div>' + (bs.length ? bs.map(A.bookingRow).join('') : '<div class="empty">—</div>');
  };
  window.PS_RASHI = RASHI;

  // ================= APP LOCK SETTINGS =================
  const lockUi = { step: null, first: null, type: 'pin', code: null };
  X.lock = function () {
    const st = PS_LOCK.settings();
    if (lockUi.code) {
      const code = lockUi.code;
      return head('#/profile', 'App lock', 'ଆପ୍ ଲକ୍') +
        '<section class="card rec-card"><h2 class="mt0">' + L('Write down your recovery code', 'ରିକଭରି କୋଡ୍ ଲେଖି ରଖନ୍ତୁ') + '</h2>' +
        '<div class="rec-code">' + esc(code) + '</div>' +
        '<p class="small">' + L('If you forget your PIN or pattern, this code opens the app. Write it in your diary. It is shown only once.', 'PIN ଭୁଲିଗଲେ ଏହି କୋଡ୍ ରେ ଆପ୍ ଖୋଲିବ। ଡାଏରୀରେ ଲେଖନ୍ତୁ। ଏହା ଥରେ ମାତ୍ର ଦେଖାଯିବ।') + '</p>' +
        '<button class="btn primary full" ' + btnAttr(() => { lockUi.code = null; render(); }) + '>' + L('I have written it down', 'ମୁଁ ଲେଖି ରଖିଲି') + '</button></section>';
    }
    if (lockUi.step) {
      const isPin = lockUi.type === 'pin';
      const title = lockUi.step === 'confirm' ? L('Enter it again to confirm', 'ପୁଣି ଥରେ ଦିଅନ୍ତୁ') : isPin ? L('Choose a 4-digit PIN', '୪ ଅଙ୍କର PIN ବାଛନ୍ତୁ') : L('Draw a pattern (join at least 4 dots)', 'ପ୍ୟାଟର୍ନ ଆଙ୍କନ୍ତୁ (ଅତି କମରେ ୪ ବିନ୍ଦୁ)');
      const take = async (v) => {
        if (!v) { toast(T('Join at least 4 dots', 'ଅତି କମରେ ୪ ବିନ୍ଦୁ')); return; }
        if (lockUi.step === 'first') { lockUi.first = v; lockUi.step = 'confirm'; render(); return; }
        if (v !== lockUi.first) { lockUi.step = 'first'; lockUi.first = null; toast(T('Did not match. Try again.', 'ମେଳ ହେଲା ନାହିଁ। ପୁଣି କରନ୍ତୁ।')); render(); return; }
        lockUi.code = await PS_LOCK.setSecret(lockUi.type, v); lockUi.step = null; lockUi.first = null; render();
      };
      if (isPin) {
        A.afterRender.push(() => { const el = $('#pin-in'); const eye = $('#pin-eye'); if (eye && el) eye.addEventListener('click', () => { const sh = el.type === 'password'; el.type = sh ? 'text' : 'password'; eye.setAttribute('aria-pressed', String(sh)); eye.innerHTML = (sh ? '🙈 ' + L('Hide', 'ଲୁଚାନ୍ତୁ') : '👁 ' + L('Show', 'ଦେଖାନ୍ତୁ')); el.focus(); });
          if (el) { el.focus(); el.addEventListener('input', () => { el.value = el.value.replace(/\D/g, '').slice(0, 4); if (el.value.length === 4) take(el.value); }); } });
        return head('#/lock', 'App lock', 'ଆପ୍ ଲକ୍') + '<section class="card center"><h2 class="mt0">' + title + '</h2><div class="pin-wrap"><input id="pin-in" class="pin-in" type="password" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="PIN"><button type="button" class="pin-eye" id="pin-eye" aria-pressed="false">👁 ' + L('Show', 'ଦେଖାନ୍ତୁ') + '</button></div></section>' +
          '<button class="link center-block" ' + btnAttr(() => { lockUi.step = null; render(); }) + '>' + L('Cancel', 'ବାତିଲ୍') + '</button>';
      }
      A.afterRender.push(() => { const el = $('#pat-set'); if (el) PS_LOCK.attachPattern(el, take); });
      return head('#/lock', 'App lock', 'ଆପ୍ ଲକ୍') + '<section class="card center"><h2 class="mt0">' + title + '</h2><div class="pat-set"><svg id="pat-set" viewBox="0 0 300 300"></svg></div></section>' +
        '<button class="link center-block" ' + btnAttr(() => { lockUi.step = null; render(); }) + '>' + L('Cancel', 'ବାତିଲ୍') + '</button>';
    }
    const start = (type) => btnAttr(() => { lockUi.type = type; lockUi.step = 'first'; render(); });
    const fpRow = st.on ? '<button class="btn ghost full" ' + btnAttr(async () => {
      if (!await PS_LOCK.fpSupported()) { alert(T('Fingerprint is not available on this phone or browser.', 'ଏହି ଫୋନରେ ଆଙ୍ଗୁଠି ସୁବିଧା ନାହିଁ।')); return; }
      try { await PS_LOCK.fpRegister(); toast(T('Fingerprint turned on', 'ଆଙ୍ଗୁଠି ଚାଲୁ ହେଲା')); render(); } catch (e) { alert(T('Fingerprint could not be set up.', 'ଆଙ୍ଗୁଠି ସେଟ୍ ହେଲା ନାହିଁ।')); }
    }) + '>' + icon('key', 18) + (st.fp ? L('Fingerprint is on ✓ (set again)', 'ଆଙ୍ଗୁଠି ଚାଲୁ ✓') : L('Also unlock with fingerprint', 'ଆଙ୍ଗୁଠିରେ ମଧ୍ୟ ଖୋଲନ୍ତୁ')) + '</button>' : '';
    return head('#/profile', 'App lock', 'ଆପ୍ ଲକ୍') +
      '<section class="card"><div class="row-between"><div><b>' + (st.on ? L('App lock is ON', 'ଆପ୍ ଲକ୍ ଚାଲୁ ଅଛି') + ' · ' + (st.type === 'pattern' ? L('pattern', 'ପ୍ୟାଟର୍ନ') : 'PIN') : L('App lock is OFF', 'ଆପ୍ ଲକ୍ ବନ୍ଦ ଅଛି')) + '</b>' +
      '<div class="small muted">' + L('When on, the app asks for your PIN or pattern every time it opens, and again after 2 minutes in the background.', 'ଚାଲୁ ଥିଲେ ଆପ୍ ଖୋଲିବା ବେଳେ ଏବଂ ୨ ମିନିଟ ପରେ PIN/ପ୍ୟାଟର୍ନ ମାଗେ।') + '</div></div></div></section>' +
      '<div class="two"><button class="btn primary" ' + start('pin') + '>' + (st.on && st.type === 'pin' ? L('Change PIN', 'PIN ବଦଳାନ୍ତୁ') : L('Use PIN', 'PIN ରଖନ୍ତୁ')) + '</button>' +
      '<button class="btn primary" ' + start('pattern') + '>' + (st.on && st.type === 'pattern' ? L('Change pattern', 'ପ୍ୟାଟର୍ନ ବଦଳାନ୍ତୁ') : L('Use pattern', 'ପ୍ୟାଟର୍ନ ରଖନ୍ତୁ')) + '</button></div>' +
      fpRow +
      (st.on ? '<button class="btn ghost full" ' + btnAttr(() => PS_LOCK.lockNow()) + '>' + icon('lock', 18) + L('Lock now', 'ଏବେ ଲକ୍ କରନ୍ତୁ') + '</button>' +
        '<button class="btn danger-ghost full" ' + btnAttr(() => { if (confirm(T('Turn off App lock?', 'ଆପ୍ ଲକ୍ ବନ୍ଦ କରିବେ?'))) { PS_LOCK.disable(); render(); } }) + '>' + L('Turn off App lock', 'ଆପ୍ ଲକ୍ ବନ୍ଦ କରନ୍ତୁ') + '</button>' : '') +
      '<p class="small muted pad">' + L('Forgot it? Use the recovery code on the lock screen, or ask OMJMDKS Support on WhatsApp for an unlock link.', 'ଭୁଲିଗଲେ ରିକଭରି କୋଡ୍ ଦିଅନ୍ତୁ କିମ୍ବା ହ୍ୱାଟସଆପରେ ଅନଲକ୍ ଲିଙ୍କ ମାଗନ୍ତୁ।') + '</p>';
  };

  // ================= BACKUP =================
  function backupName(enc) { return 'purohit-sathi-backup-' + A.todayIso() + (enc ? '-locked' : '') + '.json'; }
  async function encryptText(text, pass) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text)));
    const b = (u) => btoa(String.fromCharCode(...u));
    let ctB = ''; for (let i = 0; i < ct.length; i += 8192) ctB += String.fromCharCode(...ct.subarray(i, i + 8192));
    return JSON.stringify({ app: 'purohit-sathi', locked: 1, salt: b(salt), iv: b(iv), data: btoa(ctB) });
  }
  async function decryptText(o, pass) {
    const u = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: u(o.salt), iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u(o.iv) }, key, u(o.data)));
  }
  async function doBackup(withPass) {
    let text = S.exportJson();
    if (withPass) {
      const pw = prompt(T('Choose a backup password (you will need it to restore):', 'ବ୍ୟାକଅପ୍ ପାସୱାର୍ଡ ଦିଅନ୍ତୁ (ଫେରାଇବା ପାଇଁ ଦରକାର):'));
      if (!pw) return;
      text = await encryptText(text, pw);
    }
    const r = await PS_DOCS.shareFile(new Blob([text], { type: 'application/json' }), backupName(withPass), 'Purohit Sathi backup ' + A.todayIso());
    if (r !== 'cancelled') { const d = S.get(); d.lastBackup = Date.now(); d.bookingsAtBackup = d.bookings.length; S.save(); toast(T('Backup saved', 'ବ୍ୟାକଅପ୍ ସେଭ୍ ହେଲା')); render(); }
  }
  async function restoreFile(file) {
    let txt = await file.text(), o;
    try { o = JSON.parse(txt); } catch (e) { alert(T('Not a Purohit Sathi backup', 'ଏହା ବ୍ୟାକଅପ୍ ଫାଇଲ ନୁହେଁ')); return; }
    if (o.locked) {
      const pw = prompt(T('Backup password:', 'ବ୍ୟାକଅପ୍ ପାସୱାର୍ଡ:')); if (!pw) return;
      try { txt = await decryptText(o, pw); } catch (e) { alert(T('Wrong password', 'ପାସୱାର୍ଡ ଭୁଲ୍')); return; }
    }
    let b;
    try { b = S.readBackup(txt); } catch (e) { alert(T('Not a Purohit Sathi backup', 'ଏହା ବ୍ୟାକଅପ୍ ଫାଇଲ ନୁହେଁ')); return; }
    if (b.damaged && !confirm(T('This backup file looks damaged (it changed after it was made). Restore it anyway?', 'ଏହି ବ୍ୟାକଅପ୍ ଫାଇଲ ଖରାପ ହୋଇଥିବା ପରି ଲାଗୁଛି। ତଥାପି ଫେରାଇବେ?'))) return;
    const d = b.data || {};
    const when = b.exported ? new Date(b.exported).toLocaleDateString('en-IN') : '?';
    const msg = T('Backup of ' + when + ':\n' + (d.bookings || []).length + ' bookings, ' + (d.families || []).length + ' families, ' + (d.money || []).length + ' account entries.\n\nPut this on the phone? (The data now on this phone will be replaced.)',
      when + ' ର ବ୍ୟାକଅପ୍:\n' + (d.bookings || []).length + 'ଟି ବୁକିଂ, ' + (d.families || []).length + 'ଟି ପରିବାର, ' + (d.money || []).length + 'ଟି ହିସାବ।\n\nଏହି ଫୋନରେ ରଖିବେ? (ଏବେର ତଥ୍ୟ ବଦଳିଯିବ।)');
    if (!confirm(msg)) return;
    try { S.importJson(b); toast(T('Backup restored', 'ବ୍ୟାକଅପ୍ ଫେରିଲା')); setTimeout(() => location.reload(), 600); } catch (e) { alert(e.message); }
  }
  X.backup = function () {
    const d = S.get();
    const last = d.lastBackup ? new Date(d.lastBackup).toLocaleDateString('en-IN') : T('never', 'କେବେ ନୁହେଁ');
    return head('#/profile', 'Backup & restore', 'ବ୍ୟାକଅପ୍ ଓ ଫେରାଇବା') +
      '<section class="card"><p class="mt0">' + L('Your bookings, families and accounts live only on this phone. Send a backup to your own WhatsApp or Google Drive regularly.', 'ଆପଣଙ୍କ ତଥ୍ୟ କେବଳ ଏହି ଫୋନରେ ଅଛି। ବେଳେବେଳେ ନିଜ ହ୍ୱାଟସଆପ କିମ୍ବା ଡ୍ରାଇଭକୁ ବ୍ୟାକଅପ୍ ପଠାନ୍ତୁ।') + '</p>' +
      '<div class="small muted">' + L('Last backup', 'ଶେଷ ବ୍ୟାକଅପ୍') + ': <b>' + esc(last) + '</b></div></section>' +
      '<button class="btn primary full" ' + btnAttr(() => doBackup(false)) + '>' + icon('save', 18) + L('Send backup now (WhatsApp / Drive)', 'ଏବେ ବ୍ୟାକଅପ୍ ପଠାନ୍ତୁ') + '</button>' +
      '<button class="btn ghost full" ' + btnAttr(() => doBackup(true)) + '>' + icon('lock', 18) + L('Backup with a password', 'ପାସୱାର୍ଡ ସହ ବ୍ୟାକଅପ୍') + '</button>' +
      '<label class="btn ghost full file-btn">' + L('Restore from a backup file', 'ବ୍ୟାକଅପ୍ ଫାଇଲରୁ ଫେରାନ୍ତୁ') + '<input type="file" accept="application/json,.json" data-ch="' + act((e) => { const f = e.target.files[0]; if (f) restoreFile(f); }) + '"></label>' +
      '<p class="small muted pad">' + L('The backup also keeps your license and settings, so a new phone works straight away. The app reminds you every 7 days or after 5 new bookings.', 'ବ୍ୟାକଅପରେ ଲାଇସେନ୍ସ ଓ ସେଟିଂସ ମଧ୍ୟ ରହେ, ନୂଆ ଫୋନରେ ସିଧା ଚାଲିବ। ପ୍ରତି ୭ ଦିନ କିମ୍ବା ୫ଟି ନୂଆ ବୁକିଂ ପରେ ଆପ୍ ମନେ ପକାଇବ।') + '</p>' +
      copiesCard();
  };
  // Yodha 6: automatic daily copies kept on this phone
  function copiesCard() {
    const snaps = S.snapshots();
    return '<section class="card"><h2 class="mt0">' + L('Automatic copies on this phone', 'ଫୋନରେ ସ୍ୱୟଂଚାଳିତ ନକଲ') + '</h2>' +
      '<p class="small muted mt0">' + L('Every day, before your first change, the app keeps a copy of your data (last 3 days). If something goes wrong, go back to one of them. A copy stays on this phone only — still send a backup for a lost phone.', 'ପ୍ରତିଦିନ ପ୍ରଥମ ପରିବର୍ତ୍ତନ ପୂର୍ବରୁ ଆପ୍ ତଥ୍ୟର ନକଲ ରଖେ (ଶେଷ ୩ ଦିନ)। କିଛି ଭୁଲ ହେଲେ ସେଥିକୁ ଫେରନ୍ତୁ। ଫୋନ ହଜିଲେ ପାଇଁ ବ୍ୟାକଅପ୍ ପଠାନ୍ତୁ।') + '</p>' +
      (snaps.length ? snaps.map((x) => '<div class="row-between pad-y"><div><b>' + esc(PS.fmtDate(x.day)) + '</b><div class="small muted">' + x.bookings + ' ' + L('bookings', 'ବୁକିଂ') + ' · ' + x.families + ' ' + L('families', 'ପରିବାର') + (x.ok ? '' : ' · ⚠ ' + L('damaged', 'ଖରାପ')) + '</div></div>' +
        (x.ok ? '<button class="btn ghost small-btn" ' + btnAttr(() => {
          if (!confirm(T('Go back to the data from the start of ' + PS.fmtDate(x.day) + '? Changes made after that will be lost.', PS.fmtDate(x.day) + ' ଆରମ୍ଭର ତଥ୍ୟକୁ ଫେରିବେ? ତା\'ପରର ପରିବର୍ତ୍ତନ ହଜିଯିବ।'))) return;
          try { S.restoreSnapshot(x.day); toast(T('Done', 'ହେଲା')); setTimeout(() => location.reload(), 500); } catch (e) { alert(e.message); }
        }) + '>' + L('Go back', 'ଫେରନ୍ତୁ') + '</button>' : '') + '</div>').join('')
        : '<div class="small muted">' + L('No copies yet — the first one is made tomorrow.', 'ଏପର୍ଯ୍ୟନ୍ତ ନକଲ ନାହିଁ।') + '</div>') + '</section>';
  }
  function backupDue() {
    const d = S.get();
    if (!d.bookings.length) return false;
    const days = d.lastBackup ? (Date.now() - d.lastBackup) / 86400000 : 99;
    const newB = d.bookings.length - (d.bookingsAtBackup || 0);
    return days >= 7 || newB >= 5;
  }

  // ================= TERMS =================
  const TERMS_V = 1;
  const TERMS = [
    ['Purohit Sathi helps purohits keep bookings, puja lists and accounts. Lists and quantities are a guide; the purohit checks them before sharing.', 'ପୁରୋହିତ ସାଥୀ ବୁକିଂ, ପୂଜା ତାଲିକା ଓ ହିସାବ ରଖିବାରେ ସାହାଯ୍ୟ କରେ। ତାଲିକା ଓ ପରିମାଣ କେବଳ ମାର୍ଗଦର୍ଶନ; ପୁରୋହିତ ଯାଞ୍ଚ କରି ପଠାନ୍ତି।'],
    ['Do not misuse the app. Do not use it for any scam, fraud, false promise or illegal activity. The purohit who uses the app is fully responsible for everything he creates and shares with it.', 'ଆପର ଅପବ୍ୟବହାର କରନ୍ତୁ ନାହିଁ। କୌଣସି ଠକେଇ, ପ୍ରତାରଣା, ମିଥ୍ୟା ପ୍ରତିଶ୍ରୁତି କିମ୍ବା ବେଆଇନ କାମରେ ବ୍ୟବହାର କରନ୍ତୁ ନାହିଁ। ଆପରେ ଯାହା ତିଆରି ଓ ପଠାଯାଏ ତା\'ର ସମ୍ପୂର୍ଣ୍ଣ ଦାୟିତ୍ୱ ବ୍ୟବହାରକାରୀ ପୁରୋହିତଙ୍କର।'],
    ['Families\' phone numbers stay on this phone. Use them only to contact the family about their puja. Do not sell, share or send bulk messages.', 'ଯଜମାନଙ୍କ ନମ୍ବର ଏହି ଫୋନରେ ରହେ। କେବଳ ପୂଜା ବିଷୟରେ ଯୋଗାଯୋଗ ପାଇଁ ବ୍ୟବହାର କରନ୍ତୁ। ବିକ୍ରି, ବାଣ୍ଟିବା କିମ୍ବା ବହୁ ସନ୍ଦେଶ ପଠାନ୍ତୁ ନାହିଁ।'],
    ['Bills and receipts made in the app are not tax invoices. The accounts screen is a personal record, not tax or legal advice.', 'ଆପରେ ତିଆରି ବିଲ୍ ଓ ରସିଦ ଟ୍ୟାକ୍ସ ଇନଭଏସ୍ ନୁହେଁ। ହିସାବ କେବଳ ନିଜ ରେକର୍ଡ, ଟ୍ୟାକ୍ସ କିମ୍ବା ଆଇନ ପରାମର୍ଶ ନୁହେଁ।'],
    ['Panji times are calculated on the phone and are approximate. Confirm important muhurtas with a printed Panji.', 'ପାଞ୍ଜି ସମୟ ଆନୁମାନିକ। ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ମୁହୂର୍ତ୍ତ ଛପା ପାଞ୍ଜିରେ ଦେଖନ୍ତୁ।'],
    ['A license is for one purohit and one mobile number. Sharing a license key with others is not allowed and the key can be stopped.', 'ଲାଇସେନ୍ସ ଜଣେ ପୁରୋହିତ ଓ ଗୋଟିଏ ମୋବାଇଲ ନମ୍ବର ପାଇଁ। ଅନ୍ୟକୁ କି ଦେବା ମନା, ଏବଂ କି ବନ୍ଦ ହୋଇପାରେ।'],
    ['Keep regular backups. OMJMDKS cannot recover data lost from a phone.', 'ନିୟମିତ ବ୍ୟାକଅପ୍ ରଖନ୍ତୁ। ଫୋନରୁ ହଜିଥିବା ତଥ୍ୟ OMJMDKS ଫେରାଇ ପାରିବ ନାହିଁ।'],
    ['All earnings of OMJMDKS from this app go to seva.', 'ଏହି ଆପରୁ OMJMDKS ର ସମସ୍ତ ଆୟ ସେବାରେ ଲାଗେ।']
  ];
  const termsOk = () => { const t = S.get().terms; return t && t.v >= TERMS_V; };
  function acceptTerms(why) { const d = S.get(); d.terms = { v: TERMS_V, at: Date.now(), why }; (d.termsLog = d.termsLog || []).push({ v: TERMS_V, at: Date.now(), why }); S.save(); }
  X.terms = function () {
    const ok = termsOk();
    return (ok ? head('#/profile', 'Terms of use', 'ବ୍ୟବହାର ନିୟମ') : '<div class="page-head"><h1>' + L('Terms of use', 'ବ୍ୟବହାର ନିୟମ') + '</h1></div><p class="small muted pad">' + L('Please read and accept to continue.', 'ଆଗକୁ ବଢ଼ିବା ପାଇଁ ପଢ଼ି ସ୍ୱୀକାର କରନ୍ତୁ।') + '</p>') +
      '<section class="card terms"><ol>' + TERMS.map(([en, od]) => '<li>' + L(en, od, 'stack') + '</li>').join('') + '</ol></section>' +
      (ok ? '<p class="small muted pad">' + L('Accepted on', 'ସ୍ୱୀକାର') + ' ' + esc(new Date(S.get().terms.at).toLocaleString('en-IN')) + '</p>'
        : '<div class="sticky-actions"><button class="btn primary full" ' + btnAttr(() => { acceptTerms(S.get().bookings.length ? 'update' : 'trial'); go('home'); }) + '>' + L('I accept', 'ମୁଁ ସ୍ୱୀକାର କରୁଛି') + '</button></div>');
  };
  H.afterGate = function () { if (!termsOk()) go('terms'); };
  H.onActivate = function () { acceptTerms('license'); };
  const oldHash = () => location.hash;
  window.addEventListener('hashchange', () => { if (!termsOk() && !/^#\/(terms|about)/.test(oldHash()) && !((document.getElementById('gate') || {}).style || {}).display?.includes('block')) go('terms'); });

  // ================= INSTALL HELP =================
  let deferredInstall = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; });
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const inAppBrowser = () => /WhatsApp|FBAN|FBAV|Instagram|Line\/|; wv\)/i.test(navigator.userAgent);
  X.install = function () {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/i.test(ua), samsung = /SamsungBrowser/i.test(ua);
    const steps = ios ? [['Open this link in Safari.', 'Safari ରେ ଖୋଲନ୍ତୁ।'], ['Tap the Share button (square with arrow).', 'Share ବଟନ ଛୁଅଁନ୍ତୁ।'], ['Choose "Add to Home Screen", then Add.', '"Add to Home Screen" ବାଛନ୍ତୁ।']]
      : samsung ? [['Tap the menu (☰) at the bottom.', 'ତଳେ ମେନୁ (☰) ଛୁଅଁନ୍ତୁ।'], ['Choose "Add page to" → "Home screen".', '"Add page to" → "Home screen"।']]
        : [['Open the link in Chrome.', 'Chrome ରେ ଖୋଲନ୍ତୁ।'], ['Tap ⋮ (top right).', '⋮ ଛୁଅଁନ୍ତୁ।'], ['Choose "Install app" or "Add to Home screen".', '"Install app" କିମ୍ବା "Add to Home screen" ବାଛନ୍ତୁ।']];
    const url = A.appBase();
    const poster = act(async () => {
      await PS_DOCS.loadFont();
      const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#7A0A14'); g.addColorStop(1, '#3A0208'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
      const ic = await new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = 'icons/purohit-512.png'; });
      if (ic) { x.save(); x.beginPath(); x.roundRect ? x.roundRect(390, 90, 300, 300, 60) : x.rect(390, 90, 300, 300); x.clip(); x.drawImage(ic, 390, 90, 300, 300); x.restore(); }
      x.textAlign = 'center'; x.fillStyle = '#FFE9B8'; x.font = 'bold 78px PSOdia, sans-serif'; x.fillText('Purohit Sathi', 540, 490);
      x.fillStyle = '#F4C85A'; x.font = 'bold 60px PSOdia, sans-serif'; x.fillText('ପୁରୋହିତ ସାଥୀ', 540, 570);
      x.fillStyle = '#F0D79F'; x.font = 'bold 36px PSOdia, sans-serif'; x.fillText('Bookings · Puja lists · Panji · Accounts', 540, 640);
      x.fillStyle = '#fff'; x.fillRect(340, 690, 400, 400);
      const q = PS_QR.encode(url, 'M'); const n = q.size + 4, cell = 400 / n; x.fillStyle = '#000';
      for (let r = 0; r < q.size; r++) for (let k = 0; k < q.size; k++) if (q.modules[r][k]) x.fillRect(340 + (k + 2) * cell, 690 + (r + 2) * cell, Math.ceil(cell), Math.ceil(cell));
      x.fillStyle = '#FFE9B8'; x.font = 'bold 40px PSOdia, sans-serif'; x.fillText('Scan to install · ସ୍କାନ କରି ଇନଷ୍ଟଲ୍ କରନ୍ତୁ', 540, 1160);
      x.font = 'bold 30px sans-serif'; x.fillStyle = '#F4C85A'; x.fillText(url.replace(/^https?:\/\//, ''), 540, 1220);
      x.font = 'bold 28px sans-serif'; x.fillStyle = '#E9C98A'; x.fillText('OMJMDKS · Om Jai Maa Dakhinakali Software', 540, 1290);
      await PS_CARDS.shareOrDownload(c, 'purohit-sathi-install.png', 'Purohit Sathi: ' + url);
    });
    return head('#/profile', 'Install help', 'ଇନଷ୍ଟଲ୍ ସାହାଯ୍ୟ') +
      (standalone() ? '<div class="banner">' + icon('sun', 18) + '<span>' + L('The app is installed on this phone ✓', 'ଆପ୍ ଏହି ଫୋନରେ ଇନଷ୍ଟଲ୍ ଅଛି ✓') + '</span></div>' : '') +
      (inAppBrowser() ? '<div class="banner warm">' + icon('x', 18) + '<span>' + L('You opened the link inside WhatsApp/Facebook. Tap ⋮ and choose "Open in Chrome" to install.', 'ହ୍ୱାଟସଆପ ଭିତରେ ଖୋଲିଛି। ⋮ ଛୁଇଁ "Open in Chrome" ବାଛନ୍ତୁ।') + '</span></div>' : '') +
      (deferredInstall && !standalone() ? '<button class="btn primary full" ' + btnAttr(async () => { deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; render(); }) + '>' + icon('save', 18) + L('Install the app', 'ଆପ୍ ଇନଷ୍ଟଲ୍ କରନ୍ତୁ') + '</button>' : '') +
      '<section class="card"><h2 class="mt0">' + (ios ? 'iPhone (Safari)' : samsung ? 'Samsung Internet' : 'Android (Chrome)') + '</h2><ol>' + steps.map(([en, od]) => '<li>' + L(en, od, 'stack') + '</li>').join('') + '</ol>' +
      '<p class="small muted">' + L('Works on phones, tablets and computers (Chrome, Edge, Safari).', 'ଫୋନ, ଟାବଲେଟ ଓ କମ୍ପ୍ୟୁଟରରେ ଚାଲେ।') + '</p></section>' +
      '<section class="card center"><h2 class="mt0">' + L('Share the app', 'ଆପ୍ ବାଣ୍ଟନ୍ତୁ') + '</h2><div class="qr-small">' + PS_QR.toSvg(url, { level: 'M', label: 'Install link' }) + '</div><div class="small">' + esc(url) + '</div>' +
      '<button class="btn ghost full" data-act="' + poster + '">' + icon('image', 18) + L('Install poster with QR', 'QR ସହ ପୋଷ୍ଟର') + '</button></section>';
  };


  // ================= JOIN (opt-in) =================
  // The purohit can choose to tell OMJMDKS that he uses the app. Nothing is sent unless he taps the button and sends the WhatsApp message himself.
  function joinLink() {
    const p = A.profile(), c = PS_CONFIG;
    let tr = ''; try { const t = JSON.parse(localStorage.getItem('ps.license.v1')) || {}; if (t.trialStart) tr = new Date(t.trialStart).toISOString().slice(0, 10); } catch (e) {}
    const msg = 'Namaskar 🙏 I have started using Purohit Sathi.\n' +
      'Name: ' + (p.nameEn || '-') + (p.nameOd ? ' / ' + p.nameOd : '') + '\n' +
      'Mobile: ' + (p.phone || '-') + '\n' +
      'Area: ' + ([p.area, p.city].filter(Boolean).join(', ') || '-') + '\n' +
      'App version: ' + c.version + (tr ? ' · Trial started: ' + tr : '') + '\n\n' +
      'ନମସ୍କାର 🙏 ମୁଁ ପୁରୋହିତ ସାଥୀ ଆପ୍ ବ୍ୟବହାର ଆରମ୍ଭ କରିଛି।';
    return 'https://wa.me/' + c.sellerWhatsApp + '?text=' + encodeURIComponent(msg);
  }
  function joinCard(withLater) {
    const d = S.get();
    const sent = act(() => { window.open(joinLink(), '_blank', 'noopener'); d.joinSent = Date.now(); S.save(); setTimeout(render, 600); });
    const later = act(() => { d.joinLater = Date.now(); S.save(); render(); });
    return '<section class="card join-card"><b>' + L('Let OMJMDKS know you are using the app', 'OMJMDKS କୁ ଜଣାନ୍ତୁ ଯେ ଆପଣ ଆପ୍ ବ୍ୟବହାର କରୁଛନ୍ତି') + '</b>' +
      '<p class="small muted">' + L("Optional. Sends your name, mobile and area to OMJMDKS Support on WhatsApp, so we can help you, remind you before the trial ends and tell you about new lists. Families' details are never sent.", 'ଇଚ୍ଛାଧୀନ। ଆପଣଙ୍କ ନାମ, ମୋବାଇଲ ଓ ଅଞ୍ଚଳ ହ୍ୱାଟସଆପରେ OMJMDKS କୁ ଯାଏ, ଯାହାଦ୍ୱାରା ଆମେ ସାହାଯ୍ୟ କରିପାରିବୁ, ଟ୍ରାଏଲ ଶେଷ ପୂର୍ବରୁ ଜଣାଇବୁ ଓ ନୂଆ ତାଲିକା ବିଷୟରେ କହିବୁ। ଯଜମାନଙ୍କ ତଥ୍ୟ କେବେ ଯାଏ ନାହିଁ।') + '</p>' +
      '<a class="btn whatsapp full" target="_blank" rel="noopener" href="' + esc(joinLink()) + '" data-act="' + sent + '">' + icon('chat', 18) + L('Join · send on WhatsApp', 'ଯୋଗ ଦିଅନ୍ତୁ · ହ୍ୱାଟସଆପରେ ପଠାନ୍ତୁ') + '</a>' +
      (withLater ? '<button class="link center-block" data-act="' + later + '">' + L('Not now', 'ଏବେ ନୁହେଁ') + '</button>' : '') + '</section>';
  }

  // ================= FEEDBACK & REFERRAL =================
  X.help = function () {
    const p = A.profile(), c = PS_CONFIG;
    const fb = 'https://wa.me/' + c.sellerWhatsApp + '?text=' + encodeURIComponent('Feedback for Purohit Sathi v' + c.version + ' from ' + (p.nameEn || '') + ' (' + (p.phone || '') + '):\n');
    const ref = 'Namaskar 🙏 I use Purohit Sathi for bookings, puja lists in Odia, Panji and accounts. Try it free for 30 days:\n' + A.appBase() + '\n\nReferred by ' + (p.nameEn || '') + (p.phone ? ' (' + p.phone + ')' : '') + '\n\nନମସ୍କାର 🙏 ପୁରୋହିତ ସାଥୀ ଆପ୍ ୩୦ ଦିନ ମାଗଣା ଚେଷ୍ଟା କରନ୍ତୁ।';
    const saveRef = act(() => { p.referredBy = $('#refby').value.trim(); S.save(); toast(T('Saved', 'ସେଭ୍ ହେଲା')); });
    return head('#/profile', 'Feedback & refer', 'ମତାମତ ଓ ଜଣାନ୍ତୁ') +
      (S.get().joinSent ? '<div class="banner">' + '<span>✓</span><span class="grow">' + L('You have joined. Thank you!', 'ଆପଣ ଯୋଗ ଦେଇଛନ୍ତି। ଧନ୍ୟବାଦ!') + '</span></div>' : '') + joinCard(false) +
      '<section class="card"><h2 class="mt0">' + L('Send feedback', 'ମତାମତ ପଠାନ୍ତୁ') + '</h2><p class="small muted">' + L('Tell us what to improve or which list to add. It goes to OMJMDKS Support on WhatsApp.', 'କ\'ଣ ଭଲ କରିବା କିମ୍ବା କେଉଁ ତାଲିକା ଯୋଡ଼ିବା ଜଣାନ୍ତୁ।') + '</p>' +
      '<a class="btn whatsapp full" target="_blank" rel="noopener" href="' + esc(fb) + '">' + icon('chat', 18) + L('Feedback on WhatsApp', 'ହ୍ୱାଟସଆପରେ ମତାମତ') + '</a></section>' +
      '<section class="card"><h2 class="mt0">' + L('Refer a purohit', 'ଜଣେ ପୁରୋହିତଙ୍କୁ ଜଣାନ୍ତୁ') + '</h2><p class="small muted">' + L('Send the app link to a fellow purohit. Your name goes with it as "Referred by".', 'ସାଥୀ ପୁରୋହିତଙ୍କୁ ଲିଙ୍କ ପଠାନ୍ତୁ।') + '</p>' +
      '<a class="btn whatsapp full" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(ref) + '">' + icon('chat', 18) + L('Refer on WhatsApp', 'ହ୍ୱାଟସଆପରେ ପଠାନ୍ତୁ') + '</a></section>' +
      '<form class="card form">' + field(L('Who told you about this app? (optional)', 'କିଏ ଏହି ଆପ୍ ବିଷୟରେ କହିଲେ? (ଇଚ୍ଛାଧୀନ)'), '<input id="refby" value="' + esc(p.referredBy || '') + '" placeholder="' + esc(T('Name / mobile', 'ନାମ / ମୋବାଇଲ')) + '">') +
      '<button type="button" class="btn ghost full" data-act="' + saveRef + '">' + L('Save', 'ସେଭ୍') + '</button></form>';
  };

  // ================= SETTINGS =================
  function applyLook() { document.body.classList.toggle('big-text', !!settings().bigText); }
  X.settings = function () {
    const st = settings(), lk = PS_LOCK.settings();
    const tog = (on, en, od, sub, fn) => '<label class="toggle-row"><span class="grow"><b>' + L(en, od) + '</b>' + (sub ? '<span class="small muted">' + sub + '</span>' : '') + '</span><input type="checkbox"' + (on ? ' checked' : '') + ' data-ch="' + act(fn) + '"></label>';
    return head('#/profile', 'Settings', 'ସେଟିଂସ୍') + '<section class="card">' +
      tog(st.bigText, 'Large text', 'ବଡ଼ ଅକ୍ଷର', L('Easier to read', 'ପଢ଼ିବା ସହଜ'), (e) => { st.bigText = e.target.checked; S.save(); applyLook(); render(); }) +
      tog(lk.splash, 'Splash screen when opening', 'ଖୋଲିବା ବେଳେ ସ୍ପ୍ଲାସ୍', L('Maa Dakhinakali darshan for 3 seconds', '୩ ସେକେଣ୍ଡ ମା\'ଙ୍କ ଦର୍ଶନ'), (e) => PS_LOCK.setSplash(e.target.checked)) +
      tog(lk.suka, 'Suka parrot greeting', 'ଶୁକ ଶୁଆର ପ୍ରଣାମ', L('After the splash: parrot call and "ପ୍ରଣାମ ପୁରୋହିତ ମହାଶୟ"', 'ସ୍ପ୍ଲାସ୍ ପରେ ଶୁଆର ଡାକ ଓ "ପ୍ରଣାମ ପୁରୋହିତ ମହାଶୟ"'), (e) => PS_LOCK.setSuka(e.target.checked)) +
      tog(st.ticker !== false, 'Headline strip on Home', 'ହୋମରେ ଶିରୋନାମା ପଟି', L('Scrolling line: today\'s Panji, festivals, your pujas and OMJMDKS news', 'ଆଜିର ପାଞ୍ଜି, ପର୍ବ, ଆପଣଙ୍କ ପୂଜା ଓ OMJMDKS ଖବର'), (e) => { st.ticker = e.target.checked; S.save(); render(); }) +
      tog(st.bills !== false, 'Estimates, bills & receipts', 'ଆକଳନ, ବିଲ୍ ଓ ରସିଦ', L('Hide if you do not give bills', 'ବିଲ୍ ନ ଦେଲେ ଲୁଚାନ୍ତୁ'), (e) => { st.bills = e.target.checked; S.save(); render(); }) +
      '</section>';
  };

  // ================= HOME HOOKS =================
  H.homeTop = function () {
    let h = '';
    if (inAppBrowser() && !standalone()) h += '<a class="banner warm" href="#/install">' + icon('x', 18) + '<span>' + L('Opened inside WhatsApp? Tap ⋮ → "Open in Chrome" to install the app.', 'ହ୍ୱାଟସଆପ ଭିତରେ ଖୋଲିଛି? ⋮ → "Open in Chrome"।') + '</span></a>';
    const d = S.get();
    if (S.wasRecovered()) h += '<div class="banner warm">' + icon('save', 18) + '<span class="grow">' + L('The data on this phone was damaged. The app opened your automatic copy from ' + PS.fmtDate(S.wasRecovered()) + '. Please check your latest bookings.', 'ଫୋନର ତଥ୍ୟ ଖରାପ ହୋଇଥିଲା। ଆପ୍ ' + PS.fmtDate(S.wasRecovered()) + ' ର ନକଲ ଖୋଲିଲା। ଶେଷ ବୁକିଂ ଯାଞ୍ଚ କରନ୍ତୁ।') + '</span></div>';
    if (!d.bookings.length && !d.profile.nameEn) h += '<section class="card"><b>' + L('New phone? Restore your backup', 'ନୂଆ ଫୋନ? ବ୍ୟାକଅପ୍ ଫେରାନ୍ତୁ') + '</b><p class="small muted">' + L('If you used Purohit Sathi before, open your backup file here.', 'ପୂର୍ବରୁ ବ୍ୟବହାର କରିଥିଲେ ବ୍ୟାକଅପ୍ ଫାଇଲ ଖୋଲନ୍ତୁ।') + '</p><label class="btn ghost full file-btn">' + L('Restore from backup', 'ବ୍ୟାକଅପ୍ ଫେରାନ୍ତୁ') + '<input type="file" accept="application/json,.json" data-ch="' + act((e) => { const f = e.target.files[0]; if (f) restoreFile(f); }) + '"></label></section>';
    else if (backupDue()) h += '<div class="banner warm">' + icon('save', 18) + '<span class="grow">' + L('Time for a backup of your bookings.', 'ବୁକିଂର ବ୍ୟାକଅପ୍ ନେବା ସମୟ।') + '</span><button class="btn primary small-btn" ' + btnAttr(() => doBackup(false)) + '>' + L('Backup', 'ବ୍ୟାକଅପ୍') + '</button></div>';
    const pp = d.profile || {};
    if (!d.joinSent && pp.nameEn && /^[6-9]\d{9}$/.test(String(pp.phone || '')) && (!d.joinLater || Date.now() - d.joinLater > 7 * 86400000)) h += joinCard(true);
    if (!PS_LOCK.settings().on && d.bookings.length >= 3 && !d.lockHintSeen) h += '<div class="banner">' + icon('lock', 18) + '<span class="grow">' + L('Keep families\' details private: turn on App lock.', 'ଯଜମାନଙ୍କ ତଥ୍ୟ ସୁରକ୍ଷିତ ରଖନ୍ତୁ: ଆପ୍ ଲକ୍ ଚାଲୁ କରନ୍ତୁ।') + '</span><a class="btn ghost small-btn" href="#/lock">' + L('Set', 'ରଖନ୍ତୁ') + '</a><button class="icon-btn sm" aria-label="Close" ' + btnAttr(() => { d.lockHintSeen = 1; S.save(); render(); }) + '>' + icon('x', 14) + '</button></div>';
    return h;
  };

  applyLook();
  window.PS_MORE = { docFor, listText, doBackup, termsOk, acceptTerms, viewLink, shareSource };
})();
