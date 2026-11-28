// Puja templates and samagri (items) in English and Odia.
// Quantities are starting defaults — every priest should adjust them to his own practice.
(function () {
  const I = {
    haladi: ['Haladi (turmeric)', 'ହଳଦୀ'], sindura: ['Sindura', 'ସିନ୍ଦୁର'], chandana: ['Chandana (sandal)', 'ଚନ୍ଦନ'],
    kumkum: ['Kumkum', 'କୁମକୁମ'], arua: ['Arua chaula', 'ଅରୁଆ ଚାଉଳ'], pana: ['Pana (betel leaf)', 'ପାନ'],
    gua: ['Gua (betel nut)', 'ଗୁଆ'], nadia: ['Nadia (coconut)', 'ନଡ଼ିଆ'], nadia_purna: ['Nadia (for purnahuti)', 'ପୂର୍ଣ୍ଣାହୁତି ନଡ଼ିଆ'],
    kadali: ['Kadali (banana)', 'କଦଳୀ'], phula: ['Phula (flowers)', 'ଫୁଲ'], mala: ['Mala (garland)', 'ଫୁଲ ମାଳ'],
    tulasi: ['Tulasi', 'ତୁଳସୀ'], dubba: ['Dubba (durva grass)', 'ଦୁବ'], bela: ['Bela patra', 'ବେଲ ପତ୍ର'],
    dhupa: ['Dhupa (incense)', 'ଧୂପ'], karpura: ['Karpura (camphor)', 'କର୍ପୂର'], ghia: ['Ghia (ghee)', 'ଘିଅ'],
    dipa: ['Dipa (diya)', 'ଦୀପ'], salita: ['Salita (cotton wick)', 'ସଳିତା'], diasili: ['Diasili (matches)', 'ଦିଆସିଲି'],
    kalasa: ['Kalasa', 'କଳସ'], amba_pallava: ['Amba pallava (mango leaves)', 'ଆମ୍ବ ପଲ୍ଲବ'], ganga_jala: ['Ganga jala', 'ଗଙ୍ଗା ଜଳ'],
    madhu: ['Madhu (honey)', 'ମହୁ'], dahi: ['Dahi (curd)', 'ଦହି'], kshira: ['Kshira (milk)', 'କ୍ଷୀର'],
    chini: ['Chini (sugar)', 'ଚିନି'], gud: ['Gud (jaggery)', 'ଗୁଡ଼'], chuda: ['Chuda (flattened rice)', 'ଚୁଡ଼ା'],
    atta: ['Atta (wheat flour)', 'ଅଟା'], chhena: ['Chhena', 'ଛେନା'], gujurati: ['Gujurati (cardamom)', 'ଗୁଜୁରାତି'],
    kaju_kismis: ['Kaju & kismis', 'କାଜୁ, କିସମିସ'], pachila_kadali: ['Pachila kadali (ripe banana)', 'ପାଚିଲା କଦଳୀ'],
    nadia_kora: ['Nadia kora (grated coconut)', 'ନଡ଼ିଆ କୋରା'], kadali_patra: ['Kadali patra (banana leaf)', 'କଦଳୀ ପତ୍ର'],
    homa_kunda: ['Homa kunda', 'ହୋମ କୁଣ୍ଡ'], amba_katha: ['Amba katha (mango wood)', 'ଆମ୍ବ କାଠ'],
    havan_mix: ['Havan samagri mix', 'ହୋମ ସାମଗ୍ରୀ'], kala_rasi: ['Kala rasi (black sesame)', 'କଳା ରାଶି'],
    jaba: ['Jaba (barley)', 'ଯବ'], guggula: ['Guggula', 'ଗୁଗୁଳ'], kusha: ['Kusha', 'କୁଶ'],
    nua_luga: ['Nua luga (new cloth)', 'ନୂଆ ଲୁଗା'], gamucha: ['Gamucha', 'ଗାମୁଛା'], paita: ['Paita (sacred thread)', 'ପଇତା'],
    thali: ['Thali (plate)', 'ଥାଳି'], ghanti: ['Ghanti (bell)', 'ଘଣ୍ଟି'], sankha: ['Sankha (conch)', 'ଶଙ୍ଖ'],
    asana: ['Asana / pidha', 'ଆସନ, ପିଢ଼ା'], pala_pothi: ['Pala pothi', 'ପାଲା ପୋଥି'],
    gobara: ['Gobara (cow dung)', 'ଗୋବର'], nua_handi: ['Nua handi (new pot)', 'ନୂଆ ହାଣ୍ଡି'],
    navagraha: ['Navagraha samagri', 'ନବଗ୍ରହ ସାମଗ୍ରୀ'], mana: ['Mana (measuring basket)', 'ମାଣ'],
    dhana: ['Dhana (paddy)', 'ଧାନ'], lakshmi_photo: ['Maa Laxmi photo / idol', 'ମା\' ଲକ୍ଷ୍ମୀଙ୍କ ଫଟୋ'],
    chaula_gunda: ['Chaula gunda (rice flour)', 'ଚାଉଳ ଗୁଣ୍ଡ'], danda: ['Danda (staff)', 'ଦଣ୍ଡ'],
    kaupina: ['Kaupina', 'କୌପୀନ'], bhikshya_patra: ['Bhikshya patra (alms bowl)', 'ଭିକ୍ଷା ପାତ୍ର'],
    lia: ['Lia (popped rice)', 'ଲିଆ'], sila_pua: ['Sila pua (grinding stone)', 'ଶିଳ ପୁଆ'],
    muga_dali: ['Muga dali (moong dal)', 'ମୁଗ ଡାଲି'], tarkari: ['Tarkari (vegetables)', 'ପରିବା'],
    ada: ['Ada (ginger)', 'ଅଦା'], jira: ['Jira (cumin)', 'ଜିରା'], luna: ['Luna (salt)', 'ଲୁଣ'],
    dhatura: ['Dudura phula (dhatura)', 'ଦୁଦୁରା ଫୁଲ'], bibhuti: ['Bibhuti (holy ash)', 'ବିଭୂତି'],
    rudraksha: ['Rudraksha mala', 'ରୁଦ୍ରାକ୍ଷ ମାଳି'], chhata: ['Chhata (umbrella, for daana)', 'ଛତା']
  };

  const U = {
    pkt: ['pkt', 'ପ୍ୟାକେଟ'], kg: ['kg', 'କି.ଗ୍ରା.'], g: ['g', 'ଗ୍ରାମ'], L: ['L', 'ଲିଟର'], ml: ['ml', 'ମି.ଲି.'],
    dozen: ['dozen', 'ଡଜନ'], mala: ['mala', 'ମାଳ'], bunch: ['bunch', 'ମୁଠା'], pc: ['', 'ଟି'],
    leaves: ['leaves', 'ପତ୍ର'], set: ['set', 'ସେଟ']
  };

  const P = [['haladi', 1, 'pkt'], ['sindura', 1, 'pkt'], ['chandana', 1, 'pkt'], ['arua', 1, 'kg'], ['pana', 21, 'pc'],
    ['gua', 21, 'pc'], ['nadia', 2, 'pc'], ['kadali', 1, 'dozen'], ['phula', 500, 'g'], ['mala', 5, 'pc'], ['tulasi', 1, 'bunch'],
    ['dubba', 1, 'bunch'], ['dhupa', 1, 'pkt'], ['karpura', 1, 'pkt'], ['ghia', 250, 'g'], ['dipa', 5, 'pc'],
    ['salita', 1, 'pkt'], ['diasili', 1, 'pkt'], ['kalasa', 1, 'pc'], ['amba_pallava', 5, 'leaves']];
  const H = [['homa_kunda', 1, 'pc'], ['amba_katha', 2, 'kg'], ['ghia', 500, 'g'], ['havan_mix', 500, 'g'], ['kala_rasi', 250, 'g'],
    ['jaba', 250, 'g'], ['arua', 250, 'g'], ['guggula', 50, 'g'], ['kusha', 1, 'bunch'], ['karpura', 1, 'pkt'], ['nadia_purna', 1, 'pc']];
  const O = [['nua_luga', 1, 'set'], ['gamucha', 2, 'pc'], ['paita', 2, 'pc'], ['thali', 2, 'pc'], ['ghanti', 1, 'pc'],
    ['sankha', 1, 'pc'], ['asana', 2, 'pc'], ['kadali_patra', 5, 'pc']];
  const set = (base, changes, extra) => {
    const out = base.map((r) => (changes && changes[r[0]] ? [r[0]].concat(changes[r[0]]) : r.slice()))
      .filter((r) => !(changes && changes[r[0]] === null));
    return out.concat(extra || []);
  };
  const KSHIRI = [['arua', 15, 'g', 1], ['kshira', 150, 'ml', 1], ['chini', 25, 'g', 1], ['gujurati', 0.3, 'g', 1],
    ['kaju_kismis', 5, 'g', 1], ['ghia', 5, 'g', 1], ['kadali_patra', 1, 'pc', 1]];
  const KHECHUDI = [['arua', 75, 'g', 1], ['muga_dali', 40, 'g', 1], ['ghia', 10, 'g', 1], ['tarkari', 100, 'g', 1],
    ['ada', 2, 'g', 1], ['jira', 1, 'g', 1], ['luna', 3, 'g', 1], ['kadali_patra', 1, 'pc', 1]];

  // Bhoga rows: [item, amount per guest, unit, 1]
  const T = {
    satyanarayan: {
      en: 'Satyanarayan Pala', od: 'ସତ୍ୟନାରାୟଣ ପାଲା', guests: 20,
      puja: set(P, null, [['pala_pothi', 1, 'pc']]),
      havan: [],
      bhogaEn: 'Sirini prasad', bhogaOd: 'ସିରିଣି ପ୍ରସାଦ',
      bhoga: [['pachila_kadali', 0.6, 'pc', 1], ['kshira', 100, 'ml', 1], ['chuda', 25, 'g', 1], ['atta', 25, 'g', 1],
        ['chini', 40, 'g', 1], ['nadia_kora', 0.1, 'pc', 1], ['chhena', 20, 'g', 1], ['gujurati', 0.5, 'g', 1],
        ['kaju_kismis', 5, 'g', 1], ['kadali_patra', 1, 'pc', 1]],
      other: O
    },
    grihaprabesha: {
      en: 'Griha Prabesha', od: 'ଗୃହ ପ୍ରବେଶ', guests: 25,
      puja: set(P, null, [['ganga_jala', 1, 'L'], ['gobara', 1, 'pkt'], ['nua_handi', 1, 'pc'], ['kshira', 1, 'L'], ['navagraha', 1, 'set']]),
      havan: H,
      bhogaEn: 'Kshiri prasad', bhogaOd: 'ଖିରି ପ୍ରସାଦ', bhoga: KSHIRI,
      other: O
    },
    manabasa: {
      en: 'Manabasa Laxmi Puja', od: 'ମାଣବସା ଲକ୍ଷ୍ମୀ ପୂଜା', guests: 10,
      puja: set(P, { pana: [11, 'pc'], gua: [11, 'pc'], nadia: [1, 'pc'], kadali: [6, 'pc'], mala: [2, 'pc'], dubba: null, kalasa: null, amba_pallava: null },
        [['mana', 1, 'pc'], ['dhana', 2, 'kg'], ['lakshmi_photo', 1, 'pc'], ['chaula_gunda', 250, 'g']]),
      havan: [],
      bhogaEn: 'Manda & Kakara pitha', bhogaOd: 'ମଣ୍ଡା, କାକରା ପିଠା',
      bhoga: [['chaula_gunda', 40, 'g', 1], ['gud', 25, 'g', 1], ['nadia_kora', 0.1, 'pc', 1], ['chhena', 15, 'g', 1],
        ['gujurati', 0.3, 'g', 1], ['ghia', 5, 'g', 1], ['kadali_patra', 1, 'pc', 1]],
      other: [['nua_luga', 1, 'set'], ['thali', 2, 'pc'], ['ghanti', 1, 'pc'], ['sankha', 1, 'pc'], ['asana', 1, 'pc']]
    },
    bratopanayana: {
      en: 'Bratopanayana (Brata ghara)', od: 'ବ୍ରତୋପନୟନ (ବ୍ରତଘର)', guests: 40,
      puja: set(P, { haladi: [2, 'pkt'] }, [['danda', 1, 'pc'], ['kaupina', 1, 'pc'], ['bhikshya_patra', 1, 'pc'], ['ganga_jala', 1, 'L']]),
      havan: set(H, { ghia: [1, 'kg'], amba_katha: [3, 'kg'] }),
      bhogaEn: 'Khechudi bhoga', bhogaOd: 'ଖେଚୁଡ଼ି ଭୋଗ', bhoga: KHECHUDI,
      other: set(O, { nua_luga: [3, 'set'], paita: [5, 'pc'] })
    },
    bahaghara: {
      en: 'Bahaghara (wedding)', od: 'ବାହାଘର', guests: 0,
      puja: set(P, { haladi: [500, 'g'], sindura: [2, 'pkt'], kalasa: [2, 'pc'], mala: [4, 'pc'], arua: [2, 'kg'] },
        [['lia', 1, 'kg'], ['sila_pua', 1, 'pc'], ['ganga_jala', 1, 'L'], ['navagraha', 1, 'set']]),
      havan: set(H, { ghia: [1, 'kg'], amba_katha: [3, 'kg'] }),
      bhoga: [],
      other: set(O, { nua_luga: [2, 'set'], paita: [4, 'pc'] })
    },
    shraddha: {
      en: 'Shraddha', od: 'ଶ୍ରାଦ୍ଧ', guests: 11,
      puja: [['kusha', 2, 'bunch'], ['kala_rasi', 250, 'g'], ['jaba', 250, 'g'], ['arua', 1, 'kg'], ['ghia', 250, 'g'],
        ['madhu', 100, 'g'], ['kshira', 500, 'ml'], ['tulasi', 1, 'bunch'], ['phula', 250, 'g'], ['dhupa', 1, 'pkt'],
        ['dipa', 2, 'pc'], ['chandana', 1, 'pkt'], ['ganga_jala', 1, 'L'], ['kadali', 6, 'pc'], ['pana', 11, 'pc'], ['gua', 11, 'pc']],
      havan: [],
      bhogaEn: 'Pinda & bhoga', bhogaOd: 'ପିଣ୍ଡ, ଭୋଗ',
      bhoga: [['arua', 100, 'g', 1], ['muga_dali', 30, 'g', 1], ['ghia', 10, 'g', 1], ['tarkari', 100, 'g', 1],
        ['kshira', 100, 'ml', 1], ['chini', 20, 'g', 1], ['kadali_patra', 1, 'pc', 1]],
      other: [['nua_luga', 1, 'set'], ['gamucha', 2, 'pc'], ['thali', 1, 'pc'], ['asana', 2, 'pc'], ['chhata', 1, 'pc']]
    },
    rudrabhisheka: {
      en: 'Rudrabhisheka', od: 'ରୁଦ୍ରାଭିଷେକ', guests: 15,
      puja: [['bela', 108, 'leaves'], ['kshira', 2, 'L'], ['dahi', 500, 'g'], ['ghia', 250, 'g'], ['madhu', 250, 'g'],
        ['chini', 500, 'g'], ['ganga_jala', 1, 'L'], ['dhatura', 11, 'pc'], ['bibhuti', 1, 'pkt'], ['chandana', 1, 'pkt'],
        ['phula', 500, 'g'], ['mala', 2, 'pc'], ['dhupa', 1, 'pkt'], ['dipa', 5, 'pc'], ['karpura', 1, 'pkt'],
        ['kadali', 1, 'dozen'], ['nadia', 2, 'pc'], ['pana', 11, 'pc'], ['gua', 11, 'pc'], ['rudraksha', 1, 'pc']],
      havan: H,
      bhogaEn: 'Kshiri prasad', bhogaOd: 'ଖିରି ପ୍ରସାଦ', bhoga: KSHIRI,
      other: [['thali', 2, 'pc'], ['ghanti', 1, 'pc'], ['sankha', 1, 'pc'], ['asana', 2, 'pc'], ['gamucha', 2, 'pc']]
    }
  };

  const SECTIONS = [
    ['puja', 'Puja samagri', 'ପୂଜା ସାମଗ୍ରୀ', 'Puja', 'ପୂଜା'],
    ['havan', 'Havan samagri', 'ହୋମ ସାମଗ୍ରୀ', 'Havan', 'ହୋମ'],
    ['bhoga', 'Bhoga / cooking', 'ଭୋଗ ରନ୍ଧା ସାମଗ୍ରୀ', 'Bhoga', 'ଭୋଗ'],
    ['other', 'Others', 'ଅନ୍ୟାନ୍ୟ', 'Others', 'ଅନ୍ୟ']
  ];

  const OD_DIGITS = '୦୧୨୩୪୫୬୭୮୯';
  const odNum = (s) => String(s).replace(/[0-9]/g, (d) => OD_DIGITS[d]);

  function scaled(n, unit) {
    if (unit === 'g' && n >= 1000) return [Math.round(n / 100) / 10, 'kg'];
    if (unit === 'ml' && n >= 1000) return [Math.round(n / 100) / 10, 'L'];
    if (unit === 'g' || unit === 'ml') return [n < 10 ? Math.round(n * 10) / 10 : Math.round(n / 5) * 5 || Math.round(n), unit];
    if (unit === 'pc' || unit === 'leaves') return [Math.ceil(n - 1e-9), unit];
    return [Math.round(n * 10) / 10, unit];
  }

  function qty(n, unit) {
    const u = U[unit] || [unit, unit];
    const en = (String(n) + (u[0] ? ' ' + u[0] : '')).trim();
    const od = odNum(n) + ' ' + u[1];
    return { en, od };
  }

  // Build the full list for a template: [{section, key, en, od, qEn, qOd}]
  function buildList(tplId, guests, opts) {
    const t = T[tplId];
    if (!t) return [];
    opts = opts || {};
    const g = guests == null ? t.guests : guests;
    const ex = new Set(opts.excluded || []);
    const out = [];
    SECTIONS.forEach(([sec]) => {
      (t[sec] || []).forEach((r, i) => {
        const key = sec + i;
        if (ex.has(key)) return;
        const item = I[r[0]] || [r[0], r[0]];
        let n = r[1], unit = r[2];
        if (r[3]) { [n, unit] = scaled(r[1] * Math.max(1, g), r[2]); }
        const q = qty(n, unit);
        out.push({ section: sec, key, en: item[0], od: item[1], qEn: q.en, qOd: q.od });
      });
    });
    (opts.extras || []).forEach((x, i) => {
      out.push({ section: x[3] || 'other', key: 'x' + i, en: x[0], od: x[1] || x[0], qEn: x[2] || '', qOd: odNum(x[2] || ''), extra: true });
    });
    return out;
  }

  window.PS_DATA = { ITEMS: I, UNITS: U, TEMPLATES: T, SECTIONS, odNum, buildList };
})();
