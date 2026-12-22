// Purohit Sathi — main app (screens, navigation, trial/license lock).
(function () {
  const { esc, L, T, fmtDate, fmtTime12, odNum } = PS;
  const D = PS_DATA, S = PS_STORE, P = PS_PANJI;
  const $ = (sel, el) => (el || document).querySelector(sel);
  const view = () => $('#view');
  let lic = { mode: 'trial' };
  let actions = {};
  let pendingKey = '';
  const upd = { available: '', checking: false, whatsNew: false };
  const ui = { bookTab: 'up', listTab: {}, guests: {}, editList: false, panjiSel: null, panjiMonth: null };

  const ICON = {
    home: '<path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    list: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3M21 14v7h-7"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    print: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2.5"/><path d="M13 10h5M13 14h4"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
    rupee: '<path d="M6 4h12M6 9h12M14.5 20L7 13h3a4.5 4.5 0 0 0 0-9"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    save: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    om: '<path d="M5 9c2-2 6-1 5 2-1 2-4 2-4 2 3 0 5 2 4 5s-6 3-7 0M13 13c1-3 6-3 6 1s-3 6-5 6M14 5c1 1 3 1 4 0M17 2l1 1"/>',
    speaker: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2"/>'
  };
  const icon = (n, s) => '<svg aria-hidden="true" width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICON[n] + '</svg>';

  const act = (fn) => { const id = 'a' + Object.keys(actions).length; actions[id] = fn; return id; };
  const btnAttr = (fn) => 'data-act="' + act(fn) + '"';

  const todayIso = () => { const d = new Date(Date.now() + 5.5 * 3600000); return d.toISOString().slice(0, 10); };
  const tplName = (id) => { const t = D.TEMPLATES[id]; return t ? L(t.en, t.od) : esc(id); };
  const tplIds = () => Object.keys(D.TEMPLATES).filter((k) => !D.TEMPLATES[k].hidden).sort((a, b) => (D.TEMPLATES[b].own || 0) - (D.TEMPLATES[a].own || 0));
  const myDefaults = (tpl) => ((S.get().defaults || {})[tpl]) || {};
  const listFor = (b, g) => D.buildList(b.tpl, g == null ? b.guests : g, Object.assign({}, b, { defaults: myDefaults(b.tpl) }));
  const profile = () => S.get().profile;
  const priestName = () => profile().nameEn || T('Pandit ji', 'ପଣ୍ଡିତ ଜୀ');

  function appBase() {
    const c = (window.PS_CONFIG && PS_CONFIG.publicUrl) || '';
    if (c) return c.replace(/\/?$/, '/');
    return location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '');
  }

  // ---------- Router ----------
  function parse() {
    const h = location.hash || '#/home';
    if (h.startsWith('#activate=')) { pendingKey = h.slice(10); return ['activate']; }
    return h.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  }
  const go = (path) => { location.hash = '#/' + path; };
  const LOCKED_OK = ['activate', 'profile', 'about', 'lock', 'terms', 'backup', 'install', 'help'];
  const afterRender = [];

  async function render() {
    const parts = parse();
    let r = parts[0] || 'home';
    if (lic.mode === 'expired' && !LOCKED_OK.includes(r)) { r = 'activate'; }
    actions = {};
    PS.setLang(S.get().lang);
    document.documentElement.lang = S.get().lang === 'en' ? 'en' : 'or';
    const screens = { home, bookings, booking, bookingForm: bookingForm, lists, list, share, panji, profile: profileScreen, activate, card: cardScreen, about: aboutScreen };
    Object.assign(screens, window.PSX || {});
    const fn = r === 'booking' && parts[1] === 'new' ? () => bookingForm(null)
      : r === 'booking' && parts[2] === 'edit' ? () => bookingForm(parts[1])
      : screens[r] ? () => screens[r](parts) : () => home();
    view().innerHTML = fn() || '';
    renderChrome(r);
    window.scrollTo(0, 0);
    while (afterRender.length) afterRender.shift()();
    const after = view().querySelector('[data-autofocus]');
    if (after) after.focus();
  }

  function renderChrome(r) {
    const lang = S.get().lang;
    const badge = lic.mode === 'licensed' ? '' : lic.mode === 'trial'
      ? '<a class="trial-chip" href="#/activate" aria-label="' + esc(T('Free trial, ' + lic.trial.daysLeft + ' days left', 'ମାଗଣା ପରୀକ୍ଷା, ' + odNum(lic.trial.daysLeft) + ' ଦିନ ବାକି')) + '">' + icon('key', 14) + (lang === 'or' ? odNum(lic.trial.daysLeft) + ' ଦିନ' : lic.trial.daysLeft + 'd') + '</a>'
      : '<a class="trial-chip expired" href="#/activate">' + icon('key', 14) + (lang === 'or' ? 'ଶେଷ' : 'Ended') + '</a>';
    $('#top').innerHTML = '<div class="brand"><span class="brand-en">' + esc(PS_CONFIG.appNameEn) + '</span><span class="brand-od od">' + esc(PS_CONFIG.appNameOd) + '</span></div>' +
      '<div class="top-right">' + badge + '<div class="lang-switch" role="group" aria-label="Language">' +
      [['en', 'EN'], ['or', 'ଓଡ଼ିଆ'], ['both', 'EN+ଓ']].map(([k, lbl]) => '<button class="' + (lang === k ? 'on' : '') + '" ' + btnAttr(() => { S.get().lang = k; S.save(); render(); }) + '>' + lbl + '</button>').join('') + '</div></div>';
    const tabs = [['home', 'home', 'Home', 'ଘର'], ['bookings', 'cal', 'Bookings', 'ବୁକିଂ'], ['lists', 'list', 'Lists', 'ତାଲିକା'], ['panji', 'moon', 'Panji', 'ପାଞ୍ଜି'], ['profile', 'user', 'Profile', 'ମୁଁ']];
    const tabOf = { booking: 'bookings', list: 'lists', share: 'lists', activate: 'profile', card: 'profile', about: 'profile', lock: 'profile', terms: 'profile', backup: 'profile', install: 'profile', help: 'profile', families: 'bookings', family: 'bookings', accounts: 'home', bill: 'bookings', bills: 'profile', rates: 'profile', reminders: 'profile', settings: 'profile', sankalpa: 'bookings', muhurta: 'panji', combined: 'lists' };
    const cur = tabOf[r] || r;
    $('#nav').innerHTML = tabs.map(([k, ic, en, od]) => '<a href="#/' + k + '" class="' + (cur === k ? 'on' : '') + '"' + (cur === k ? ' aria-current="page"' : '') + '>' + icon(ic, 22) + '<span>' + L(en, od, 'stack') + '</span></a>').join('');
  }

  // ---------- Home ----------
  function home() {
    const d = S.get();
    const t = todayIso();
    const [y, m, dd] = t.split('-').map(Number);
    const pj = P.day(y, m, dd, profile().city);
    const todays = d.bookings.filter((b) => b.date === t && b.status !== 'request').sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    const monthKey = t.slice(0, 7);
    const monthDone = d.bookings.filter((b) => b.status === 'done' && (b.date || '').startsWith(monthKey));
    const received = (d.money || []).filter((x) => x.type === 'in' && (x.date || '').startsWith(monthKey)).reduce((s, x) => s + Number(x.amount), 0);
    const due = d.bookings.filter((b) => b.status === 'done').reduce((s, b) => s + (window.PS_MONEY ? PS_MONEY.dueOf(b) : (b.paid ? 0 : Number(b.fee) || 0)), 0);
    const reqs = d.bookings.filter((b) => b.status === 'request').length;
    const evNow = P.monthEvents(y, m, profile().city);
    const ny2 = m === 12 ? y + 1 : y, nm2 = m === 12 ? 1 : m + 1;
    const evNext = P.monthEvents(ny2, nm2, profile().city);
    const todayFest = (evNow[dd] || []).filter((e) => e[2] === 'fest' || e[2] === 'vrat');
    const upcoming = [];
    [[y, m, evNow], [ny2, nm2, evNext]].forEach(([yy, mm, ev]) => Object.keys(ev).map(Number).sort((a, b) => a - b).forEach((day) => {
      if (yy === y && mm === m && day <= dd) return;
      ev[day].filter((e) => e[2] === 'fest').forEach((e) => upcoming.push([yy, mm, day, e]));
    }));
    const tEnd = lic.trial && lic.trial.end ? lic.trial.end : null;
    const tEnEnd = tEnd ? tEnd.getDate() + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][tEnd.getMonth()] + ' ' + tEnd.getFullYear() : '';
    const tOdEnd = tEnd ? odNum(tEnd.getDate()) + ' ' + ['ଜାନୁଆରୀ','ଫେବୃଆରୀ','ମାର୍ଚ୍ଚ','ଅପ୍ରେଲ','ମେ','ଜୁନ','ଜୁଲାଇ','ଅଗଷ୍ଟ','ସେପ୍ଟେମ୍ବର','ଅକ୍ଟୋବର','ନଭେମ୍ବର','ଡିସେମ୍ବର'][tEnd.getMonth()] + ' ' + odNum(tEnd.getFullYear()) : '';
    const giftLine = lic.mode === 'trial' && lic.trial.offer ? '<div class="banner gift">🎁<span>' + L('Pavitra Dhanu Sankranti gift: OMJMDKS has given you 30 extra free days. Free trial till ' + tEnEnd + '.', 'ପବିତ୍ର ଧନୁ ସଙ୍କ୍ରାନ୍ତି ଉପହାର: OMJMDKS ପକ୍ଷରୁ ଆପଣଙ୍କୁ ଆଉ ୩୦ ଦିନ ମାଗଣା। ମାଗଣା ପରୀକ୍ଷା ' + tOdEnd + ' ପର୍ଯ୍ୟନ୍ତ।') + '</span></div>' : '';
    const trialBanner = lic.mode === 'trial' ? giftLine + '<a class="banner" href="#/activate">' + icon('key', 18) + '<span>' + L('Free trial', 'ମାଗଣା ପରୀକ୍ଷା') + ': ' + lic.trial.daysLeft + ' ' + L('days left. Tap to enter license key.', 'ଦିନ ବାକି। ଲାଇସେନ୍ସ କି ଦିଅନ୍ତୁ।') + '</span></a>' : '';
    const setup = !profile().nameEn || !profile().phone ? '<a class="banner warm" href="#/profile">' + icon('user', 18) + '<span>' + L('Add your name and mobile number — they appear on every list you share.', 'ଆପଣଙ୍କ ନାମ ଓ ମୋବାଇଲ ନମ୍ବର ଦିଅନ୍ତୁ।') + '</span></a>' : '';
    const updBanner = upd.available ? '<div class="banner update">' + icon('sun', 18) + '<span class="grow">' + L('New version ' + upd.available + ' is ready', 'ନୂଆ ସଂସ୍କରଣ ' + upd.available + ' ପ୍ରସ୍ତୁତ') + '</span><button class="btn primary small-btn" ' + btnAttr(applyUpdate) + '>' + L('Update', 'ଅପଡେଟ୍') + '</button></div>' : '';
    const news = upd.whatsNew ? '<section class="card whats-new"><div class="row-between"><h2 class="mt0">' + L("What's new in v" + PS_CONFIG.version, 'ନୂଆ କଣ ଅଛି · v' + PS_CONFIG.version) + '</h2><button class="icon-btn sm" aria-label="Close" ' + btnAttr(() => { upd.whatsNew = false; render(); }) + '>' + icon('x', 16) + '</button></div><ul>' +
      (PS_CONFIG.whatsNewEn || []).map((en, i) => '<li>' + L(en, (PS_CONFIG.whatsNewOd || [])[i] || en, 'stack') + '</li>').join('') + '</ul></section>' : '';
    const dte = PS_LICENSE.daysToExpiry(lic);
    const renew = dte != null && dte <= 7 ? '<a class="banner warm" href="#/activate">' + icon('key', 18) + '<span>' + L('Your license ends in ' + dte + ' days. Tap to renew.', 'ଆପଣଙ୍କ ଲାଇସେନ୍ସ ' + odNum(dte) + ' ଦିନରେ ଶେଷ ହେବ। ନବୀକରଣ କରନ୍ତୁ।') + '</span></a>' : '';
    const hooks = (profile().phone && mobileProblem(profile().phone) && lic.mode !== 'licensed' ? '<a class="banner warm" href="#/profile">' + icon('phone', 18) + '<span>' + L('Please correct your mobile number in Profile. It goes on every list you share.', 'ପ୍ରୋଫାଇଲରେ ଆପଣଙ୍କ ମୋବାଇଲ ନମ୍ବର ଠିକ୍ କରନ୍ତୁ। ଏହା ପ୍ରତି ତାଲିକାରେ ଯାଏ।') + '</span></a>' : '') +
      (window.PSX_HOOKS && PSX_HOOKS.homeTop ? PSX_HOOKS.homeTop() : '');
    const nt = window.PS_CONTENT && PS_CONTENT.notice();
    const kavach = (lic.clockBack ? '<div class="banner warm">' + icon('sun', 18) + '<span>' + L("Your phone's date or time looks wrong. Please set the correct date in phone Settings.", 'ଫୋନର ତାରିଖ/ସମୟ ଭୁଲ ଦେଖାଯାଉଛି। ଫୋନ ସେଟିଂସରେ ଠିକ୍ ତାରିଖ ରଖନ୍ତୁ।') + '</span></div>' : '') +
      (lic.tamper ? '<a class="banner warm" href="#/activate">' + icon('key', 18) + '<span>' + L('The saved license on this phone was changed and is not valid. Please activate again with your key.', 'ଏହି ଫୋନରେ ରଖାଯାଇଥିବା ଲାଇସେନ୍ସ ବଦଳିଯାଇଛି। ଦୟାକରି ପୁଣି ସକ୍ରିୟ କରନ୍ତୁ।') + '</span></a>' : '') +
      (nt ? '<div class="banner notice">' + icon('sun', 18) + '<span>' + L(esc(nt.en || nt.od), esc(nt.od || nt.en)) + '</span></div>' : '');
    const ticker = window.PSX_HOOKS && PSX_HOOKS.homeTicker ? PSX_HOOKS.homeTicker() : '';
    return ticker + updBanner + news + kavach + renew + trialBanner + setup + hooks +
      '<section class="hero">' +
      '<div class="darshan" aria-label="Darshan">' +
      '<figure class="arch"><div class="arch-frame"><img src="img/ganesh.jpg" alt="Lord Ganesh" width="480" height="600"></div><figcaption>' + L('Shri Ganeshaya Namah', 'ଶ୍ରୀ ଗଣେଶାୟ ନମଃ', 'stack') + '</figcaption></figure>' +
      '<div class="diya" aria-hidden="true"><span></span></div>' +
      '<figure class="arch"><div class="arch-frame"><img src="img/maa.jpg" alt="Maa Dakhinakali" width="480" height="600"></div><figcaption>' + L('Jai Maa Dakhinakali', 'ଜୟ ମା\' ଦକ୍ଷିଣାକାଳୀ', 'stack') + '</figcaption></figure>' +
      '</div><div class="hero-hi">' + L('Namaskar', 'ନମସ୍କାର') + ', ' + esc(priestName()) + '</div>' +
      '<h1>' + L(pj.weekday[0], pj.weekday[1]) + ' · ' + L(pj.month[0], pj.month[1]) + '</h1>' +
      '<div class="hero-sub">' + esc(fmtDate(t)) + ' · ' + L(pj.city[0], pj.city[1]) + '</div>' +
      (todayFest.length ? '<div class="hero-fest">' + todayFest.map((e) => L(e[0], e[1])).join(' · ') + '</div>' : '') +
      '</section>' +
      '<section class="card panji-card"><div class="grid3">' +
      cell(L('Tithi', 'ତିଥି'), L(pj.paksha[0] + ' ' + pj.tithi[0], pj.paksha[1] + ' ' + pj.tithi[1])) +
      cell(L('Nakshatra', 'ନକ୍ଷତ୍ର'), L(pj.nakshatra[0], pj.nakshatra[1])) +
      cell(L('Rahu kala', 'ରାହୁ କାଳ'), timeL(pj.rahu[0]) + '–' + timeL(pj.rahu[1])) +
      '</div><div class="row-between small muted top-line"><span>' + icon('sun', 16) + ' ' + timeL(pj.sunrise) + ' · ' + timeL(pj.sunset) + '</span><a href="#/panji" class="link">' + L('Full Panji', 'ପାଞ୍ଜି') + '</a></div></section>' +
      '<div class="section-head"><h2>' + L("Today's pujas", 'ଆଜିର ପୂଜା') + '</h2><a class="link" href="#/bookings">' + L('See all', 'ସବୁ') + '</a></div>' +
      (todays.length ? todays.map(bookingRow).join('') : '<div class="empty">' + L('No puja today.', 'ଆଜି କୌଣସି ପୂଜା ନାହିଁ।') + ' <a class="link" href="#/booking/new">' + L('Add booking', 'ବୁକିଂ ଯୋଡ଼ନ୍ତୁ') + '</a></div>') +
      '<div class="quick">' +
      quick('#/booking/new', 'plus', 'New booking', 'ନୂଆ ବୁକିଂ') + quick('#/lists', 'list', 'Puja lists', 'ତାଲିକା') +
      quick('#/accounts', 'rupee', 'Accounts', 'ହିସାବ') + quick('#/bookings', 'cal', 'Requests' + (reqs ? ' (' + reqs + ')' : ''), 'ଅନୁରୋଧ') + '</div>' +
      (window.PSX_HOOKS && PSX_HOOKS.homeMid ? PSX_HOOKS.homeMid() : '') +
      (upcoming.length ? '<section class="card"><div class="row-between"><h2 class="mt0">' + L('Coming festivals', 'ଆଗାମୀ ପର୍ବ') + '</h2><a class="link" href="#/panji">' + L('Panji', 'ପାଞ୍ଜି') + '</a></div><div class="fest-list">' +
        upcoming.slice(0, 4).map(([yy, mm, day, e]) => '<div class="fest-row static"><b>' + day + '</b><span class="small muted">' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][mm - 1] + '</span><span class="grow strong">' + L(e[0], e[1]) + '</span></div>').join('') + '</div></section>' : '') +
      '<section class="card row-between"><div><div class="small muted">' + L('Dakshina received this month', 'ଏହି ମାସର ଦକ୍ଷିଣା') + '</div><div class="big">₹ ' + received.toLocaleString('en-IN') + '</div></div>' +
      '<div class="right small muted">' + monthDone.length + ' ' + L('done', 'ସମ୍ପୂର୍ଣ୍ଣ') + '<br>₹ ' + due.toLocaleString('en-IN') + ' ' + L('due', 'ବାକି') + '</div></section>';
  }
  const cell = (k, v) => '<div><div class="label">' + k + '</div><div class="val">' + v + '</div></div>';
  const quick = (href, ic, en, od) => '<a class="quick-btn" href="' + href + '"><span class="qi">' + icon(ic, 22) + '</span><span>' + L(en, od, 'stack') + '</span></a>';
  const timeL = (ms) => PS.getLang() === 'or' ? '<span class="od">' + P.fmtTimeOd(ms) + '</span>' : esc(P.fmtTime(ms));

  function statusBadge(b) {
    if (b.status === 'request') return '<span class="badge amber">' + L('Request', 'ଅନୁରୋଧ') + '</span>';
    if (b.status === 'done') return b.paid ? '<span class="badge green">' + L('Paid', 'ପାଇଲି') + '</span>' : '<span class="badge red">' + L('Due', 'ବାକି') + '</span>';
    const list = listFor(b);
    const left = list.filter((x) => !(b.checks || {})[x.key]).length;
    return left === 0 ? '<span class="badge green">' + L('Ready', 'ପ୍ରସ୍ତୁତ') + '</span>' : '<span class="badge amber">' + left + ' ' + L('items left', 'ବାକି') + '</span>';
  }
  function bookingRow(b) {
    const tm = b.time ? fmtTime12(b.time).split(' ') : ['—', ''];
    return '<a class="row-card" href="#/booking/' + encodeURIComponent(b.id) + '"><div class="time-box"><b>' + esc(tm[0]) + '</b><span>' + esc(tm[1]) + '</span></div>' +
      '<div class="grow"><div class="title">' + tplName(b.tpl) + '</div><div class="small muted">' + esc(b.host || '') + (b.venue ? ' · ' + esc(b.venue) : '') + (b.date ? ' · ' + esc(fmtDate(b.date)) : '') + '</div></div>' + statusBadge(b) + '</a>';
  }

  // ---------- Bookings ----------
  function bookings() {
    const all = S.get().bookings.slice().sort((a, b) => ((a.date || '9') + (a.time || '')).localeCompare((b.date || '9') + (b.time || '')));
    const groups = { up: all.filter((b) => b.status === 'confirmed'), req: all.filter((b) => b.status === 'request'), done: all.filter((b) => b.status === 'done').reverse() };
    const tabs = [['up', 'Upcoming', 'ଆଗାମୀ'], ['req', 'Requests', 'ଅନୁରୋଧ'], ['done', 'Done', 'ସମ୍ପୂର୍ଣ୍ଣ']];
    const rows = groups[ui.bookTab];
    return '<div class="page-head"><h1>' + L('Bookings', 'ବୁକିଂ') + '</h1><a class="btn primary small-btn" href="#/booking/new">' + icon('plus', 18) + L('New', 'ନୂଆ') + '</a></div>' +
      '<div class="chips">' + tabs.map(([k, en, od]) => '<button class="chip ' + (ui.bookTab === k ? 'on' : '') + '" ' + btnAttr(() => { ui.bookTab = k; render(); }) + '>' + L(en, od) + ' · ' + groups[k].length + '</button>').join('') + '</div>' +
      (rows.length ? rows.map(bookingRow).join('') : '<div class="empty">' + L('Nothing here yet.', 'ଏଠାରେ କିଛି ନାହିଁ।') + '</div>');
  }

  // ---------- Families (jajman) ----------
  function cleanMobile(raw) {
    let d = String(raw || '').replace(/[\s\-().]/g, '');
    d = d.replace(/^\+?91(?=\d{10}$)/, '').replace(/^0(?=\d{10}$)/, '');
    d = d.replace(/[୦-୯]/g, (c) => '୦୧୨୩୪୫୬୭୮୯'.indexOf(c));
    return d;
  }
  function mobileProblem(raw) {
    const d = cleanMobile(raw);
    if (!d) return ['Enter the family\'s mobile number', 'ଯଜମାନଙ୍କ ମୋବାଇଲ ନମ୍ବର ଦିଅନ୍ତୁ'];
    if (!/^\d+$/.test(d)) return ['Use digits only', 'କେବଳ ଅଙ୍କ ଦିଅନ୍ତୁ'];
    if (d.length !== 10) return ['Mobile number must have 10 digits (' + d.length + ' now)', 'ମୋବାଇଲ ନମ୍ବର ୧୦ ଅଙ୍କର ହେବା ଦରକାର'];
    if (!/^[6-9]/.test(d)) return ['Indian mobile numbers start with 6, 7, 8 or 9', 'ମୋବାଇଲ ନମ୍ବର ୬, ୭, ୮ କିମ୍ବା ୯ ରେ ଆରମ୍ଭ ହୁଏ'];
    if (/^(\d)\1{9}$/.test(d) || '01234567890123456789'.includes(d) || '98765432109876543210'.includes(d)) return ['This does not look like a real number', 'ଏହା ଠିକ୍ ନମ୍ବର ପରି ଲାଗୁନାହିଁ'];
    return null;
  }
  // Yodha 7 (privacy shield): family numbers show as 98XXX XX210 until the purohit taps to see them.
  const maskedPhone = (ph) => {
    const d = String(ph || '');
    if (d.length < 6) return '<span>' + esc(d) + '</span>';
    const masked = d.slice(0, 2) + 'XXX XX' + d.slice(-3);
    return '<button type="button" class="masked-ph" ' + btnAttr((e) => { const el = e.target.closest('.masked-ph'); el.textContent = d.replace(/^(\d{5})(\d{5})$/, '$1 $2'); el.classList.add('open'); }) + '>' + esc(masked) + ' <span class="small muted">· ' + L('tap to see', 'ଦେଖିବାକୁ ଛୁଅଁନ୍ତୁ') + '</span></button>';
  };
  const families = () => { const d = S.get(); d.families = d.families || []; return d.families; };
  const familyByPhone = (ph) => families().find((f) => f.phone === cleanMobile(ph) || f.alt === cleanMobile(ph));
  function saveFamily(name, phone) {
    const ph = cleanMobile(phone);
    let f = familyByPhone(ph);
    if (!f) {
      const d = S.get(); d.famSeq = (d.famSeq || families().length) + 1;
      f = { id: 'YJ-' + String(d.famSeq).padStart(4, '0'), name, phone: ph, created: Date.now() };
      families().push(f);
    } else if (name && f.name !== name) f.name = name;
    S.save();
    return f;
  }
  // Older bookings (before v1.4) get a family ID the first time the app opens.
  function migrateFamilies() {
    const d = S.get(); let changed = false;
    d.bookings.forEach((b) => {
      if (b.familyId || !b.host) return;
      const ph = cleanMobile(b.hostPhone);
      if (!mobileProblem(ph)) { b.familyId = saveFamily(b.host, ph).id; changed = true; }
    });
    if (changed) S.save();
  }
  const familyOf = (b) => families().find((f) => f.id === b.familyId);

  // ---- Never double-book: bookings on the same day within 3 hours of each other (or with no time) ----
  const toMin = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  function clashesFor(date, time, skipId) {
    if (!date) return [];
    const a = toMin(time);
    return S.get().bookings.filter((x) => x.id !== skipId && x.date === date && x.status !== 'done' && x.status !== 'cancelled' &&
      (a == null || toMin(x.time) == null || Math.abs(toMin(x.time) - a) < 180));
  }
  function clashText(list) {
    return list.map((x) => tplName(x.tpl) + ' · ' + esc(x.host || '') + (x.time ? ' · ' + esc(fmtTime12(x.time)) : '')).join('<br>');
  }
  // ---- Add to phone calendar (reminders come from the phone's calendar, even when this app is closed) ----
  function calTimes(b) {
    const d = (b.date || '').replace(/-/g, ''), m = toMin(b.time);
    if (m == null) return { allDay: true, start: d };
    const pad = (n) => String(n).padStart(2, '0');
    const end = m + 120;
    return { allDay: false, start: d + 'T' + pad(Math.floor(m / 60)) + pad(m % 60) + '00', end: d + 'T' + pad(Math.floor(end / 60) % 24) + pad(end % 60) + '00' };
  }
  function calTitle(b) { return T(D.TEMPLATES[b.tpl] ? D.TEMPLATES[b.tpl].en : 'Puja', D.TEMPLATES[b.tpl] ? D.TEMPLATES[b.tpl].od : 'ପୂଜା') + ' – ' + (b.host || ''); }
  function calDetails(b) { return 'Purohit Sathi booking' + (b.familyId ? ' · ' + b.familyId : '') + (b.fee ? ' · Dakshina ₹' + b.fee : '') + (b.notes ? '\n' + b.notes : ''); }
  function googleCalUrl(b) {
    const t = calTimes(b);
    let dates;
    if (t.allDay) { const n = new Date(b.date + 'T00:00:00'); n.setDate(n.getDate() + 1); dates = t.start + '/' + n.toISOString().slice(0, 10).replace(/-/g, ''); }
    else dates = t.start + '/' + t.end;
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(calTitle(b)) + '&dates=' + dates +
      '&ctz=Asia/Kolkata&details=' + encodeURIComponent(calDetails(b)) + (b.venue ? '&location=' + encodeURIComponent(b.venue) : '');
  }
  async function icsFile(b) {
    const t = calTimes(b), e = (x) => String(x || '').replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//OMJMDKS//Purohit Sathi//EN', 'BEGIN:VEVENT',
      'UID:' + b.id + '@purohit-sathi', 'DTSTAMP:' + stamp,
      t.allDay ? 'DTSTART;VALUE=DATE:' + t.start : 'DTSTART;TZID=Asia/Kolkata:' + t.start,
      t.allDay ? '' : 'DTEND;TZID=Asia/Kolkata:' + t.end,
      'SUMMARY:' + e(calTitle(b)), 'DESCRIPTION:' + e(calDetails(b)), b.venue ? 'LOCATION:' + e(b.venue) : '',
      'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + e(calTitle(b)) + ' tomorrow', 'END:VALARM',
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + e(calTitle(b)) + ' in 2 hours', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'].filter(Boolean);
    await PS_DOCS.shareFile(new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar' }), 'puja-' + b.date + '.ics', calTitle(b));
  }

  function bookingForm(id) {
    const b = id ? S.get().bookings.find((x) => x.id === id) : null;
    const first = tplIds()[0];
    const v = b || { tpl: first, date: todayIso(), time: '09:00', host: '', hostPhone: '', venue: '', guests: D.TEMPLATES[first].guests, fee: '', status: 'confirmed', paid: false, notes: '' };
    const save = act(() => {
      const f = $('#bform');
      if (!f.reportValidity() || validateFamily()) return;
      const fd = new FormData(f);
      const fam = saveFamily(fd.get('host').trim(), fd.get('hostPhone'));
      const o = Object.assign({}, b || {}, {
        tpl: fd.get('tpl'), date: fd.get('date'), time: fd.get('time'), host: fam.name, hostPhone: fam.phone, familyId: fam.id,
        venue: fd.get('venue').trim(), guests: Number(fd.get('guests')) || 0, fee: fd.get('fee'), status: fd.get('status'), paid: fd.get('paid') === 'on', notes: fd.get('notes')
      });
      if (b && b.tpl !== o.tpl) { o.checks = {}; o.excluded = []; o.qty = {}; }
      const cl = o.status === 'done' ? [] : clashesFor(o.date, o.time, b && b.id);
      if (cl.length && !confirm(T('You already have a booking at this time:', 'ଏହି ସମୟରେ ଆଗରୁ ବୁକିଂ ଅଛି:') + '\n' + cl.map((x) => T(D.TEMPLATES[x.tpl] ? D.TEMPLATES[x.tpl].en : '', D.TEMPLATES[x.tpl] ? D.TEMPLATES[x.tpl].od : '') + ' · ' + (x.host || '') + (x.time ? ' · ' + fmtTime12(x.time) : '')).join('\n') + '\n\n' + T('Save anyway?', 'ତଥାପି ସେଭ୍ କରିବେ?'))) return;
      const saved = S.upsertBooking(o);
      go('booking/' + saved.id);
    });
    afterRender.push(() => {
      const f = $('#bform'); if (!f) return;
      f.addEventListener('input', (e) => { if (e.target.name === 'hostPhone' || e.target.name === 'host') validateFamily(e.target.name === 'hostPhone'); if (e.target.name === 'date' || e.target.name === 'time') clashNote(); });
      f.addEventListener('change', (e) => { if (e.target.name === 'date' || e.target.name === 'time') clashNote(); });
      const clashNote = () => { const cl = clashesFor(f.elements.date.value, f.elements.time.value, b && b.id), el = $('#clash-msg'); if (!el) return;
        el.innerHTML = cl.length ? '<div class="banner warm">⚠️ <span>' + L('Another booking near this time:', 'ଏହି ସମୟ ପାଖରେ ଆଉ ଏକ ବୁକିଂ:') + '<br>' + clashText(cl) + '</span></div>' : ''; };
      clashNote();
      validateFamily(false, true);
    });
    const opt = (val, en, od, cur) => '<option value="' + esc(val) + '"' + (cur === val ? ' selected' : '') + '>' + esc(T(en, od)) + '</option>';
    return '<div class="page-head"><a class="icon-btn" aria-label="Back" href="' + (b ? '#/booking/' + encodeURIComponent(b.id) : '#/bookings') + '">' + icon('back', 22) + '</a><h1>' + (b ? L('Edit booking', 'ବୁକିଂ ବଦଳାନ୍ତୁ') : L('New booking', 'ନୂଆ ବୁକିଂ')) + '</h1><span></span></div>' +
      '<form id="bform" class="card form">' +
      field(L('Puja / event', 'ପୂଜା / କାର୍ଯ୍ୟ'), '<select name="tpl" id="f-tpl">' + tplIds().map((k) => opt(k, D.TEMPLATES[k].en, D.TEMPLATES[k].od, v.tpl)).join('') + '</select>') +
      '<div class="two">' + field(L('Date', 'ତାରିଖ'), '<input type="date" name="date" required value="' + esc(v.date) + '">') + field(L('Time', 'ସମୟ'), '<input type="time" name="time" value="' + esc(v.time) + '">') + '</div>' +
      '<div id="clash-msg" role="status"></div>' +
      '<fieldset class="fam-box"><legend>' + L('Jajman (family) · required', 'ଯଜମାନ · ଆବଶ୍ୟକ') + '</legend>' +
      field(L('Family mobile', 'ଯଜମାନଙ୍କ ମୋବାଇଲ'), '<input type="tel" name="hostPhone" inputmode="tel" autocomplete="off" required placeholder="98xxxxxxxx" value="' + esc(v.hostPhone) + '">') +
      field(L('Family name', 'ଯଜମାନଙ୍କ ନାମ'), '<input name="host" required list="fam-names" placeholder="' + esc(T('e.g. Mohanty family', 'ଯେପରି ମହାନ୍ତି ପରିବାର')) + '" value="' + esc(v.host) + '">') +
      '<datalist id="fam-names">' + families().map((f) => '<option value="' + esc(f.name) + '">').join('') + '</datalist>' +
      '<div id="fam-msg" class="small" role="status"></div>' +
      '<p class="small muted mb0">' + icon('key', 12) + ' ' + L('The family\'s number stays on this phone only. It never appears on the list, PDF, QR or WhatsApp message.', 'ଯଜମାନଙ୍କ ନମ୍ବର କେବଳ ଏହି ଫୋନରେ ରହେ। ତାଲିକା, ପିଡିଏଫ୍, QR କିମ୍ବା ହ୍ୱାଟସଆପରେ ଦେଖାଯାଏ ନାହିଁ।') + '</p></fieldset>' +
      field(L('Venue / address', 'ସ୍ଥାନ'), '<input name="venue" value="' + esc(v.venue) + '">') +
      '<div class="two">' + field(L('Guests (for bhoga)', 'ଅତିଥି ସଂଖ୍ୟା'), '<input type="number" min="0" name="guests" value="' + esc(v.guests) + '">') + field(L('Dakshina ₹', 'ଦକ୍ଷିଣା ₹'), '<input type="number" min="0" name="fee" inputmode="numeric" value="' + esc(v.fee) + '">') + '</div>' +
      field(L('Status', 'ସ୍ଥିତି'), '<select name="status">' + opt('confirmed', 'Confirmed', 'ନିଶ୍ଚିତ', v.status) + opt('request', 'Request', 'ଅନୁରୋଧ', v.status) + opt('done', 'Done', 'ସମ୍ପୂର୍ଣ୍ଣ', v.status) + '</select>') +
      '<label class="check-row"><input type="checkbox" name="paid"' + (v.paid ? ' checked' : '') + '> ' + L('Dakshina paid in full', 'ପୂରା ଦକ୍ଷିଣା ମିଳିଲା') + '</label>' +
      field(L('Notes', 'ଟିପ୍ପଣୀ'), '<textarea name="notes" rows="2">' + esc(v.notes) + '</textarea>') +
      '<button type="button" id="bsave" class="btn primary full" data-act="' + save + '">' + L('Save', 'ସେଭ୍ କରନ୍ତୁ') + '</button></form>';
  }
  // Live check of the family name + mobile. Returns true when something is wrong.
  function validateFamily(fromPhone, quiet) {
    const f = $('#bform'); if (!f) return false;
    const ph = f.elements.hostPhone, nm = f.elements.host, msg = $('#fam-msg'), btn = $('#bsave');
    const prob = mobileProblem(ph.value);
    const fam = prob ? null : familyByPhone(ph.value);
    if (fam && fromPhone && !nm.value.trim()) nm.value = fam.name;
    const nameBad = !nm.value.trim();
    let html = '';
    if (prob) html = '<span class="bad-txt">' + L(prob[0], prob[1]) + '</span>';
    else if (nameBad) html = '<span class="bad-txt">' + L('Enter the family name', 'ଯଜମାନଙ୍କ ନାମ ଦିଅନ୍ତୁ') + '</span>';
    else if (fam) html = '<span class="ok-txt">✓ ' + L('Known family', 'ପୂର୍ବ ଯଜମାନ') + ' · ' + esc(fam.id) + '</span>';
    else html = '<span class="ok-txt">✓ ' + L('New family — an ID will be given', 'ନୂଆ ଯଜମାନ — ID ମିଳିବ') + '</span>';
    if (!(quiet && (prob || nameBad) && !ph.value && !nm.value)) msg.innerHTML = html;
    ph.setAttribute('aria-invalid', prob ? 'true' : 'false');
    btn.disabled = !!(prob || nameBad);
    return !!(prob || nameBad);
  }
  const field = (label, input) => '<label class="field"><span>' + label + '</span>' + input + '</label>';

  function booking(parts) {
    const b = S.get().bookings.find((x) => x.id === parts[1]);
    if (!b) return '<div class="empty">' + L('Booking not found.', 'ବୁକିଂ ମିଳିଲା ନାହିଁ।') + '</div>';
    b.checks = b.checks || {}; b.excluded = b.excluded || []; b.extras = b.extras || [];
    const phoneDigits = (b.hostPhone || '').replace(/\D/g, '');
    const waTo = phoneDigits.length === 10 ? '91' + phoneDigits : phoneDigits;
    const setStatus = (s) => btnAttr(() => { b.status = s; S.upsertBooking(b); render(); });
    return '<div class="page-head"><a class="icon-btn" aria-label="Back" href="#/bookings">' + icon('back', 22) + '</a><div class="grow"><div class="small muted">' + esc(fmtDate(b.date)) + (b.time ? ' · ' + esc(fmtTime12(b.time)) : '') + '</div><h1>' + tplName(b.tpl) + '</h1></div>' + speakBtn(listFor(b), b.tpl) + '<a class="link" href="#/booking/' + encodeURIComponent(b.id) + '/edit">' + L('Edit', 'ବଦଳାନ୍ତୁ') + '</a></div>' +
      '<section class="card"><div class="row-between"><div><div class="title">' + esc(b.host) + (familyOf(b) ? ' <a class="badge" href="#/family/' + esc(b.familyId) + '">' + esc(b.familyId) + '</a>' : '') + '</div><div class="small muted">' + esc(b.venue || '') + '</div></div><div class="big">' + (b.fee ? '₹ ' + esc(Number(b.fee).toLocaleString('en-IN')) : '') + '</div></div>' +
      '<div class="grid3 gap-top">' +
      (phoneDigits ? '<a class="btn ghost" href="tel:' + esc(phoneDigits) + '">' + icon('phone', 16) + L('Call', 'କଲ୍') + '</a>' : '<span class="btn ghost disabled">' + icon('phone', 16) + L('Call', 'କଲ୍') + '</span>') +
      (phoneDigits ? '<a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/' + esc(waTo) + '">' + icon('chat', 16) + 'WhatsApp</a>' : '<span class="btn ghost disabled">' + icon('chat', 16) + 'WhatsApp</span>') +
      (b.venue ? '<a class="btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(b.venue) + '">' + icon('pin', 16) + L('Route', 'ରାସ୍ତା') + '</a>' : '<span class="btn ghost disabled">' + icon('pin', 16) + L('Route', 'ରାସ୍ତା') + '</span>') +
      '</div>' + (b.notes ? '<p class="small muted">' + esc(b.notes) + '</p>' : '') +
      '<div class="two gap-top"><a class="btn ghost" target="_blank" rel="noopener" href="' + esc(googleCalUrl(b)) + '">📅 ' + L('Add to Google Calendar', 'କ୍ୟାଲେଣ୍ଡରରେ ଯୋଡ଼ନ୍ତୁ') + '</a>' +
      '<button class="btn ghost" ' + btnAttr(() => icsFile(b)) + '>🔔 ' + L('Calendar file (reminders)', 'ସ୍ମରଣ ସହ ଫାଇଲ') + '</button></div>' +
      '<a class="btn ghost full gap-top" href="#/sankalpa/' + encodeURIComponent(b.id) + '">🕉 ' + L('Sankalpa sheet (gotra, tithi, nakshatra)', 'ସଙ୍କଳ୍ପ ପତ୍ର (ଗୋତ୍ର, ତିଥି, ନକ୍ଷତ୍ର)') + '</a>' +
      '</section>' +
      ((() => { const cl = b.status === 'done' ? [] : clashesFor(b.date, b.time, b.id); return cl.length ? '<div class="banner warm">⚠️ <span><b>' + L('Two bookings at the same time', 'ଏକା ସମୟରେ ଦୁଇଟି ବୁକିଂ') + '</b><br>' + clashText(cl) + '</span></div>' : ''; })()) +
      '<div class="chips">' + [['confirmed', 'Confirmed', 'ନିଶ୍ଚିତ'], ['request', 'Request', 'ଅନୁରୋଧ'], ['done', 'Done', 'ସମ୍ପୂର୍ଣ୍ଣ']].map(([k, en, od]) => '<button class="chip ' + (b.status === k ? 'on' : '') + '" ' + setStatus(k) + '>' + L(en, od) + '</button>').join('') +
      '<button class="chip ' + (b.paid ? 'on green' : '') + '" ' + btnAttr(() => { b.paid = !b.paid; S.upsertBooking(b); render(); }) + '>' + (b.paid ? '✓ ' : '') + L('Paid', 'ଦକ୍ଷିଣା ମିଳିଲା') + '</button></div>' +
      (window.PSX_HOOKS && PSX_HOOKS.bookingMoney ? PSX_HOOKS.bookingMoney(b) : '') +
      checklist(b, 'b:' + b.id, b.guests, (key) => { b.checks[key] = !b.checks[key]; S.upsertBooking(b); }, true) +
      '<div class="sticky-actions"><a class="btn ghost" href="#/share/b/' + encodeURIComponent(b.id) + '">' + icon('qr', 18) + L('Share list', 'ତାଲିକା ପଠାନ୍ତୁ') + '</a>' +
      '<button class="btn danger-ghost" ' + btnAttr(() => { if (confirm(T('Delete this booking?', 'ଏହି ବୁକିଂ ବିଲୋପ କରିବେ?'))) { S.deleteBooking(b.id); go('bookings'); } }) + '>' + L('Delete', 'ବିଲୋପ') + '</button></div>';
  }

  // Checklist used by bookings (saved) and by templates (not saved)
  function checklist(b, uiKey, guests, onToggle, editable) {
    const t = D.TEMPLATES[b.tpl];
    const items = listFor(b, guests);
    const secs = D.SECTIONS.filter(([k]) => items.some((x) => x.section === k) || (editable && ui.editList && k === 'other'));
    let cur = ui.listTab[uiKey] || secs[0][0];
    if (!secs.some(([k]) => k === cur)) cur = secs[0][0];
    const rows = items.filter((x) => x.section === cur);
    const checks = b.checks || {};
    const done = items.filter((x) => checks[x.key]).length;
    const pct = items.length ? Math.round(done / items.length * 100) : 0;
    const isBooking = !!b.id;
    const setAll = (on) => btnAttr(() => { const c = {}; if (on) items.forEach((x) => { c[x.key] = true; }); b.checks = c; if (b.id) S.upsertBooking(b); render(); });
    let html = '<div class="section-head"><h2>' + L('Samagri list', 'ସାମଗ୍ରୀ ତାଲିକା') + '</h2><span class="small strong accent">✓ ' + done + ' / ' + items.length + ' ' + L('selected', 'ବଛାଯାଇଛି') + '</span></div>' +
      '<div class="bar"><div style="width:' + pct + '%"></div></div>' +
      '<p class="small muted mb0">' + L('Tick the items you want. Only the ticked items go to the family (PDF, picture, QR). If nothing is ticked, the whole list goes.', 'ଦରକାରୀ ଜିନିଷରେ ଟିକ୍ ଦିଅନ୍ତୁ। କେବଳ ଟିକ୍ ଥିବା ଜିନିଷ ଯଜମାନଙ୍କୁ ଯିବ (PDF, ଛବି, QR)। କିଛି ଟିକ୍ ନ ଥିଲେ ପୂରା ତାଲିକା ଯିବ।') + '</p>' +
      '<div class="pick-bar"><button type="button" class="chip sm" ' + setAll(true) + '>' + L('Select all', 'ସବୁ ବାଛନ୍ତୁ') + '</button><button type="button" class="chip sm" ' + setAll(false) + '>' + L('Clear all', 'ସବୁ ହଟାନ୍ତୁ') + '</button></div>' +
      (secs.length > 1 ? '<div class="tabs4">' + secs.map(([k, , , en, od]) => '<button class="tab ' + (cur === k ? 'on' : '') + '" ' + btnAttr(() => { ui.listTab[uiKey] = k; render(); }) + '>' + L(en, od, 'stack') + '</button>').join('') + '</div>' : '');
    if (cur === 'bhoga' && t.bhoga && t.bhoga.length) {
      html += '<div class="bhoga-bar"><span><b>' + L(t.bhogaEn || 'Bhoga', t.bhogaOd || 'ଭୋଗ') + '</b></span><span class="stepper">' +
        '<button aria-label="Fewer guests" ' + btnAttr(() => changeGuests(b, uiKey, -5)) + '>−</button><b>' + guests + ' ' + L('guests', 'ଜଣ') + '</b>' +
        '<button aria-label="More guests" ' + btnAttr(() => changeGuests(b, uiKey, 5)) + '>+</button></span></div>';
    }
    const qtyText = (x) => x.blank ? '<span class="qty-blank">' + L('add qty', 'ପରିମାଣ') + '</span>' : (PS.getLang() === 'or' ? '<span class="od">' + esc(x.qOd) + '</span>' : esc(x.qEn));
    html += '<div class="card list">' + rows.map((x) => {
      const editing = ui.qEdit === uiKey + '|' + x.key;
      const row = '<div class="check-item' + (checks[x.key] ? ' done' : '') + '"><label><input type="checkbox"' + (checks[x.key] ? ' checked' : '') + ' data-ch="' + act(() => { onToggle(x.key); render(); }) + '">' +
        '<span class="grow"><span class="nm">' + L(x.en, x.od, 'stack') + '</span>' + (x.edited ? '<span class="tag-edit">' + L('edited', 'ବଦଳା') + '</span>' : x.master ? '<span class="tag-edit my">' + L('my default', 'ମୋ ପରିମାଣ') + '</span>' : '') + '</span></label>' +
        '<button class="qty-btn" aria-label="' + esc(T('Change quantity', 'ପରିମାଣ ବଦଳାନ୍ତୁ')) + '" ' + btnAttr(() => { ui.qEdit = editing ? null : uiKey + '|' + x.key; render(); }) + '>' + qtyText(x) + ' <span class="pen">✎</span></button>' +
        (editable && ui.editList ? '<button class="icon-btn sm" aria-label="Remove item" ' + btnAttr(() => removeItem(b, x)) + '>' + icon('x', 16) + '</button>' : '') + '</div>';
      if (!editing) return row;
      return row + qtyEditor(b, x, isBooking);
    }).join('') +
      (rows.length ? '' : '<div class="empty">' + L('No items.', 'କିଛି ନାହିଁ।') + '</div>') + '</div>';
    if (editable) {
      html += ui.editList
        ? '<form class="card form add-item" id="addform"><div class="small strong">' + L('Add item to this list', 'ନୂଆ ସାମଗ୍ରୀ ଯୋଡ଼ନ୍ତୁ') + '</div>' +
          '<div class="two"><input name="en" required placeholder="Item (English)"><input name="od" class="od" placeholder="ସାମଗ୍ରୀ (ଓଡ଼ିଆ)"></div>' +
          '<div class="two"><input name="q" placeholder="' + esc(T('Qty e.g. 2 kg', 'ପରିମାଣ')) + '"><select name="sec">' + D.SECTIONS.map(([k, en, od]) => '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + esc(T(en, od)) + '</option>').join('') + '</select></div>' +
          '<div class="two"><button type="button" class="btn primary" ' + btnAttr(() => addItem(b)) + '>' + L('Add', 'ଯୋଡ଼ନ୍ତୁ') + '</button><button type="button" class="btn ghost" ' + btnAttr(() => { ui.editList = false; render(); }) + '>' + L('Done editing', 'ହୋଇଗଲା') + '</button></div>' +
          ((b.excluded || []).length ? '<button type="button" class="link" ' + btnAttr(() => { b.excluded = []; S.upsertBooking(b); render(); }) + '>' + L('Restore removed items', 'ହଟାଯାଇଥିବା ଫେରାନ୍ତୁ') + ' (' + b.excluded.length + ')</button>' : '') + '</form>'
        : '<div class="row-between"><button class="link" ' + btnAttr(() => { ui.editList = true; render(); }) + '>' + L('Edit list (add / remove items)', 'ତାଲିକା ବଦଳାନ୍ତୁ') + '</button>' +
          '</div>' +
          (Object.keys(b.qty || {}).length ? '<button class="link" ' + btnAttr(() => { if (confirm(T('Put all quantities back to the default?', 'ସବୁ ପରିମାଣ ପୂର୍ବ ପରି କରିବେ?'))) { b.qty = {}; S.upsertBooking(b); render(); } }) + '>' + L('Reset all quantities', 'ସବୁ ପରିମାଣ ପୂର୍ବ ପରି') + '</button>' : '');
    }
    return html;
  }
  // Inline quantity editor. In a booking: change for this family only (or save as my default).
  // On the Lists screen: change my own default for this list.
  function qtyEditor(b, x, isBooking) {
    const id = 'qe-' + x.key;
    const val = () => ($('#' + id) || {}).value || '';
    const close = () => { ui.qEdit = null; render(); };
    const setBooking = (v) => { b.qty = b.qty || {}; if (v) b.qty[x.key] = v; else delete b.qty[x.key]; S.upsertBooking(b); };
    const setDefault = (v) => { const d = S.get(); d.defaults = d.defaults || {}; d.defaults[b.tpl] = d.defaults[b.tpl] || {}; if (v) d.defaults[b.tpl][x.key] = v; else delete d.defaults[b.tpl][x.key]; S.save(); };
    const cur = x.blank ? '' : (PS.getLang() === 'or' ? x.qOd : x.qEn);
    afterRender.push(() => { const el = $('#' + id); if (el) { el.focus(); el.select(); } });
    return '<div class="qty-edit"><label class="small strong" for="' + id + '">' + (isBooking ? L('Quantity for this family', 'ଏହି ଯଜମାନଙ୍କ ପାଇଁ ପରିମାଣ') : L('My default quantity for this list', 'ଏହି ତାଲିକା ପାଇଁ ମୋ ପରିମାଣ')) + '</label>' +
      '<input id="' + id + '" value="' + esc(cur) + '" placeholder="' + esc(T('e.g. 2 kg, 5, 1 pair', 'ଯେପରି ୨ kg, ୫ ଟି, ୧ ହଳ')) + '">' +
      '<div class="qty-units">' + ['ଟି', 'ଗ୍ରାମ', 'kg', 'ଲିଟର', 'ହଳ', 'ଖଣ୍ଡ', 'ପ୍ୟାକେଟ'].map((u) => '<button type="button" class="chip sm" ' + btnAttr(() => { const el = $('#' + id); el.value = (el.value.replace(/[^\d.୦-୯]/g, '') || '1') + ' ' + u; el.focus(); }) + '>' + u + '</button>').join('') + '</div>' +
      '<div class="qty-actions"><button type="button" class="btn primary small-btn" ' + btnAttr(() => { const v = val().trim(); if (isBooking) setBooking(v); else setDefault(v); toast(T('Saved', 'ସେଭ୍ ହେଲା')); close(); }) + '>' + L('Save', 'ସେଭ୍') + '</button>' +
      (isBooking && (x.edited) ? '<button type="button" class="btn ghost small-btn" ' + btnAttr(() => { setBooking(''); close(); }) + '>' + L('Reset', 'ପୂର୍ବ ପରି') + '</button>' : '') +
      (!isBooking && x.master ? '<button type="button" class="btn ghost small-btn" ' + btnAttr(() => { setDefault(''); close(); }) + '>' + L('Back to list default', 'ମୂଳ ପରିମାଣ') + '</button>' : '') +
      (isBooking ? '<button type="button" class="link" ' + btnAttr(() => { const v = val().trim(); if (!v) return; setDefault(v); setBooking(''); toast(T('Saved as your default for this list', 'ଆପଣଙ୍କ ପରିମାଣ ଭାବେ ସେଭ୍ ହେଲା')); close(); }) + '>' + L('Save as my default', 'ମୋ ପରିମାଣ କରନ୍ତୁ') + '</button>' : '') +
      '<button type="button" class="link" ' + btnAttr(close) + '>' + L('Cancel', 'ବାତିଲ୍') + '</button></div></div>';
  }
  function changeGuests(b, uiKey, delta) {
    const g = Math.max(1, (Number(b.guests) || D.TEMPLATES[b.tpl].guests || 10) + delta);
    if (b.id) { b.guests = g; S.upsertBooking(b); } else { ui.guests[b.tpl] = g; }
    render();
  }
  function removeItem(b, x) {
    if (x.extra) { b.extras.splice(Number(x.key.slice(1)), 1); }
    else { b.excluded = (b.excluded || []).concat([x.key]); }
    S.upsertBooking(b); render();
  }
  function addItem(b) {
    const f = $('#addform');
    if (!f.reportValidity()) return;
    const fd = new FormData(f);
    b.extras = b.extras || [];
    b.extras.push([fd.get('en').trim(), fd.get('od').trim(), fd.get('q').trim(), fd.get('sec')]);
    S.upsertBooking(b); render();
  }

  // ---------- Lists (templates) ----------
  function lists() {
    const row = (k) => {
      const t = D.TEMPLATES[k];
      const n = D.buildList(k, t.guests).length;
      return '<a class="row-card" href="#/list/' + k + '"><div class="grow"><div class="title">' + L(t.en, t.od) + '</div>' + (t.own ? '' : '<div class="small muted">' + L('Sample list — edit to your practice', 'ନମୁନା ତାଲିକା') + '</div>') + '</div><span class="badge">' + n + ' ' + L('items', 'ଟି') + '</span></a>';
    };
    const own = tplIds().filter((k) => D.TEMPLATES[k].own), other = tplIds().filter((k) => !D.TEMPLATES[k].own);
    return '<div class="page-head"><h1>' + L('Puja lists', 'ପୂଜା ତାଲିକା') + '</h1></div>' +
      '<a class="banner notice" href="#/combined">' + icon('list', 18) + '<span class="grow"><b>' + L('Combined list for many pujas', 'ଅନେକ ପୂଜାର ମିଳିତ ତାଲିକା') + '</b><br><span class="small">' + L('Add up the items of your coming bookings for one market trip', 'ଆଗାମୀ ବୁକିଂର ସାମଗ୍ରୀ ଯୋଗ କରି ଗୋଟିଏ ତାଲିକା') + ' →</span></span></a>' + '<p class="small muted pad">' + L('Open a list to tick items, change quantities or share it.', 'ତାଲିକା ଖୋଲି ଟିକ୍ କରନ୍ତୁ, ପରିମାଣ ବଦଳାନ୍ତୁ କିମ୍ବା ପଠାନ୍ତୁ।') + '</p>' +
      '<div class="label pad">' + L('Puja & event lists', 'ପୂଜା ଓ କାର୍ଯ୍ୟ ତାଲିକା') + '</div>' + own.map(row).join('') +
      (other.length ? '<div class="label pad gap-top">' + L('More sample lists', 'ଅନ୍ୟ ନମୁନା ତାଲିକା') + '</div>' + other.map(row).join('') : '');
  }
  const tplState = {};
  function list(parts) {
    const id = parts[1];
    const t = D.TEMPLATES[id];
    if (!t) return '<div class="empty">Not found</div>';
    const st = tplState[id] = tplState[id] || { tpl: id, checks: {}, excluded: [], extras: [] };
    const g = ui.guests[id] || t.guests || 10;
    return '<div class="page-head"><a class="icon-btn" aria-label="Back" href="#/lists">' + icon('back', 22) + '</a><h1 class="grow">' + L(t.en, t.od) + '</h1>' + speakBtn(D.buildList(id, g, Object.assign({}, st, { defaults: myDefaults(id) })), id) + '</div>' +
      '<p class="small muted pad">' + L('Tap a quantity (✎) to set your own default. Bookings can change it again for one family.', 'ପରିମାଣ (✎) ଛୁଇଁ ନିଜ ପରିମାଣ ରଖନ୍ତୁ।') + '</p>' +
      checklist(st, 't:' + id, g, (key) => { st.checks[key] = !st.checks[key]; }, false) +
      '<div class="sticky-actions"><a class="btn ghost" href="#/booking/new">' + icon('plus', 18) + L('Make booking', 'ବୁକିଂ') + '</a><a class="btn primary" href="#/share/t/' + id + '/' + g + '">' + icon('qr', 18) + L('Share · QR / PDF', 'ପଠାନ୍ତୁ') + '</a></div>';
  }

  // ---------- Share: see js/more.js (PDF, picture, QR with the list inside, WhatsApp text) ----------
  const share = () => '';

  // ---------- Panji ----------
  function panji() {
    const t = todayIso();
    const [ty, tm] = t.split('-').map(Number);
    const mon = ui.panjiMonth || [ty, tm];
    const [y, m] = mon;
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    const sel = ui.panjiSel && ui.panjiSel[0] === y && ui.panjiSel[1] === m ? ui.panjiSel[2] : (y === ty && m === tm ? Number(t.slice(8)) : 1);
    const city = profile().city;
    const booked = new Set(S.get().bookings.filter((b) => b.status !== 'request' && (b.date || '').startsWith(y + '-' + String(m).padStart(2, '0'))).map((b) => Number(b.date.slice(8))));
    const info = [];
    for (let d = 1; d <= days; d++) info[d] = P.day(y, m, d, city);
    const events = P.monthEvents(y, m, city, info);
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const months = [...new Set(info.filter(Boolean).map((x) => x.monthIdx))].map((i) => L(P.MONTH[i][0], P.MONTH[i][1])).join(' / ');
    const shift = (delta) => btnAttr(() => { let nm = m + delta, ny = y; if (nm < 1) { nm = 12; ny--; } if (nm > 12) { nm = 1; ny++; } if (ny < PANJI_MIN || ny > PANJI_MAX) return; ui.panjiMonth = [ny, nm]; ui.panjiSel = null; render(); });
    let cells = '';
    for (let i = 0; i < first; i++) cells += '<span></span>';
    for (let d = 1; d <= days; d++) {
      const x = info[d];
      const special = x.tithiNum === 15 || x.tithiNum === 30 ? 'full' : x.tithiNum === 11 || x.tithiNum === 26 ? 'ek' : '';
      const short = (x.tithiNum <= 15 ? (PS.getLang() === 'en' ? 'S' : 'ଶୁ') : (PS.getLang() === 'en' ? 'K' : 'କୃ')) + (PS.getLang() === 'en' ? ((x.tithiNum - 1) % 15 + 1) : odNum((x.tithiNum - 1) % 15 + 1));
      const fest = (events[d] || []).some((e) => e[2] === 'fest');
      cells += '<button class="day ' + (d === sel ? 'sel ' : '') + special + '" aria-label="' + d + '" ' + btnAttr(() => { ui.panjiSel = [y, m, d]; render(); }) + '><b>' + d + '</b><small>' + short + '</small>' +
        '<i class="dots">' + (fest ? '<em class="dot red"></em>' : '') + (x.manabasa ? '<em class="dot saffron"></em>' : '') + (booked.has(d) ? '<em class="dot maroon"></em>' : '') + '</i></button>';
    }
    const x = info[sel];
    const wdh = ['Ra', 'So', 'Ma', 'Bu', 'Gu', 'Su', 'Sa'];
    const isToday = y === ty && m === tm;
    const jump = act(() => { const ny = Number($('#pj-y').value), nm = Number($('#pj-m').value); ui.panjiMonth = [ny, nm]; ui.panjiSel = null; render(); });
    let yearOpts = '';
    for (let yy = PANJI_MIN; yy <= PANJI_MAX; yy++) yearOpts += '<option' + (yy === y ? ' selected' : '') + '>' + yy + '</option>';
    const monthList = Object.keys(events).map(Number).sort((a, b) => a - b).flatMap((d) => events[d].filter((e) => e[2] !== 'moon').map((e) => [d, e]));
    return '<a class="banner notice" href="#/muhurta">🪔 <span class="grow"><b>' + L('Muhurta helper', 'ଶୁଭ ମୁହୂର୍ତ୍ତ ସହାୟକ') + '</b><br><span class="small">' + L('Good days for marriage, griha pravesh, upanayana, namakarana, vehicle', 'ବିବାହ, ଗୃହପ୍ରବେଶ, ଉପନୟନ, ନାମକରଣ, ଗାଡ଼ି ପାଇଁ ଶୁଭ ଦିନ') + ' →</span></span></a>' +
      '<div class="page-head"><div class="grow"><h1>' + L('Panji', 'ପାଞ୍ଜି') + '</h1><div class="small muted">' + monthNames[m - 1] + ' ' + y + ' · ' + months + '</div></div>' +
      '<button class="icon-btn round" aria-label="Previous month" ' + shift(-1) + '>' + icon('back', 18) + '</button><button class="icon-btn round flip" aria-label="Next month" ' + shift(1) + '>' + icon('back', 18) + '</button></div>' +
      '<div class="pj-jump"><select id="pj-m" aria-label="Month" data-ch="' + jump + '">' + monthNames.map((n, i) => '<option value="' + (i + 1) + '"' + (i + 1 === m ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' +
      '<select id="pj-y" aria-label="Year" data-ch="' + jump + '">' + yearOpts + '</select>' +
      (isToday ? '' : '<button class="chip" ' + btnAttr(() => { ui.panjiMonth = null; ui.panjiSel = null; render(); }) + '>' + L('Today', 'ଆଜି') + '</button>') + '</div>' +
      '<section class="card cal"><div class="cal-head">' + wdh.map((w) => '<span>' + w + '</span>').join('') + '</div><div class="cal-grid">' + cells + '</div>' +
      '<div class="legend small muted"><span><em class="dot red"></em>' + L('Festival', 'ପର୍ବ') + '</span><span><em class="dot saffron"></em>' + L('Manabasa', 'ମାଣବସା') + '</span><span><em class="dot maroon"></em>' + L('My booking', 'ମୋ ବୁକିଂ') + '</span><span class="full-key">' + L('Purnima/Amabasya', 'ପୂର୍ଣ୍ଣିମା/ଅମାବାସ୍ୟା') + '</span></div></section>' +
      '<section class="card"><h2 class="mt0">' + L(x.weekday[0], x.weekday[1]) + ', ' + sel + ' ' + monthNames[m - 1] + ' ' + y + '</h2>' +
      ((events[sel] || []).length ? '<div class="fest-tags">' + events[sel].map((e) => '<span class="ftag ' + e[2] + '">' + L(e[0], e[1]) + '</span>').join('') + '</div>' : '') +
      '<div class="grid2">' +
      cell(L('Tithi', 'ତିଥି'), L(x.paksha[0] + ' ' + x.tithi[0], x.paksha[1] + ' ' + x.tithi[1]) + (x.tithiEnds ? '<div class="small muted">' + L('till', 'ପର୍ଯ୍ୟନ୍ତ') + ' ' + timeL(x.tithiEnds) + '</div>' : '')) +
      cell(L('Nakshatra', 'ନକ୍ଷତ୍ର'), L(x.nakshatra[0], x.nakshatra[1]) + (x.nakEnds ? '<div class="small muted">' + L('till', 'ପର୍ଯ୍ୟନ୍ତ') + ' ' + timeL(x.nakEnds) + '</div>' : '')) +
      cell(L('Sunrise · Sunset', 'ସୂର୍ଯ୍ୟୋଦୟ · ଅସ୍ତ'), timeL(x.sunrise) + ' · ' + timeL(x.sunset)) +
      cell(L('Rahu kala', 'ରାହୁ କାଳ'), timeL(x.rahu[0]) + '–' + timeL(x.rahu[1])) +
      '</div><p class="small muted">' + L('Calculated on this phone for ' + x.city[0] + '. Approximate — confirm muhurta with a printed Panji.', x.city[1] + ' ପାଇଁ ଆନୁମାନିକ ହିସାବ। ମୁହୂର୍ତ୍ତ ପାଇଁ ପାଞ୍ଜି ଦେଖନ୍ତୁ।') + '</p></section>' +
      '<section class="card"><h2 class="mt0">' + L('Festivals & observances this month', 'ଏହି ମାସର ପର୍ବପର୍ବାଣି') + '</h2>' +
      (monthList.length ? '<div class="fest-list">' + monthList.map(([d, e]) => '<button class="fest-row" ' + btnAttr(() => { ui.panjiSel = [y, m, d]; render(); }) + '><b>' + d + '</b><span class="small muted">' + L(info[d].weekday[0].slice(0, 3), info[d].weekday[1]) + '</span><span class="grow ' + (e[2] === 'fest' ? 'strong' : '') + '">' + L(e[0], e[1]) + '</span></button>').join('') + '</div>' : '<p class="small muted">—</p>') +
      '</section>';
  }

  const PANJI_MIN = 2000, PANJI_MAX = 2226;

  // ---------- Profile ----------
  function profileScreen() {
    const p = profile();
    const save = act(() => {
      const f = $('#pform');
      const fd = new FormData(f);
      const lockedPhone = lic.mode === 'licensed' ? lic.phone : '';
      if (!lockedPhone && fd.get('phone').trim()) { const pr = mobileProblem(fd.get('phone')); if (pr) { toast(T(pr[0], pr[1])); return; } }
      Object.assign(p, { nameEn: fd.get('nameEn').trim(), nameOd: fd.get('nameOd').trim(), phone: lockedPhone || cleanMobile(fd.get('phone')), upi: (fd.get('upi') || '').trim(), area: fd.get('area').trim(), areaOd: (fd.get('areaOd') || '').trim(), cardLine: fd.get('cardLine').trim(), cardLineOd: fd.get('cardLineOd').trim(), city: fd.get('city'), ink: fd.get('ink'), header: fd.get('header') === 'on' });
      S.save(); toast(T('Saved', 'ସେଭ୍ ହେଲା')); render();
    });
    const licCard = lic.mode === 'licensed'
      ? '<div class="lic ok">' + icon('key', 18) + '<div><b>' + L('Licensed', 'ଲାଇସେନ୍ସ ସକ୍ରିୟ') + ' · ' + L(PS_LICENSE.planName(lic.license.plan)[0], PS_LICENSE.planName(lic.license.plan)[1]) + '</b><div class="small">#' + lic.license.serial + ' · ' + (lic.license.expires ? L('valid till', 'ପର୍ଯ୍ୟନ୍ତ') + ' ' + esc(lic.license.expires.toISOString().slice(0, 10)) : L('lifetime', 'ଆଜୀବନ')) + ' · ' + esc(lic.phone) + '</div></div></div>'
      : '<a class="lic ' + (lic.mode === 'expired' ? 'bad' : '') + '" href="#/activate">' + icon('key', 18) + '<div><b>' + (lic.mode === 'trial' ? L('Free trial', 'ମାଗଣା ପରୀକ୍ଷା') + ' · ' + lic.trial.daysLeft + ' ' + L('days left', 'ଦିନ ବାକି') : L('Trial ended', 'ପରୀକ୍ଷା ଶେଷ')) + '</b><div class="small">' + L('Tap to enter license key', 'ଲାଇସେନ୍ସ କି ଦିଅନ୍ତୁ') + '</div></div></a>';
    afterRender.push(() => {
      const el = $('#p-phone'); if (!el || el.readOnly) return;
      const check = (typing) => {
        const v = el.value.trim(), pr = v ? mobileProblem(v) : null, m = $('#p-phone-msg');
        m.innerHTML = pr ? '<span class="bad-txt">' + L(pr[0], pr[1]) + '</span>' : v ? '<span class="ok-txt">✓</span>' : '';
        el.setAttribute('aria-invalid', pr ? 'true' : 'false');
        $('#psave').disabled = !!pr;
        if (!typing && pr) m.innerHTML = '<span class="bad-txt">' + L('Please correct your mobile number', 'ଦୟାକରି ମୋବାଇଲ ନମ୍ବର ଠିକ୍ କରନ୍ତୁ') + ' — ' + L(pr[0], pr[1]) + '</span>';
      };
      el.addEventListener('input', () => check(true)); check(false);
    });
    const inks = [['#C8102E', 'Red · ଲାଲ'], ['#7A1F1F', 'Maroon · ମରୁନ'], ['#1F1A17', 'Black · କଳା']];
    return '<div class="page-head"><h1>' + L('Profile', 'ପ୍ରୋଫାଇଲ') + '</h1></div>' + licCard +
      '<form id="pform" class="card form"><p class="small muted mt0">' + L('Shown on every list, QR card, visiting card and PDF you share.', 'ପ୍ରତ୍ୟେକ ତାଲିକା, କାର୍ଡ ଓ ପିଡିଏଫରେ ଦେଖାଯିବ।') + '</p>' +
      '<div class="photo-row"><div class="avatar' + (p.photo ? '' : ' empty') + '">' + (p.photo ? '<img src="' + esc(p.photo) + '" alt="Your photo">' : '') + '</div>' +
      '<div class="photo-actions"><label class="btn ghost file-btn">' + icon('camera', 18) + (p.photo ? L('Change photo', 'ଫଟୋ ବଦଳାନ୍ତୁ') : L('Add your photo', 'ଫଟୋ ଦିଅନ୍ତୁ')) +
      '<input type="file" accept="image/*" data-ch="' + act(async (e) => {
        const file = e.target.files[0]; if (!file) return;
        try {
          p.photo = await PS_CARDS.resizePhoto(file, 360, 0.85);
          p.photoSmall = await PS_CARDS.shrinkDataUrl(p.photo, 96, 0.6);
          S.save(); toast(T('Photo saved', 'ଫଟୋ ସେଭ୍ ହେଲା')); render();
        } catch (err) { alert(err.message); }
      }) + '"></label>' +
      (p.photo ? '<button type="button" class="link" ' + btnAttr(() => { if (confirm(T('Remove photo?', 'ଫଟୋ ହଟାଇବେ?'))) { delete p.photo; delete p.photoSmall; S.save(); render(); } }) + '>' + L('Remove', 'ହଟାନ୍ତୁ') + '</button>' : '') +
      '</div></div>' +
      field('Name (English)', '<input name="nameEn" autocomplete="name" value="' + esc(p.nameEn) + '">') +
      field('<span class="od">ନାମ (ଓଡ଼ିଆ)</span>', '<input name="nameOd" class="od" value="' + esc(p.nameOd) + '">') +
      '<div class="two">' + field(L('Mobile', 'ମୋବାଇଲ') + (lic.mode === 'licensed' ? ' 🔒' : ''), '<input type="tel" inputmode="tel" name="phone" id="p-phone" autocomplete="tel" placeholder="98xxxxxxxx" value="' + esc(lic.mode === 'licensed' ? lic.phone : p.phone) + '"' + (lic.mode === 'licensed' ? ' readonly title="Locked to your license"' : '') + '><span id="p-phone-msg" class="small" role="status"></span>') + field(L('Area', 'ଅଞ୍ଚଳ'), '<input name="area" value="' + esc(p.area) + '">') + '</div>' +
      field(L('Area in Odia (for greeting cards)', 'ଓଡ଼ିଆରେ ଅଞ୍ଚଳ (ଶୁଭେଚ୍ଛା କାର୍ଡ ପାଇଁ)'), '<input name="areaOd" class="od" placeholder="ଯେପରି ନିରଞ୍ଜନପୁର, ଭୁବନେଶ୍ୱର" value="' + esc(p.areaOd || '') + '">') +
      field(L('Visiting card line (English)', 'କାର୍ଡ ଲେଖା (ଇଂରାଜୀ)'), '<input name="cardLine" value="' + esc(p.cardLine || '') + '">') +
      field(L('Visiting card line (Odia)', 'କାର୍ଡ ଲେଖା (ଓଡ଼ିଆ)'), '<input name="cardLineOd" class="od" value="' + esc(p.cardLineOd || '') + '">') +
      field(L('UPI ID for dakshina (optional)', 'ଦକ୍ଷିଣା ପାଇଁ UPI ID (ଇଚ୍ଛାଧୀନ)'), '<input name="upi" autocomplete="off" placeholder="name@bank" value="' + esc(p.upi || '') + '">') +
      field(L('Panji city', 'ପାଞ୍ଜି ସହର'), '<select name="city">' + Object.entries(P.CITIES).map(([k, c]) => '<option value="' + k + '"' + (p.city === k ? ' selected' : '') + '>' + esc(T(c[0], c[1])) + '</option>').join('') + '</select>') +
      '<div class="field"><span>' + L('List & PDF text colour', 'ତାଲିକା ରଙ୍ଗ') + '</span><div class="inks">' + inks.map(([hex, lbl]) => '<label class="ink"><input type="radio" name="ink" value="' + hex + '"' + (p.ink === hex ? ' checked' : '') + '><span style="background:' + hex + '"></span>' + esc(lbl) + '</label>').join('') + '</div></div>' +
      '<label class="check-row"><input type="checkbox" name="header"' + (p.header ? ' checked' : '') + '> <span class="od">॥ ଶ୍ରୀ ଜଗନ୍ନାଥ ॥</span> ' + L('line on top of lists', 'ଉପରେ ଲେଖନ୍ତୁ') + '</label>' +
      '<button type="button" id="psave" class="btn primary full" data-act="' + save + '">' + L('Save', 'ସେଭ୍ କରନ୍ତୁ') + '</button></form>' +
      '<div class="menu-list card">' + [
        ['#/card', 'card', 'Visiting card', 'ଭିଜିଟିଂ କାର୍ଡ'],
        ['#/greet', 'sun', 'Festival greeting cards', 'ପର୍ବ ଶୁଭେଚ୍ଛା କାର୍ଡ'],
        ['#/families', 'user', 'Families (jajman)', 'ଯଜମାନ ତାଲିକା'],
        ['#/muhurta', 'moon', 'Muhurta helper (good days)', 'ଶୁଭ ମୁହୂର୍ତ୍ତ ସହାୟକ'],
        ['#/combined', 'list', 'Combined list for many pujas', 'ଅନେକ ପୂଜାର ମିଳିତ ତାଲିକା'],
        ['#/accounts', 'rupee', 'Dakshina & accounts', 'ଦକ୍ଷିଣା ଓ ହିସାବ'],
        ['#/bills', 'file', 'Estimates, bills & receipts', 'ଆକଳନ, ବିଲ୍ ଓ ରସିଦ'],
        ['#/reminders', 'bell', 'Barshika / Shraddha reminders', 'ବର୍ଷିକିଆ / ଶ୍ରାଦ୍ଧ ସ୍ମରଣ'],
        ['#/lock', 'lock', 'App lock (PIN / pattern)', 'ଆପ୍ ଲକ୍ (PIN / ପ୍ୟାଟର୍ନ)'],
        ['#/backup', 'save', 'Backup & restore', 'ବ୍ୟାକଅପ୍ ଓ ଫେରାଇବା'],
        ['#/settings', 'sun', 'Settings (text size, splash, bills)', 'ସେଟିଂସ୍'],
        ['#/install', 'phone', 'Install help', 'ଇନଷ୍ଟଲ୍ ସାହାଯ୍ୟ'],
        ['#/help', 'chat', 'Feedback & refer a purohit', 'ମତାମତ ଓ ପୁରୋହିତଙ୍କୁ ଜଣାନ୍ତୁ'],
        ['#/terms', 'list', 'Terms of use', 'ବ୍ୟବହାର ନିୟମ'],
        ['#/about', 'om', 'About', 'ଆମ ବିଷୟରେ']
      ].map(([h, ic, en, od]) => '<a href="' + h + '"><span class="qi">' + icon(ic, 20) + '</span><span class="grow">' + L(en, od) + '</span><span class="chev">›</span></a>').join('') + '</div>' +
      '<section class="card"><div class="row-between"><div><h2 class="mt0">' + L('App updates', 'ଆପ୍ ଅପଡେଟ୍') + '</h2><div class="small muted">' + esc(PS_CONFIG.appNameEn) + ' v' + esc(PS_CONFIG.version) + '</div></div>' +
      (upd.available ? '<button class="btn primary small-btn" ' + btnAttr(applyUpdate) + '>' + L('Update to', 'ଅପଡେଟ୍') + ' v' + esc(upd.available) + '</button>'
        : '<button class="btn ghost small-btn" ' + btnAttr(() => checkUpdate(true)) + '>' + (upd.checking ? '…' : L('Check for updates', 'ଅପଡେଟ୍ ଦେଖନ୍ତୁ')) + '</button>') +
      '</div><p class="small muted">' + L('Updates keep your bookings, profile and license. They download by themselves when the phone is online.', 'ଅପଡେଟରେ ଆପଣଙ୍କ ବୁକିଂ, ପ୍ରୋଫାଇଲ ଓ ଲାଇସେନ୍ସ ସୁରକ୍ଷିତ ରହେ।') + '</p></section>';
  }

  // ---------- About ----------
  function aboutScreen() {
    const person = (role, en, od, noteEn, noteOd) => '<div class="about-person"><div class="label">' + role + '</div><div class="about-name">' + L(en, od) + '</div><p class="small muted">' + L(noteEn, noteOd) + '</p></div>';
    return '<div class="page-head"><a class="icon-btn" aria-label="Back" href="#/profile">' + icon('back', 22) + '</a><h1 class="grow">' + L('About', 'ଆମ ବିଷୟରେ') + '</h1></div>' +
      '<section class="about-hero"><img src="img/om.png" alt="Om" width="54" height="54">' +
      '<div class="about-app">' + esc(PS_CONFIG.appNameEn) + ' · <span class="od">' + esc(PS_CONFIG.appNameOd) + '</span></div>' +
      '<div class="about-co">OMJMDKS</div><div class="small">Om Jai Maa Dakhinakali Software · <span class="od">ଓଁ ଜୟ ମା\' ଦକ୍ଷିଣାକାଳୀ ସଫ୍ଟୱେର</span></div></section>' +
      '<section class="card">' +
      person(L('Founder · Guide', 'ପ୍ରତିଷ୍ଠାତା · ମାର୍ଗଦର୍ଶିକା'), 'Maa Jayashree', 'ମା ଜୟଶ୍ରୀ',
        'She inspires this work, checks every step and guides what should be done next.',
        'ସେ ଏହି କାର୍ଯ୍ୟର ପ୍ରେରଣା। ପ୍ରତ୍ୟେକ ପଦକ୍ଷେପ ଦେଖନ୍ତି ଓ ଆଗକୁ କ\'ଣ କରିବାକୁ ହେବ ମାର୍ଗଦର୍ଶନ ଦିଅନ୍ତି।') +
      '<div class="top-line"></div>' +
      person(L('Purohit Advisor', 'ପୁରୋହିତ ପରାମର୍ଶଦାତା'), 'Pt. Gatikrushna Mishra', 'ପଣ୍ଡିତ ଗତିକୃଷ୍ଣ ମିଶ୍ର',
        'Gives the puja lists and guidance on rituals, advises what the app should have and how it should change, and connects us with the purohit community.',
        'ପୂଜା ତାଲିକା ଓ ବିଧି ବିଷୟରେ ପରାମର୍ଶ ଦିଅନ୍ତି, ଆପରେ କ\'ଣ ରହିବା ଉଚିତ ଓ କ\'ଣ ପରିବର୍ତ୍ତନ ହେବ ସେ ବିଷୟରେ ମାର୍ଗଦର୍ଶନ କରନ୍ତି, ଏବଂ ପୁରୋହିତ ସମାଜ ସହ ଯୋଗାଯୋଗ କରାନ୍ତି।') +
      '</section>' +
      '<section class="card about-seva"><p class="mt0">' + L('With the blessings of Maa Dakhinakali, Niranjanpur.', 'ନିରଞ୍ଜନପୁର ମା\' ଦକ୍ଷିଣାକାଳୀଙ୍କ ଆଶୀର୍ବାଦରେ।') + '</p>' +
      '<p class="small muted">' + L('All earnings from this app go to seva: worship, care of animals and plants, and help for people in need.', 'ଏହି ଆପର ସମସ୍ତ ଆୟ ସେବାରେ ଲାଗେ: ପୂଜା, ଜୀବଜନ୍ତୁ ଓ ଗଛଲତାର ଯତ୍ନ, ଏବଂ ଅସହାୟଙ୍କ ସହାୟତା।') + '</p>' +
      '<p class="small muted mb0">v' + esc(PS_CONFIG.version) + ' · © 2026 OMJMDKS · ' + L('All rights reserved. Copying or changing this app is not allowed. The only genuine link is', 'ସର୍ବସ୍ୱତ୍ୱ ସଂରକ୍ଷିତ। ଏହି ଆପ୍ କପି କିମ୍ବା ବଦଳାଇବା ମନା। ଏକମାତ୍ର ଅସଲି ଲିଙ୍କ') + ' ' + esc(PS_CONFIG.publicUrl || appBase()) + '</p>' +
      '<p class="small muted mb0">🛡 ' + L('Rakshya Kavach: lists and updates from OMJMDKS are digitally signed; changed or fake files are rejected.', 'ରକ୍ଷା କବଚ: OMJMDKS ର ତାଲିକା ଓ ଅପଡେଟ୍ ଡିଜିଟାଲ ଦସ୍ତଖତ ଯୁକ୍ତ; ବଦଳା କିମ୍ବା ନକଲି ଫାଇଲ ଗ୍ରହଣ ହୁଏ ନାହିଁ।') + '</p></section>';
  }

  // ---------- Visiting card sheets for printing (A4: 10 cards, A3: 21 cards, with cutting lines) ----------
  const SHEETS = {
    A4: { w: 210, h: 297, cols: 2, rows: 5, n: 10, dpi: 300, pt: [595, 842] },
    A3: { w: 297, h: 420, cols: 3, rows: 7, n: 21, dpi: 250, pt: [842, 1191] }
  };
  const vcSheet = () => (ui.vcSheet === 'A3' ? 'A3' : 'A4');
  async function cardSheet(k) {
    const S = SHEETS[k], mm = S.dpi / 25.4;
    const card = document.createElement('canvas'); card.width = 1050; card.height = 600;
    await PS_CARDS.visitingCard(card, profile());
    const cv = document.createElement('canvas');
    cv.width = Math.round(S.w * mm); cv.height = Math.round(S.h * mm);
    const c = cv.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
    const cw = 89 * mm, ch = 51 * mm, gap = 4 * mm;
    const gw = S.cols * cw + (S.cols - 1) * gap, gh = S.rows * ch + (S.rows - 1) * gap;
    const x0 = (cv.width - gw) / 2, y0 = (cv.height - gh) / 2;
    c.imageSmoothingQuality = 'high';
    for (let r = 0; r < S.rows; r++) for (let q = 0; q < S.cols; q++) c.drawImage(card, x0 + q * (cw + gap), y0 + r * (ch + gap), cw, ch);
    // cutting lines: thin grey lines in the margins, in line with every card edge
    c.strokeStyle = '#9a9a9a'; c.lineWidth = Math.max(1, 0.15 * mm);
    const mark = 4 * mm, off = 1.5 * mm;
    const xs = [], ys = [];
    for (let q = 0; q < S.cols; q++) xs.push(x0 + q * (cw + gap), x0 + q * (cw + gap) + cw);
    for (let r = 0; r < S.rows; r++) ys.push(y0 + r * (ch + gap), y0 + r * (ch + gap) + ch);
    c.beginPath();
    xs.forEach((x) => { c.moveTo(x, y0 - off - mark); c.lineTo(x, y0 - off); c.moveTo(x, y0 + gh + off); c.lineTo(x, y0 + gh + off + mark); });
    ys.forEach((y) => { c.moveTo(x0 - off - mark, y); c.lineTo(x0 - off, y); c.moveTo(x0 + gw + off, y); c.lineTo(x0 + gw + off + mark, y); });
    c.stroke();
    return cv;
  }

  // ---------- Visiting card ----------
  function cardScreen() {
    const p = profile();
    afterRender.push(() => { const cv = $('#vcard'); if (cv) PS_CARDS.visitingCard(cv, p); });
    const missing = !p.nameEn || !p.phone || !p.photo;
    return '<div class="page-head"><a class="icon-btn" aria-label="Back" href="#/profile">' + icon('back', 22) + '</a><h1 class="grow">' + L('Visiting card', 'ଭିଜିଟିଂ କାର୍ଡ') + '</h1></div>' +
      (missing ? '<a class="banner warm" href="#/profile">' + icon('user', 18) + '<span>' + L('Add your name, mobile and photo in Profile to complete the card.', 'ପ୍ରୋଫାଇଲରେ ନାମ, ମୋବାଇଲ ଓ ଫଟୋ ଦିଅନ୍ତୁ।') + '</span></a>' : '') +
      '<div class="vcard-wrap"><canvas id="vcard" width="1050" height="600" role="img" aria-label="Visiting card preview"></canvas></div>' +
      '<p class="small muted center">' + L('Standard size 3.5 × 2 inch, 300 dpi — ready for a print shop.', '୩.୫ × ୨ ଇଞ୍ଚ — ପ୍ରିଣ୍ଟ ଦୋକାନ ପାଇଁ ପ୍ରସ୍ତୁତ।') + '</p>' +
      '<div><button class="btn primary" style="width:100%" ' + btnAttr(async () => { await PS_CARDS.shareOrDownload($('#vcard'), 'visiting-card.png', (p.nameEn || '') + ' ' + (p.phone || '')); }) + '>' + icon('chat', 18) + L('Send / save', 'ପଠାନ୍ତୁ') + '</button>' +
      '</div>' +
      '<section class="card"><h2 class="mt0">' + L('Print a sheet of cards', 'କାର୍ଡ ସିଟ୍ ପ୍ରିଣ୍ଟ') + '</h2>' +
      '<p class="small muted mt0">' + L('Exact card size (89 × 51 mm) with cutting lines. Take the PDF to a print shop, or print yourself at 100% scale.', 'ସଠିକ ମାପ (୮୯ × ୫୧ ମିମି), କାଟିବା ଗାର ସହ। ପିଡିଏଫ ପ୍ରିଣ୍ଟ ଦୋକାନକୁ ନିଅନ୍ତୁ, କିମ୍ବା ୧୦୦% ମାପରେ ପ୍ରିଣ୍ଟ କରନ୍ତୁ।') + '</p>' +
      '<div class="chips">' + ['A4', 'A3'].map((k) => '<button class="chip ' + (vcSheet() === k ? 'on' : '') + '" ' + btnAttr(() => { ui.vcSheet = k; render(); }) + '>' + k + ' · ' + L(SHEETS[k].n + ' cards', odNum(SHEETS[k].n) + 'ଟି କାର୍ଡ') + '</button>').join('') + '</div>' +
      '<div class="two"><button class="btn ghost" ' + btnAttr(async () => {
        const sheet = await cardSheet(vcSheet());
        const k = vcSheet(), S = SHEETS[k];
        const w = window.open('', '_blank');
        if (!w) return alert(T('Allow pop-ups to print.', 'ପ୍ରିଣ୍ଟ ପାଇଁ ପପ୍-ଅପ୍ ଅନୁମତି ଦିଅନ୍ତୁ।'));
        w.document.write('<!doctype html><title>Visiting cards ' + k + '</title><style>@page{size:' + k + ' portrait;margin:0}html,body{margin:0;padding:0}img{display:block;width:' + S.w + 'mm;height:' + S.h + 'mm}</style><img src="' + sheet.toDataURL('image/jpeg', 0.95) + '">');
        w.document.close();
        setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 700);
      }) + '>' + icon('print', 18) + L('Print', 'ପ୍ରିଣ୍ଟ') + ' ' + vcSheet() + '</button>' +
      '<button class="btn primary" ' + btnAttr(async () => {
        toast(T('Preparing…', 'ପ୍ରସ୍ତୁତ ହେଉଛି…'));
        const k = vcSheet(), sheet = await cardSheet(k);
        const blob = await PS_DOCS.toPdf([sheet], SHEETS[k].pt);
        await PS_DOCS.shareFile(blob, 'visiting-cards-' + k + '.pdf', (p.nameEn || '') + ' — visiting cards ' + k);
      }) + '>' + icon('file', 18) + L('PDF for print shop', 'ପ୍ରିଣ୍ଟ ଦୋକାନ ପାଇଁ ପିଡିଏଫ') + '</button></div>' +
      '<p class="small muted mt0">' + L('In the print window choose paper size ' + vcSheet() + ' and scale 100% (not "fit to page").', 'ପ୍ରିଣ୍ଟ ୱିଣ୍ଡୋରେ କାଗଜ ' + vcSheet() + ' ଓ ମାପ ୧୦୦% ବାଛନ୍ତୁ ("fit to page" ନୁହେଁ)।') + '</p></section>' +
      '<a class="link center-block" href="#/profile">' + L('Edit details in Profile', 'ପ୍ରୋଫାଇଲରେ ବଦଳାନ୍ତୁ') + '</a>';
  }

  // ---------- Activation ----------
  function activate() {
    const p = profile();
    const reasonText = {
      format: ['This does not look like a license key. Copy the full key.', 'ଏହା ଠିକ୍ ଲାଇସେନ୍ସ କି ନୁହେଁ।'],
      signature: ['This key is not valid.', 'ଏହି କି ଭୁଲ୍।'],
      phone: ['This key was made for a different mobile number.', 'ଏହି କି ଅନ୍ୟ ମୋବାଇଲ ନମ୍ବର ପାଇଁ।'],
      expired: ['This key has expired. Ask for a renewal.', 'ଏହି କି ର ସମୟ ଶେଷ।'],
      insecure: ['Open the app from its https:// address to activate.', 'https:// ଠିକଣାରୁ ଖୋଲନ୍ତୁ।'],
      nopubkey: ['App setup incomplete: public key missing.', 'ଆପ୍ ସେଟଅପ୍ ଅସମ୍ପୂର୍ଣ୍ଣ।']
    };
    const run = act(async () => {
      const phone = $('#a-phone').value, key = $('#a-key').value;
      const msg = $('#a-msg');
      const phProb = mobileProblem(phone);
      if (phProb) { msg.className = 'msg bad'; msg.innerHTML = L(phProb[0], phProb[1]); return; }
      msg.className = 'msg'; msg.textContent = '…';
      const r = await PS_LICENSE.activate(key, phone);
      if (r.valid) {
        p.phone = PS_LICENSE.normalizePhone(phone); S.save();
        if (window.PSX_HOOKS && PSX_HOOKS.onActivate) PSX_HOOKS.onActivate();
        pendingKey = '';
        lic = await PS_LICENSE.status();
        toast(T('License activated. Thank you!', 'ଲାଇସେନ୍ସ ସକ୍ରିୟ ହେଲା। ଧନ୍ୟବାଦ!'));
        history.replaceState(null, '', location.pathname + '#/home');
        render();
      } else {
        const t = reasonText[r.reason] || reasonText.signature;
        msg.className = 'msg bad'; msg.innerHTML = L(t[0], t[1]);
      }
    });
    const sellerMsg = 'Namaskar, I want a ' + PS_CONFIG.appNameEn + ' license (Basic / Pro, months: ___). My name: ' + (p.nameEn || '') + '. My mobile number: ' + (p.phone || '') + (p.referredBy ? '. Referred by: ' + p.referredBy : '');
    const head = lic.mode === 'licensed'
      ? '<div class="lic ok">' + icon('key', 18) + '<div><b>' + L('Already licensed', 'ଲାଇସେନ୍ସ ସକ୍ରିୟ ଅଛି') + ' · ' + L(PS_LICENSE.planName(lic.license.plan)[0], PS_LICENSE.planName(lic.license.plan)[1]) + '</b><div class="small">#' + lic.license.serial + (lic.license.expires ? ' · ' + L('valid till', 'ପର୍ଯ୍ୟନ୍ତ') + ' ' + esc(lic.license.expires.toISOString().slice(0, 10)) : ' · ' + L('lifetime', 'ଆଜୀବନ')) + '</div></div></div>'
      : lic.mode === 'trial'
        ? '<div class="lic">' + icon('key', 18) + '<div><b>' + L('Free trial', 'ମାଗଣା ପରୀକ୍ଷା') + ': ' + lic.trial.daysLeft + ' ' + L('of', 'ରୁ') + ' ' + lic.trial.total + ' ' + L('days left', 'ଦିନ ବାକି') + '</b><div class="small">' + L('All features work during the trial.', 'ପରୀକ୍ଷା ସମୟରେ ସବୁ ସୁବିଧା ଅଛି।') + '</div></div></div>'
        : '<div class="lic bad">' + icon('key', 18) + '<div><b>' + (lic.blocked ? L('This license has been stopped by OMJMDKS', 'ଏହି ଲାଇସେନ୍ସ OMJMDKS ଦ୍ୱାରା ବନ୍ଦ କରାଯାଇଛି') : lic.licenseExpired ? L('Your license has expired', 'ଲାଇସେନ୍ସ ସମୟ ଶେଷ') : L('Your free trial has ended', 'ମାଗଣା ପରୀକ୍ଷା ଶେଷ ହେଲା')) + '</b><div class="small">' + (lic.blocked ? L('Please contact OMJMDKS on WhatsApp. Your bookings are safe — you can still make a backup (Profile → Backup).', 'ଦୟାକରି ହ୍ୱାଟସଆପରେ OMJMDKS ସହ ଯୋଗାଯୋଗ କରନ୍ତୁ। ଆପଣଙ୍କ ବୁକିଂ ସୁରକ୍ଷିତ — ବ୍ୟାକଅପ୍ କରିପାରିବେ (ପ୍ରୋଫାଇଲ → ବ୍ୟାକଅପ୍)।') : L('Enter a license key to keep using the app. Your bookings are safe.', 'ଲାଇସେନ୍ସ କି ଦିଅନ୍ତୁ। ଆପଣଙ୍କ ବୁକିଂ ସୁରକ୍ଷିତ।')) + '</div></div></div>';
    return '<div class="page-head"><h1>' + L('License', 'ଲାଇସେନ୍ସ') + '</h1></div>' + head +
      '<form class="card form">' +
      field(L('Your mobile number', 'ଆପଣଙ୍କ ମୋବାଇଲ ନମ୍ବର'), '<input id="a-phone" type="tel" inputmode="tel" placeholder="98xxxxxxxx" value="' + esc(p.phone) + '">') +
      field(L('License key', 'ଲାଇସେନ୍ସ କି'), '<textarea id="a-key" rows="4" spellcheck="false" autocomplete="off" placeholder="PS1-…" ' + (pendingKey ? '' : 'data-autofocus') + '>' + esc(pendingKey ? 'PS1-' + pendingKey : '') + '</textarea>') +
      '<div id="a-msg" class="msg" role="status"></div>' +
      '<p class="small muted">' + L('By activating you accept the', 'ସକ୍ରିୟ କଲେ ଆପଣ') + ' <a class="link" href="#/terms">' + L('Terms of use', 'ବ୍ୟବହାର ନିୟମ') + '</a>' + L('.', ' ସ୍ୱୀକାର କରୁଛନ୍ତି।') + '</p>' +
      '<button type="button" class="btn primary full" data-act="' + run + '">' + icon('key', 18) + L('Activate', 'ସକ୍ରିୟ କରନ୍ତୁ') + '</button></form>' +
      '<section class="card"><h2 class="mt0">' + L('Get a license', 'ଲାଇସେନ୍ସ ନିଅନ୍ତୁ') + '</h2><p class="small">' + esc(PS_CONFIG.priceText) + ' · ' + esc(PS_CONFIG.sellerName) + '</p>' +
      '<p class="small muted">' + L('The key is made for your mobile number, so send the number you use here.', 'କି ଆପଣଙ୍କ ମୋବାଇଲ ନମ୍ବର ପାଇଁ ତିଆରି ହୁଏ।') + '</p>' +
      '<a class="btn whatsapp full" target="_blank" rel="noopener" href="https://wa.me/' + esc(PS_CONFIG.sellerWhatsApp) + '?text=' + encodeURIComponent(sellerMsg) + '">' + icon('chat', 18) + L('Ask for license on WhatsApp', 'ହ୍ୱାଟସଆପରେ ମାଗନ୍ତୁ') + '</a></section>' +
      (lic.mode === 'licensed' ? '<button class="link center-block" ' + btnAttr(async () => { if (confirm(T('Remove license from this phone?', 'ଲାଇସେନ୍ସ ହଟାଇବେ?'))) { PS_LICENSE.removeLicense(); lic = await PS_LICENSE.status(); render(); } }) + '>' + L('Remove license from this phone', 'ଲାଇସେନ୍ସ ହଟାନ୍ତୁ') + '</button>' : '');
  }

  // ---------- Updates ----------
  const verNum = (v) => String(v || '0').split('.').map((n) => parseInt(n, 10) || 0).reduce((a, n) => a * 1000 + n, 0);
  async function checkUpdate(manual) {
    if (upd.checking) return;
    const before = upd.available;
    upd.checking = true; if (manual) render();
    try {
      const res = await fetch('js/config.js?check=' + Date.now(), { cache: 'no-store' });
      const txt = await res.text();
      const m = txt.match(/version:\s*'([0-9.]+)'/);
      const remote = m ? m[1] : '';
      upd.available = remote && verNum(remote) > verNum(PS_CONFIG.version) ? remote : '';
      if (manual && !upd.available) toast(T('You have the latest version', 'ଆପଣଙ୍କ ପାଖରେ ନୂଆ ସଂସ୍କରଣ ଅଛି'));
    } catch (e) {
      if (manual) toast(T('No internet — try again later', 'ଇଣ୍ଟରନେଟ୍ ନାହିଁ'));
    }
    upd.checking = false;
    // Redraw only when something changed, so a half-filled form is never wiped.
    if (manual || upd.available !== before) render();
  }
  const APP_FILES = ['js/extra.js', 'index.html', 'client.html', 'list.html', 'js/view.js', 'js/speak.js', 'manifest.webmanifest', 'sw.js', 'css/app.css',
    'js/config.js', 'js/license-public-key.js', 'js/common.js', 'js/lists.js', 'js/data.js', 'js/content.js', 'js/qr.js', 'js/cards.js',
    'js/panji.js', 'js/store.js', 'js/license.js', 'js/docs.js', 'js/lock.js', 'js/app.js', 'js/more.js', 'js/money.js', 'js/greet.js'];
  async function applyUpdate() {
    toast(T('Updating…', 'ଅପଡେଟ୍ ହେଉଛି…'));
    try { sessionStorage.setItem('ps.updateTo', upd.available || ''); } catch (e) {}
    try {
      // Download every app file fresh, skipping the phone's saved copies.
      await Promise.all(APP_FILES.map((f) => fetch(f, { cache: 'reload' }).catch(() => {})));
      await Promise.all(APP_FILES.filter((f) => /\.(js|css)$/.test(f)).map((f) => fetch(f + '?v=' + upd.available, { cache: 'reload' }).catch(() => {})));
      if (window.caches) { const keys = await caches.keys(); await Promise.all(keys.map((k) => caches.delete(k))); }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister().catch(() => {})));
      }
    } catch (e) {}
    const u = location.href.replace(/[?#].*$/, '');
    location.replace(u + '?v=' + Date.now() + '#/home');
  }
  function checkUpdateResult() {
    try {
      const want = sessionStorage.getItem('ps.updateTo'); sessionStorage.removeItem('ps.updateTo');
      if (want && verNum(PS_CONFIG.version) < verNum(want)) setTimeout(() => toast(T('Update is still arriving. Please try again in a few minutes.', 'ଅପଡେଟ୍ ଆସୁଛି। କିଛି ମିନିଟ ପରେ ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।')), 800);
    } catch (e) {}
  }
  function noteVersion() {
    try {
      const last = localStorage.getItem('ps.appVersion');
      if (last && last !== PS_CONFIG.version) upd.whatsNew = true;
      localStorage.setItem('ps.appVersion', PS_CONFIG.version);
    } catch (e) {}
  }

  // ---------- misc ----------
  function toast(text) {
    const t = $('#toast'); t.textContent = text; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200);
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (el && actions[el.dataset.act]) { e.preventDefault(); actions[el.dataset.act](e); }
  });
  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-ch]');
    if (el && actions[el.dataset.ch]) actions[el.dataset.ch](e);
  });
  window.addEventListener('hashchange', render);

  // 🔊 icon: tap to hear the list, tap again to stop (stops by itself when the list is closed)
  function speakBtn(items, tpl, lang) {
    if (!window.PS_SPEAK || !PS_SPEAK.supported) return '';
    const t = D.TEMPLATES[tpl] || { en: '', od: '' };
    const on = PS_SPEAK.isOn();
    return '<button class="icon-btn spk-btn' + (on ? ' live' : '') + '" aria-pressed="' + on + '" aria-label="' + esc(T('Listen to the list', 'ତାଲିକା ଶୁଣନ୍ତୁ')) + '" title="' + esc(T('Listen', 'ଶୁଣନ୍ତୁ')) + '" ' + btnAttr(() => {
      const r = PS_SPEAK.toggle(items, { en: t.en, od: t.od }, lang || (PS.getLang() === 'en' ? 'en' : 'or'));
      if (r === 'english') toast(T('No Odia voice on this phone — reading in English.', 'ଓଡ଼ିଆ ସ୍ୱର ନାହିଁ — ଇଂରାଜୀରେ ପଢ଼ୁଛି।'));
    }) + '>' + icon('speaker', 22) + '</button>';
  }
  if (window.PS_SPEAK) PS_SPEAK.onChange((on) => document.querySelectorAll('.spk-btn').forEach((b) => { b.classList.toggle('live', on); b.setAttribute('aria-pressed', on); }));

  // Shared helpers for the other screens (js/more.js)
  window.PSA = { maskedPhone, $, icon, act, btnAttr, field, toast, render: () => render(), go, todayIso, profile, priestName, tplName, tplIds, listFor, myDefaults,
    families, familyByPhone, saveFamily, speakBtn, cleanMobile, mobileProblem, familyOf, appBase, afterRender, ui, getLic: () => lic, verNum, bookingRow, tplState };

  async function start() {
    S.load();
    migrateFamilies();
    noteVersion();
    if (location.search.includes('v=')) history.replaceState(null, '', location.pathname + location.hash);
    lic = await PS_LICENSE.status();
    if (!location.hash) location.replace('#/home');
    render();
    if (window.PS_LOCK) PS_LOCK.start(() => { if (window.PSX_HOOKS && PSX_HOOKS.afterGate) PSX_HOOKS.afterGate(); });
    // Re-check the trial once an hour while the app stays open.
    setInterval(async () => { const before = lic.mode; lic = await PS_LICENSE.status(); if (lic.mode !== before) render(); }, 3600000);
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
    checkUpdateResult();
    // Look for a newer version on GitHub now, every 6 hours, and when the app is reopened.
    if (navigator.onLine !== false) setTimeout(() => checkUpdate(false), 3000);
    setInterval(() => checkUpdate(false), 6 * 3600000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { checkUpdate(false); if (window.PS_CONTENT) PS_CONTENT.refresh(); } });
    // Rakshya Kavach: signed lists and blocked-license list from OMJMDKS.
    if (window.PS_CONTENT) {
      PS_CONTENT.onChange(async (what) => {
        const before = lic.mode + (lic.blocked ? 'b' : '');
        lic = await PS_LICENSE.status();
        const quiet = /^#\/(home|lists)?$/.test(location.hash || '#/');
        if (what.includes('content')) toast(T('Puja lists updated by OMJMDKS', 'OMJMDKS ପୂଜା ତାଲିକା ଅପଡେଟ୍ କଲେ'));
        if (quiet || before !== lic.mode + (lic.blocked ? 'b' : '')) render();
      });
      if (navigator.onLine !== false) setTimeout(() => PS_CONTENT.refresh(), 1500);
    }
  }
  start();
})();
