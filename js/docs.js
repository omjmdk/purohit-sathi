// Makes A4 pages (canvas) for lists, bills, receipts and reports, and turns them into a PDF file.
// No outside libraries: pages are drawn on canvas and stored in the PDF as JPEG pictures.
(function () {
  const W = 1240, H = 1754, M = 70; // A4 at 150 dpi
  let fontReady = null;
  function loadFont() {
    if (fontReady) return fontReady;
    fontReady = (async () => {
      try { const f = new FontFace('PSOdia', 'url(fonts/NotoSansOriya-Bold.ttf)'); await f.load(); document.fonts.add(f); } catch (e) {}
    })();
    return fontReady;
  }
  const imgCache = {};
  function img(src) {
    if (!src) return Promise.resolve(null);
    if (!imgCache[src]) imgCache[src] = new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
    return imgCache[src];
  }
  const F = (px, w) => (w || 'bold') + ' ' + px + 'px PSOdia, "Noto Sans Oriya", system-ui, sans-serif';
  function fit(ctx, text, max) {
    text = String(text || '');
    if (ctx.measureText(text).width <= max) return text;
    while (text.length > 1 && ctx.measureText(text + '…').width > max) text = text.slice(0, -1);
    return text + '…';
  }
  function wrap(ctx, text, max) {
    const words = String(text || '').split(/\s+/); const lines = []; let line = '';
    words.forEach((w) => { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > max && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line);
    return lines;
  }
  function qrDraw(ctx, text, x, y, size, color) {
    try {
      const q = PS_QR.encode(text, 'M');
      const n = q.size + 4, cell = size / n;
      ctx.fillStyle = '#fff'; ctx.fillRect(x, y, size, size);
      ctx.fillStyle = color || '#000';
      for (let r = 0; r < q.size; r++) for (let c = 0; c < q.size; c++) if (q.modules[r][c]) ctx.fillRect(Math.floor(x + (c + 2) * cell), Math.floor(y + (r + 2) * cell), Math.ceil(cell), Math.ceil(cell));
    } catch (e) {}
  }

  // doc = { kind: 'list'|'table'|'text', title, titleOd, ink, priest:{name,nameOd,phone,photo,area}, header (Jagannath line),
  //   infoLines:[...], rows:[{name, sub, qty}] (list) | table:{cols:[{t,w,align}], rows:[[...]], totals:[[label,value]]},
  //   notes:[...], watermark, prepared, footer, installUrl, extraQr:{text,label} }
  async function render(doc) {
    await loadFont();
    const [om, sw, ka, photo] = await Promise.all([img('img/om.png'), img('img/swastik.png'), img('img/kalash.png'), img(doc.priest && doc.priest.photo)]);
    const ink = doc.ink || '#C8102E';
    const pages = [];
    let ctx, y;
    const newPage = (first) => {
      const c = document.createElement('canvas'); c.width = W; c.height = H; pages.push(c);
      ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.strokeRect(36, 36, W - 72, H - 72); ctx.lineWidth = 1.5; ctx.strokeRect(46, 46, W - 92, H - 92);
      // watermark
      if (doc.watermark) {
        ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-Math.PI / 6); ctx.globalAlpha = 0.06; ctx.fillStyle = ink; ctx.font = F(54); ctx.textAlign = 'center';
        for (let i = -3; i <= 3; i++) ctx.fillText(doc.watermark, 0, i * 260);
        ctx.restore();
      }
      y = 70;
      if (first) {
        if (sw) ctx.drawImage(sw, M, y, 70, 70);
        if (ka) ctx.drawImage(ka, W - M - 70, y - 4, 70, 78);
        if (om) ctx.drawImage(om, W / 2 - 45, y - 6, 90, 90);
        y += 96;
        ctx.textAlign = 'center'; ctx.fillStyle = ink;
        if (doc.header) { ctx.font = F(30); ctx.fillText('॥ ଶ୍ରୀ ଜଗନ୍ନାଥ ॥', W / 2, y + 10); y += 46; }
        ctx.font = F(50); ctx.fillText(fit(ctx, doc.title, W - 2 * M), W / 2, y + 30); y += 62;
        if (doc.titleOd && doc.titleOd !== doc.title) { ctx.font = F(36); ctx.fillText(fit(ctx, doc.titleOd, W - 2 * M), W / 2, y + 20); y += 48; }
        // priest block
        const p = doc.priest || {};
        ctx.textAlign = 'left';
        const bx = M + 20, by = y + 10;
        if (photo) { ctx.save(); ctx.beginPath(); ctx.arc(bx + 55, by + 55, 55, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(photo, bx, by, 110, 110); ctx.restore(); ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx + 55, by + 55, 56, 0, Math.PI * 2); ctx.stroke(); }
        const tx = photo ? bx + 135 : bx;
        ctx.fillStyle = ink; ctx.font = F(36); ctx.fillText(fit(ctx, [p.name, p.nameOd].filter(Boolean).join(' · '), W - tx - M), tx, by + 40);
        ctx.font = F(30, '600'); ctx.fillText(fit(ctx, (p.phone ? '☎ +91 ' + p.phone : '') + (p.area ? '   ' + p.area : ''), W - tx - M), tx, by + 86);
        y = by + 130;
        (doc.infoLines || []).forEach((l) => { ctx.font = F(28, '600'); ctx.fillStyle = '#333'; ctx.fillText(fit(ctx, l, W - 2 * M - 40), bx, y + 24); y += 40; });
        ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(M, y + 10); ctx.lineTo(W - M, y + 10); ctx.stroke();
        y += 26;
      } else {
        ctx.textAlign = 'left'; ctx.fillStyle = ink; ctx.font = F(30);
        ctx.fillText(fit(ctx, doc.title + (doc.priest && doc.priest.name ? ' · ' + doc.priest.name : ''), W - 2 * M - 40), M + 20, y + 30);
        y += 56; ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(M, y); ctx.lineTo(W - M, y); ctx.stroke(); y += 16;
      }
    };
    const FOOT = 215; // room for the footer text and the "Get the app" QR
    // Where the notes and the UPI QR go: full width under the content, or into the empty right column.
    let areaX = M, areaW = W - 2 * M;
    newPage(true);
    if (doc.kind === 'list') {
      const rows = doc.rows || [];
      const two = !rows.some((r) => r.sub) || rows.length > 30;
      const colW = two ? (W - 2 * M - 30) / 2 : W - 2 * M;
      const rowH = rows.some((r) => r.sub) ? 64 : 46;
      let col = 0, top = y, i = 0, leftEnd = y;
      while (i < rows.length) {
        if (y + rowH > H - FOOT) {
          if (two && col === 0) { leftEnd = y; col = 1; y = top; continue; }
          newPage(false); top = y; col = 0; leftEnd = y; continue;
        }
        const r = rows[i], x = M + col * (colW + 30);
        if (i % 2 === 0) { ctx.fillStyle = 'rgba(200,16,46,0.04)'; ctx.fillRect(x, y, colW, rowH); }
        ctx.fillStyle = ink; ctx.textAlign = 'left';
        ctx.font = F(26); ctx.fillText(String(i + 1) + '.', x + 6, y + 32);
        const qW = Math.min(200, colW * 0.36);
        ctx.font = F(28); ctx.fillText(fit(ctx, r.name, colW - qW - 70), x + 62, y + 32);
        if (r.sub) { ctx.font = F(22, '600'); ctx.fillStyle = '#555'; ctx.fillText(fit(ctx, r.sub, colW - qW - 70), x + 62, y + 56); ctx.fillStyle = ink; }
        ctx.textAlign = 'right'; ctx.font = F(28); ctx.fillText(fit(ctx, r.qty || '', qW), x + colW - 8, y + 32);
        // tick box
        ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + rowH); ctx.lineTo(x + colW, y + rowH); ctx.stroke();
        y += rowH; i++;
      }
      // The list ended in the right column: use the space under it, never on top of the left column.
      if (two && col === 1) { areaX = M + colW + 30; areaW = colW; y += 10; }
      else if (two && rows.length) { areaX = M + colW + 30; areaW = colW; y = top; } // right column of this page is still empty
      else y = Math.max(y, leftEnd);
    } else if (doc.kind === 'table') {
      const t = doc.table, tw = W - 2 * M;
      const head = () => { ctx.fillStyle = ink; ctx.fillRect(M, y, tw, 50); ctx.fillStyle = '#fff'; ctx.font = F(26); let x = M; t.cols.forEach((c) => { ctx.textAlign = c.align || 'left'; ctx.fillText(c.t, c.align === 'right' ? x + c.w * tw - 10 : x + 10, y + 34); x += c.w * tw; }); y += 54; };
      head();
      t.rows.forEach((r, ri) => {
        ctx.font = F(26, '600');
        const lines = wrap(ctx, String(r[1] || ''), t.cols[1].w * tw - 20);
        const rh = Math.max(46, lines.length * 34 + 12);
        if (y + rh > H - FOOT - 140) { newPage(false); head(); }
        if (ri % 2) { ctx.fillStyle = 'rgba(0,0,0,.035)'; ctx.fillRect(M, y, tw, rh); }
        let x = M; ctx.fillStyle = '#222';
        t.cols.forEach((c, ci) => {
          ctx.textAlign = c.align || 'left';
          const tx = c.align === 'right' ? x + c.w * tw - 10 : x + 10;
          if (ci === 1) lines.forEach((ln, k) => ctx.fillText(ln, tx, y + 32 + k * 34));
          else ctx.fillText(fit(ctx, String(r[ci] == null ? '' : r[ci]), c.w * tw - 20), tx, y + 32);
          x += c.w * tw;
        });
        y += rh;
        ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.moveTo(M, y); ctx.lineTo(M + tw, y); ctx.stroke();
      });
      y += 10;
      (t.totals || []).forEach(([k, v], i) => {
        const last = i === t.totals.length - 1;
        ctx.font = F(last ? 34 : 28); ctx.fillStyle = last ? ink : '#222';
        ctx.textAlign = 'right'; ctx.fillText(k, M + tw * 0.72, y + 36); ctx.fillText(v, M + tw - 10, y + 36); y += last ? 50 : 42;
      });
    }
    // notes (on the last page)
    const resetArea = () => { areaX = M; areaW = W - 2 * M; };
    (doc.notes || []).forEach((n) => {
      ctx.font = F(24, '600'); let lines = wrap(ctx, n, areaW - 20);
      if (y + lines.length * 32 + 20 > H - FOOT) { newPage(false); resetArea(); ctx.font = F(24, '600'); lines = wrap(ctx, n, areaW - 20); }
      ctx.fillStyle = '#444'; ctx.textAlign = 'left'; lines.forEach((l) => { ctx.fillText(l, areaX + 10, y + 34); y += 32; }); y += 8;
    });
    if (doc.extraQr && doc.extraQr.text) {
      if (y + 320 > H - FOOT) { newPage(false); resetArea(); }
      const cx = areaX + areaW / 2;
      qrDraw(ctx, doc.extraQr.text, cx - 120, y + 20, 240, '#000'); ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.font = F(26); ctx.fillText(fit(ctx, doc.extraQr.label || '', areaW - 10), cx, y + 290); y += 300;
    }
    // footers
    pages.forEach((c, i) => {
      const x = c.getContext('2d');
      x.fillStyle = ink; x.textAlign = 'left';
      x.font = F(24, '600');
      if (doc.prepared) x.fillText(fit(x, doc.prepared, W - 2 * M - 200), M + 10, H - 128);
      x.font = F(22, '600'); x.fillStyle = '#666';
      x.fillText(fit(x, doc.footer || 'Made with Purohit Sathi · OMJMDKS', W - 2 * M - 200), M + 10, H - 92);
      x.fillText((i + 1) + ' / ' + pages.length, M + 10, H - 60);
      if (doc.installUrl) { qrDraw(x, doc.installUrl, W - M - 130, H - 200, 120, '#333'); x.textAlign = 'center'; x.font = F(16, '600'); x.fillText('Get the app', W - M - 70, H - 62); }
    });
    return pages;
  }

  function jpegBytes(canvas) {
    return new Promise((res) => canvas.toBlob(async (b) => res(new Uint8Array(await b.arrayBuffer())), 'image/jpeg', 0.88));
  }
  // Minimal PDF: one JPEG picture per A4 page.
  // size = page size in points, [595, 842] is A4 (the default), [842, 1191] is A3
  async function toPdf(pages, size) {
    const PW = (size && size[0]) || 595, PH = (size && size[1]) || 842;
    const enc = new TextEncoder();
    const parts = []; const offsets = []; let len = 0;
    const push = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const n = pages.length;
    // objects: 1 catalog, 2 pages, then per page: page, content, image
    const obj = (id, body) => { offsets[id] = len; push(id + ' 0 obj\n'); body(); push('\nendobj\n'); };
    obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
    const kids = []; for (let i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
    obj(2, () => push('<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + n + ' >>'));
    for (let i = 0; i < n; i++) {
      const pid = 3 + i * 3, cid = pid + 1, iid = pid + 2;
      const jpg = await jpegBytes(pages[i]);
      obj(pid, () => push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /XObject << /Im' + i + ' ' + iid + ' 0 R >> >> /Contents ' + cid + ' 0 R >>'));
      const content = 'q ' + PW + ' 0 0 ' + PH + ' 0 0 cm /Im' + i + ' Do Q';
      obj(cid, () => push('<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream'));
      obj(iid, () => { push('<< /Type /XObject /Subtype /Image /Width ' + pages[i].width + ' /Height ' + pages[i].height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpg.length + ' >>\nstream\n'); push(jpg); push('\nendstream'); });
    }
    const xref = len; const count = 3 + n * 3;
    let x = 'xref\n0 ' + count + '\n0000000000 65535 f \n';
    for (let i = 1; i < count; i++) x += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    push(x + 'trailer\n<< /Size ' + count + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  }
  // Stack pages into one tall PNG (for WhatsApp image sharing).
  function toImage(pages) {
    const scale = 0.7;
    const c = document.createElement('canvas'); c.width = W * scale; c.height = H * scale * pages.length;
    const x = c.getContext('2d'); pages.forEach((p, i) => x.drawImage(p, 0, i * H * scale, W * scale, H * scale));
    return c;
  }
  async function shareFile(blob, name, text) {
    const file = new File([blob], name, { type: blob.type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: text || '' }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    return 'downloaded';
  }
  function printPages(pages) {
    const w = window.open('', '_blank');
    if (!w) return false;
    // Each page fills one sheet of whatever paper is chosen (A4, Letter, Legal), and only the boxes BETWEEN pages start a new sheet,
    // so the printer never adds empty sheets.
    w.document.write('<!DOCTYPE html><title>Print</title><style>@page{margin:0}html,body{margin:0;padding:0}' +
      '.pg{width:100%;height:99vh;overflow:hidden;display:flex;align-items:flex-start;justify-content:center;break-inside:avoid;page-break-inside:avoid}' +
      '.pg+.pg{break-before:page;page-break-before:always}.pg img{max-width:100%;max-height:99vh;width:auto;height:auto;display:block}</style>' +
      pages.map((p) => '<div class="pg"><img src="' + p.toDataURL('image/jpeg', 0.9) + '"></div>').join(''));
    w.document.close(); setTimeout(() => { w.focus(); w.print(); }, 500);
    return true;
  }
  // The samagri list as A4 pages (used by the app's Share screen and by list.html for families).
  // o = { tpl, items, lang, p: {nameEn, nameOd, phone, area, photo, ink, header, upi}, famName, famId, date, time, venue, appUrl, today }
  function listDoc(o) {
    const D = PS_DATA, t = D.TEMPLATES[o.tpl] || { en: '', od: '' }, p = o.p || {}, lang = o.lang || 'both';
    const fd = PS.fmtDate;
    const name = p.nameEn || p.nameOd || 'Purohit';
    const nm = (x) => lang === 'en' ? x.en : x.od;
    const info = [];
    if (o.famName) info.push((lang === 'en' ? 'For: ' : 'ଯଜମାନ: ') + o.famName + (o.famId ? '  (' + o.famId + ')' : ''));
    if (o.date) info.push((lang === 'en' ? 'Date: ' : 'ତାରିଖ: ') + fd(o.date) + (o.time ? ' · ' + PS.fmtTime12(o.time) : '') + (o.venue ? '   ' + o.venue : ''));
    return {
      kind: 'list', ink: p.ink || '#C8102E', header: !!p.header,
      title: lang === 'en' ? t.en + ' — samagri list' : t.od + ' ସାମଗ୍ରୀ ତାଲିକା', titleOd: lang === 'both' ? t.en : '',
      priest: { name: lang === 'or' ? (p.nameOd || p.nameEn) : p.nameEn, nameOd: lang === 'both' ? p.nameOd : '', phone: p.phone, area: p.area, photo: p.photo },
      infoLines: info,
      rows: o.items.map((x) => ({ name: nm(x), sub: lang === 'both' && x.en !== x.od ? x.en : '', qty: x.blank ? '' : lang === 'en' ? x.qEn : x.qOd })),
      watermark: name + (o.famName ? ' · ' + o.famName : ''),
      prepared: 'Prepared by ' + name + (o.famName ? ' for ' + o.famName : '') + ' · ' + fd(o.today),
      footer: 'Made with Purohit Sathi · OMJMDKS · ' + (lang === 'en' ? 'Please keep items ready before the puja.' : 'ପୂଜା ପୂର୍ବରୁ ସାମଗ୍ରୀ ପ୍ରସ୍ତୁତ ରଖନ୍ତୁ।'),
      installUrl: o.appUrl,
      notes: [lang === 'en' ? 'Quantities are a guide from your purohit. Ask him if anything is unclear.' : 'ପରିମାଣ ପୁରୋହିତଙ୍କ ପରାମର୍ଶ। କିଛି ଅସ୍ପଷ୍ଟ ଥିଲେ ପଚାରନ୍ତୁ।'],
      extraQr: p.upi ? { text: 'upi://pay?pa=' + encodeURIComponent(p.upi) + '&pn=' + encodeURIComponent(name) + '&cu=INR', label: 'UPI · ' + p.upi } : null
    };
  }
  window.PS_DOCS = { render, toPdf, toImage, shareFile, printPages, loadFont, listDoc };
})();
