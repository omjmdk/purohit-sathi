// list.html: what a family sees after scanning the purohit's QR code. The list is rebuilt from the
// app's own lists using the short code in the link. No phone number of the family is ever in the link.
(async function () {
  // Newest signed lists from OMJMDKS (waits a few seconds at most; built-in lists otherwise).
  if (window.PS_CONTENT) await PS_CONTENT.ready(4000);
  const bar = document.getElementById('bar'), out = document.getElementById('pages');
  let o;
  try { o = PS.decodeShare(location.hash.slice(1)); } catch (e) { o = null; }
  if (!o || !PS_DATA.TEMPLATES[o.t]) {
    bar.innerHTML = '<b>Purohit Sathi</b>';
    out.innerHTML = '<div class="msg"><h2>List not found</h2><p>Please scan the QR code again, or ask your purohit to send the list.</p><p class="od">ଦୟାକରି QR ପୁଣି ସ୍କାନ କରନ୍ତୁ କିମ୍ବା ପୁରୋହିତଙ୍କୁ ତାଲିକା ପଠାଇବାକୁ କୁହନ୍ତୁ।</p></div>';
    return;
  }
  let lang = ['en', 'or', 'both'].includes(o.l) ? o.l : 'both';
  const t = PS_DATA.TEMPLATES[o.t];
  const appUrl = (PS_CONFIG.publicUrl || location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, ''));
  function items() {
    // Quantities the purohit changed come as text in his language; show that text.
    const only = Array.isArray(o.y) ? new Set(o.y) : null; // only the items the purohit ticked
    return PS_DATA.buildList(o.t, o.g, { excluded: o.x, extras: o.e }).filter((x) => !only || x.extra || only.has(x.key)).map((x) => {
      if (!o.q || !o.q[x.key]) return x;
      const q = PS_DATA.textQty(o.q[x.key]);
      return Object.assign({}, x, { qEn: q.en, qOd: q.od, blank: false });
    });
  }
  function doc() {
    return PS_DOCS.listDoc({ tpl: o.t, items: items(), lang,
      p: { nameEn: o.n, nameOd: o.o, phone: o.p, area: o.a, ink: o.k, header: !!o.j, upi: o.u },
      famName: o.f, famId: o.i, date: o.d, time: o.tm, appUrl, today: o.s || new Date().toISOString().slice(0, 10) });
  }
  let pages = [];
  const fileName = () => (t.en + (o.i ? '-' + o.i : '')).replace(/[^A-Za-z0-9\-]+/g, '-') + '.pdf';
  async function draw() {
    out.innerHTML = '<div class="msg">…</div>';
    pages = await PS_DOCS.render(doc());
    out.innerHTML = '';
    pages.forEach((c, i) => { const im = new Image(); im.alt = 'Page ' + (i + 1); im.src = c.toDataURL('image/jpeg', 0.9); out.appendChild(im); });
    toolbar();
  }
  function toolbar() {
    const title = lang === 'en' ? t.en + ' — samagri list' : t.od + ' ସାମଗ୍ରୀ ତାଲିକା';
    bar.innerHTML = '<b>' + PS.esc(title) + (o.n ? ' · ' + PS.esc(o.n) : '') + '</b>' +
      (window.PS_SPEAK && PS_SPEAK.supported ? '<button id="spk" class="spk' + (PS_SPEAK.isOn() ? ' live' : '') + '" aria-pressed="' + PS_SPEAK.isOn() + '" aria-label="Listen to the list / ତାଲିକା ଶୁଣନ୍ତୁ">' + spkLabel(PS_SPEAK.isOn()) + '</button>' : '') +
      '<button class="main" id="dl">⬇ PDF</button><button id="sh">Share · ପଠାନ୍ତୁ</button><button id="pr">Print</button>' +
      [['en', 'English'], ['or', 'ଓଡ଼ିଆ'], ['both', 'Both']].map(([k, l]) => '<button data-l="' + k + '" class="' + (lang === k ? 'on' : '') + '">' + l + '</button>').join('') +
      (o.p ? '<button id="call">📞 ' + PS.esc(o.p) + '</button>' : '');
    document.getElementById('dl').onclick = async () => { const blob = await PS_DOCS.toPdf(pages); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName(); document.body.appendChild(a); a.click(); a.remove(); };
    document.getElementById('sh').onclick = async () => { const blob = await PS_DOCS.toPdf(pages); await PS_DOCS.shareFile(blob, fileName(), title); };
    document.getElementById('pr').onclick = () => window.print();
    if (o.p) document.getElementById('call').onclick = () => { location.href = 'tel:' + o.p; };
    bar.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { if (window.PS_SPEAK) PS_SPEAK.stop(); lang = b.dataset.l; draw(); }; });
    const spk = document.getElementById('spk');
    if (spk) spk.onclick = () => {
      const r = PS_SPEAK.toggle(items(), { en: t.en, od: t.od }, lang);
      if (r === 'english') note('No Odia voice on this phone — reading in English. · ଓଡ଼ିଆ ସ୍ୱର ନାହିଁ — ଇଂରାଜୀରେ ପଢ଼ୁଛି।');
    };
  }
  function spkLabel(on) { return on ? '⏹ Stop · ବନ୍ଦ' : '🔊 Listen · ଶୁଣନ୍ତୁ'; }
  function note(msg) { const n = document.createElement('div'); n.className = 'note'; n.textContent = msg; document.body.appendChild(n); setTimeout(() => n.remove(), 4000); }
  if (window.PS_SPEAK) PS_SPEAK.onChange((on) => { const b = document.getElementById('spk'); if (b) { b.classList.toggle('live', on); b.textContent = spkLabel(on); b.setAttribute('aria-pressed', on); } });
  draw();
})();
