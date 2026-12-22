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
    leaves: ['leaves', 'ପତ୍ର'], set: ['set', 'ସେଟ'],
    hala: ['pair', 'ହଳ'], jodi: ['pair', 'ଯୋଡ଼ା'], khanda: ['piece', 'ଖଣ୍ଡ'], m: ['m', 'ମିଟର'], murti: ['murti', 'ମୂର୍ତ୍ତି'],
    box: ['box', 'ଡବା'], rs: ['₹', 'ଟଙ୍କା'], kandi: ['bunch', 'କାନ୍ଦି'], feni: ['hand', 'ଫେଣି'], bida: ['bundle', 'ବିଡ଼ା'], bag: ['bag', 'ବସ୍ତା']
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
      en: 'Griha Prabesha', od: 'ଗୃହ ପ୍ରବେଶ', guests: 25, hidden: true,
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
      en: 'Bahaghara (wedding)', od: 'ବାହାଘର', guests: 0, hidden: true,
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

  // ---- The purohit's own lists (js/lists.js) become templates with one "Samagri" section ----
  const UNIT_OD = { 'ଟି': 'pc', 'ଗ୍ରାମ': 'g', 'kg': 'kg', 'ଲିଟର': 'L', 'ହଳ': 'hala', 'ଯୋଡ଼ା': 'jodi', 'ଖଣ୍ଡ': 'khanda', 'ମିଟର': 'm',
    'ପ୍ୟାକେଟ': 'pkt', 'ଡଜନ': 'dozen', 'ମୂର୍ତ୍ତି': 'murti', 'ଡବା': 'box', 'ସେଟ': 'set', 'ଟଙ୍କା': 'rs', 'କାନ୍ଦି': 'kandi', 'ଫେଣି': 'feni', 'ବିଡ଼ା': 'bida', 'ବସ୍ତା': 'bag' };
  const translit = (function () {
    const V = { 'ଅ': 'a', 'ଆ': 'a', 'ଇ': 'i', 'ଈ': 'i', 'ଉ': 'u', 'ଊ': 'u', 'ଋ': 'ru', 'ଏ': 'e', 'ଐ': 'ai', 'ଓ': 'o', 'ଔ': 'au' };
    const M = { 'ା': 'a', 'ି': 'i', 'ୀ': 'i', 'ୁ': 'u', 'ୂ': 'u', 'ୃ': 'ru', 'େ': 'e', 'ୈ': 'ai', 'ୋ': 'o', 'ୌ': 'au' };
    const C = { 'କ': 'k', 'ଖ': 'kh', 'ଗ': 'g', 'ଘ': 'gh', 'ଙ': 'ng', 'ଚ': 'ch', 'ଛ': 'chh', 'ଜ': 'j', 'ଝ': 'jh', 'ଞ': 'n', 'ଟ': 't', 'ଠ': 'th',
      'ଡ': 'd', 'ଢ': 'dh', 'ଣ': 'n', 'ତ': 't', 'ଥ': 'th', 'ଦ': 'd', 'ଧ': 'dh', 'ନ': 'n', 'ପ': 'p', 'ଫ': 'ph', 'ବ': 'b', 'ଭ': 'bh', 'ମ': 'm',
      'ଯ': 'j', 'ୟ': 'y', 'ର': 'r', 'ଲ': 'l', 'ଳ': 'l', 'ୱ': 'w', 'ଶ': 'sh', 'ଷ': 'sh', 'ସ': 's', 'ହ': 'h', 'ଡ଼': 'd', 'ଢ଼': 'dh' };
    return function (w) {
      w = w.normalize('NFC').replace(/ଡ଼/g, 'ଡ଼').replace(/ଢ଼/g, 'ଢ଼');
      let out = '';
      const ch = [...w];
      for (let i = 0; i < ch.length; i++) {
        const c = ch[i], n = ch[i + 1];
        if (V[c]) { out += V[c]; continue; }
        if (C[c] || (c + (n || '')) in C) {
          let base = c; if (n === '଼') { base = c + n; i++; }
          out += C[base] || '';
          const nx = ch[i + 1];
          if (nx === '୍') { i++; continue; }
          if (M[nx]) { out += M[nx]; i++; continue; }
          const after = ch[i + 1];
          const endWord = !after || /[\s(),.]/.test(after);
          out += endWord ? '' : 'a';
          continue;
        }
        if (c === 'ଂ' || c === 'ଁ') { out += 'n'; continue; }
        if (c === 'ଃ') { out += 'h'; continue; }
        out += c;
      }
      return out.replace(/ngg/g, 'ng').replace(/ngk/g, 'nk').replace(/(^|[\s(])([a-z])/g, (m, a, b) => a + b.toUpperCase());
    };
  })();
  // Word-by-word English for names not in the glossary (photo, cloth, saree, small, big…)
  const WORDS = { 'ଫୋଟ': 'photo', 'ଛୋଟ': 'small', 'ବଡ଼': 'big', 'ଲୁଗା': 'cloth', 'ଶାଢ଼ୀ': 'saree', 'ଡାଳ': 'twig', 'ଫୁଲ': 'flower', 'ପତ୍ର': 'leaves',
    'ମାଳ': 'garland', 'ମାଳୀ': 'mala', 'ଗାମୁଛା': 'gamuchha', 'ମଠା': 'silk cloth', 'ଘେର': 'frame', 'ଦୀପ': 'diya', 'ଅଖଣ୍ଡ': 'akhanda', 'ଗଛ': 'plant',
    'ତେଲ': 'oil', 'ଗୁଣ୍ଡ': 'powder', 'କାଠ': 'wood', 'ପିତଳ': 'brass', 'ଥାଳି': 'plate', 'ନାଲି': 'red', 'ଧଳା': 'white', 'କଳା': 'black', 'ହଳଦିଆ': 'yellow',
    'ସବୁଜ': 'green', 'ନୀଳ': 'blue', 'ଗୋଲାପି': 'pink', 'କମଳା': 'orange', 'ବାଇଗଣି': 'purple', 'ନୂଆ': 'new', 'ପତାକା': 'flag', 'ଦକ୍ଷିଣା': 'dakshina',
    'ଚନ୍ଦନ': 'sandal', 'ମୃତ୍ତିକା': 'soil', 'ପାତ୍ରୀ': 'vessel', 'ସୂତା': 'thread', 'ଗୋଟା': 'whole', 'କଞ୍ଚା': 'raw', 'ପାଚିଲା': 'ripe', 'ଫଳ': 'fruit', 'ଲଡୁ': 'laddu', 'ବରଣ': 'barana', 'ପୂଜା': 'puja', 'କଟନ': 'cotton', 'ଗୋଡ଼': 'foot', 'ଧୁଆ': 'washing', 'ଡାଲା': 'tray', 'ଢାଳ': 'water pot', 'ଗିନା': 'bowl', 'କରିଆ': 'cloth piece', 'ଲୁହା': 'iron', 'କପଡ଼ା': 'cloth', 'ବହି': 'book', 'ଘଡ଼ି': 'pot', 'ମାଠିଆ': 'pitcher', 'ଚାଉଳ': 'rice', 'ଡାଲି': 'dal' };
  function englishName(name) {
    if (/^[\x00-\x7F]+$/.test(name)) return name;
    const out = name.split(/(\s+|[(),])/).map((w) => (WORDS[w] || (/[\u0B00-\u0B7F]/.test(w) ? translit(w) : w))).join('');
    return out.charAt(0).toUpperCase() + out.slice(1);
  }
  // Purohit's own lists (js/lists.js, or a newer signed content.json from OMJMDKS). Can be re-applied later.
  const ownMeta = {};
  function applyLists(LISTS, G) {
    G = G || {};
    Object.keys(ownMeta).forEach((id) => { delete T[id]; delete ownMeta[id]; });
    Object.entries(LISTS || {}).forEach(([id, v]) => {
      if (!Array.isArray(v) || typeof v[2] !== 'string') return;
      const [en, od, text] = v;
      const rows = [];
      text.split('\n').map((l) => l.trim()).filter(Boolean).forEach((line) => {
        const i = line.lastIndexOf(':');
        const name = (i >= 0 ? line.slice(0, i) : line).trim();
        let q = (i >= 0 ? line.slice(i + 1) : '').trim();
        const unsure = /\?$/.test(q) || /\?$/.test(name);
        q = q.replace(/\?$/, '').trim();
        const clean = name.replace(/\?$/, '');
        const key = 'o:' + clean;
        I[key] = [G[clean] || englishName(clean), clean];
        let n = null, unit = '';
        if (q === '~') unit = 'asneeded';
        else if (q) { const m = q.match(/^([0-9.]+)\s*(.*)$/); if (m) { n = Number(m[1]); unit = UNIT_OD[m[2].trim()] || m[2].trim() || 'pc'; } }
        rows.push([key, n, unit, 0, unsure ? 1 : 0]);
      });
      T[id] = { en: String(en), od: String(od), guests: 0, own: 1, samagri: rows };
      ownMeta[id] = 1;
    });
    // Lists that were merged into another one: old bookings and old QR links still open the new list.
    const ALIAS = { shubha: 'yajna' };
    Object.entries(ALIAS).forEach(([old, to]) => {
      if (!T[old] && T[to]) { T[old] = Object.assign({}, T[to], { hidden: 1 }); ownMeta[old] = 1; }
    });
  }
  if (window.PS_LISTS) applyLists(window.PS_LISTS.LISTS, window.PS_LISTS.GLOSS);

  const SECTIONS = [
    ['samagri', 'Samagri', 'ସାମଗ୍ରୀ', 'Samagri', 'ସାମଗ୍ରୀ'],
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
    if (unit === 'asneeded') return { en: 'as needed', od: 'ଆବଶ୍ୟକ ମତେ' };
    if (n == null) return { en: '', od: '' };
    const u = U[unit] || [unit, unit];
    const en = (String(n) + (u[0] ? ' ' + u[0] : '')).trim();
    const od = odNum(n) + ' ' + u[1];
    return { en, od };
  }
  // Free text typed by the purohit, e.g. "2 kg" / "୨ କି.ଗ୍ରା." -> shown in both languages
  const toLatinDigits = (s) => String(s).replace(/[୦-୯]/g, (d) => OD_DIGITS.indexOf(d));
  function textQty(t) {
    t = String(t).trim();
    const m = toLatinDigits(t).match(/^([0-9.]+)\s*(.*)$/);
    if (m) {
      const word = m[2].trim();
      const code = UNIT_OD[word] || Object.keys(U).find((k) => U[k][0] === word || U[k][1] === word || k === word);
      if (code) return qty(Number(m[1]), code);
      return { en: (m[1] + ' ' + word).trim(), od: (odNum(m[1]) + ' ' + word).trim() };
    }
    return { en: t, od: t };
  }

  // Build the full list for a template: [{section, key, en, od, qEn, qOd, edited, blank, unsure}]
  // opts: excluded, extras, qty (per booking edits {key: text}), defaults (purohit's own master defaults {key: text})
  function buildList(tplId, guests, opts) {
    const t = T[tplId];
    if (!t) return [];
    opts = opts || {};
    const g = guests == null ? t.guests : guests;
    const ex = new Set(opts.excluded || []);
    const edits = opts.qty || {}, defs = opts.defaults || {};
    const out = [];
    SECTIONS.forEach(([sec]) => {
      (t[sec] || []).forEach((r, i) => {
        const key = sec + i;
        if (ex.has(key)) return;
        const item = I[r[0]] || [r[0], r[0]];
        let n = r[1], unit = r[2];
        if (r[3]) { [n, unit] = scaled(r[1] * Math.max(1, g), r[2]); }
        let q = qty(n, unit), edited = false, master = false;
        if (defs[key] != null && defs[key] !== '') { q = textQty(defs[key]); master = true; }
        if (edits[key] != null && edits[key] !== '') { q = textQty(edits[key]); edited = true; }
        out.push({ section: sec, key, code: r[0], en: item[0], od: item[1], qEn: q.en, qOd: q.od, edited, master, blank: !q.en, unsure: !!r[4] });
      });
    });
    (opts.extras || []).forEach((x, i) => {
      const q = textQty(x[2] || '');
      out.push({ section: x[3] || 'other', key: 'x' + i, en: x[0], od: x[1] || x[0], qEn: q.en, qOd: q.od, extra: true, blank: !q.en });
    });
    return out;
  }

  window.PS_DATA = { ITEMS: I, UNITS: U, TEMPLATES: T, SECTIONS, odNum, buildList, textQty, translit, applyLists };
})();
