// Draws the priest's visiting card and QR card as images (PNG) on the phone,
// so they can be saved, printed or sent on WhatsApp.
(function () {
  const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', 'Noto Sans Oriya', sans-serif";
  const OD = "'Noto Sans Oriya', " + FONT;
  const cache = {};
  function loadImg(src) {
    if (!src) return Promise.resolve(null);
    if (cache[src]) return cache[src];
    cache[src] = new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
    return cache[src];
  }
  async function fontsReady() {
    try { await document.fonts.load("700 40px 'Noto Sans Oriya'", 'ଓଡ଼ିଆ'); } catch (e) {}
  }
  function fit(ctx, text, maxW, size, weight, family, minSize) {
    let s = size;
    do { ctx.font = (weight || 700) + ' ' + s + 'px ' + (family || FONT); if (ctx.measureText(text).width <= maxW) break; s -= 1; } while (s > (minSize || 12));
    return s;
  }
  function wrap(ctx, text, maxW) {
    const words = text.split(' '); const lines = []; let line = '';
    words.forEach((w) => { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line);
    return lines;
  }
  function circlePhoto(ctx, img, cx, cy, r, ink, omImg) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, Math.PI * 2); ctx.fillStyle = ink; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    if (img) {
      const s = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, cx - r, cy - r, r * 2, r * 2);
    } else {
      ctx.fillStyle = '#FFF1F2'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      if (omImg) { const w = r * 1.3, h = w * omImg.height / omImg.width; ctx.drawImage(omImg, cx - w / 2, cy - h / 2, w, h); }
    }
    ctx.restore();
  }
  function drawImgW(ctx, img, x, y, w, alpha) {
    if (!img) return 0;
    const h = w * img.height / img.width;
    ctx.save(); if (alpha != null) ctx.globalAlpha = alpha; ctx.drawImage(img, x, y, w, h); ctx.restore();
    return h;
  }
  const odNum = (s) => String(s).replace(/[0-9]/g, (d) => '୦୧୨୩୪୫୬୭୮୯'[d]);

  // Visiting card: 3.5 × 2 inch at 300 dpi
  async function visitingCard(canvas, p, opts) {
    opts = opts || {};
    await fontsReady();
    const [om, sw, kalash, photo] = await Promise.all([loadImg('img/om.png'), loadImg('img/swastik.png'), loadImg('img/kalash.png'), loadImg(p.photo)]);
    const W = 1050, H = 600, ink = p.ink || '#C8102E';
    canvas.width = W; canvas.height = H;
    const c = canvas.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    drawImgW(c, om, W - 420, 150, 380, 0.06); // faint watermark
    c.strokeStyle = ink; c.lineWidth = 6; c.strokeRect(18, 18, W - 36, H - 36);
    c.lineWidth = 2; c.strokeRect(32, 32, W - 64, H - 64);
    // header line
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    if (p.header !== false) {
      c.font = '700 26px ' + OD; c.fillText('॥ ଶ୍ରୀ ଜଗନ୍ନାଥ ॥', W / 2 + 40, 78);
      drawImgW(c, sw, W / 2 + 40 - 150, 52, 32); drawImgW(c, sw, W / 2 + 40 + 118, 52, 32);
    }
    // photo
    circlePhoto(c, photo, 190, 270, 120, ink, om);
    c.textAlign = 'center'; c.font = '700 24px ' + FONT; c.fillText('Purohit', 190, 450);
    c.font = '700 24px ' + OD; c.fillText('ପୁରୋହିତ', 190, 482);
    // kalash
    drawImgW(c, kalash, W - 190, 50, 140);
    // name and details
    const x = 350, maxW = W - x - 200;
    c.textAlign = 'left';
    fit(c, p.nameEn || '[Your name]', maxW, 54, 800); c.fillText(p.nameEn || '[Your name]', x, 170);
    fit(c, p.nameOd || '', maxW + 150, 42, 700, OD); c.fillText(p.nameOd || '', x, 228);
    c.fillRect(x, 252, 120, 4);
    c.font = '600 24px ' + FONT;
    const line = p.cardLine || 'All pujas, havan & sanskars';
    wrap(c, line, W - x - 70).slice(0, 2).forEach((l, i) => c.fillText(l, x, 298 + i * 32));
    c.font = '700 22px ' + OD;
    const lineOd = p.cardLineOd || 'ସମସ୍ତ ପୂଜା, ହୋମ ଓ ସଂସ୍କାର';
    c.fillText(lineOd, x, 298 + Math.min(2, wrap(c, line, W - x - 70).length) * 32);
    // phone
    const ph = p.phone ? '+91 ' + p.phone.replace(/(\d{5})(\d{5})/, '$1 $2') : '+91 [Mobile]';
    c.save(); c.translate(x, 414); c.scale(1.6, 1.6); c.lineWidth = 2.4; c.strokeStyle = ink; c.lineJoin = 'round'; c.lineCap = 'round';
    c.stroke(new Path2D('M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z')); c.restore();
    c.font = '800 44px ' + FONT; c.fillText(ph, x + 54, 450);
    c.font = '600 26px ' + FONT; c.fillText(p.area || '', x, 506);
    drawImgW(c, sw, W - 110, H - 112, 54);
    return canvas;
  }

  // QR card: portrait image for WhatsApp status / printing
  async function qrCard(canvas, p, url, title) {
    await fontsReady();
    const [om, sw, kalash, photo] = await Promise.all([loadImg('img/om.png'), loadImg('img/swastik.png'), loadImg('img/kalash.png'), loadImg(p.photo)]);
    const W = 1080, H = 1500, ink = p.ink || '#C8102E';
    canvas.width = W; canvas.height = H;
    const c = canvas.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    c.strokeStyle = ink; c.lineWidth = 10; c.strokeRect(24, 24, W - 48, H - 48);
    c.lineWidth = 3; c.strokeRect(46, 46, W - 92, H - 92);
    c.fillStyle = ink; c.textAlign = 'center';
    drawImgW(c, om, W / 2 - 60, 80, 120);
    if (p.header !== false) {
      c.font = '700 36px ' + OD; c.fillText('॥ ଶ୍ରୀ ଜଗନ୍ନାଥ ॥', W / 2, 260);
      drawImgW(c, sw, W / 2 - 230, 222, 46); drawImgW(c, sw, W / 2 + 184, 222, 46);
    }
    circlePhoto(c, photo, 210, 400, 100, ink, om);
    drawImgW(c, kalash, W - 300, 290, 210);
    fit(c, p.nameEn || '[Your name]', 560, 52, 800); c.textAlign = 'center'; c.fillText(p.nameEn || '[Your name]', W / 2 + 10, 560);
    fit(c, p.nameOd || '', 700, 44, 700, OD); c.fillText(p.nameOd || '', W / 2, 620);
    c.font = '800 46px ' + FONT; c.fillText(p.phone ? '+91 ' + p.phone : '+91 [Mobile]', W / 2, 686);
    // QR
    const q = PS_QR.encode(url, 'L');
    const size = 640, cell = Math.floor(size / (q.size + 8)), qs = cell * (q.size + 8), qx = (W - qs) / 2, qy = 720;
    c.fillStyle = '#fff'; c.fillRect(qx, qy, qs, qs);
    c.fillStyle = ink;
    for (let y = 0; y < q.size; y++) for (let x = 0; x < q.size; x++) if (q.modules[y][x]) c.fillRect(qx + (x + 4) * cell, qy + (y + 4) * cell, cell, cell);
    c.font = '700 34px ' + FONT; c.fillText(title || 'Scan to see puja list', W / 2, qy + qs + 50);
    c.font = '700 32px ' + OD; c.fillText('ସ୍କାନ କରି ପୂଜା ତାଲିକା ଦେଖନ୍ତୁ', W / 2, qy + qs + 96);
    drawImgW(c, sw, 80, H - 140, 56); drawImgW(c, sw, W - 136, H - 140, 56);
    return canvas;
  }

  function toBlob(canvas) { return new Promise((res) => canvas.toBlob(res, 'image/png')); }
  async function shareOrDownload(canvas, filename, text) {
    const blob = await toBlob(canvas);
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: text || '' }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
    return 'downloaded';
  }

  // Resize a photo the priest picks (square, for cards and lists)
  function resizePhoto(file, size, quality) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const s = Math.min(img.width, img.height);
        const cv = document.createElement('canvas'); cv.width = size; cv.height = size;
        const cx = cv.getContext('2d');
        cx.drawImage(img, (img.width - s) / 2, Math.max(0, (img.height - s) / 2 - s * 0.08), s, s, 0, 0, size, size);
        URL.revokeObjectURL(url);
        res(cv.toDataURL('image/jpeg', quality || 0.85));
      };
      img.onerror = () => rej(new Error('Could not read photo'));
      img.src = url;
    });
  }
  function shrinkDataUrl(dataUrl, size, quality) {
    return new Promise((res) => {
      if (!dataUrl) return res('');
      const img = new Image();
      img.onload = () => { const cv = document.createElement('canvas'); cv.width = size; cv.height = size; cv.getContext('2d').drawImage(img, 0, 0, size, size); res(cv.toDataURL('image/jpeg', quality)); };
      img.onerror = () => res('');
      img.src = dataUrl;
    });
  }

  window.PS_CARDS = { visitingCard, qrCard, shareOrDownload, resizePhoto, shrinkDataUrl, toBlob };
})();
