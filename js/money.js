// v1.4: Dakshina & accounts, estimates / bills / receipts, Barshika & Shraddha reminders.
(function () {
  const A = window.PSA, S = PS_STORE, D = PS_DATA;
  const { esc, L, T, fmtDate, odNum } = PS;
  const { $, icon, act, btnAttr, field, toast, go } = A;
  const render = () => A.render();
  const X = window.PSX = window.PSX || {};
  const H = window.PSX_HOOKS = window.PSX_HOOKS || {};
  const head = (href, en, od, sub) => '<div class="page-head"><a class="icon-btn" aria-label="Back" href="' + href + '">' + icon('back', 22) + '</a><div class="grow"><h1>' + L(en, od) + '</h1>' + (sub ? '<div class="small muted">' + sub + '</div>' : '') + '</div></div>';
  const rs = (n) => '₹ ' + (Math.round(Number(n) || 0)).toLocaleString('en-IN');
  const money = () => { const d = S.get(); d.money = d.money || []; return d.money; };
  const bills = () => { const d = S.get(); d.bills = d.bills || []; return d.bills; };
  const settings = () => { const d = S.get(); d.settings = d.settings || {}; return d.settings; };
  const MODES = [['cash', 'Cash', 'ନଗଦ'], ['upi', 'UPI', 'UPI'], ['neft', 'NEFT / bank', 'ବ୍ୟାଙ୍କ'], ['cheque', 'Cheque', 'ଚେକ୍'], ['other', 'Other', 'ଅନ୍ୟ']];
  const EXP_CATS = [['samagri', 'Samagri purchase', 'ସାମଗ୍ରୀ କିଣା'], ['travel', 'Travel', 'ଯାତାୟାତ'], ['helper', 'Helper / assistant', 'ସହାୟକ'], ['books', 'Books & items', 'ବହି ଓ ସାମଗ୍ରୀ'], ['phone', 'Phone & internet', 'ଫୋନ ଓ ଇଣ୍ଟରନେଟ'], ['seva', 'Seva / donation', 'ସେବା / ଦାନ'], ['home', 'Household', 'ଘର ଖର୍ଚ୍ଚ'], ['other', 'Other', 'ଅନ୍ୟ']];
  const INC_CATS = [['dakshina', 'Dakshina', 'ଦକ୍ଷିଣା'], ['pranami', 'Pranami / gift', 'ପ୍ରଣାମୀ'], ['other', 'Other income', 'ଅନ୍ୟ ଆୟ']];
  const lbl = (arr, k) => { const r = arr.find((x) => x[0] === k) || arr[arr.length - 1]; return L(r[1], r[2]); };
  const can = (f) => PS_LICENSE.can(A.getLic(), f);
  const proOnly = (backHref, en, od) => head(backHref, en, od) + '<section class="card center"><h2 class="mt0">' + L('Available in Pro', 'ପ୍ରୋ ରେ ଉପଲବ୍ଧ') + '</h2><p class="small muted">' + L('Your Basic license covers bookings, lists, sharing and Panji. Upgrade to Pro for accounts, bills and reminders.', 'ବେସିକ୍ ରେ ବୁକିଂ, ତାଲିକା ଓ ପାଞ୍ଜି ଅଛି। ହିସାବ, ବିଲ୍ ଓ ସ୍ମରଣ ପାଇଁ ପ୍ରୋ ନିଅନ୍ତୁ।') + '</p><a class="btn primary full" href="#/activate">' + L('Upgrade', 'ଅପଗ୍ରେଡ୍') + '</a></section>';

  // Old "paid" bookings become dakshina entries once, so the accounts start complete.
  (function migrate() {
    const d = S.get(); if (d.moneyV) return;
    d.bookings.forEach((b) => { if (b.paid && Number(b.fee) > 0) money().push({ id: S.newId(), type: 'in', cat: 'dakshina', date: b.date || A.todayIso(), amount: Number(b.fee), mode: 'other', bookingId: b.id, familyId: b.familyId, note: 'from booking (before v1.4)' }); });
    d.moneyV = 1; S.save();
  })();
  const paidFor = (b) => money().filter((m) => m.type === 'in' && m.bookingId === b.id).reduce((s, m) => s + Number(m.amount), 0);
  const dueOf = (b) => Math.max(0, (Number(b.fee) || 0) - paidFor(b));
  function syncPaid(b) { const f = Number(b.fee) || 0; b.paid = f > 0 && paidFor(b) >= f; S.upsertBooking(b); }

  // ---------- money entry form (used by booking + accounts) ----------
  function entryForm(type, preset, onDone) {
    const id = 'mf';
    const save = act(() => {
      const f = $('#' + id); if (!f.reportValidity()) return;
      const fd = new FormData(f);
      const e = Object.assign({ id: S.newId() }, preset || {}, { type, date: fd.get('date'), amount: Number(fd.get('amount')), mode: fd.get('mode'), cat: fd.get('cat'), note: fd.get('note').trim() });
      if (!(e.amount > 0)) { toast(T('Enter the amount', 'ଟଙ୍କା ଦିଅନ୍ତୁ')); return; }
      money().push(e); S.save();
      if (e.bookingId) { const b = S.get().bookings.find((x) => x.id === e.bookingId); if (b) syncPaid(b); }
      toast(T('Saved', 'ସେଭ୍ ହେଲା')); A.ui.moneyForm = null; onDone ? onDone(e) : render();
    });
    const cats = type === 'in' ? INC_CATS : EXP_CATS;
    return '<form id="' + id + '" class="card form" onsubmit="return false"><h2 class="mt0">' + (type === 'in' ? L('Money received', 'ଟଙ୍କା ମିଳିଲା') : L('Expense', 'ଖର୍ଚ୍ଚ')) + '</h2>' +
      '<div class="two">' + field(L('Amount ₹', 'ଟଙ୍କା ₹'), '<input name="amount" type="number" min="1" inputmode="numeric" required value="' + esc((preset && preset.amount) || '') + '" data-autofocus>') +
      field(L('Date', 'ତାରିଖ'), '<input name="date" type="date" required value="' + esc((preset && preset.date) || A.todayIso()) + '">') + '</div>' +
      '<div class="field"><span>' + L('Paid by', 'କିପରି') + '</span><div class="chips wrap">' + MODES.map(([k, en, od], i) => '<label class="chip-radio"><input type="radio" name="mode" value="' + k + '"' + (i === 0 ? ' checked' : '') + '><span>' + L(en, od) + '</span></label>').join('') + '</div></div>' +
      field(L('Category', 'ପ୍ରକାର'), '<select name="cat">' + cats.map(([k, en, od]) => '<option value="' + k + '">' + esc(T(en, od)) + '</option>').join('') + '</select>') +
      field(L('Note (optional)', 'ଟିପ୍ପଣୀ'), '<input name="note" value="' + esc((preset && preset.note) || '') + '">') +
      '<div class="two"><button type="button" class="btn primary" data-act="' + save + '">' + L('Save', 'ସେଭ୍') + '</button><button type="button" class="btn ghost" ' + btnAttr(() => { A.ui.moneyForm = null; render(); }) + '>' + L('Cancel', 'ବାତିଲ୍') + '</button></div></form>';
  }

  // ---------- Booking: payments + bill buttons ----------
  H.bookingMoney = function (b) {
    const fee = Number(b.fee) || 0, paid = paidFor(b), due = Math.max(0, fee - paid);
    const pays = money().filter((m) => m.type === 'in' && m.bookingId === b.id);
    const billsOn = settings().bills !== false;
    if (A.ui.moneyForm === 'b:' + b.id) return entryForm('in', { bookingId: b.id, familyId: b.familyId, amount: due || '', cat: 'dakshina' });
    return '<section class="card"><div class="row-between"><div><div class="small muted">' + L('Dakshina', 'ଦକ୍ଷିଣା') + '</div><b>' + rs(paid) + '</b> ' + L('received', 'ମିଳିଲା') + (fee ? ' · ' + (due ? '<span class="bad-txt">' + rs(due) + ' ' + L('due', 'ବାକି') + '</span>' : '<span class="ok-txt">' + L('fully paid', 'ପୂରା') + '</span>') : '') + '</div>' +
      (can('accounts') ? '<button class="btn primary small-btn" ' + btnAttr(() => { A.ui.moneyForm = 'b:' + b.id; render(); }) + '>+ ' + L('Payment', 'ପେମେଣ୍ଟ') + '</button>' : '') + '</div>' +
      (pays.length ? '<div class="pay-list">' + pays.map((m) => '<div class="row-between small"><span>' + esc(fmtDate(m.date)) + ' · ' + lbl(MODES, m.mode) + '</span><b>' + rs(m.amount) + '</b>' + (billsOn && can('bills') ? '<button class="link" ' + btnAttr(() => newBill('receipt', b, m)) + '>' + L('Receipt', 'ରସିଦ') + '</button>' : '') + '</div>').join('') + '</div>' : '') +
      (billsOn && can('bills') ? '<div class="two gap-top"><button class="btn ghost" ' + btnAttr(() => newBill('estimate', b)) + '>' + icon('file', 16) + L('Estimate', 'ଆକଳନ') + '</button><button class="btn ghost" ' + btnAttr(() => newBill('bill', b)) + '>' + icon('file', 16) + L('Bill', 'ବିଲ୍') + '</button></div>' : '') +
      '</section>';
  };

  // ---------- Accounts ----------
  const VIEWS = [['day', 'Day', 'ଦିନ'], ['month', 'Month', 'ମାସ'], ['year', 'Year', 'ବର୍ଷ']];
  function periodOf(view, anchor) {
    if (view === 'day') return [anchor, anchor];
    if (view === 'month') { const m = anchor.slice(0, 7); return [m + '-01', m + '-31']; }
    const y = anchor.slice(0, 4); return [y + '-01-01', y + '-12-31'];
  }
  function shiftAnchor(view, anchor, d) {
    const [y, m, dd] = anchor.split('-').map(Number);
    const dt = view === 'day' ? new Date(Date.UTC(y, m - 1, dd + d)) : view === 'month' ? new Date(Date.UTC(y, m - 1 + d, 1)) : new Date(Date.UTC(y + d, 0, 1));
    return dt.toISOString().slice(0, 10);
  }
  const periodLabel = (view, a) => view === 'day' ? fmtDate(a) : view === 'month' ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(a.slice(5, 7)) - 1] + ' ' + a.slice(0, 4) : a.slice(0, 4);
  X.accounts = function () {
    if (!can('accounts')) return proOnly('#/home', 'Dakshina & accounts', 'ଦକ୍ଷିଣା ଓ ହିସାବ');
    const ui = A.ui; ui.accView = ui.accView || 'month'; ui.accAnchor = ui.accAnchor || A.todayIso(); ui.accTab = ui.accTab || 'all';
    if (ui.moneyForm === 'acc:in' || ui.moneyForm === 'acc:out') return head('#/accounts', 'Accounts', 'ହିସାବ') + entryForm(ui.moneyForm.slice(4));
    const [from, to] = periodOf(ui.accView, ui.accAnchor);
    const list = money().filter((m) => m.date >= from && m.date <= to).sort((a, b) => b.date.localeCompare(a.date));
    const inc = list.filter((m) => m.type === 'in'), exp = list.filter((m) => m.type === 'out');
    const sum = (a) => a.reduce((s, m) => s + Number(m.amount), 0);
    const byMode = MODES.map(([k, en, od]) => [L(en, od), sum(inc.filter((m) => m.mode === k))]).filter((x) => x[1]);
    const dues = S.get().bookings.filter((b) => b.status === 'done' && dueOf(b) > 0);
    const shown = ui.accTab === 'in' ? inc : ui.accTab === 'out' ? exp : list;
    const famName = (m) => { const b = m.bookingId && S.get().bookings.find((x) => x.id === m.bookingId); return b ? A.tplName(b.tpl) + ' · ' + esc(b.host) : ''; };
    return head('#/home', 'Dakshina & accounts', 'ଦକ୍ଷିଣା ଓ ହିସାବ') +
      '<div class="chips">' + VIEWS.map(([k, en, od]) => '<button class="chip ' + (ui.accView === k ? 'on' : '') + '" ' + btnAttr(() => { ui.accView = k; render(); }) + '>' + L(en, od) + '</button>').join('') + '</div>' +
      '<div class="row-between period"><button class="icon-btn round" aria-label="Previous" ' + btnAttr(() => { ui.accAnchor = shiftAnchor(ui.accView, ui.accAnchor, -1); render(); }) + '>' + icon('back', 18) + '</button><b>' + esc(periodLabel(ui.accView, ui.accAnchor)) + '</b><button class="icon-btn round flip" aria-label="Next" ' + btnAttr(() => { ui.accAnchor = shiftAnchor(ui.accView, ui.accAnchor, 1); render(); }) + '>' + icon('back', 18) + '</button></div>' +
      '<section class="card"><div class="grid3 acc-sum"><div><div class="label">' + L('Income', 'ଆୟ') + '</div><div class="big ok-txt">' + rs(sum(inc)) + '</div></div><div><div class="label">' + L('Expense', 'ଖର୍ଚ୍ଚ') + '</div><div class="big bad-txt">' + rs(sum(exp)) + '</div></div><div><div class="label">' + L('Balance', 'ବଳକା') + '</div><div class="big">' + rs(sum(inc) - sum(exp)) + '</div></div></div>' +
      (byMode.length ? '<div class="small muted top-line">' + byMode.map(([k, v]) => k + ' ' + rs(v)).join(' · ') + '</div>' : '') + '</section>' +
      '<div class="two"><button class="btn primary" ' + btnAttr(() => { ui.moneyForm = 'acc:in'; render(); }) + '>+ ' + L('Income', 'ଆୟ') + '</button><button class="btn ghost" ' + btnAttr(() => { ui.moneyForm = 'acc:out'; render(); }) + '>− ' + L('Expense', 'ଖର୍ଚ୍ଚ') + '</button></div>' +
      (dues.length ? '<section class="card"><h2 class="mt0">' + L('Dakshina due', 'ବାକି ଦକ୍ଷିଣା') + ' · ' + rs(dues.reduce((s, b) => s + dueOf(b), 0)) + '</h2>' + dues.map((b) => '<a class="row-between due-row" href="#/booking/' + encodeURIComponent(b.id) + '"><span>' + esc(b.host) + ' · ' + A.tplName(b.tpl) + '<br><span class="small muted">' + esc(fmtDate(b.date)) + '</span></span><b class="bad-txt">' + rs(dueOf(b)) + '</b></a>').join('') + '</section>' : '') +
      '<div class="chips">' + [['all', 'All', 'ସବୁ'], ['in', 'Income', 'ଆୟ'], ['out', 'Expense', 'ଖର୍ଚ୍ଚ']].map(([k, en, od]) => '<button class="chip ' + (ui.accTab === k ? 'on' : '') + '" ' + btnAttr(() => { ui.accTab = k; render(); }) + '>' + L(en, od) + '</button>').join('') + '</div>' +
      '<div class="card list">' + (shown.length ? shown.map((m) => '<div class="money-row"><div class="grow"><b>' + (m.type === 'in' ? lbl(INC_CATS, m.cat) : lbl(EXP_CATS, m.cat)) + '</b> <span class="small muted">' + lbl(MODES, m.mode) + '</span><div class="small muted">' + esc(fmtDate(m.date)) + (famName(m) ? ' · ' + famName(m) : '') + (m.note ? ' · ' + esc(m.note) : '') + '</div></div>' +
        '<b class="' + (m.type === 'in' ? 'ok-txt' : 'bad-txt') + '">' + (m.type === 'in' ? '+' : '−') + rs(m.amount) + '</b><button class="icon-btn sm" aria-label="Delete" ' + btnAttr(() => { if (confirm(T('Delete this entry?', 'ଏହି ଏଣ୍ଟ୍ରି ବିଲୋପ କରିବେ?'))) { const d = S.get(); d.money = money().filter((x) => x.id !== m.id); S.save(); const b = m.bookingId && d.bookings.find((x) => x.id === m.bookingId); if (b) syncPaid(b); render(); } }) + '>' + icon('x', 14) + '</button></div>').join('') : '<div class="empty">' + L('No entries in this period.', 'ଏହି ସମୟରେ କିଛି ନାହିଁ।') + '</div>') + '</div>' +
      '<section class="card"><h2 class="mt0">' + L('Reports', 'ରିପୋର୍ଟ') + '</h2><div class="two"><button class="btn ghost" ' + btnAttr(() => reportPdf(from, to, ui.accView, ui.accAnchor)) + '>' + icon('file', 16) + 'PDF</button><button class="btn ghost" ' + btnAttr(() => reportCsv(from, to, ui.accView, ui.accAnchor)) + '>' + icon('list', 16) + 'CSV (Excel)</button></div></section>' +
      calculator() +
      '<p class="small muted pad">' + L('This is your own record, not tax or legal advice.', 'ଏହା ନିଜ ରେକର୍ଡ, ଟ୍ୟାକ୍ସ କିମ୍ବା ଆଇନ ପରାମର୍ଶ ନୁହେଁ।') + '</p>';
  };
  function rowsFor(from, to) { return money().filter((m) => m.date >= from && m.date <= to).sort((a, b) => a.date.localeCompare(b.date)); }
  async function reportPdf(from, to, view, anchor) {
    const rows = rowsFor(from, to), p = A.profile();
    const inc = rows.filter((m) => m.type === 'in').reduce((s, m) => s + Number(m.amount), 0), exp = rows.filter((m) => m.type === 'out').reduce((s, m) => s + Number(m.amount), 0);
    const pages = await PS_DOCS.render({ kind: 'table', ink: '#7A1F1F', title: 'Accounts · ' + periodLabel(view, anchor), priest: { name: p.nameEn, nameOd: p.nameOd, phone: p.phone, area: p.area },
      table: { cols: [{ t: 'Date', w: 0.18 }, { t: 'Details', w: 0.42 }, { t: 'Mode', w: 0.14 }, { t: 'In', w: 0.13, align: 'right' }, { t: 'Out', w: 0.13, align: 'right' }],
        rows: rows.map((m) => [fmtDate(m.date), (m.type === 'in' ? (INC_CATS.find((c) => c[0] === m.cat) || INC_CATS[2])[1] : (EXP_CATS.find((c) => c[0] === m.cat) || EXP_CATS[7])[1]) + (m.note ? ' · ' + m.note : ''), (MODES.find((x) => x[0] === m.mode) || MODES[4])[1], m.type === 'in' ? rs(m.amount) : '', m.type === 'out' ? rs(m.amount) : '']),
        totals: [['Income', rs(inc)], ['Expense', rs(exp)], ['Balance', rs(inc - exp)]] },
      notes: ['Personal record made with Purohit Sathi. Not tax or legal advice.'], footer: 'Made with Purohit Sathi · OMJMDKS' });
    await PS_DOCS.shareFile(await PS_DOCS.toPdf(pages), 'accounts-' + from.slice(0, 7) + '.pdf', 'Accounts');
  }
  async function reportCsv(from, to) {
    const q = (s) => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
    const lines = [['Date', 'Type', 'Category', 'Mode', 'Amount', 'Booking', 'Note'].join(',')];
    rowsFor(from, to).forEach((m) => { const b = m.bookingId && S.get().bookings.find((x) => x.id === m.bookingId); lines.push([m.date, m.type === 'in' ? 'Income' : 'Expense', m.cat, m.mode, m.amount, b ? (D.TEMPLATES[b.tpl] || {}).en + ' / ' + b.host : '', m.note].map(q).join(',')); });
    await PS_DOCS.shareFile(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv' }), 'accounts-' + from + '.csv', 'Accounts');
  }
  // Small calculator (safe: digits and + - × ÷ only)
  function calculator() {
    const ui = A.ui; ui.calc = ui.calc || '';
    const keys = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', 'C', '+'];
    const evalExpr = (s) => {
      const toks = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').match(/\d+(\.\d+)?|[+\-*/]/g) || [];
      const out = [], ops = [], pr = { '+': 1, '-': 1, '*': 2, '/': 2 };
      const ap = () => { const b = out.pop(), a = out.pop(), o = ops.pop(); out.push(o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : b ? a / b : NaN); };
      toks.forEach((t) => { if (pr[t]) { while (ops.length && pr[ops[ops.length - 1]] >= pr[t]) ap(); ops.push(t); } else out.push(Number(t)); });
      while (ops.length) ap();
      return out.length === 1 && isFinite(out[0]) ? Math.round(out[0] * 100) / 100 : '';
    };
    return '<section class="card calc"><h2 class="mt0">' + L('Calculator', 'କାଲକୁଲେଟର') + '</h2><div class="calc-screen">' + esc(ui.calc || '0') + '</div>' +
      '<div class="calc-keys">' + keys.map((k) => '<button ' + btnAttr(() => { ui.calc = k === 'C' ? '' : ui.calc + k; render(); }) + '>' + k + '</button>').join('') +
      '<button class="eq" ' + btnAttr(() => { const v = evalExpr(ui.calc); ui.calc = v === '' ? '' : String(v); render(); }) + '>=</button></div></section>';
  }

  // ---------- Estimates, bills, receipts ----------
  function fy(date) { const y = Number(date.slice(0, 4)), m = Number(date.slice(5, 7)); const s = m >= 4 ? y : y - 1; return s + '-' + String((s + 1) % 100).padStart(2, '0'); }
  const PREFIX = { estimate: 'EST', bill: 'BILL', receipt: 'RCPT' };
  function nextNo(kind, date) {
    const f = fy(date), pre = PREFIX[kind] + '/' + f + '/';
    const n = bills().filter((x) => x.no && x.no.startsWith(pre)).length + 1;
    return pre + String(n).padStart(4, '0');
  }
  function newBill(kind, b, pay) {
    const date = A.todayIso();
    const items = pay ? [{ desc: T('Dakshina received', 'ଦକ୍ଷିଣା ମିଳିଲା') + ' (' + (MODES.find((x) => x[0] === pay.mode) || MODES[4])[1] + ')', qty: 1, rate: Number(pay.amount) }]
      : [{ desc: T('Dakshina', 'ଦକ୍ଷିଣା') + ' · ' + (D.TEMPLATES[b.tpl] ? T(D.TEMPLATES[b.tpl].en, D.TEMPLATES[b.tpl].od) : ''), qty: 1, rate: Number(b.fee) || 0 }];
    const o = { id: S.newId(), kind, no: nextNo(kind, date), date, bookingId: b && b.id, familyId: b && b.familyId, familyName: b ? b.host : '', items, gst: 0, status: 'active', payId: pay && pay.id };
    bills().push(o); S.save(); go('bill/' + o.id);
  }
  X.bills = function () {
    if (!can('bills')) return proOnly('#/profile', 'Estimates, bills & receipts', 'ଆକଳନ, ବିଲ୍ ଓ ରସିଦ');
    const all = bills().slice().sort((a, b) => (b.date + b.no).localeCompare(a.date + a.no));
    return head('#/profile', 'Estimates, bills & receipts', 'ଆକଳନ, ବିଲ୍ ଓ ରସିଦ') +
      (settings().bills === false ? '<div class="banner warm">' + L('Bills are hidden in Settings.', 'ସେଟିଂସ୍ ରେ ବିଲ୍ ଲୁଚା ଅଛି।') + ' <a class="link" href="#/settings">' + L('Settings', 'ସେଟିଂସ୍') + '</a></div>' : '') +
      '<p class="small muted pad">' + L('Make them from a booking (Bookings → open a booking → Estimate / Bill / Receipt). All are optional.', 'ବୁକିଂ ଖୋଲି ଆକଳନ / ବିଲ୍ / ରସିଦ ତିଆରି କରନ୍ତୁ। ସବୁ ଇଚ୍ଛାଧୀନ।') + '</p>' +
      '<a class="row-card" href="#/rates"><span class="qi">' + icon('list', 20) + '</span><span class="grow">' + L('My rate list', 'ମୋ ଦର ତାଲିକା') + '</span><span class="chev">›</span></a>' +
      (all.length ? all.map((x) => '<a class="row-card" href="#/bill/' + x.id + '"><span class="badge' + (x.status === 'cancelled' ? ' red' : '') + '">' + esc(x.no) + '</span><div class="grow"><div class="title">' + esc(x.familyName || '') + '</div><div class="small muted">' + esc(fmtDate(x.date)) + (x.status === 'cancelled' ? ' · ' + L('cancelled', 'ବାତିଲ୍') : '') + '</div></div><b>' + rs(total(x)) + '</b></a>').join('') : '<div class="empty">' + L('None yet.', 'ଏପର୍ଯ୍ୟନ୍ତ ନାହିଁ।') + '</div>');
  };
  const sub = (x) => x.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.rate) || 0), 0);
  const gstAmt = (x) => Math.round(sub(x) * (Number(x.gst) || 0)) / 100;
  const total = (x) => sub(x) + gstAmt(x);
  const KIND = { estimate: ['Estimate', 'ଆକଳନ'], bill: ['Bill', 'ବିଲ୍'], receipt: ['Receipt', 'ରସିଦ'] };
  X.bill = function (parts) {
    const x = bills().find((y) => y.id === parts[1]);
    if (!x) return '<div class="empty">Not found</div>';
    const locked = x.status === 'cancelled';
    const set = () => { S.save(); };
    const rates = S.get().rates || [];
    const itemRow = (it, i) => '<div class="bill-item"><input aria-label="Description" value="' + esc(it.desc) + '" data-bi="' + i + '" data-f="desc"' + (locked ? ' disabled' : '') + ' list="rate-list">' +
      '<input aria-label="Qty" type="number" min="0" value="' + esc(it.qty) + '" data-bi="' + i + '" data-f="qty"' + (locked ? ' disabled' : '') + '>' +
      '<input aria-label="Rate" type="number" min="0" value="' + esc(it.rate) + '" data-bi="' + i + '" data-f="rate"' + (locked ? ' disabled' : '') + '>' +
      (locked ? '' : '<button class="icon-btn sm" aria-label="Remove" ' + btnAttr(() => { x.items.splice(i, 1); set(); render(); }) + '>' + icon('x', 14) + '</button>') + '</div>';
    A.afterRender.push(() => {
      document.querySelectorAll('[data-bi]').forEach((el) => el.addEventListener('change', () => {
        const it = x.items[Number(el.dataset.bi)]; const f = el.dataset.f;
        it[f] = f === 'desc' ? el.value : Number(el.value) || 0;
        if (f === 'desc') { const r = rates.find((r) => r.desc === el.value); if (r && !it.rate) it.rate = r.rate; }
        set(); render();
      }));
      const g = $('#gst'); if (g) g.addEventListener('change', () => { x.gst = Number(g.value) || 0; set(); render(); });
      const n = $('#bnote'); if (n) n.addEventListener('change', () => { x.note = n.value; set(); });
    });
    const share = async () => { toast(T('Preparing…', 'ପ୍ରସ୍ତୁତ ହେଉଛି…')); const pages = await PS_DOCS.render(billDoc(x)); await PS_DOCS.shareFile(await PS_DOCS.toPdf(pages), x.no.replace(/\//g, '-') + '.pdf', KIND[x.kind][0] + ' ' + x.no); };
    return head('#/bills', KIND[x.kind][0] + ' ' + x.no, KIND[x.kind][1] + ' ' + x.no, esc(x.familyName || '') + ' · ' + esc(fmtDate(x.date)) + (locked ? ' · <span class="bad-txt">' + L('cancelled', 'ବାତିଲ୍') + '</span>' : '')) +
      '<datalist id="rate-list">' + rates.map((r) => '<option value="' + esc(r.desc) + '">').join('') + '</datalist>' +
      '<section class="card"><div class="bill-item head small muted"><span>' + L('Item', 'ବିବରଣୀ') + '</span><span>' + L('Qty', 'ସଂଖ୍ୟା') + '</span><span>' + L('Rate ₹', 'ଦର ₹') + '</span><span></span></div>' + x.items.map(itemRow).join('') +
      (locked ? '' : '<button class="link" ' + btnAttr(() => { x.items.push({ desc: '', qty: 1, rate: 0 }); set(); render(); }) + '>+ ' + L('Add line', 'ଧାଡ଼ି ଯୋଡ଼ନ୍ତୁ') + '</button>') +
      '<div class="row-between top-line"><label class="small">GST % <input id="gst" type="number" min="0" max="28" value="' + esc(x.gst || 0) + '"' + (locked ? ' disabled' : '') + ' style="width:70px"></label><span class="small muted">' + L('optional', 'ଇଚ୍ଛାଧୀନ') + '</span></div>' +
      '<div class="row-between"><span>' + L('Total', 'ମୋଟ') + '</span><b class="big">' + rs(total(x)) + '</b></div>' +
      field(L('Note', 'ଟିପ୍ପଣୀ'), '<input id="bnote" value="' + esc(x.note || '') + '"' + (locked ? ' disabled' : '') + '>') + '</section>' +
      '<p class="small muted pad">' + L('This is not a tax invoice.', 'ଏହା ଟ୍ୟାକ୍ସ ଇନଭଏସ୍ ନୁହେଁ।') + '</p>' +
      '<div class="two"><button class="btn primary" ' + btnAttr(share) + '>' + icon('file', 16) + L('Send PDF', 'ପିଡିଏଫ୍ ପଠାନ୍ତୁ') + '</button>' +
      (x.kind === 'estimate' && !locked ? '<button class="btn ghost" ' + btnAttr(() => { const b = S.get().bookings.find((y) => y.id === x.bookingId); const o = Object.assign({}, x, { id: S.newId(), kind: 'bill', no: nextNo('bill', A.todayIso()), date: A.todayIso(), items: x.items.map((i) => Object.assign({}, i)), from: x.no }); bills().push(o); S.save(); go('bill/' + o.id); }) + '>' + L('Make bill from this', 'ବିଲ୍ କରନ୍ତୁ') + '</button>' : '') + '</div>' +
      (locked ? '' : '<button class="btn danger-ghost full" ' + btnAttr(() => { if (confirm(T('Cancel this ' + KIND[x.kind][0] + '? The number stays used, so records remain correct.', 'ବାତିଲ୍ କରିବେ? ନମ୍ବର ରହିବ।'))) { x.status = 'cancelled'; x.cancelledAt = Date.now(); set(); render(); } }) + '>' + L('Cancel (not delete)', 'ବାତିଲ୍ (ବିଲୋପ ନୁହେଁ)') + '</button>');
  };
  function billDoc(x) {
    const p = A.profile();
    const kind = KIND[x.kind];
    return { kind: 'table', ink: p.ink || '#C8102E', title: kind[0] + ' · ' + kind[1], header: !!p.header,
      priest: { name: p.nameEn, nameOd: p.nameOd, phone: p.phone, area: p.area, photo: p.photo },
      infoLines: ['No: ' + x.no + '    Date: ' + fmtDate(x.date), 'To: ' + (x.familyName || '') + (x.familyId ? '  (' + x.familyId + ')' : '')].concat(x.status === 'cancelled' ? ['*** CANCELLED ***'] : []),
      table: { cols: [{ t: '#', w: 0.07 }, { t: 'Item', w: 0.53 }, { t: 'Qty', w: 0.1, align: 'right' }, { t: 'Rate', w: 0.15, align: 'right' }, { t: 'Amount', w: 0.15, align: 'right' }],
        rows: x.items.map((i, k) => [k + 1, i.desc, i.qty, rs(i.rate), rs((Number(i.qty) || 0) * (Number(i.rate) || 0))]),
        totals: (x.gst ? [['Subtotal', rs(sub(x))], ['GST ' + x.gst + '%', rs(gstAmt(x))]] : []).concat([['Total', rs(total(x))]]) },
      notes: [(x.note || ''), 'This is not a tax invoice. · ଏହା ଟ୍ୟାକ୍ସ ଇନଭଏସ୍ ନୁହେଁ।'].filter(Boolean),
      watermark: x.status === 'cancelled' ? 'CANCELLED' : (p.nameEn || ''),
      prepared: (p.nameEn || '') + ' · ' + fmtDate(x.date), footer: 'Made with Purohit Sathi · OMJMDKS', installUrl: A.appBase(),
      extraQr: p.upi && x.kind !== 'receipt' ? { text: 'upi://pay?pa=' + encodeURIComponent(p.upi) + '&pn=' + encodeURIComponent(p.nameEn || 'Purohit') + '&am=' + total(x) + '&cu=INR', label: 'Pay by UPI · ' + p.upi } : null };
  }
  X.rates = function () {
    const d = S.get(); d.rates = d.rates || [];
    const add = act(() => { const desc = $('#r-desc').value.trim(), rate = Number($('#r-rate').value); if (!desc) return; d.rates.push({ desc, rate }); S.save(); render(); });
    return head('#/bills', 'My rate list', 'ମୋ ଦର ତାଲିକା') + '<p class="small muted pad">' + L('Saved items appear as suggestions when you write a bill.', 'ବିଲ୍ ଲେଖିବା ବେଳେ ଏଗୁଡ଼ିକ ଦେଖାଯିବ।') + '</p>' +
      '<div class="card list">' + (d.rates.length ? d.rates.map((r, i) => '<div class="money-row"><span class="grow">' + esc(r.desc) + '</span><b>' + rs(r.rate) + '</b><button class="icon-btn sm" aria-label="Remove" ' + btnAttr(() => { d.rates.splice(i, 1); S.save(); render(); }) + '>' + icon('x', 14) + '</button></div>').join('') : '<div class="empty">—</div>') + '</div>' +
      '<form class="card form" onsubmit="return false"><div class="two"><input id="r-desc" placeholder="' + esc(T('e.g. Satyanarayan Pala', 'ଯେପରି ସତ୍ୟନାରାୟଣ ପାଲା')) + '"><input id="r-rate" type="number" min="0" placeholder="₹"></div><button type="button" class="btn primary full" data-act="' + add + '">' + L('Add', 'ଯୋଡ଼ନ୍ତୁ') + '</button></form>';
  };

  // ---------- Reminders (Barshika / Shraddha) ----------
  const rems = () => { const d = S.get(); d.reminds = d.reminds || []; return d.reminds; };
  function nextYearly(date, from) {
    let y = Number(from.slice(0, 4)); const md = date.slice(4);
    let n = y + md; if (n < from) n = (y + 1) + md; return n;
  }
  const daysTo = (iso) => Math.round((Date.UTC(...iso.split('-').map((v, i) => i === 1 ? v - 1 : Number(v))) - Date.UTC(...A.todayIso().split('-').map((v, i) => i === 1 ? v - 1 : Number(v)))) / 86400000);
  function upcoming(days) {
    const t = A.todayIso();
    return rems().map((r) => Object.assign({}, r, { next: r.repeat === 'year' ? nextYearly(r.date, t) : r.date })).filter((r) => r.next >= t && daysTo(r.next) <= days).sort((a, b) => a.next.localeCompare(b.next));
  }
  function remindMsg(r) {
    const p = A.profile();
    return 'ନମସ୍କାର 🙏 ' + (r.familyName || '') + ' ପରିବାର,\n' + r.title + ' — ' + fmtDate(r.next || r.date) + '।\nପୂଜା ପାଇଁ ଯୋଗାଯୋଗ କରନ୍ତୁ।\n\nNamaskar. Reminder: ' + r.title + ' on ' + fmtDate(r.next || r.date) + '. Please contact me to arrange the puja.\n— ' + (p.nameEn || '') + (p.phone ? ' (' + p.phone + ')' : '');
  }
  X.reminders = function () {
    if (!can('reminders')) return proOnly('#/profile', 'Reminders', 'ସ୍ମରଣ');
    const fams = A.families();
    const add = act(() => {
      const f = $('#remf'); if (!f.reportValidity()) return; const fd = new FormData(f);
      const fam = fams.find((x) => x.id === fd.get('fam'));
      rems().push({ id: S.newId(), familyId: fam ? fam.id : '', familyName: fam ? fam.name : '', title: fd.get('title').trim(), date: fd.get('date'), repeat: fd.get('repeat') ? 'year' : 'none', note: '' });
      S.save(); toast(T('Reminder saved', 'ସ୍ମରଣ ସେଭ୍ ହେଲା')); render();
    });
    const t = A.todayIso();
    const all = rems().map((r) => Object.assign({}, r, { next: r.repeat === 'year' ? nextYearly(r.date, t) : r.date })).sort((a, b) => a.next.localeCompare(b.next));
    return head('#/profile', 'Barshika / Shraddha reminders', 'ବର୍ଷିକିଆ / ଶ୍ରାଦ୍ଧ ସ୍ମରଣ') +
      '<p class="small muted pad">' + L('Home shows reminders 15 days before. Send the family a reminder message on WhatsApp.', 'ଘର ପୃଷ୍ଠାରେ ୧୫ ଦିନ ପୂର୍ବରୁ ଦେଖାଯିବ।') + '</p>' +
      '<div class="card list">' + (all.length ? all.map((r) => remRow(r, true)).join('') : '<div class="empty">' + L('No reminders yet.', 'ସ୍ମରଣ ନାହିଁ।') + '</div>') + '</div>' +
      '<form id="remf" class="card form" onsubmit="return false"><h2 class="mt0">' + L('Add reminder', 'ସ୍ମରଣ ଯୋଡ଼ନ୍ତୁ') + '</h2>' +
      field(L('Family', 'ଯଜମାନ'), '<select name="fam"><option value="">—</option>' + fams.map((f) => '<option value="' + esc(f.id) + '">' + esc(f.name + ' · ' + f.id) + '</option>').join('') + '</select>') +
      field(L('For', 'ବିଷୟ'), '<input name="title" required value="' + esc(T('Barshika', 'ବର୍ଷିକିଆ')) + '">') +
      field(L('Date', 'ତାରିଖ'), '<input name="date" type="date" required value="' + A.todayIso() + '">') +
      '<label class="check-row"><input type="checkbox" name="repeat" checked> ' + L('Every year', 'ପ୍ରତିବର୍ଷ') + '</label>' +
      '<p class="small muted mt0">' + L('Tithi-based dates move each year; check the Panji and edit the date if needed.', 'ତିଥି ଅନୁସାରେ ତାରିଖ ବଦଳେ; ପାଞ୍ଜି ଦେଖି ବଦଳାନ୍ତୁ।') + '</p>' +
      '<button type="button" class="btn primary full" data-act="' + add + '">' + L('Save reminder', 'ସ୍ମରଣ ସେଭ୍') + '</button></form>';
  };
  function remRow(r, canDelete) {
    const fam = A.families().find((f) => f.id === r.familyId);
    const d = daysTo(r.next);
    return '<div class="money-row"><div class="grow"><b>' + esc(r.title) + '</b> · ' + esc(r.familyName || '') + '<div class="small muted">' + esc(fmtDate(r.next)) + ' · ' + (d === 0 ? L('today', 'ଆଜି') : L('in ' + d + ' days', odNum(d) + ' ଦିନ ପରେ')) + (r.repeat === 'year' ? ' · ' + L('yearly', 'ପ୍ରତିବର୍ଷ') : '') + '</div></div>' +
      (fam ? '<a class="btn whatsapp small-btn" target="_blank" rel="noopener" href="https://wa.me/91' + esc(fam.phone) + '?text=' + encodeURIComponent(remindMsg(r)) + '">' + icon('chat', 14) + '</a>' : '') +
      (canDelete ? '<button class="icon-btn sm" aria-label="Delete" ' + btnAttr(() => { if (confirm(T('Delete reminder?', 'ସ୍ମରଣ ବିଲୋପ କରିବେ?'))) { const dd = S.get(); dd.reminds = rems().filter((x) => x.id !== r.id); S.save(); render(); } }) + '>' + icon('x', 14) + '</button>' : '') + '</div>';
  }
  // After a Barshika / Shraddha booking is marked done, offer a yearly reminder.
  H.homeMid = function () {
    let h = '';
    if (can('reminders')) {
      const up = upcoming(15);
      if (up.length) h += '<section class="card"><div class="row-between"><h2 class="mt0">' + L('Reminders', 'ସ୍ମରଣ') + '</h2><a class="link" href="#/reminders">' + L('All', 'ସବୁ') + '</a></div>' + up.slice(0, 3).map((r) => remRow(r, false)).join('') + '</section>';
      const offer = S.get().bookings.find((b) => b.status === 'done' && /barshika|shraddha/.test(b.tpl) && !b.remindAsked && b.familyId);
      if (offer) h += '<div class="banner">' + icon('bell', 18) + '<span class="grow">' + L('Add a yearly reminder for ' + esc(offer.host) + '?', esc(offer.host) + ' ପାଇଁ ପ୍ରତିବର୍ଷ ସ୍ମରଣ ରଖିବେ?') + '</span>' +
        '<button class="btn primary small-btn" ' + btnAttr(() => { rems().push({ id: S.newId(), familyId: offer.familyId, familyName: offer.host, title: T((D.TEMPLATES[offer.tpl] || {}).en || 'Barshika', (D.TEMPLATES[offer.tpl] || {}).od || 'ବର୍ଷିକିଆ'), date: offer.date, repeat: 'year' }); offer.remindAsked = 1; S.save(); toast(T('Reminder saved', 'ସ୍ମରଣ ସେଭ୍ ହେଲା')); render(); }) + '>' + L('Yes', 'ହଁ') + '</button>' +
        '<button class="icon-btn sm" aria-label="No" ' + btnAttr(() => { offer.remindAsked = 1; S.save(); render(); }) + '>' + icon('x', 14) + '</button></div>';
    }
    return h;
  };
  window.PS_MONEY = { paidFor, dueOf };
})();
