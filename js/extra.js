// v1.8 screens: Sankalpa sheet (per booking), Muhurta helper (good days), Combined samagri list (many bookings).
(function () {
  const A = window.PSA, S = PS_STORE, D = PS_DATA, P = window.PS_PANJI;
  const { esc, L, T, fmtDate, fmtTime12, odNum } = PS;
  const { $, icon, btnAttr, toast } = A;
  const render = () => A.render();
  const X = window.PSX = window.PSX || {};
  const back = (href) => '<a class="icon-btn" aria-label="Back" href="' + href + '">' + icon('back', 22) + '</a>';
  const head = (href, en, od, sub) => '<div class="page-head">' + back(href) + '<div class="grow"><h1>' + L(en, od) + '</h1>' + (sub ? '<div class="small muted">' + sub + '</div>' : '') + '</div></div>';
  const ymd = (iso) => iso.split('-').map(Number);
  const both = (pair) => L(pair[0], pair[1]);
  const tm = (ms) => PS.getLang() === 'en' ? P.fmtTime(ms) : P.fmtTimeOd(ms);
  const till = (ms) => PS.getLang() === 'en' ? 'till ' + P.fmtTime(ms) : P.fmtTimeOd(ms) + ' ପର୍ଯ୍ୟନ୍ତ';
  const SUN_RITU = [['Vasanta', 'ବସନ୍ତ'], ['Grishma', 'ଗ୍ରୀଷ୍ମ'], ['Grishma', 'ଗ୍ରୀଷ୍ମ'], ['Varsha', 'ବର୍ଷା'], ['Varsha', 'ବର୍ଷା'], ['Sharat', 'ଶରତ'],
    ['Sharat', 'ଶରତ'], ['Hemanta', 'ହେମନ୍ତ'], ['Hemanta', 'ହେମନ୍ତ'], ['Shishira', 'ଶିଶିର'], ['Shishira', 'ଶିଶିର'], ['Vasanta', 'ବସନ୍ତ']];
  const printHtml = (title, body) => {
    const w = window.open('', '_blank');
    if (!w) { alert(T('Allow pop-ups to print.', 'ପ୍ରିଣ୍ଟ ପାଇଁ ପପ୍-ଅପ୍ ଅନୁମତି ଦିଅନ୍ତୁ।')); return; }
    w.document.write('<!doctype html><meta charset="utf-8"><title>' + esc(title) + '</title><style>@font-face{font-family:PSOdia;src:url(' + A.appBase() + 'fonts/NotoSansOriya-Bold.ttf)}body{font-family:PSOdia,"Noto Sans Oriya",system-ui,sans-serif;margin:14mm;color:#3A0D0D}h1{color:#7A1F1F;font-size:20pt;margin:0 0 4mm}table{border-collapse:collapse;width:100%}td{border-bottom:1px solid #e3cdb5;padding:2.2mm 1mm;vertical-align:top;font-size:12pt}td:first-child{color:#7A1F1F;width:38%}.small{font-size:9pt;color:#777}</style>' + body);
    w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 600);
  };

  // ================= HEADLINE STRIP (Home) =================
  // A scrolling Odia line: today's Panji, Rahu kala, the purohit's pujas today/tomorrow, the next festival,
  // and OMJMDKS headlines published (signed) from the master app. Can be turned off in Settings.
  const H = window.PSX_HOOKS = window.PSX_HOOKS || {};
  function odTime(t) {
    const [hh, mi] = t.split(':').map(Number);
    const part = hh < 4 ? 'ରାତି' : hh < 12 ? 'ସକାଳ' : hh < 16 ? 'ଦିନ' : hh < 19 ? 'ସନ୍ଧ୍ୟା' : 'ରାତି';
    return part + ' ' + odNum(((hh % 12) || 12) + ':' + String(mi).padStart(2, '0'));
  }
  function tickerItems() {
    const out = [], p = A.profile(), today = A.todayIso();
    const [y, m, d] = ymd(today);
    try {
      const x = P.day(y, m, d, p.city);
      out.push('ଆଜି ' + x.weekday[1] + ' · ' + x.month[1] + ' ' + x.paksha[1] + ' ' + x.tithi[1] + ' · ' + x.nakshatra[1] + ' ନକ୍ଷତ୍ର · ସୂର୍ଯ୍ୟୋଦୟ ' + P.fmtTimeOd(x.sunrise));
      out.push('ରାହୁକାଳ ' + P.fmtTimeOd(x.rahu[0]) + ' – ' + P.fmtTimeOd(x.rahu[1]));
    } catch (e) {}
    const tom = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
    const bs = S.get().bookings.filter((b) => b.status !== 'done' && b.status !== 'cancelled');
    const say = (list, word) => {
      if (!list.length) return;
      list.sort((a, b) => (a.time || '').localeCompare(b.time || ''));
      out.push(word + ' ' + odNum(list.length) + 'ଟି ପୂଜା: ' + list.slice(0, 3).map((b) => ((D.TEMPLATES[b.tpl] || {}).od || '') + (b.time ? ' ' + odTime(b.time) : '')).join(', '));
    };
    say(bs.filter((b) => b.date === today), 'ଆଜି');
    say(bs.filter((b) => b.date === tom), 'କାଲି');
    try {
      const evs = [];
      for (let k = 0; k < 2; k++) {
        const mm = ((m - 1 + k) % 12) + 1, yy = y + Math.floor((m - 1 + k) / 12);
        const e = P.monthEvents(yy, mm, p.city);
        Object.keys(e).forEach((dd) => e[dd].forEach((ev) => { const iso = yy + '-' + String(mm).padStart(2, '0') + '-' + String(dd).padStart(2, '0'); if (iso >= today) evs.push([iso, ev]); }));
      }
      evs.sort((a, b) => a[0].localeCompare(b[0]));
      const days = (iso) => Math.round((Date.parse(iso) - Date.parse(today)) / 86400000);
      const when = (n) => n === 0 ? 'ଆଜି' : n === 1 ? 'କାଲି' : odNum(n) + ' ଦିନ ପରେ';
      const fest = evs.find((x) => x[1][2] === 'fest' && days(x[0]) <= 10);
      if (fest) out.push(when(days(fest[0])) + ' ' + fest[1][1] + ' · ଯଜମାନଙ୍କୁ ଶୁଭେଚ୍ଛା କାର୍ଡ ପଠାନ୍ତୁ');
      evs.filter((x) => (x[1][2] === 'vrat' || x[1][2] === 'moon' || x[1][2] === 'sank') && days(x[0]) <= 1).forEach((x) => out.push(when(days(x[0])) + ' ' + x[1][1]));
    } catch (e) {}
    try { (window.PS_CONTENT && PS_CONTENT.headlines ? PS_CONTENT.headlines() : []).forEach((h) => out.push('📢 ' + h)); } catch (e) {}
    return out;
  }
  H.homeTicker = function () {
    let h = '';
    const st = S.get().settings || {};
    if (st.ticker !== false) {
      const items = tickerItems();
      if (items.length) {
        const line = items.map((t) => '<span>' + esc(t) + '</span>').join('<i>✦</i>');
        const secs = Math.max(18, Math.round(items.join(' ').length * 0.22));
        h = '<div class="ticker od" role="marquee" aria-label="ଆଜିର ଖବର"><b class="tk-tag">🪔 ଆଜି</b><div class="tk-win" ' + btnAttr((e) => e.target.closest('.ticker').classList.toggle('paused')) + '>' +
          '<div class="tk-run" style="animation-duration:' + secs + 's">' + line + '<i>✦</i><span class="tk-dup">' + line + '<i>✦</i></span></div></div></div>';
      }
    }
    return h;
  };

  // ================= SANKALPA SHEET =================
  // The day's values (from the Panji) and the family's details a purohit needs for the Sankalpa, on one page.
  function vikram(y, m, lunarIdx) { return (m > 4 || (m >= 3 && [11, 0, 1].includes(lunarIdx))) ? y + 57 : y + 56; }
  X.sankalpa = function (parts) {
    const b = S.get().bookings.find((x) => x.id === parts[1]);
    if (!b || !b.date) return '<div class="empty">' + L('Booking not found.', 'ବୁକିଂ ମିଳିଲା ନାହିଁ।') + '</div>';
    const p = A.profile(), f = A.familyOf(b) || {};
    const [y, m, d] = ymd(b.date);
    const x = P.day(y, m, d, p.city);
    const lm = P.lunarMonthAt(x.sunrise);
    const vs = vikram(y, m, lm.idx);
    const tithiNo = ((x.tithiNum - 1) % 15) + 1;
    const ayana = [9, 10, 11, 0, 1, 2].includes(x.monthIdx) ? ['Uttarayana', 'ଉତ୍ତରାୟଣ'] : ['Dakshinayana', 'ଦକ୍ଷିଣାୟନ'];
    const R = window.PS_RASHI || [];
    const rows = [
      [['Puja', 'ପୂଜା'], A.tplName(b.tpl) + (b.time ? ' · ' + fmtTime12(b.time) : '')],
      [['Date', 'ତାରିଖ'], fmtDate(b.date) + ' · ' + both(x.weekday)],
      [['Place', 'ସ୍ଥାନ'], (b.venue && b.venue.toLowerCase().includes(x.city[0].toLowerCase()) ? esc(b.venue) : (b.venue ? esc(b.venue) + ', ' : '') + both(x.city))],
      [['Samvat', 'ସମ୍ବତ'], L('Vikram ' + vs + ' · Shaka ' + (vs - 135), 'ବିକ୍ରମ ' + odNum(vs) + ' · ଶକାବ୍ଦ ' + odNum(vs - 135))],
      [['Ayana · Ritu', 'ଅୟନ · ଋତୁ'], both(ayana) + ' · ' + both(SUN_RITU[x.monthIdx])],
      [['Month (Odia)', 'ମାସ'], both(x.month)],
      [['Paksha', 'ପକ୍ଷ'], both(x.paksha)],
      [['Tithi', 'ତିଥି'], both(x.tithi) + ' (' + L(String(tithiNo), odNum(tithiNo)) + ') · ' + till(x.tithiEnds)],
      [['Nakshatra', 'ନକ୍ଷତ୍ର'], both(x.nakshatra) + ' · ' + till(x.nakEnds)],
      [['Vara (day)', 'ବାର'], both(x.weekday)],
      [['Sunrise · Rahu kala', 'ସୂର୍ଯ୍ୟୋଦୟ · ରାହୁକାଳ'], tm(x.sunrise) + ' · ' + tm(x.rahu[0]) + '–' + tm(x.rahu[1])],
      [['Yajamana', 'ଯଜମାନ'], esc(b.host || '') + (f.id ? ' (' + esc(f.id) + ')' : '')],
      [['Gotra', 'ଗୋତ୍ର'], f.gotra ? esc(f.gotra) : '<span class="muted">' + L('not added — add in the family page', 'ଯୋଡ଼ା ହୋଇନାହିଁ') + '</span>']
    ];
    const mem = (f.members || []).filter((mm) => mm.name);
    const memHtml = mem.map((mm) => esc(mm.name) + (mm.rel ? ' (' + esc(mm.rel) + ')' : '') +
      (mm.rashi !== '' && R[mm.rashi] ? ' · ' + L('Rashi ', 'ରାଶି ') + both(R[mm.rashi]) : '') +
      (mm.nak !== '' && P.NAK[mm.nak] ? ' · ' + L('Nakshatra ', 'ନକ୍ଷତ୍ର ') + both(P.NAK[mm.nak]) : '')).join('<br>');
    if (mem.length) rows.push([['Family members', 'ପରିବାର ସଦସ୍ୟ'], memHtml]);
    const table = '<table class="sk-table">' + rows.map((r) => '<tr><td>' + both(r[0]) + '</td><td>' + r[1] + '</td></tr>').join('') + '</table>';
    const plain = rows.map((r) => r[0][1] + ': ' + String(r[1]).replace(/<br>/g, '; ').replace(/<[^>]+>/g, '')).join('\n');
    const title = T('Sankalpa sheet', 'ସଙ୍କଳ୍ପ ପତ୍ର');
    return head('#/booking/' + encodeURIComponent(b.id), 'Sankalpa sheet', 'ସଙ୍କଳ୍ପ ପତ୍ର', A.tplName(b.tpl) + ' · ' + esc(fmtDate(b.date))) +
      (!f.gotra && f.id ? '<a class="banner warm" href="#/family/' + esc(f.id) + '">' + icon('user', 18) + '<span>' + L('Add gotra and family members (with rashi, nakshatra) once — every Sankalpa sheet of this family uses them.', 'ଥରେ ଗୋତ୍ର ଓ ପରିବାର ସଦସ୍ୟ ଯୋଡ଼ନ୍ତୁ — ଏହି ପରିବାରର ସବୁ ସଙ୍କଳ୍ପ ପତ୍ରରେ ଆସିବ।') + '</span></a>' : '') +
      '<section class="card">' + table + '</section>' +
      '<p class="small muted pad">' + L('Tithi and nakshatra are at sunrise for ' + x.city[0] + ' (set your city in Profile). Recite the Sankalpa in your own tradition.', x.city[1] + ' ର ସୂର୍ଯ୍ୟୋଦୟ ଅନୁସାରେ ତିଥି ଓ ନକ୍ଷତ୍ର। ନିଜ ପରମ୍ପରାରେ ସଙ୍କଳ୍ପ ପାଠ କରନ୍ତୁ।') + '</p>' +
      '<div class="sticky-actions"><a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('🕉 ' + title + '\n' + plain) + '">' + icon('chat', 18) + L('To my WhatsApp', 'ମୋ ହ୍ୱାଟସଆପକୁ') + '</a>' +
      '<button class="btn primary" ' + btnAttr(() => printHtml(title, '<h1>🕉 ' + esc(title) + '</h1>' + table + '<p class="small">Purohit Sathi · OMJMDKS</p>')) + '>' + icon('print', 18) + L('Print', 'ପ୍ରିଣ୍ଟ') + '</button></div>';
  };

  // ================= MUHURTA HELPER =================
  // General rules for good days (month, tithi, nakshatra, weekday). Nakshatra numbers: 0 Ashwini … 26 Revati;
  // tithi numbers 1–15 Shukla, 16–30 Krishna; solar months 0 Baisakha … 11 Chaitra; weekdays 0 Sunday … 6 Saturday.
  const NO_DHANU_MEENA = [8, 11];
  const EVENTS = {
    vivaha: { en: 'Marriage', od: 'ବିବାହ', months: [0, 1, 2, 7, 9, 10], strict: true,
      tithi: [2, 3, 5, 7, 10, 11, 12, 13, 16, 17, 18, 20], nak: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26], wd: [1, 3, 4, 5] },
    griha: { en: 'Griha pravesh', od: 'ଗୃହପ୍ରବେଶ', months: [0, 1, 9, 10], strict: true,
      tithi: [2, 3, 5, 7, 10, 11, 12, 13, 16, 17, 18, 20], nak: [3, 4, 11, 13, 16, 20, 21, 22, 23, 25, 26], wd: [1, 3, 4, 5] },
    upanayana: { en: 'Upanayana (thread)', od: 'ଉପନୟନ (ବ୍ରତଘର)', months: [0, 1, 9, 10], strict: true,
      tithi: [2, 3, 5, 10, 11, 12], nak: [0, 3, 4, 6, 7, 11, 12, 13, 14, 20, 21, 22, 23, 25, 26], wd: [0, 1, 3, 4, 5] },
    nama: { en: 'Namakarana (naming)', od: 'ନାମକରଣ', months: null, strict: false,
      tithi: [1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15, 16, 17, 18, 20, 21, 22, 23, 25, 26, 27, 28],
      nak: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26], wd: [1, 3, 4, 5] },
    vahana: { en: 'Vehicle purchase / puja', od: 'ଗାଡ଼ି କିଣା / ପୂଜା', months: null, strict: false,
      tithi: [2, 3, 5, 7, 10, 11, 13, 15, 16, 17, 18, 20], nak: [0, 4, 6, 7, 12, 13, 14, 16, 21, 22, 23, 26], wd: [1, 3, 4, 5] }
  };
  // Chaturmas: Ashadha Shukla 11 to Kartika Shukla 11 (lunar months 2–6)
  function chaturmas(lm, t) {
    if (lm.idx === 2) return t >= 11 && t <= 15 || t > 15;
    if (lm.idx === 3 || lm.idx === 4 || lm.idx === 5) return true;
    if (lm.idx === 6) return t <= 11;
    return false;
  }
  const mcache = {};
  function goodDays(ev, days, city) {
    const key = ev + '|' + days + '|' + city + '|' + A.todayIso();
    if (mcache[key]) return mcache[key];
    const R = EVENTS[ev], out = [];
    const [ty, tmo, td] = ymd(A.todayIso());
    for (let k = 0; k < days; k++) {
      const dt = new Date(Date.UTC(ty, tmo - 1, td + k));
      const y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1, d = dt.getUTCDate();
      const x = P.day(y, m, d, city);
      if (!R.wd.includes(x.wd) || !R.tithi.includes(x.tithiNum) || !R.nak.includes(x.nakIdx)) continue;
      if (R.months && !R.months.includes(x.monthIdx)) continue;
      const lm = P.lunarMonthAt(x.sunrise);
      if (lm.adhika) continue;
      if (R.strict && (NO_DHANU_MEENA.includes(x.monthIdx) || chaturmas(lm, x.tithiNum))) continue;
      out.push({ iso: y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'), x });
    }
    return (mcache[key] = out);
  }
  X.muhurta = function () {
    const ui = A.ui.muh = A.ui.muh || { ev: 'vivaha', months: 6 };
    const R = EVENTS[ui.ev];
    const city = A.profile().city;
    const list = goodDays(ui.ev, ui.months * 31, city);
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    let lastM = '', html = '';
    list.forEach(({ iso, x }) => {
      const mk = iso.slice(0, 7);
      if (mk !== lastM) { lastM = mk; html += '<div class="label pad gap-top">' + monthNames[Number(iso.slice(5, 7)) - 1] + ' ' + iso.slice(0, 4) + ' · ' + both(x.month) + '</div>'; }
      html += '<div class="row-card muh-day"><div class="grow"><div class="title">' + esc(fmtDate(iso)) + ' · ' + both(x.weekday) + '</div>' +
        '<div class="small">' + both(x.paksha) + ' ' + both(x.tithi) + ' <span class="muted">(' + till(x.tithiEnds) + ')</span> · ' + both(x.nakshatra) + ' <span class="muted">(' + till(x.nakEnds) + ')</span></div>' +
        '<div class="small muted">' + L('Avoid Rahu kala ', 'ରାହୁକାଳ ବାଦ ଦିଅନ୍ତୁ ') + tm(x.rahu[0]) + '–' + tm(x.rahu[1]) + '</div></div>' +
        '<a class="icon-btn sm" aria-label="Book" href="#/booking/new">' + icon('plus', 16) + '</a></div>';
    });
    return head('#/panji', 'Muhurta helper', 'ଶୁଭ ମୁହୂର୍ତ୍ତ ସହାୟକ', both([x0(), x0od()])) +
      '<div class="chips">' + Object.keys(EVENTS).map((k) => '<button class="chip ' + (ui.ev === k ? 'on' : '') + '" ' + btnAttr(() => { ui.ev = k; render(); }) + '>' + L(EVENTS[k].en, EVENTS[k].od) + '</button>').join('') + '</div>' +
      '<div class="banner warm small">⚠️ <span>' + L('Suggested days by month, tithi, nakshatra and weekday' + (R.strict ? ' (Dhanu and Meena months, Chaturmas and Adhika masa left out)' : '') + '. It does not check Guru/Shukra asta, lagna or the couple\'s kundali — confirm with your Panji before telling the family.',
        'ମାସ, ତିଥି, ନକ୍ଷତ୍ର ଓ ବାର ଅନୁସାରେ ପ୍ରସ୍ତାବିତ ଦିନ' + (R.strict ? ' (ଧନୁ, ମୀନ ମାସ, ଚାତୁର୍ମାସ୍ୟ ଓ ମଳମାସ ବାଦ)' : '') + '। ଗୁରୁ-ଶୁକ୍ର ଅସ୍ତ, ଲଗ୍ନ ଓ କୁଣ୍ଡଳୀ ଏଥିରେ ନାହିଁ — ଯଜମାନଙ୍କୁ କହିବା ପୂର୍ବରୁ ନିଜ ପାଞ୍ଜିରେ ନିଶ୍ଚିତ କରନ୍ତୁ।') + '</span></div>' +
      (list.length ? html : '<div class="empty">' + L('No suitable days in this period.', 'ଏହି ସମୟରେ ଉପଯୁକ୍ତ ଦିନ ନାହିଁ।') + '</div>') +
      (ui.months < 12 ? '<button class="btn ghost full gap-top" ' + btnAttr(() => { ui.months = 12; render(); }) + '>' + L('Show the next 12 months', 'ଆଗାମୀ ୧୨ ମାସ ଦେଖାନ୍ତୁ') + '</button>' : '');
    function x0() { return list.length + ' good days · next ' + ui.months + ' months · ' + P.CITIES[city][0]; }
    function x0od() { return odNum(list.length) + 'ଟି ଶୁଭ ଦିନ · ଆଗାମୀ ' + odNum(ui.months) + ' ମାସ · ' + P.CITIES[city][1]; }
  };

  // ================= COMBINED LIST =================
  // Adds up the items of several bookings: same item + same kind of unit are summed (kg/g, L/ml), others are joined with "+".
  const UNIT = { kg: ['g', 1000], g: ['g', 1], L: ['ml', 1000], ml: ['ml', 1], '': ['pc', 1] };
  function parseQ(q) {
    const m = String(q || '').trim().match(/^([0-9]+(?:\.[0-9]+)?)\s*(.*)$/);
    if (!m) return null;
    const u = UNIT[m[2]] || [m[2], 1];
    return { n: Number(m[1]) * u[1], u: u[0] };
  }
  function fmtQ(n, u) {
    const r = (v) => Math.round(v * 100) / 100;
    if (u === 'g') return n >= 1000 ? r(n / 1000) + ' kg' : r(n) + ' g';
    if (u === 'ml') return n >= 1000 ? r(n / 1000) + ' L' : r(n) + ' ml';
    if (u === 'pc') return String(r(n));
    return r(n) + ' ' + u;
  }
  function combine(bookings) {
    const map = new Map();
    bookings.forEach((b) => {
      let items = A.listFor(b);
      const picked = items.filter((x) => (b.checks || {})[x.key]);
      if (picked.length) items = picked;
      items.forEach((x) => {
        const k = x.code ? 'c:' + x.code : 'x:' + x.en.trim().toLowerCase();
        let g = map.get(k);
        if (!g) { g = { section: x.section, en: x.en, od: x.od, sums: {}, other: [], from: new Set() }; map.set(k, g); }
        g.from.add(b.id);
        if (x.blank) return;
        const pq = parseQ(x.qEn);
        if (pq) g.sums[pq.u] = (g.sums[pq.u] || 0) + pq.n;
        else if (!g.other.includes(x.qEn)) g.other.push(x.qEn);
      });
    });
    const order = D.SECTIONS.map((s) => s[0]);
    return [...map.values()].sort((a, b) => order.indexOf(a.section) - order.indexOf(b.section)).map((g) => {
      const parts = Object.entries(g.sums).map(([u, n]) => fmtQ(n, u)).concat(g.other);
      const qEn = parts.join(' + ');
      const qOd = parts.map((t) => D.textQty(t).od).join(' + ');
      return { section: g.section, en: g.en, od: g.od, qEn, qOd, blank: !qEn, n: g.from.size };
    });
  }
  X.combined = function () {
    const today = A.todayIso();
    const ui = A.ui.comb = A.ui.comb || { sel: null };
    const upcoming = S.get().bookings.filter((b) => b.date >= today && b.status !== 'done' && b.status !== 'cancelled').sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
    if (!ui.sel) { const week = new Date(Date.now() + 7 * 86400000 + 5.5 * 3600000).toISOString().slice(0, 10); ui.sel = new Set(upcoming.filter((b) => b.date <= week).map((b) => b.id)); }
    const chosen = upcoming.filter((b) => ui.sel.has(b.id));
    const items = combine(chosen);
    const lang = S.get().lang || 'both';
    const name = (x) => lang === 'en' ? x.en : x.od;
    const qtyOf = (x) => lang === 'en' ? x.qEn : x.qOd;
    const titleEn = 'Combined samagri list · ' + chosen.length + ' pujas', titleOd = 'ମିଳିତ ସାମଗ୍ରୀ ତାଲିକା · ' + odNum(chosen.length) + 'ଟି ପୂଜା';
    const docOf = () => {
      const doc = PS_DOCS.listDoc({ tpl: '', items, lang, p: A.profile(), famName: '', date: '', appUrl: A.appBase(), today });
      doc.title = lang === 'en' ? titleEn : titleOd; doc.titleOd = lang === 'both' ? titleEn : '';
      doc.infoLines = chosen.map((b) => fmtDate(b.date) + ' · ' + (lang === 'en' ? (D.TEMPLATES[b.tpl] || {}).en : (D.TEMPLATES[b.tpl] || {}).od));
      doc.watermark = A.profile().nameEn || 'Purohit Sathi';
      doc.prepared = 'Prepared by ' + (A.profile().nameEn || 'Purohit') + ' · ' + fmtDate(today);
      doc.extraQr = null;
      return doc;
    };
    const text = () => ['🙏 ' + (lang === 'en' ? titleEn : titleOd)].concat(chosen.map((b) => '• ' + fmtDate(b.date) + ' ' + ((D.TEMPLATES[b.tpl] || {})[lang === 'en' ? 'en' : 'od'] || ''))).concat([''])
      .concat(items.map((x, i) => (i + 1) + '. ' + name(x) + (qtyOf(x) ? ' — ' + qtyOf(x) : ''))).join('\n');
    return head('#/lists', 'Combined list', 'ମିଳିତ ତାଲିକା', L('Tick the bookings to add up', 'ଯୋଗ କରିବାକୁ ବୁକିଂ ବାଛନ୍ତୁ')) +
      (upcoming.length ? '<section class="card">' + upcoming.map((b) => '<label class="check-row"><input type="checkbox"' + (ui.sel.has(b.id) ? ' checked' : '') + ' data-ch="' + A.act(() => { ui.sel.has(b.id) ? ui.sel.delete(b.id) : ui.sel.add(b.id); render(); }) + '"> <span class="grow"><b>' + esc(fmtDate(b.date)) + '</b> · ' + A.tplName(b.tpl) + '<br><span class="small muted">' + esc(b.host || '') + '</span></span></label>').join('') + '</section>'
        : '<div class="empty">' + L('No coming bookings. Add bookings first.', 'ଆଗାମୀ ବୁକିଂ ନାହିଁ।') + '</div>') +
      (chosen.length ? '<div class="section-head"><h2>' + L(items.length + ' items from ' + chosen.length + ' pujas', odNum(chosen.length) + 'ଟି ପୂଜାରୁ ' + odNum(items.length) + 'ଟି ସାମଗ୍ରୀ') + '</h2></div>' +
        '<section class="card comb">' + items.map((x) => '<div class="row-between pad-y"><div class="grow"><b class="od">' + esc(name(x)) + '</b>' + (lang === 'both' && x.en !== x.od ? '<div class="small muted">' + esc(x.en) + '</div>' : '') + '</div><div class="right"><b>' + esc(qtyOf(x) || '—') + '</b>' + (x.n > 1 ? '<div class="small muted">' + L(x.n + ' pujas', odNum(x.n) + 'ଟି ପୂଜା') + '</div>' : '') + '</div></div>').join('') + '</section>' +
        '<p class="small muted pad">' + L('Only ticked items of a booking are counted (or the whole list if nothing is ticked). Quantities in different units are shown with "+".', 'ବୁକିଂରେ ଟିକ୍ ଥିବା ସାମଗ୍ରୀ ହିଁ ଗଣାଯାଏ (କିଛି ଟିକ୍ ନ ଥିଲେ ପୂରା ତାଲିକା)। ଭିନ୍ନ ଏକକ "+" ସହ ଦେଖାଯାଏ।') + '</p>' +
        '<div class="sticky-actions"><a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(text()) + '">' + icon('chat', 18) + 'WhatsApp</a>' +
        '<button class="btn ghost" ' + btnAttr(async () => { const pages = await PS_DOCS.render(docOf()); if (!PS_DOCS.printPages(pages)) alert(T('Allow pop-ups to print.', 'ପ୍ରିଣ୍ଟ ପାଇଁ ପପ୍-ଅପ୍ ଅନୁମତି ଦିଅନ୍ତୁ।')); }) + '>' + icon('print', 18) + L('Print', 'ପ୍ରିଣ୍ଟ') + '</button>' +
        '<button class="btn primary" ' + btnAttr(async () => { toast(T('Preparing…', 'ପ୍ରସ୍ତୁତ ହେଉଛି…')); const pages = await PS_DOCS.render(docOf()); const blob = await PS_DOCS.toPdf(pages); await PS_DOCS.shareFile(blob, 'combined-list-' + today + '.pdf', lang === 'en' ? titleEn : titleOd); }) + '>' + icon('file', 18) + 'PDF</button></div>' : '');
  };
})();
