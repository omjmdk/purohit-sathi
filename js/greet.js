// Festival greeting cards (Odia). The purohit picks a festival from the Panji, a design and a size;
// the card carries his photo, name, mobile (can be switched off) and area. Drawn on the phone, no internet needed.
(function () {
  const A = window.PSA, S = PS_STORE, P = window.PS_PANJI;
  const { esc, L, T, odNum } = PS;
  const { icon, btnAttr, toast } = A;
  const X = window.PSX = window.PSX || {};
  const H = window.PSX_HOOKS = window.PSX_HOOKS || {};
  const GOLD = '#F4C85A', CREAM = '#FFF6E0', MAROON = '#7A1F1F', DARK = '#3A0D0D', SOFT = '#F0D7BE';

  // [match on the Panji name, title, sub-line, wish, background, design, festival picture in img/fest/]
  const FEST = [
    [/Rama Navami/, 'ଶୁଭ ରାମ ନବମୀ', 'ରାମ ନବମୀର ଶୁଭେଚ୍ଛା', 'ପ୍ରଭୁ ଶ୍ରୀରାମଙ୍କ କୃପାରୁ ଆପଣଙ୍କ ପରିବାରରେ ସୁଖ, ଶାନ୍ତି ଓ ମର୍ଯ୍ୟାଦା ସଦା ବିରାଜମାନ କରୁ।', 'havan', 'suka', 'ramanavami-rama'],
    [/Akshaya Tritiya/, 'ଶୁଭ ଅକ୍ଷୟ ତୃତୀୟା', 'ଅକ୍ଷୟ ତୃତୀୟା · ଚନ୍ଦନ ଯାତ୍ରାର ଶୁଭେଚ୍ଛା', 'ଅକ୍ଷୟ ତୃତୀୟାର ପବିତ୍ର ଦିନରେ ଆପଣଙ୍କ ଘରେ ସୁଖ ଓ ସମୃଦ୍ଧି ଅକ୍ଷୟ ହେଉ।', 'lotus', 'suka', 'akshaya-lakshmi'],
    [/Snana Purnima/, 'ଶୁଭ ଦେବସ୍ନାନ ପୂର୍ଣ୍ଣିମା', 'ଦେବସ୍ନାନ ପୂର୍ଣ୍ଣିମାର ଶୁଭେଚ୍ଛା', 'ମହାପ୍ରଭୁ ଶ୍ରୀଜଗନ୍ନାଥଙ୍କ ଦିବ୍ୟ ସ୍ନାନ ଦର୍ଶନର ପୁଣ୍ୟ ଆପଣଙ୍କ ପରିବାରକୁ ମିଳୁ।', 'puri', 'suka', 'snana-gajabesha'],
    [/Ratha Yatra/, 'ଶୁଭ ରଥଯାତ୍ରା', 'ଜୟ ଜଗନ୍ନାଥ', 'ମହାପ୍ରଭୁଙ୍କ ରଥଯାତ୍ରାର ଶୁଭ ଅବସରରେ ଆପଣଙ୍କ ଜୀବନ ଆନନ୍ଦ ଓ ଭକ୍ତିରେ ଭରିଉଠୁ।', 'puri', 'suka', 'rathayatra'],
    [/Suna Besha/, 'ମହାପ୍ରଭୁଙ୍କ ସୁନା ବେଶ', 'ଜୟ ଜଗନ୍ନାଥ', 'ମହାପ୍ରଭୁଙ୍କ ସୁନା ବେଶ ଦର୍ଶନର ପୁଣ୍ୟରେ ଆପଣଙ୍କ ଘର ସୁଖ ଓ ସମୃଦ୍ଧିରେ ଭରିଉଠୁ।', 'puri', 'suka', 'sunabesha'],
    [/Bahuda/, 'ଶୁଭ ବାହୁଡ଼ା ଯାତ୍ରା', 'ଜୟ ଜଗନ୍ନାଥ', 'ମହାପ୍ରଭୁଙ୍କ ବାହୁଡ଼ା ଯାତ୍ରାର ଶୁଭ ଅବସରରେ ଆପଣଙ୍କ ପରିବାର ଉପରେ ତାଙ୍କ କୃପା ସଦା ରହୁ।', 'puri', 'suka', 'rathayatra'],
    [/Gamha|Rakhi/, 'ଶୁଭ ଗହ୍ମା ପୂର୍ଣ୍ଣିମା', 'ଗହ୍ମା ପୂର୍ଣ୍ଣିମା · ରାକ୍ଷୀର ଶୁଭେଚ୍ଛା', 'ଭାଇ-ଭଉଣୀଙ୍କ ପବିତ୍ର ବନ୍ଧନ ସଦା ଅତୁଟ ରହୁ। ପ୍ରଭୁ ବଳଭଦ୍ରଙ୍କ ଆଶୀର୍ବାଦ ମିଳୁ।', 'lotus', 'suka', 'gamha-balabhadra'],
    [/Ganesh/, 'ଶୁଭ ଗଣେଶ ଚତୁର୍ଥୀ', 'ଗଣେଶ ଚତୁର୍ଥୀର ଶୁଭେଚ୍ଛା', 'ବିଘ୍ନହର୍ତ୍ତା ଶ୍ରୀଗଣେଶଙ୍କ କୃପାରୁ ଆପଣଙ୍କ ସମସ୍ତ କାର୍ଯ୍ୟ ନିର୍ବିଘ୍ନରେ ସଫଳ ହେଉ।', 'havan', 'ganesh', 'ganesh'],
    [/Nuakhai/, 'ନୂଆଖାଇ ଜୁହାର', 'ନୂଆଖାଇର ଶୁଭେଚ୍ଛା', "ମା' ସମଲେଶ୍ୱରୀଙ୍କ ଆଶୀର୍ବାଦରେ ଆପଣଙ୍କ ଘର ନୂଆ ଅନ୍ନ, ସୁଖ ଓ ସମୃଦ୍ଧିରେ ଭରିଉଠୁ।", 'lotus', 'suka', 'nuakhai-samaleswari'],
    [/Durga Ashtami/, 'ଶୁଭ ଦୁର୍ଗାଷ୍ଟମୀ', 'ଦୁର୍ଗା ପୂଜାର ଶୁଭେଚ୍ଛା', "ମା' ଦୁର୍ଗାଙ୍କ ଶକ୍ତି ଓ ଆଶୀର୍ବାଦ ଆପଣଙ୍କ ପରିବାରକୁ ସଦା ରକ୍ଷା କରୁ।", 'havan', 'maa', 'durgashtami-durga'],
    [/Vijaya Dashami/, 'ଶୁଭ ବିଜୟା ଦଶମୀ', 'ଦଶହରାର ଶୁଭେଚ୍ଛା', 'ଅସତ୍ୟ ଉପରେ ସତ୍ୟର ବିଜୟର ଏହି ପର୍ବରେ ଆପଣଙ୍କ ଜୀବନରେ ସଫଳତା ଓ ଶାନ୍ତି ଆସୁ।', 'havan', 'maa', 'dashami-rama'],
    [/Kumar Purnima/, 'ଶୁଭ କୁମାର ପୂର୍ଣ୍ଣିମା', 'କୁମାର ପୂର୍ଣ୍ଣିମାର ଶୁଭେଚ୍ଛା', 'କୁମାର ପୂର୍ଣ୍ଣିମାର ଜହ୍ନ ଭଳି ଆପଣଙ୍କ ଜୀବନ ଉଜ୍ଜ୍ୱଳ ଓ ସୁନ୍ଦର ହେଉ।', 'lotus', 'suka', 'kumarpurnima-kartikeya'],
    [/Deepavali|Kali Puja/, 'ଶୁଭ ଦୀପାବଳି', 'ଦୀପାବଳି · କାଳୀ ପୂଜାର ଶୁଭେଚ୍ଛା', "ମା' ଲକ୍ଷ୍ମୀ ଓ ମା' କାଳୀଙ୍କ ଆଶୀର୍ବାଦରେ ଆପଣଙ୍କ ଘର ସୁଖ, ଶାନ୍ତି ଓ ସମୃଦ୍ଧିରେ ଭରିଉଠୁ।", 'lotus', 'maa', 'deepavali-dakhinakali'],
    [/Kartika Purnima/, 'ଶୁଭ କାର୍ତ୍ତିକ ପୂର୍ଣ୍ଣିମା', 'କାର୍ତ୍ତିକ ପୂର୍ଣ୍ଣିମା · ବୋଇତ ବନ୍ଦାଣର ଶୁଭେଚ୍ଛା', 'କାର୍ତ୍ତିକ ପୂର୍ଣ୍ଣିମାର ପବିତ୍ର ଦିନରେ ପ୍ରଭୁ ଜଗନ୍ନାଥଙ୍କ କୃପା ଆପଣଙ୍କ ପରିବାର ଉପରେ ସଦା ରହୁ।', 'puri', 'suka', 'kartika-boita'],
    [/Saraswati|Basanta/, 'ଶୁଭ ବସନ୍ତ ପଞ୍ଚମୀ', 'ସରସ୍ୱତୀ ପୂଜାର ଶୁଭେଚ୍ଛା', "ମା' ସରସ୍ୱତୀଙ୍କ କୃପାରୁ ଆପଣଙ୍କ ପରିବାରରେ ଜ୍ଞାନ, ବିଦ୍ୟା ଓ ବୁଦ୍ଧିର ଆଲୋକ ଭରିଉଠୁ।", 'lotus', 'suka', 'basanta-saraswati'],
    [/Shivaratri/, 'ଶୁଭ ମହାଶିବରାତ୍ରି', 'ମହାଶିବରାତ୍ରିର ଶୁଭେଚ୍ଛା', 'ଦେବାଦିଦେବ ମହାଦେବଙ୍କ କୃପାରୁ ଆପଣଙ୍କ ପରିବାର ସୁଖ, ଶାନ୍ତି ଓ ମଙ୍ଗଳରେ ଭରିଉଠୁ।', 'havan', 'suka', 'shivaratri-shiva'],
    [/Dola Purnima/, 'ଶୁଭ ଦୋଳ ପୂର୍ଣ୍ଣିମା', 'ଦୋଳ ପୂର୍ଣ୍ଣିମା · ହୋଲିର ଶୁଭେଚ୍ଛା', 'ରାଧାକୃଷ୍ଣଙ୍କ ପ୍ରେମର ରଙ୍ଗରେ ଆପଣଙ୍କ ଜୀବନ ଆନନ୍ଦମୟ ହେଉ।', 'lotus', 'suka', 'dola-radhakrishna'],
    [/Odia New Year|Bishuba/, 'ଶୁଭ ପଣା ସଂକ୍ରାନ୍ତି', 'ଓଡ଼ିଆ ନୂଆ ବର୍ଷର ଶୁଭେଚ୍ଛା', 'ଓଡ଼ିଆ ନୂଆ ବର୍ଷରେ ଆପଣଙ୍କ ପରିବାରକୁ ସୁଖ, ସ୍ୱାସ୍ଥ୍ୟ ଓ ସମୃଦ୍ଧି ମିଳୁ।', 'konark', 'suka', 'pana-mangala'],
    [/Raja/, 'ଶୁଭ ରଜ ପର୍ବ', 'ରଜ ସଂକ୍ରାନ୍ତିର ଶୁଭେଚ୍ଛା', "ଧରଣୀ ମା'ଙ୍କ ଏହି ପର୍ବରେ ଆପଣଙ୍କ ଘର ଆନନ୍ଦ ଓ ସମୃଦ୍ଧିରେ ଭରିଉଠୁ।", 'konark', 'suka', 'raja-bhudevi'],
    [/Dhanu Sankranti/, 'ଶୁଭ ଧନୁ ସଂକ୍ରାନ୍ତି', 'ଧନୁ ସଂକ୍ରାନ୍ତିର ଶୁଭେଚ୍ଛା', 'ମହାପ୍ରଭୁଙ୍କ ଧନୁ ମୁଆଁ ଭଳି ଆପଣଙ୍କ ଜୀବନ ମଧୁମୟ ହେଉ।', 'puri', 'suka'],
    [/Makara Sankranti/, 'ଶୁଭ ମକର ସଂକ୍ରାନ୍ତି', 'ମକର ସଂକ୍ରାନ୍ତିର ଶୁଭେଚ୍ଛା', 'ସୂର୍ଯ୍ୟଦେବଙ୍କ ଉତ୍ତରାୟଣର ଶୁଭ ଅବସରରେ ଆପଣଙ୍କ ଜୀବନ ଆଲୋକ ଓ ଆନନ୍ଦରେ ଭରିଉଠୁ।', 'konark', 'suka', 'makara-surya'],
    [/Manabasa/, 'ଶୁଭ ମାଣବସା ଗୁରୁବାର', "ମା' ମହାଲକ୍ଷ୍ମୀଙ୍କ ପୂଜାର ଶୁଭେଚ୍ଛା", "ମା' ମହାଲକ୍ଷ୍ମୀଙ୍କ ଶୁଭାଗମନରେ ଆପଣଙ୍କ ଘରେ ଧନ, ଧାନ୍ୟ ଓ ସୁଖ ଭରିଉଠୁ।", 'lotus', 'maa', 'manabasa-lakshmi'],
    [/^New Year$/, 'ନୂଆ ବର୍ଷର ଶୁଭେଚ୍ଛା', 'ଶୁଭ ନବବର୍ଷ', 'ନୂଆ ବର୍ଷରେ ମହାପ୍ରଭୁଙ୍କ କୃପାରୁ ଆପଣଙ୍କ ପରିବାର ସୁଖ, ସ୍ୱାସ୍ଥ୍ୟ ଓ ସମୃଦ୍ଧିରେ ଭରିଉଠୁ।', 'konark', 'suka', 'newyear-jagannath']
  ];
  function info(en, od) {
    const f = FEST.find((x) => x[0].test(en));
    // A festival with its own picture opens with the picture design.
    if (f) return { title: f[1], sub: f[2], wish: f[3], bg: f[4], design: f[6] ? 'pic' : f[5], alt: f[5], pic: f[6] || '' };
    return { title: 'ଶୁଭ ' + od, sub: od + 'ର ଶୁଭେଚ୍ଛା', wish: 'ଏହି ପବିତ୍ର ପର୍ବରେ ଆପଣଙ୍କ ପରିବାରକୁ ମହାପ୍ରଭୁଙ୍କ ଆଶୀର୍ବାଦ ମିଳୁ।', bg: 'lotus', design: 'suka' };
  }

  // Festivals from the Panji for the next `days` days (plus 1 January)
  let cacheKey = '', cacheList = [];
  function upcoming(days) {
    const today = A.todayIso(), city = A.profile().city;
    if (cacheKey !== today + city) { cacheKey = today + city; cacheList = scan(); }
    const end = new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
    return cacheList.filter((x) => x.date >= today && x.date <= end);
  }
  function scan() {
    const out = [], seen = {};
    const city = A.profile().city;
    const d0 = new Date();
    for (let k = 0; k < 13; k++) {
      const dt = new Date(d0.getFullYear(), d0.getMonth() + k, 1);
      const y = dt.getFullYear(), m = dt.getMonth() + 1;
      let ev = {};
      try { ev = P.monthEvents(y, m, city); } catch (e) {}
      Object.keys(ev).forEach((d) => ev[d].forEach((e) => {
        if (e[2] !== 'fest') return;
        const iso = y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        const key = e[0] + '|' + iso;
        if (!seen[key]) { seen[key] = 1; out.push({ date: iso, en: e[0], od: e[1] }); }
      }));
      if (m === 1) { const iso = y + '-01-01'; out.push({ date: iso, en: 'New Year', od: 'ନୂଆ ବର୍ଷ' }); }
    }
    return out.sort((a, b) => a.date.localeCompare(b.date));
  }
  const daysTo = (iso) => Math.round((new Date(iso + 'T00:00:00') - new Date(A.todayIso() + 'T00:00:00')) / 86400000);

  // ---------- drawing ----------
  const imgCache = {};
  function img(src) {
    if (!src) return Promise.resolve(null);
    if (!imgCache[src]) imgCache[src] = new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
    return imgCache[src];
  }
  const FO = (px) => 'bold ' + px + 'px PSOdia, "Noto Sans Oriya", sans-serif';
  const FL = (px) => 'bold ' + px + 'px system-ui, "Segoe UI", Roboto, Arial, sans-serif';
  function wrapLines(c, text, maxW) {
    const out = []; let line = '';
    String(text).split(/\s+/).forEach((w) => { const t = line ? line + ' ' + w : w; if (c.measureText(t).width <= maxW || !line) line = t; else { out.push(line); line = w; } });
    if (line) out.push(line); return out;
  }
  function cover(c, im, x, y, w, h, ay) {
    const s = Math.max(w / im.width, h / im.height), sw = w / s, sh = h / s;
    c.drawImage(im, (im.width - sw) / 2, (im.height - sh) * (ay == null ? 0.5 : ay), sw, sh, x, y, w, h);
  }
  function archPath(c, x, y, w, h) { const r = w / 2; c.beginPath(); c.moveTo(x, y + r); c.arc(x + r, y + r, r, Math.PI, 0); c.lineTo(x + w, y + h - 18); c.quadraticCurveTo(x + w, y + h, x + w - 18, y + h); c.lineTo(x + 18, y + h); c.quadraticCurveTo(x, y + h, x, y + h - 18); c.closePath(); }
  function center(c, text, cx, y, font, fill, shadow) {
    c.font = font; c.textAlign = 'center'; c.textBaseline = 'top';
    if (shadow) { c.shadowColor = 'rgba(20,4,4,.85)'; c.shadowOffsetX = 3; c.shadowOffsetY = 3; c.shadowBlur = 6; }
    c.fillStyle = fill; c.fillText(text, cx, y);
    c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = c.shadowOffsetY = 0;
  }
  function fitFont(c, text, px, maxW) { c.font = FO(px); while (px > 40 && c.measureText(text).width > maxW) { px -= 4; c.font = FO(px); } return px; }

  async function draw(cv, o) {
    await PS_DOCS.loadFont();
    const tall = o.size === 'status';
    const W = 1080, H = tall ? 1920 : 1080;
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    const p = A.profile();
    let art = o.design === 'pic' && o.pic ? await img('img/fest/' + o.pic + '.webp') : null;
    // No picture (offline before it was ever loaded): fall back to the festival's usual design.
    const design = o.design === 'pic' ? (art ? 'pic' : (o.alt || 'suka')) : o.design;
    const [bg, om, pic, photo] = await Promise.all([art ? null : img('img/bg-' + o.bg + '.jpg'), img('img/om-gold.png'),
      art ? null : img(design === 'maa' ? 'img/maa-dakhinakali.jpg' : design === 'ganesh' ? 'img/ganesh.jpg' : 'img/suka-pray.webp'), o.photo ? img(p.photo) : null]);
    const isPic = design === 'pic';
    const bgH = isPic ? (tall ? 1230 : 770) : (tall ? 1380 : 650), creamH = isPic ? (tall ? 300 : 140) : (tall ? 270 : 230), stripY = bgH + creamH;
    c.fillStyle = DARK; c.fillRect(0, 0, W, H);
    let g;
    if (isPic) {
      // blurred, darkened copy of the picture behind, then the whole picture (never cut)
      c.save(); c.beginPath(); c.rect(0, 0, W, bgH); c.clip();
      try { c.filter = 'blur(28px) brightness(0.5)'; } catch (e) {}
      cover(c, art, -40, -40, W + 80, bgH + 80, 0.5);
      try { c.filter = 'none'; } catch (e) {}
      c.fillStyle = 'rgba(40,6,6,.45)'; c.fillRect(0, 0, W, bgH);
      const S = tall ? 1080 : 700, ax = (W - S) / 2, ay = tall ? 150 : 70;
      c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 30;
      c.fillStyle = GOLD; c.fillRect(ax - 4, ay - 4, S + 8, Math.min(S + 8, bgH - ay + 4));
      c.shadowColor = 'transparent'; c.shadowBlur = 0;
      c.drawImage(art, 0, 0, art.width, art.height * Math.min(1, (bgH - ay) / S), ax, ay, S, Math.min(S, bgH - ay));
      c.restore();
      g = c.createLinearGradient(0, 0, 0, tall ? 420 : 280); g.addColorStop(0, 'rgba(40,6,6,.75)'); g.addColorStop(1, 'rgba(40,6,6,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, tall ? 420 : 280);
    } else {
      if (bg) cover(c, bg, 0, 0, W, bgH, 0.55);
      g = c.createLinearGradient(0, 0, 0, bgH); g.addColorStop(0, 'rgba(40,6,6,.86)'); g.addColorStop(1, 'rgba(40,6,6,.22)');
      c.fillStyle = g; c.fillRect(0, 0, W, bgH);
    }
    // om, title, sub-line
    if (om) { const ow = tall ? 90 : (isPic ? 56 : 70); c.drawImage(om, W / 2 - ow / 2, tall ? 70 : (isPic ? 16 : 26), ow, ow * om.height / om.width); }
    const tp = fitFont(c, o.title, tall ? 92 : (isPic ? 92 : 108), W - 80);
    center(c, o.title, W / 2, tall ? 168 : (isPic ? 80 : 104), FO(tp), GOLD, true);
    const sp = fitFont(c, o.sub, tall ? 40 : (isPic ? 34 : 38), W - 100);
    center(c, o.sub, W / 2, tall ? 330 - (isPic ? 30 : 0) : (isPic ? 206 : 256), FO(sp), CREAM, true);
    // picture
    if (pic && !isPic) {
      if (design === 'suka') {
        const sw = tall ? 620 : 300, sh = sw * pic.height / pic.width, sy = tall ? 470 : 318;
        const rg = c.createRadialGradient(W / 2, sy + sh * 0.45, 20, W / 2, sy + sh * 0.45, sw * 0.75);
        rg.addColorStop(0, 'rgba(255,200,110,.55)'); rg.addColorStop(1, 'rgba(255,200,110,0)');
        c.fillStyle = rg; c.fillRect(0, sy - 60, W, sh + 120);
        c.drawImage(pic, W / 2 - sw / 2, sy, sw, Math.min(sh, bgH - sy - 6));
      } else {
        const aw = tall ? 480 : 228, ah = tall ? 600 : 288, ax = W / 2 - aw / 2, ay = tall ? 520 : 324;
        c.save(); archPath(c, ax - 7, ay - 7, aw + 14, ah + 14); c.fillStyle = GOLD; c.shadowColor = 'rgba(244,200,90,.6)'; c.shadowBlur = 30; c.fill(); c.restore();
        c.save(); archPath(c, ax, ay, aw, ah); c.clip(); cover(c, pic, ax, ay, aw, ah, 0.3); c.restore();
      }
    }
    // wish band
    c.fillStyle = CREAM; c.fillRect(0, bgH, W, creamH);
    c.fillStyle = GOLD; c.fillRect(0, bgH, W, 4);
    const maxLines = isPic && !tall ? 2 : 3;
    let wp = tall ? 50 : (isPic ? 40 : 46); c.font = FO(wp);
    let lines = wrapLines(c, o.wish, W - 100);
    while (lines.length > maxLines && wp > 28) { wp -= 2; c.font = FO(wp); lines = wrapLines(c, o.wish, W - 100); }
    const lh = wp * 1.42, ty = bgH + (creamH - lines.length * lh) / 2 + 4;
    lines.forEach((l, i) => center(c, l, W / 2, ty + i * lh, FO(wp), MAROON, false));
    // purohit strip
    const sh2 = H - stripY;
    g = c.createLinearGradient(0, stripY, 0, H); g.addColorStop(0, MAROON); g.addColorStop(1, DARK);
    c.fillStyle = g; c.fillRect(0, stripY, W, sh2);
    c.fillStyle = GOLD; c.fillRect(0, stripY, W, 6);
    const r = Math.round(sh2 * 0.34), cx = 54 + r, cy = stripY + sh2 / 2 + 2;
    let x = 44;
    if (o.photo) {
      c.beginPath(); c.arc(cx, cy, r + 8, 0, Math.PI * 2); c.fillStyle = GOLD; c.fill();
      c.save(); c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.clip();
      if (photo) { const s = Math.min(photo.width, photo.height); c.drawImage(photo, (photo.width - s) / 2, (photo.height - s) / 2, s, s, cx - r, cy - r, 2 * r, 2 * r); }
      else { c.fillStyle = MAROON; c.fillRect(cx - r, cy - r, 2 * r, 2 * r); if (om) { const w = r * 1.2; c.drawImage(om, cx - w / 2, cy - w / 2 * om.height / om.width, w, w * om.height / om.width); } }
      c.restore();
      x = cx + r + 40;
    }
    const name = p.nameOd || p.nameEn || '';
    const maxW = W - x - 30;
    c.textAlign = 'left'; c.textBaseline = 'top';
    let np = Math.round(r * 0.62); c.font = FO(np); while (np > 26 && c.measureText(name).width > maxW) { np -= 2; c.font = FO(np); }
    let y = cy - r * 1.02;
    c.fillStyle = GOLD; c.fillText(name, x, y);
    y += r * 0.94;
    const small = Math.round(r * 0.32);
    if (o.phone && p.phone) {
      c.font = FO(Math.round(r * 0.34)); c.fillStyle = CREAM; const lbl = 'ମୋବାଇଲ: '; c.fillText(lbl, x, y);
      const lw = c.measureText(lbl).width; c.font = FL(Math.round(r * 0.32)); c.fillText(p.phone.replace(/^(\d{5})(\d{5})$/, '$1 $2'), x + lw, y + r * 0.06);
      y += r * 0.5;
    }
    const area = p.areaOd || p.area || '';
    if (area) { c.font = FO(small); c.fillStyle = SOFT; c.fillText(area, x, y, maxW); y += r * 0.48; }
    c.font = FO(Math.round(r * 0.3)); c.fillStyle = SOFT; c.fillText('ସମସ୍ତ ପୂଜା ପାଇଁ ଯୋଗାଯୋଗ କରନ୍ତୁ', x, y, maxW);
  }

  async function shareCard(cv, name) {
    const blob = await new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.92));
    const file = new File([blob], name, { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    toast(T('Card saved', 'କାର୍ଡ ସେଭ୍ ହେଲା'));
  }

  // ---------- screen ----------
  const ui = A.ui.greet = A.ui.greet || { i: 0, size: 'square', photo: true, phone: true, design: null, wish: null };
  X.greet = function (parts) {
    const list = upcoming(366);
    if (parts && parts[1]) { const k = list.findIndex((f) => f.date === parts[1]); if (k >= 0 && k !== ui.i) { ui.i = k; ui.design = null; ui.wish = null; } }
    if (ui.i >= list.length) ui.i = 0;
    const back = '<div class="page-head"><a class="icon-btn" aria-label="Back" href="#/profile">' + icon('back', 22) + '</a><div class="grow"><h1>' + L('Festival greeting cards', 'ପର୍ବ ଶୁଭେଚ୍ଛା କାର୍ଡ') + '</h1></div></div>';
    if (!list.length) return back + '<div class="empty">' + L('No festivals in the next weeks.', 'ଆଗାମୀ କିଛି ସପ୍ତାହରେ ପର୍ବ ନାହିଁ।') + '</div>';
    const f = list[ui.i], inf = info(f.en, f.od);
    const design = ui.design || inf.design;
    const wish = ui.wish != null ? ui.wish : inf.wish;
    const opts = { title: inf.title, sub: inf.sub, wish, bg: inf.bg, design, pic: inf.pic, alt: inf.alt, size: ui.size, photo: ui.photo, phone: ui.phone };
    const p = A.profile();
    A.afterRender.push(() => {
      const cv = document.getElementById('gcard'); if (cv) draw(cv, opts).catch(() => {});
      const ta = document.getElementById('gwish');
      if (ta) ta.addEventListener('input', () => { ui.wish = ta.value; clearTimeout(ui.t); ui.t = setTimeout(() => { const c2 = document.getElementById('gcard'); if (c2) draw(c2, Object.assign({}, opts, { wish: ui.wish })); }, 350); });
      const sel = document.getElementById('gfest');
      if (sel) sel.addEventListener('change', () => { ui.i = Number(sel.value); ui.design = null; ui.wish = null; A.render(); });
    });
    const chip = (on, label, fn) => '<button class="chip ' + (on ? 'on' : '') + '" ' + btnAttr(fn) + '>' + label + '</button>';
    const when = (iso) => { const n = daysTo(iso); return n === 0 ? T('today', 'ଆଜି') : n === 1 ? T('tomorrow', 'କାଲି') : T('in ' + n + ' days', odNum(n) + ' ଦିନ ପରେ'); };
    return back +
      (!p.nameOd && !p.nameEn ? '<a class="banner warm" href="#/profile">' + icon('user', 18) + '<span>' + L('Add your name (in Odia), mobile and photo in Profile — they appear on every card.', 'ପ୍ରୋଫାଇଲରେ ଓଡ଼ିଆ ନାମ, ମୋବାଇଲ ଓ ଫଟୋ ଦିଅନ୍ତୁ — ପ୍ରତି କାର୍ଡରେ ଦେଖାଯିବ।') + '</span></a>' : '') +
      '<section class="card"><label class="field"><span>' + L('Festival', 'ପର୍ବ') + '</span><select id="gfest">' +
      list.map((x, k) => '<option value="' + k + '"' + (k === ui.i ? ' selected' : '') + '>' + esc(x.od) + ' · ' + esc(PS.fmtDate(x.date)) + ' (' + esc(when(x.date)) + ')</option>').join('') + '</select></label>' +
      '<div class="label">' + L('Design', 'ଡିଜାଇନ') + '</div><div class="chips">' +
      (inf.pic ? chip(design === 'pic', 'ପର୍ବ ଛବି', () => { ui.design = 'pic'; A.render(); }) : '') +
      chip(design === 'maa', "ମା' ଦକ୍ଷିଣାକାଳୀ", () => { ui.design = 'maa'; A.render(); }) +
      chip(design === 'ganesh', 'ଶ୍ରୀଗଣେଶ', () => { ui.design = 'ganesh'; A.render(); }) +
      chip(design === 'suka', 'ଶୁକ', () => { ui.design = 'suka'; A.render(); }) + '</div>' +
      '<div class="label">' + L('Size', 'ଆକାର') + '</div><div class="chips">' +
      chip(ui.size === 'square', L('WhatsApp chat (square)', 'ହ୍ୱାଟସଆପ ଚାଟ (ବର୍ଗ)'), () => { ui.size = 'square'; A.render(); }) +
      chip(ui.size === 'status', L('WhatsApp Status (tall)', 'ହ୍ୱାଟସଆପ ଷ୍ଟାଟସ (ଲମ୍ବା)'), () => { ui.size = 'status'; A.render(); }) + '</div>' +
      '<div class="chips">' + chip(ui.photo, (ui.photo ? '✓ ' : '') + L('My photo', 'ମୋ ଫଟୋ'), () => { ui.photo = !ui.photo; A.render(); }) +
      chip(ui.phone, (ui.phone ? '✓ ' : '') + L('My mobile number', 'ମୋ ମୋବାଇଲ ନମ୍ବର'), () => { ui.phone = !ui.phone; A.render(); }) + '</div>' +
      '<label class="field"><span>' + L('Wish (you can change it)', 'ଶୁଭେଚ୍ଛା ବାର୍ତ୍ତା (ବଦଳାଇ ପାରିବେ)') + '</span><textarea id="gwish" class="od" rows="3">' + esc(wish) + '</textarea></label>' +
      (ui.wish != null ? '<button class="link" ' + btnAttr(() => { ui.wish = null; A.render(); }) + '>' + L('Back to the original wish', 'ମୂଳ ବାର୍ତ୍ତାକୁ ଫେରନ୍ତୁ') + '</button>' : '') +
      '</section>' +
      '<div class="gcard-wrap' + (ui.size === 'status' ? ' tall' : '') + '"><canvas id="gcard" width="1080" height="' + (ui.size === 'status' ? 1920 : 1080) + '" role="img" aria-label="Greeting card preview"></canvas></div>' +
      '<div class="sticky-actions"><button class="btn primary" ' + btnAttr(async () => { toast(T('Preparing…', 'ପ୍ରସ୍ତୁତ ହେଉଛି…')); const cv = document.getElementById('gcard'); await draw(cv, Object.assign({}, opts, { wish: ui.wish != null ? ui.wish : wish })); await shareCard(cv, 'shubhechha-' + f.date + '.jpg'); }) + '>' + icon('chat', 18) + L('Send on WhatsApp / save', 'ପଠାନ୍ତୁ / ସେଭ୍') + '</button></div>';
  };

  // Home: a gentle reminder 0–3 days before a festival
  const prevMid = H.homeMid;
  H.homeMid = function () {
    let html = '';
    try {
      const next = upcoming(3)[0];
      if (next) {
        const n = daysTo(next.date);
        html = '<a class="banner notice" href="#/greet/' + next.date + '">' + icon('sun', 18) + '<span class="grow"><b class="od">' + esc(info(next.en, next.od).title) + '</b> · ' +
          (n === 0 ? L('today', 'ଆଜି') : n === 1 ? L('tomorrow', 'କାଲି') : L('in ' + n + ' days', odNum(n) + ' ଦିନ ପରେ')) + '<br><span class="small">' + L('Send greeting cards to your families', 'ଯଜମାନଙ୍କୁ ଶୁଭେଚ୍ଛା କାର୍ଡ ପଠାନ୍ତୁ') + ' →</span></span></a>';
      }
    } catch (e) {}
    return html + (prevMid ? prevMid() : '');
  };
})();
