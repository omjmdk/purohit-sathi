// Splash screen (every opening) + optional App lock (PIN / pattern / fingerprint) with recovery code.
// The lock covers the whole app until the right PIN, pattern, fingerprint or recovery code is given.
(function () {
  const LS = 'ps.lock.v1';
  const RELOCK_MS = 2 * 60 * 1000;
  const OD = '୦୧୨୩୪୫୬୭୮୯';
  const read = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } };
  const write = (s) => { try { localStorage.setItem(LS, JSON.stringify(s)); } catch (e) {} };
  const enc = (s) => new TextEncoder().encode(s);
  const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  async function hash(salt, secret) {
    if (window.crypto && crypto.subtle) return hex(await crypto.subtle.digest('SHA-256', enc('ps-lock:' + salt + ':' + secret)));
    let h = 0; const s = salt + secret; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return 'x' + h;
  }
  const rand = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return a; };
  const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const newRecovery = () => { const r = rand(8); let s = ''; r.forEach((x) => { s += ALPH[x % ALPH.length]; }); return 'KALI-' + s.slice(0, 4) + '-' + s.slice(4); };
  const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

  const FP_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 11v3a8 8 0 0 1-1.2 4.2M8 9.5a4 4 0 0 1 8 .5v3c0 2.4.5 4.3 1.3 5.6M5.5 7.5A8 8 0 0 1 20 10.5v2.3M4 12v.5a10 10 0 0 0 1 4.3M15.2 21a12 12 0 0 1-1.2-4.6"/></svg>';
  const DEL_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="M17 9l-6 6M11 9l6 6"/></svg>';

  let root, mode = 'pin', entry = '', fails = 0, waitUntil = 0, onUnlocked = null, hiddenAt = 0, unlockedOnce = false;
  const $ = (id) => document.getElementById(id);

  function build() {
    root = document.createElement('div');
    root.id = 'gate';
    root.innerHTML =
      '<section class="g-scr" id="g-splash" aria-label="Purohit Sathi">' +
      '<div class="g-bgs"><span style="background-image:url(img/bg-puri.jpg)"></span><span style="background-image:url(img/bg-konark.jpg)"></span><span style="background-image:url(img/bg-lotus.jpg)"></span><span style="background-image:url(img/bg-havan.jpg)"></span></div>' +
      '<div class="g-shade"></div>' +
      '<div class="g-top"><img class="g-om" src="img/om-gold.png" alt="Om"><div class="g-chant od">ଓଁ ଜୟ ମା\' ଦକ୍ଷିଣାକାଳୀ</div>' +
      '<div class="g-arch"><img src="img/maa-dakhinakali.jpg" alt="Maa Dakhinakali"></div></div>' +
      '<div class="g-name"><b>Purohit Sathi</b><span class="od">ପୁରୋହିତ ସାଥୀ</span></div>' +
      '<div class="g-maker">by <strong>OMJMDKS</strong>Om Jai Maa Dakhinakali Software</div></section>' +
      '<section class="g-scr" id="g-suka" aria-label="Suka greets you">' +
      '<div class="sk-bub od" id="sk-bub">ପ୍ରଣାମ ପୁରୋହିତ ମହାଶୟ</div>' +
      '<div class="sk-bird" id="sk-bird">' + ['open', 'half', 'pray', 'closed'].map((f, i) => '<img class="sk-f' + (i ? '' : ' on') + '" data-f="' + f + '" src="img/suka-' + f + '.webp" alt="' + (i ? '' : 'Suka the parrot') + '">').join('') + '</div>' +
      '<div class="sk-skip">Tap to skip · <span class="od">ଛୁଇଁଲେ ଆଗକୁ</span></div></section>' +
      '<section class="g-scr" id="g-lock" aria-label="App lock">' +
      '<img class="g-wm" src="img/om-gold.png" alt="">' +
      '<div class="g-who"><div class="g-ring"><img src="img/maa-dakhinakali.jpg" alt="Maa Dakhinakali"></div><div class="g-app">Purohit Sathi<small class="od">ପୁରୋହିତ ସାଥୀ</small></div></div>' +
      '<div class="g-prompt" id="g-prompt" role="status"></div>' +
      '<div id="g-pinUI"><div class="g-dots" id="g-dots" aria-hidden="true"><i></i><i></i><i></i><i></i></div><button type="button" class="g-eye" id="g-eye" aria-pressed="false">👁 Show · <span class="od">ଦେଖାନ୍ତୁ</span></button><div class="g-pad" id="g-pad"></div></div>' +
      '<div id="g-patUI"><div class="g-pat" id="g-pat"><svg id="g-patSvg" viewBox="0 0 300 300" aria-label="Pattern"></svg></div></div>' +
      '<div class="g-links"><button type="button" id="g-fpBtn">' + FP_SVG + '<span>Fingerprint · <span class="od">ଆଙ୍ଗୁଠି</span></span></button><button type="button" id="g-toForgot">Forgot? · <span class="od">ଭୁଲିଗଲେ?</span></button></div>' +
      '</section>' +
      '<section class="g-scr" id="g-forgot" aria-label="Forgot">' +
      '<h2>Forgot PIN / pattern? <span class="od">· ଭୁଲିଗଲେ?</span></h2>' +
      '<p>Enter the recovery code you wrote down when you turned on App lock.<br><span class="od">App lock ଚାଲୁ କରିବା ବେଳେ ଲେଖିଥିବା ରିକଭରି କୋଡ୍ ଦିଅନ୍ତୁ।</span></p>' +
      '<input id="g-rc" autocomplete="off" spellcheck="false" placeholder="KALI-XXXX-XXXX" aria-label="Recovery code">' +
      '<div class="g-msg" id="g-rcMsg" role="status"></div>' +
      '<button class="g-gbtn" type="button" id="g-useCode">Unlock with code · <span class="od">ଖୋଲନ୍ତୁ</span></button>' +
      '<div class="g-sep"></div>' +
      '<p>Lost the code too? Ask OMJMDKS Support on WhatsApp for an unlock link. Your bookings stay safe.<br><span class="od">କୋଡ୍ ମଧ୍ୟ ହଜିଗଲା? ହ୍ୱାଟସଆପରେ ଅନଲକ୍ ଲିଙ୍କ ମାଗନ୍ତୁ।</span></p>' +
      '<a class="g-obtn g-wa" id="g-ask" target="_blank" rel="noopener">WhatsApp · <span class="od">ହ୍ୱାଟସଆପ</span></a>' +
      '<button class="g-obtn" type="button" id="g-back">← Back · <span class="od">ପଛକୁ</span></button>' +
      '</section>';
    document.body.appendChild(root);
    $('g-pad').innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'fp', '0', 'del'].map((k) => k === 'fp'
      ? '<button type="button" class="ic" data-k="fp" aria-label="Fingerprint">' + FP_SVG + '</button>'
      : k === 'del' ? '<button type="button" class="ic" data-k="del" aria-label="Delete">' + DEL_SVG + '</button>'
        : '<button type="button" data-k="' + k + '">' + k + '<small>' + OD[k] + '</small></button>').join('');
    $('g-splash').addEventListener('click', endSplash);
    $('g-suka').addEventListener('click', endSuka);
    $('g-pad').addEventListener('click', padClick);
    $('g-eye').addEventListener('click', () => eyeToggle());
    $('g-fpBtn').addEventListener('click', fingerprint);
    $('g-toForgot').addEventListener('click', () => { $('g-rc').value = ''; $('g-rcMsg').textContent = ''; setAsk(); show('g-forgot'); });
    $('g-back').addEventListener('click', openLock);
    $('g-useCode').addEventListener('click', useCode);
    initPattern();
  }
  function setAsk() {
    const c = window.PS_CONFIG || {};
    let phone = '';
    try { phone = (JSON.parse(localStorage.getItem('ps.data.v1')) || {}).profile.phone || ''; } catch (e) {}
    $('g-ask').href = 'https://wa.me/' + (c.sellerWhatsApp || '') + '?text=' + encodeURIComponent('Namaskar, I forgot my Purohit Sathi app lock and recovery code. Please send an unlock link. My mobile: ' + phone);
  }
  function show(id) {
    root.style.display = id ? 'block' : 'none';
    root.querySelectorAll('.g-scr').forEach((s) => s.classList.toggle('on', s.id === id));
  }
  function setPrompt(t, bad) { const p = $('g-prompt'); p.innerHTML = t; p.classList.toggle('bad', !!bad); }
  function defaultPrompt() { setPrompt(mode === 'pin' ? 'Enter PIN · <span class="od">PIN ଦିଅନ୍ତୁ</span>' : 'Draw pattern · <span class="od">ପ୍ୟାଟର୍ନ ଆଙ୍କନ୍ତୁ</span>'); }

  // ---- splash ----
  let splashTimer = null;
  function startSplash() {
    sukaPreload();
    const sp = $('g-splash'); sp.classList.remove('play'); void sp.offsetWidth; sp.classList.add('play');
    show('g-splash');
    splashTimer = setTimeout(endSplash, 3600);
  }
  function endSplash() {
    clearTimeout(splashTimer);
    if (read().suka !== false && !sukaShown) { startSuka(); return; }
    afterIntro();
  }
  function afterIntro() { if (isOn() && !unlockedOnce) openLock(); else done(); }

  // ---- Suka the parrot: parrot call, wings join in namaste, "ପ୍ରଣାମ ପୁରୋହିତ ମହାଶୟ" (once per opening, after the splash) ----
  let sukaShown = false, sukaTimers = [], sukaBlink = null, sukaAudio = null;
  function sukaFrame(n) { [...$('sk-bird').children].forEach((f) => f.classList.toggle('on', f.dataset.f === n)); }
  function sukaPreload() {
    if (sukaAudio || read().suka === false) return;
    try { sukaAudio = new Audio('audio/suka-greeting.mp3'); sukaAudio.preload = 'auto'; sukaAudio.load(); } catch (e) { sukaAudio = null; }
  }
  function startSuka() {
    sukaShown = true;
    const bird = $('sk-bird'), bub = $('sk-bub'), at = (fn, ms) => sukaTimers.push(setTimeout(fn, ms));
    bird.classList.remove('up', 'bow'); bub.classList.remove('show'); sukaFrame('open');
    show('g-suka');
    at(() => bird.classList.add('up'), 60);
    let began = false;
    // The movements follow the sound: they start when the sound really starts, and Home waits until the voice has finished.
    const run = (withSound) => {
      if (began) return; began = true;
      [100, 250, 400, 550, 700, 850].forEach((d, i) => at(() => sukaFrame(i % 2 ? 'open' : 'half'), d));
      at(() => sukaFrame('half'), 1150);
      at(() => { sukaFrame('pray'); bub.classList.add('show'); }, 1300);
      at(() => { sukaFrame('closed'); bird.classList.remove('bow'); void bird.offsetWidth; bird.classList.add('bow'); }, 1650);
      at(() => sukaFrame('pray'), 2750);
      at(() => { sukaBlink = setInterval(() => { sukaFrame('closed'); setTimeout(() => sukaFrame('pray'), 160); }, 2000); }, 3000);
      if (!withSound) at(endSuka, 4400);          // no sound on this phone: fixed time
      at(endSuka, 9000);                         // safety limit
    };
    sukaPreload();
    if (sukaAudio) {
      sukaAudio.onplaying = () => run(true);
      sukaAudio.onended = () => at(endSuka, 900);  // short pause after "ମହାଶୟ", then Home
      sukaAudio.onerror = () => run(false);
      try { sukaAudio.currentTime = 0; } catch (e) {}
      const pr = sukaAudio.play();
      if (pr && pr.catch) pr.catch(() => run(false));
      at(() => { if (!began) { try { sukaAudio.pause(); } catch (e) {} run(false); } }, 2500); // sound too slow: go on without it
    } else run(false);
  }
  function endSuka() {
    sukaTimers.forEach(clearTimeout); sukaTimers = []; clearInterval(sukaBlink);
    try { if (sukaAudio) sukaAudio.pause(); } catch (e) {}
    afterIntro();
  }

  // ---- lock ----
  function isOn() { const s = read(); return !!(s.on && s.hash); }
  function openLock() {
    const s = read();
    mode = s.type === 'pattern' ? 'pattern' : 'pin';
    entry = ''; drawDots(); resetPattern();
    $('g-pinUI').style.display = mode === 'pin' ? 'block' : 'none';
    $('g-patUI').style.display = mode === 'pattern' ? 'block' : 'none';
    $('g-fpBtn').style.visibility = s.fp ? 'visible' : 'hidden';
    $('g-pad').querySelector('[data-k=fp]').style.visibility = s.fp ? 'visible' : 'hidden';
    defaultPrompt(); show('g-lock');
    if (s.fp && !lockedOut()) setTimeout(fingerprint, 300);
  }
  function done() {
    eyeToggle(false);
    unlockedOnce = true; fails = 0; show(null);
    if (onUnlocked) { const f = onUnlocked; onUnlocked = null; f(); }
  }
  function lockedOut() {
    const left = Math.ceil((waitUntil - Date.now()) / 1000);
    if (left > 0) { setPrompt('Too many tries. Wait ' + left + ' s · <span class="od">' + left + ' ସେକେଣ୍ଡ ଅପେକ୍ଷା କରନ୍ତୁ</span>', true); return true; }
    return false;
  }
  function wrong() {
    fails++;
    const el = mode === 'pin' ? $('g-dots') : $('g-pat');
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    if (navigator.vibrate) navigator.vibrate(120);
    if (fails >= 5) {
      waitUntil = Date.now() + 30000; fails = 0; lockedOut();
      const iv = setInterval(() => { if (!lockedOut()) { clearInterval(iv); defaultPrompt(); } }, 1000);
    } else setPrompt('Wrong · <span class="od">ଭୁଲ୍</span> (' + (5 - fails) + ' tries left)', true);
  }
  async function check(secret) {
    const s = read();
    if (await hash(s.salt, secret) === s.hash) done(); else wrong();
  }
  let showPin = false;
  function drawDots() { [...$('g-dots').children].forEach((d, i) => { d.classList.toggle('f', i < entry.length && !showPin); d.classList.toggle('t', showPin && i < entry.length); d.textContent = showPin && i < entry.length ? entry[i] : ''; }); }
  function eyeToggle(force) {
    showPin = typeof force === 'boolean' ? force : !showPin;
    const b = $('g-eye'); if (!b) return;
    b.setAttribute('aria-pressed', String(showPin));
    b.innerHTML = showPin ? '🙈 Hide · <span class="od">ଲୁଚାନ୍ତୁ</span>' : '👁 Show · <span class="od">ଦେଖାନ୍ତୁ</span>';
    drawDots();
  }
  function padClick(e) {
    const b = e.target.closest('button'); if (!b || lockedOut()) return;
    const k = b.dataset.k;
    if (k === 'fp') { fingerprint(); return; }
    if (k === 'del') { entry = entry.slice(0, -1); drawDots(); return; }
    if (entry.length >= 4) return;
    entry += k; drawDots();
    if (entry.length === 4) { const v = entry; setTimeout(() => { entry = ''; drawDots(); check(v); }, 150); }
  }

  // ---- pattern (3x3) ----
  let path = [], drawing = false, cursor = null, svg, patDone = null;
  const pts = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) pts.push([50 + c * 100, 50 + r * 100]);
  function renderPattern(color) {
    let h = '';
    if (path.length) {
      const d = path.map((i, n) => (n ? 'L' : 'M') + pts[i][0] + ',' + pts[i][1]).join(' ') + (cursor && drawing ? ' L' + cursor[0] + ',' + cursor[1] : '');
      h += '<path d="' + d + '" stroke="' + (color || '#F4C85A') + '" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>';
    }
    pts.forEach((p, i) => {
      const on = path.includes(i);
      h += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="26" fill="' + (on ? 'rgba(244,200,90,.18)' : 'rgba(255,226,168,.05)') + '" stroke="rgba(244,200,90,' + (on ? '.9' : '.4') + ')" stroke-width="2"/>' +
        '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (on ? 10 : 7) + '" fill="' + (on ? (color || '#F4C85A') : '#E9C98A') + '"/>';
    });
    svg.innerHTML = h;
  }
  function resetPattern() { path = []; cursor = null; drawing = false; if (svg) renderPattern(); }
  function initPattern() { svg = $('g-patSvg'); attachPattern(svg, (p) => check(p)); }
  // Shared by the lock and the "set pattern" screen in Profile.
  function attachPattern(el, onDone) {
    const local = { path: [], drawing: false, cursor: null };
    const draw = (color) => {
      let h = '';
      if (local.path.length) {
        const d = local.path.map((i, n) => (n ? 'L' : 'M') + pts[i][0] + ',' + pts[i][1]).join(' ') + (local.cursor && local.drawing ? ' L' + local.cursor[0] + ',' + local.cursor[1] : '');
        h += '<path d="' + d + '" stroke="' + (color || '#F4C85A') + '" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>';
      }
      pts.forEach((p, i) => {
        const on = local.path.includes(i);
        h += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="26" fill="' + (on ? 'rgba(244,200,90,.18)' : 'rgba(255,226,168,.05)') + '" stroke="rgba(244,200,90,' + (on ? '.9' : '.5') + ')" stroke-width="2"/>' +
          '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (on ? 10 : 7) + '" fill="' + (on ? (color || '#F4C85A') : '#C8961E') + '"/>';
      });
      el.innerHTML = h;
    };
    const toLocal = (e) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 300 / r.height]; };
    const hit = (p) => pts.forEach((q, i) => { if (!local.path.includes(i) && Math.hypot(q[0] - p[0], q[1] - p[1]) < 34) local.path.push(i); });
    el.addEventListener('pointerdown', (e) => { if (el === svg && lockedOut()) return; el.setPointerCapture(e.pointerId); local.drawing = true; local.path = []; local.cursor = toLocal(e); hit(local.cursor); draw(); });
    el.addEventListener('pointermove', (e) => { if (!local.drawing) return; local.cursor = toLocal(e); hit(local.cursor); draw(); });
    el.addEventListener('pointerup', () => {
      if (!local.drawing) return; local.drawing = false; local.cursor = null;
      if (local.path.length < 4) { local.path = []; draw(); if (el !== svg) onDone(null); return; }
      const p = local.path.join('-');
      draw('#F4C85A'); setTimeout(() => { local.path = []; draw(); }, 400);
      onDone(p);
    });
    draw();
    if (el === svg) { resetPattern = () => { local.path = []; local.drawing = false; draw(); }; }
  }

  // ---- fingerprint (phone's screen lock via WebAuthn) ----
  const fpSupported = async () => {
    try { return !!(window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch (e) { return false; }
  };
  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function fpRegister() {
    const cred = await navigator.credentials.create({ publicKey: {
      challenge: rand(32), rp: { name: 'Purohit Sathi' },
      user: { id: rand(16), name: 'purohit', displayName: 'Purohit' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' }, timeout: 60000
    } });
    const s = read(); s.fp = b64(cred.rawId); write(s); return true;
  }
  async function fingerprint() {
    const s = read(); if (!s.fp || lockedOut()) return;
    try {
      await navigator.credentials.get({ publicKey: { challenge: rand(32), allowCredentials: [{ type: 'public-key', id: unb64(s.fp) }], userVerification: 'required', timeout: 60000 } });
      done();
    } catch (e) { setPrompt('Fingerprint not accepted. Use ' + (mode === 'pin' ? 'PIN' : 'pattern') + '. · <span class="od">ଆଙ୍ଗୁଠି ହେଲା ନାହିଁ</span>', true); }
  }

  // ---- recovery ----
  async function useCode() {
    const s = read(), v = cleanCode($('g-rc').value), m = $('g-rcMsg');
    if (v && s.rec && await hash(s.salt, 'rec:' + v) === s.rec) {
      s.on = false; delete s.hash; delete s.fp; write(s);
      m.className = 'g-msg ok'; m.innerHTML = 'Unlocked. Please set a new PIN in Profile → App lock. · <span class="od">ଖୋଲିଗଲା। ନୂଆ PIN ରଖନ୍ତୁ।</span>';
      setTimeout(() => { done(); location.hash = '#/lock'; }, 1500);
    } else { m.className = 'g-msg bad'; m.innerHTML = 'That code is not right · <span class="od">କୋଡ୍ ଭୁଲ୍</span>'; }
  }
  // Unlock link from OMJMDKS (signed with the license key): #unlock=...
  async function tryUnlockLink() {
    const m = location.hash.match(/^#unlock=([A-Za-z0-9_\-]+)/);
    if (!m || !window.PS_LICENSE || !PS_LICENSE.verifyUnlock) return false;
    let phone = '';
    try { phone = (JSON.parse(localStorage.getItem('ps.data.v1')) || {}).profile.phone || ''; } catch (e) {}
    try { const l = JSON.parse(localStorage.getItem('ps.license.v1')) || {}; if (l.phone) phone = l.phone; } catch (e) {}
    const ok = await PS_LICENSE.verifyUnlock(m[1], phone);
    history.replaceState(null, '', location.pathname + '#/lock');
    if (ok) { const s = read(); s.on = false; delete s.hash; delete s.fp; write(s); alert('App lock removed by OMJMDKS. Please set a new PIN. / ଆପ୍ ଲକ୍ ହଟାଗଲା। ନୂଆ PIN ରଖନ୍ତୁ।'); return true; }
    alert('This unlock link is not valid for this phone. / ଏହି ଲିଙ୍କ ଏହି ଫୋନ ପାଇଁ ନୁହେଁ।');
    return false;
  }

  // ---- settings API (used by Profile → App lock) ----
  async function setSecret(type, secret) {
    const s = read();
    s.salt = hex(rand(8)); s.type = type; s.hash = await hash(s.salt, secret); s.on = true;
    const code = newRecovery(); s.rec = await hash(s.salt, 'rec:' + cleanCode(code)); s.setAt = Date.now();
    delete s.fp; write(s);
    return code;
  }
  function disable() { const s = read(); s.on = false; delete s.hash; delete s.fp; write(s); }
  function settings() { const s = read(); return { on: isOn(), type: s.type || 'pin', fp: !!s.fp, splash: s.splash !== false, suka: s.suka !== false }; }
  function setSuka(on) { const s = read(); s.suka = !!on; write(s); }
  function setSplash(on) { const s = read(); s.splash = !!on; write(s); }
  function lockNow() { if (isOn()) { unlockedOnce = false; openLock(); } }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') hiddenAt = Date.now();
    else if (hiddenAt && isOn() && Date.now() - hiddenAt > RELOCK_MS && root && root.style.display !== 'block') { unlockedOnce = false; openLock(); }
  });

  // Called once by the app at start. cb runs when the gate is open.
  async function start(cb) {
    onUnlocked = cb;
    build();
    await tryUnlockLink();
    const s = read();
    if (s.splash === false) { if (isOn()) openLock(); else done(); return; }
    startSplash();
  }

  window.PS_LOCK = { start, isOn, settings, setSecret, disable, fpSupported, fpRegister, attachPattern, setSplash, setSuka, lockNow, newRecovery };
})();
