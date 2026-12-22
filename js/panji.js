// Approximate Odia Panji values computed on the phone (no internet needed):
// tithi, paksha, nakshatra, Odia solar month, sunrise/sunset and Rahu kala.
// Uses low-precision astronomy (accurate to a few minutes for most days).
// Always confirm important muhurta with a printed Panji.
(function () {
  const RAD = Math.PI / 180;
  const norm = (a) => ((a % 360) + 360) % 360;
  const sinD = (a) => Math.sin(a * RAD), cosD = (a) => Math.cos(a * RAD);

  const CITIES = {
    bhubaneswar: ['Bhubaneswar', 'ଭୁବନେଶ୍ୱର', 20.2961, 85.8245],
    puri: ['Puri', 'ପୁରୀ', 19.8135, 85.8312],
    cuttack: ['Cuttack', 'କଟକ', 20.4625, 85.8830],
    berhampur: ['Berhampur', 'ବ୍ରହ୍ମପୁର', 19.3150, 84.7941],
    sambalpur: ['Sambalpur', 'ସମ୍ବଲପୁର', 21.4669, 83.9812],
    rourkela: ['Rourkela', 'ରାଉରକେଲା', 22.2604, 84.8536],
    balasore: ['Balasore', 'ବାଲେଶ୍ୱର', 21.4942, 86.9317],
    baripada: ['Baripada', 'ବାରିପଦା', 21.9347, 86.7350],
    koraput: ['Koraput', 'କୋରାପୁଟ', 18.8135, 82.7123]
  };

  const TITHI = [
    ['Pratipada', 'ପ୍ରତିପଦା'], ['Dwitiya', 'ଦ୍ୱିତୀୟା'], ['Tritiya', 'ତୃତୀୟା'], ['Chaturthi', 'ଚତୁର୍ଥୀ'], ['Panchami', 'ପଞ୍ଚମୀ'],
    ['Shashthi', 'ଷଷ୍ଠୀ'], ['Saptami', 'ସପ୍ତମୀ'], ['Ashtami', 'ଅଷ୍ଟମୀ'], ['Navami', 'ନବମୀ'], ['Dashami', 'ଦଶମୀ'],
    ['Ekadashi', 'ଏକାଦଶୀ'], ['Dwadashi', 'ଦ୍ୱାଦଶୀ'], ['Trayodashi', 'ତ୍ରୟୋଦଶୀ'], ['Chaturdashi', 'ଚତୁର୍ଦ୍ଦଶୀ'],
    ['Purnima', 'ପୂର୍ଣ୍ଣିମା'], ['Amabasya', 'ଅମାବାସ୍ୟା']
  ];
  const NAK = [
    ['Ashwini', 'ଅଶ୍ୱିନୀ'], ['Bharani', 'ଭରଣୀ'], ['Krittika', 'କୃତ୍ତିକା'], ['Rohini', 'ରୋହିଣୀ'], ['Mrigashira', 'ମୃଗଶିରା'],
    ['Ardra', 'ଆର୍ଦ୍ରା'], ['Punarvasu', 'ପୁନର୍ବସୁ'], ['Pushya', 'ପୁଷ୍ୟା'], ['Ashlesha', 'ଅଶ୍ଳେଷା'], ['Magha', 'ମଘା'],
    ['Purva Phalguni', 'ପୂର୍ବଫାଲ୍ଗୁନୀ'], ['Uttara Phalguni', 'ଉତ୍ତରଫାଲ୍ଗୁନୀ'], ['Hasta', 'ହସ୍ତା'], ['Chitra', 'ଚିତ୍ରା'],
    ['Swati', 'ସ୍ୱାତୀ'], ['Vishakha', 'ବିଶାଖା'], ['Anuradha', 'ଅନୁରାଧା'], ['Jyeshtha', 'ଜ୍ୟେଷ୍ଠା'], ['Mula', 'ମୂଳା'],
    ['Purva Ashadha', 'ପୂର୍ବାଷାଢ଼ା'], ['Uttara Ashadha', 'ଉତ୍ତରାଷାଢ଼ା'], ['Shravana', 'ଶ୍ରବଣା'], ['Dhanishtha', 'ଧନିଷ୍ଠା'],
    ['Shatabhisha', 'ଶତଭିଷା'], ['Purva Bhadrapada', 'ପୂର୍ବଭାଦ୍ରପଦ'], ['Uttara Bhadrapada', 'ଉତ୍ତରଭାଦ୍ରପଦ'], ['Revati', 'ରେବତୀ']
  ];
  // Odia solar months by sidereal sun sign (Mesha = Baisakha)
  const MONTH = [
    ['Baisakha', 'ବୈଶାଖ'], ['Jyeshtha', 'ଜ୍ୟେଷ୍ଠ'], ['Asadha', 'ଆଷାଢ଼'], ['Srabana', 'ଶ୍ରାବଣ'], ['Bhadraba', 'ଭାଦ୍ରବ'],
    ['Aswina', 'ଆଶ୍ୱିନ'], ['Kartika', 'କାର୍ତ୍ତିକ'], ['Margasira', 'ମାର୍ଗଶିର'], ['Pausa', 'ପୌଷ'], ['Magha', 'ମାଘ'],
    ['Phalguna', 'ଫାଲ୍ଗୁନ'], ['Chaitra', 'ଚୈତ୍ର']
  ];
  const WEEKDAY = [['Rabibar', 'ରବିବାର'], ['Sombar', 'ସୋମବାର'], ['Mangalbar', 'ମଙ୍ଗଳବାର'], ['Budhabar', 'ବୁଧବାର'],
    ['Gurubar', 'ଗୁରୁବାର'], ['Sukrabar', 'ଶୁକ୍ରବାର'], ['Sanibar', 'ଶନିବାର']];
  const RAHU_PART = [8, 2, 7, 5, 6, 4, 3]; // Sun..Sat, 1-based eighth of daytime

  const jd = (ms) => ms / 86400000 + 2440587.5;

  function sunLon(J) {
    const T = (J - 2451545) / 36525;
    const L0 = norm(280.46646 + 36000.76983 * T);
    const M = norm(357.52911 + 35999.05029 * T);
    const C = (1.914602 - 0.004817 * T) * sinD(M) + (0.019993 - 0.000101 * T) * sinD(2 * M) + 0.000289 * sinD(3 * M);
    const om = 125.04 - 1934.136 * T;
    return norm(L0 + C - 0.00569 - 0.00478 * sinD(om));
  }
  function moonLon(J) {
    const T = (J - 2451545) / 36525;
    const Lp = norm(218.3164477 + 481267.88123421 * T);
    const D = norm(297.8501921 + 445267.1114034 * T);
    const M = norm(357.5291092 + 35999.0502909 * T);
    const Mp = norm(134.9633964 + 477198.8675055 * T);
    const F = norm(93.2720950 + 483202.0175233 * T);
    const s = 6.288774 * sinD(Mp) + 1.274027 * sinD(2 * D - Mp) + 0.658314 * sinD(2 * D) + 0.213618 * sinD(2 * Mp)
      - 0.185116 * sinD(M) - 0.114332 * sinD(2 * F) + 0.058793 * sinD(2 * D - 2 * Mp) + 0.057066 * sinD(2 * D - M - Mp)
      + 0.053322 * sinD(2 * D + Mp) + 0.045758 * sinD(2 * D - M) - 0.040923 * sinD(M - Mp) - 0.034720 * sinD(D)
      - 0.030383 * sinD(M + Mp) + 0.015327 * sinD(2 * D - 2 * F) - 0.012528 * sinD(Mp + 2 * F) + 0.010980 * sinD(Mp - 2 * F)
      + 0.010675 * sinD(4 * D - Mp) + 0.010034 * sinD(3 * Mp) + 0.008548 * sinD(4 * D - 2 * Mp) - 0.007888 * sinD(2 * D + M - Mp)
      - 0.006766 * sinD(2 * D + M) - 0.005163 * sinD(D - Mp) + 0.004987 * sinD(D + M) + 0.004036 * sinD(2 * D - M + Mp);
    return norm(Lp + s);
  }
  function ayanamsa(J) { // Lahiri, approximate
    return 23.853 + ((J - 2451545) / 365.25) * 0.013969;
  }
  const elong = (ms) => { const J = jd(ms); return norm(moonLon(J) - sunLon(J)); };
  const tithiAt = (ms) => Math.floor(elong(ms) / 12); // 0..29
  const nakAt = (ms) => { const J = jd(ms); return Math.floor(norm(moonLon(J) - ayanamsa(J)) / (360 / 27)); };
  const signAt = (ms) => { const J = jd(ms); return Math.floor(norm(sunLon(J) - ayanamsa(J)) / 30); };

  // NOAA sunrise/sunset. Returns UTC ms for the local civil date (IST) given.
  function sunTimes(y, m, d, lat, lon) {
    const noonUtc = Date.UTC(y, m - 1, d, 12) - 5.5 * 3600000;
    const calc = (rising) => {
      let t = noonUtc;
      for (let k = 0; k < 3; k++) {
        const J = jd(t), T = (J - 2451545) / 36525;
        const L = sunLon(J);
        const eps = 23.439291 - 0.0130042 * T;
        const dec = Math.asin(sinD(eps) * sinD(L)) / RAD;
        const M = norm(357.52911 + 35999.05029 * T);
        const L0 = norm(280.46646 + 36000.76983 * T);
        const yv = Math.tan(eps / 2 * RAD) ** 2;
        const e = 0.016708634;
        const eqt = 4 / RAD * (yv * sinD(2 * L0) - 2 * e * sinD(M) + 4 * e * yv * sinD(M) * cosD(2 * L0) - 0.5 * yv * yv * sinD(4 * L0) - 1.25 * e * e * sinD(2 * M));
        const cosH = (cosD(90.833) - sinD(lat) * sinD(dec)) / (cosD(lat) * cosD(dec));
        const H = Math.acos(Math.max(-1, Math.min(1, cosH))) / RAD;
        const minutes = 720 - 4 * (lon + (rising ? H : -H)) - eqt;
        t = Date.UTC(y, m - 1, d) + minutes * 60000;
      }
      return t;
    };
    return { rise: calc(true), set: calc(false) };
  }

  function findChange(fnAt, start, maxHours) {
    const v0 = fnAt(start);
    let lo = start, hi = start;
    for (let h = 1; h <= maxHours; h++) { hi = start + h * 3600000; if (fnAt(hi) !== v0) break; lo = hi; }
    if (fnAt(hi) === v0) return null;
    for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (fnAt(mid) === v0) lo = mid; else hi = mid; }
    return hi;
  }

  function fmtTime(ms) {
    const d = new Date(ms + 5.5 * 3600000);
    let h = d.getUTCHours(), mi = d.getUTCMinutes();
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + String(mi).padStart(2, '0') + ' ' + ap;
  }
  function fmtTimeOd(ms) {
    const d = new Date(ms + 5.5 * 3600000);
    const h = d.getUTCHours(), mi = d.getUTCMinutes();
    const part = h < 4 ? 'ରାତି' : h < 12 ? 'ସକାଳ' : h < 16 ? 'ଦିନ' : h < 19 ? 'ସନ୍ଧ୍ୟା' : 'ରାତି';
    const OD = '୦୧୨୩୪୫୬୭୮୯';
    const s = ((h % 12) || 12) + ':' + String(mi).padStart(2, '0');
    return part + ' ' + s.replace(/[0-9]/g, (c) => OD[c]);
  }

  // Day info for a civil date in India (IST)
  function day(y, m, d, cityId) {
    const c = CITIES[cityId] || CITIES.bhubaneswar;
    const st = sunTimes(y, m, d, c[2], c[3]);
    const rise = st.rise, set = st.set;
    const t = tithiAt(rise);
    const tEnd = findChange(tithiAt, rise, 30);
    const n = nakAt(rise);
    const nEnd = findChange(nakAt, rise, 30);
    const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const part = (set - rise) / 8;
    const rk = RAHU_PART[wd] - 1;
    const sign = signAt(rise);
    const tithiIdx = t % 15;
    const isShukla = t < 15;
    const nameIdx = tithiIdx === 14 ? (isShukla ? 14 : 15) : tithiIdx;
    return {
      date: [y, m, d], weekday: WEEKDAY[wd], wd,
      tithiNum: t + 1, tithi: TITHI[nameIdx], paksha: isShukla ? ['Shukla', 'ଶୁକ୍ଳ'] : ['Krishna', 'କୃଷ୍ଣ'],
      tithiEnds: tEnd, nakshatra: NAK[n], nakIdx: n, nakEnds: nEnd,
      month: MONTH[sign], monthIdx: sign,
      sunrise: rise, sunset: set,
      rahu: [rise + part * rk, rise + part * (rk + 1)],
      manabasa: sign === 7 && wd === 4,
      city: c
    };
  }

  // ---- Lunar month (amanta: a month runs new moon to new moon, named by the sun's sign at its start) ----
  const DAYMS = 86400000, SYNODIC_RATE = 12.190749; // degrees of elongation per day
  const wrap180 = (a) => ((a + 540) % 360) - 180;
  function newMoonNear(t) {
    for (let i = 0; i < 6; i++) t -= wrap180(elong(t)) / SYNODIC_RATE * DAYMS;
    return t;
  }
  const nmCache = {};
  function lunarMonthAt(ms) {
    let nm = newMoonNear(ms - elong(ms) / SYNODIC_RATE * DAYMS);
    if (nm > ms) nm = newMoonNear(nm - 29.5 * DAYMS);
    const key = Math.round(nm / 3600000);
    if (nmCache[key]) return nmCache[key];
    const next = newMoonNear(nm + 29.53 * DAYMS);
    const s1 = signAt(nm), s2 = signAt(next);
    return (nmCache[key] = { idx: s1, adhika: s1 === s2, start: nm, end: next });
  }

  // Festivals: [lunar month index (Baisakha=0), tithi 1-30, English, Odia]
  const LUNAR_FEST = [
    [11, 9, 'Rama Navami', 'ରାମ ନବମୀ', 'noon'],
    [0, 3, 'Akshaya Tritiya · Chandana Yatra', 'ଅକ୍ଷୟ ତୃତୀୟା · ଚନ୍ଦନ ଯାତ୍ରା'],
    [1, 15, 'Snana Purnima', 'ଦେବସ୍ନାନ ପୂର୍ଣ୍ଣିମା'],
    [2, 2, 'Ratha Yatra', 'ରଥଯାତ୍ରା'],
    [2, 10, 'Bahuda Yatra', 'ବାହୁଡ଼ା ଯାତ୍ରା'],
    [3, 15, 'Gamha Purnima · Rakhi', 'ଗହ୍ମା ପୂର୍ଣ୍ଣିମା · ରାକ୍ଷୀ'],
    [4, 4, 'Ganesh Chaturthi', 'ଗଣେଶ ଚତୁର୍ଥୀ', 'noon'],
    [4, 5, 'Nuakhai', 'ନୂଆଖାଇ'],
    [5, 8, 'Durga Ashtami', 'ଦୁର୍ଗାଷ୍ଟମୀ'],
    [5, 10, 'Vijaya Dashami', 'ବିଜୟା ଦଶମୀ'],
    [5, 15, 'Kumar Purnima', 'କୁମାର ପୂର୍ଣ୍ଣିମା', 'eve'],
    [5, 30, 'Deepavali · Kali Puja', 'ଦୀପାବଳି · କାଳୀ ପୂଜା', 'eve'],
    [6, 15, 'Kartika Purnima · Boita Bandana', 'କାର୍ତ୍ତିକ ପୂର୍ଣ୍ଣିମା · ବୋଇତ ବନ୍ଦାଣ'],
    [9, 5, 'Basanta Panchami · Saraswati Puja', 'ବସନ୍ତ ପଞ୍ଚମୀ · ସରସ୍ୱତୀ ପୂଜା', 'noon'],
    [10, 15, 'Dola Purnima', 'ଦୋଳ ପୂର୍ଣ୍ଣିମା'],
    [9, 29, 'Maha Shivaratri', 'ମହାଶିବରାତ୍ରି', 'night'],
    [2, 11, 'Suna Besha', 'ସୁନା ବେଶ']
  ];
  const SOLAR_FEST = { 0: ['Maha Bishuba Sankranti · Odia New Year', 'ମହାବିଷୁବ ସଂକ୍ରାନ୍ତି · ଓଡ଼ିଆ ନୂଆବର୍ଷ'], 2: ['Raja Sankranti', 'ରଜ ସଂକ୍ରାନ୍ତି'],
    8: ['Dhanu Sankranti', 'ଧନୁ ସଂକ୍ରାନ୍ତି'], 9: ['Makara Sankranti', 'ମକର ସଂକ୍ରାନ୍ତି'] };

  // Festivals and observances for every day of a month: { day: [[en, od, kind], ...] }
  function monthEvents(y, m, cityId, infos) {
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const get = (d) => infos && infos[d] ? infos[d] : day(...dateAdd(y, m, d), cityId);
    const out = {};
    const once = {};
    const add = (d, e) => { if (d >= 1 && d <= days) (out[d] = out[d] || []).push(e); };
    // A festival is kept once per lunar month (if its tithi repeats, the first day counts).
    const addFest = (d, f, lm) => { const k = f[2] + '|' + Math.round(lm.start / 3600000); if (once[k]) return; once[k] = 1; add(d, [f[2], f[3], 'fest']); };
    for (let d = 0; d <= days; d++) {
      const x = get(d), nx = get(d + 1);
      const t = x.tithiNum, tn = nx.tithiNum;
      const lm = lunarMonthAt(x.sunrise);
      // tithis that rule this day: the one at sunrise, plus any skipped before tomorrow's sunrise
      const ruled = [t];
      const diff = (tn - t + 30) % 30;
      for (let k = 1; k < diff; k++) ruled.push(((t + k - 1) % 30) + 1);
      const dd = d;
      // Festivals kept at midday, in the evening or at midnight (Shivaratri) use the tithi at that time.
      const noon = (x.sunrise + x.sunset) / 2, eve = x.sunset + 1.5 * 3600000;
      LUNAR_FEST.forEach((f) => {
        if (!f[4]) return;
        const at = f[4] === 'noon' ? noon : f[4] === 'night' ? (x.sunset + nx.sunrise) / 2 : eve;
        const lmt = lunarMonthAt(at);
        if (!lmt.adhika && lmt.idx === f[0] && tithiAt(at) + 1 === f[1]) addFest(dd, f, lmt);
      });
      ruled.forEach((tt) => {
        if (!lm.adhika) LUNAR_FEST.forEach((f) => { if (!f[4] && f[0] === lm.idx && f[1] === tt) addFest(dd, f, lm); });
        if (tt === 11 || tt === 26) add(dd, ['Ekadashi', 'ଏକାଦଶୀ', 'vrat']);
        if (tt === 15) add(dd, ['Purnima', 'ପୂର୍ଣ୍ଣିମା', 'moon']);
        if (tt === 30) add(dd, ['Amabasya', 'ଅମାବାସ୍ୟା', 'moon']);
      });
      if (nx.monthIdx !== x.monthIdx) {
        const sf = SOLAR_FEST[nx.monthIdx];
        // Sankranti: the civil date (IST) on which the sun enters the new sign
        let lo = x.sunrise, hi = nx.sunrise;
        for (let i = 0; i < 25; i++) { const mid = (lo + hi) / 2; if (signAt(mid) === x.monthIdx) lo = mid; else hi = mid; }
        const midnight = Date.UTC(...dateAdd(y, m, d + 1).map((v, i) => i === 1 ? v - 1 : v)) - 5.5 * 3600000;
        add(hi < midnight ? dd : dd + 1, sf ? [sf[0], sf[1], 'fest'] : [MONTH[nx.monthIdx][0] + ' Sankranti', MONTH[nx.monthIdx][1] + ' ସଂକ୍ରାନ୍ତି', 'sank']);
      }
      if (x.manabasa) add(dd, ['Manabasa Gurubar', 'ମାଣବସା ଗୁରୁବାର', 'fest']);
    }
    // keep each name once per day
    Object.keys(out).forEach((k) => { const seen = {}; out[k] = out[k].filter((e) => (seen[e[0]] ? false : (seen[e[0]] = 1))); });
    return out;
  }
  function dateAdd(y, m, d) {
    const t = new Date(Date.UTC(y, m - 1, d));
    return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()];
  }

  if (typeof window !== 'undefined') window.PS_PANJI = { day, fmtTime, fmtTimeOd, CITIES, WEEKDAY, MONTH, NAK, TITHI, monthEvents, lunarMonthAt };
  if (typeof module !== 'undefined') module.exports = { day, fmtTime, fmtTimeOd, CITIES, monthEvents, lunarMonthAt, MONTH };
})();
