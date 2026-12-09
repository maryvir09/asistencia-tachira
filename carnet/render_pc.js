// Carnet de Protección Civil y Administración de Desastres — Municipio Uribante.
// Mismo tamaño y resolución que los carnets de las escuelas (render.js):
// 56 x 89 mm + 3 mm de sangrado por lado, 600 dpi -> 1465 x 2244 px.
// Medidas sacadas del modelo que mandó Protección Civil (650 x 1004 px).
var PCARNET = (function () {
  var DPI = 600, MM = DPI / 25.4;
  var TRIM_W = 56.0, TRIM_H = 89.0, BLEED = 3.0;
  var W = Math.round((TRIM_W + 2 * BLEED) * MM), H = Math.round((TRIM_H + 2 * BLEED) * MM);
  var SX = TRIM_W / 650, SY = TRIM_H / 1004;          // px del modelo -> mm
  var FAM = { reg: 'PcReg', bold: 'PcBold', narrow: 'PcNarrow', nbold: 'PcNarrowBold', xbold: 'PcXBold' };
  var SEG = 2.8;                                      // margen de seguridad del corte (mm)
  var NARANJA = 'rgb(240,61,16)', AZUL = 'rgb(2,40,236)', NEGRO = 'rgb(15,15,15)';

  function X(mm) { return Math.round((mm + BLEED) * MM); }
  function Y(mm) { return Math.round((mm + BLEED) * MM); }
  function S(mm) { return mm * MM; }
  function mx(p) { return p * SX; }                    // px del modelo a mm
  function my(p) { return p * SY; }

  var meas = document.createElement('canvas').getContext('2d');
  function font(ctx, kind, s) { ctx.font = s + 'px ' + FAM[kind]; }
  function tlen(t, kind, s) { font(meas, kind, s); return meas.measureText(t).width; }
  // tamaño en px para que el texto quepa en maxMm (empieza en emMm y baja de a 0,05 mm)
  function fit(t, kind, emMm, maxMm, minMm) {
    var em = emMm;
    while (tlen(t, kind, S(em)) > S(maxMm) && em > (minMm || 0.8)) em -= 0.05;
    return S(em);
  }
  // texto angostado a mano (como el modelo, que usa Arial apretada): alto emMm, escala horizontal k
  // grueso (mm): trazo del mismo color para que la letra quede "media", como en el modelo
  function textK(ctx, t, kind, emMm, k, xpx, basepx, fill, grueso) {
    font(ctx, kind, S(emMm)); ctx.fillStyle = fill || NEGRO; ctx.textBaseline = 'alphabetic';
    ctx.save(); ctx.translate(xpx, basepx); ctx.scale(k, 1);
    if (grueso) { ctx.lineJoin = 'round'; ctx.lineWidth = S(grueso); ctx.strokeStyle = ctx.fillStyle; ctx.strokeText(t, 0, 0); }
    ctx.fillText(t, 0, 0); ctx.restore();
  }
  function text(ctx, t, kind, s, xpx, basepx, fill, align) {
    font(ctx, kind, s); ctx.fillStyle = fill || NEGRO; ctx.textBaseline = 'alphabetic';
    ctx.textAlign = align || 'left'; ctx.fillText(t, xpx, basepx); ctx.textAlign = 'left';
  }

  // ---------- Emblema de Protección Civil (marca de agua, dibujado) ----------
  function arcText(ctx, t, cx, cy, r, a0, a1, kind, s, fill) {
    font(ctx, kind, s); ctx.fillStyle = fill; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var chars = t.split(''), ws = chars.map(function (c) { return ctx.measureText(c).width; });
    var total = ws.reduce(function (a, b) { return a + b; }, 0);
    var span = a1 - a0, gap = (span * r - total) / Math.max(1, chars.length - 1);
    var a = a0;
    chars.forEach(function (c, i) {
      var aw = ws[i] / r; a += aw / 2;
      ctx.save(); ctx.translate(cx + r * Math.cos(a), cy + r * Math.sin(a)); ctx.rotate(a + Math.PI / 2);
      ctx.fillText(c, 0, 0); ctx.restore();
      a += aw / 2 + gap / r;
    });
    ctx.textAlign = 'left';
  }
  function arcTextBottom(ctx, t, cx, cy, r, aMid, kind, s, fill) {   // se lee de izquierda a derecha por abajo
    font(ctx, kind, s); ctx.fillStyle = fill; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var chars = t.split(''), ws = chars.map(function (c) { return ctx.measureText(c).width * 1.08; });
    var total = ws.reduce(function (a, b) { return a + b; }, 0) / r;
    var a = aMid + total / 2;
    chars.forEach(function (c, i) {
      var aw = ws[i] / r; a -= aw / 2;
      ctx.save(); ctx.translate(cx + r * Math.cos(a), cy + r * Math.sin(a)); ctx.rotate(a - Math.PI / 2);
      ctx.fillText(c, 0, 0); ctx.restore();
      a -= aw / 2;
    });
    ctx.textAlign = 'left';
  }
  function emblema(ctx, cx, cy, R, rot) {
    // colores ya aclarados, como la marca de agua del modelo
    var anillo = 'rgb(251,206,186)', letras = 'rgb(176,190,236)', disco = 'rgb(252,214,198)',
        tri = 'rgb(186,198,240)', blanco = 'rgb(255,255,255)', borde = 'rgb(206,214,244)';
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, 2 * Math.PI); ctx.fillStyle = anillo; ctx.fill();
    ctx.lineWidth = R * 0.025; ctx.strokeStyle = borde; ctx.stroke();
    var rin = R * 0.74;
    ctx.beginPath(); ctx.arc(0, 0, rin, 0, 2 * Math.PI); ctx.fillStyle = disco; ctx.fill();
    ctx.lineWidth = R * 0.02; ctx.strokeStyle = borde; ctx.stroke();
    // texto del anillo
    arcText(ctx, 'PROTECCIÓN CIVIL Y ADMINISTRACIÓN DE DESASTRES', 0, 0, R * 0.87,
      Math.PI * 0.80, Math.PI * 2.20, 'xbold', R * 0.15, letras);
    // banda de abajo: TÁCHIRA / URIBANTE
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R * 0.99, Math.PI * 0.22, Math.PI * 0.78);
    ctx.arc(0, 0, R * 0.62, Math.PI * 0.78, Math.PI * 0.22, true); ctx.closePath();
    ctx.fillStyle = borde; ctx.fill(); ctx.restore();
    arcTextBottom(ctx, 'TÁCHIRA', 0, 0, R * 0.70, Math.PI / 2, 'xbold', R * 0.13, blanco);
    arcTextBottom(ctx, 'URIBANTE', 0, 0, R * 0.88, Math.PI / 2, 'xbold', R * 0.14, blanco);
    // triángulo con PC
    var tr = rin * 0.98;
    ctx.beginPath();
    ctx.moveTo(0, -tr); ctx.lineTo(tr * 0.866, tr * 0.5 - R * 0.06); ctx.lineTo(-tr * 0.866, tr * 0.5 - R * 0.06);
    ctx.closePath(); ctx.fillStyle = tri; ctx.fill();
    font(ctx, 'xbold', R * 0.42); ctx.fillStyle = blanco; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillText('PC', 0, R * 0.12);
    font(ctx, 'xbold', R * 0.12); ctx.fillText('VENEZUELA', 0, R * 0.31);
    ctx.textAlign = 'left';
    ctx.restore();
  }

  // ---------- Bandera ondulada "JUSTICIA Y PAZ" ----------
  function bandera(ctx, x0, y0, w, h) {          // en px
    var cols = ['rgb(250,205,20)', 'rgb(20,52,170)', 'rgb(212,24,64)'];
    var bh = h / 3, amp = h * 0.10, n = 40;
    function yOff(t) { return amp * Math.sin(t * Math.PI * 1.6 + 0.3) - t * h * 0.06; }
    for (var b = 0; b < 3; b++) {
      ctx.beginPath();
      for (var i = 0; i <= n; i++) { var t = i / n; ctx.lineTo(x0 + t * w, y0 + b * bh + yOff(t)); }
      for (i = n; i >= 0; i--) { t = i / n; ctx.lineTo(x0 + t * w, y0 + (b + 1) * bh + yOff(t) + (b < 2 ? 1 : 0)); }
      ctx.closePath(); ctx.fillStyle = cols[b]; ctx.fill();
    }
    // brillo de la onda
    var g = ctx.createLinearGradient(x0, 0, x0 + w, 0);
    g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(0.35, 'rgba(0,0,0,0.10)');
    g.addColorStop(0.7, 'rgba(255,255,255,0.15)'); g.addColorStop(1, 'rgba(0,0,0,0.08)');
    ctx.beginPath();
    for (i = 0; i <= n; i++) { t = i / n; ctx.lineTo(x0 + t * w, y0 + yOff(t)); }
    for (i = n; i >= 0; i--) { t = i / n; ctx.lineTo(x0 + t * w, y0 + h + yOff(t)); }
    ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    // 8 estrellas en arco
    var cx = x0 + w * 0.5, cyc = y0 + bh * 1.95, rr = bh * 0.78, sr = bh * 0.09;
    for (var k = 0; k < 8; k++) {
      var a = Math.PI * (1.18 + k * (0.64 / 7));
      var sx = cx + rr * Math.cos(a), sy = cyc + rr * Math.sin(a) + yOff((sx - x0) / w);
      estrella(ctx, sx, sy, sr);
    }
  }
  function estrella(ctx, x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r;
      ctx.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
    }
    ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
  }

  // ---------- Foto ----------
  function drawPhoto(ctx, img, x, y, w, h) {       // igual que render.js: centrado (0.5, 0.35)
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    var target = w / h, live = iw / ih, cw, ch;
    if (live > target) { ch = ih; cw = ih * target; } else { cw = iw; ch = iw / target; }
    var sx = (iw - cw) * 0.5, sy = (ih - ch) * 0.35;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, cw, ch, x, y, w, h);
  }
  function placeholder(ctx, x, y, w, h) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = 'rgb(214,220,228)'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgb(160,170,184)';
    ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + h * 0.38, w * 0.2, h * 0.2, 0, 0, 2 * Math.PI); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + h * 0.935, w * 0.38, h * 0.315, 0, 0, 2 * Math.PI); ctx.fill();
    ctx.restore();
  }

  // ---------- QR ----------
  function utf8(s) { return unescape(encodeURIComponent(s)); }
  function qrCanvas(textoQR) {
    var q = new QRLIB.QRCode(-1, QRLIB.ECL.M); q.addData(utf8(textoQR)); q.make();
    var n = q.getModuleCount();
    var c = document.createElement('canvas'); c.width = n; c.height = n;
    var cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, n, n); cx.fillStyle = '#000';
    for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (q.isDark(r, k)) cx.fillRect(k, r, 1, 1);
    return c;
  }

  // ---------- Frente ----------
  // p: {nombre (apellidos y nombres), ci, cargo, rango, sangre}; img: {logo, foto}
  function frente(canvas, p, img) {
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);

    // marca de agua (emblema grande, girado como en el modelo)
    emblema(ctx, X(mx(380)), Y(my(668)), S(mx(268)), -0.52);

    // encabezado naranja + franja azul
    var hb = my(137);
    ctx.fillStyle = NARANJA; ctx.fillRect(0, 0, W, Y(hb));
    // raya azul COMPLETA debajo del naranja (Virginia 08-12 18:17); en el modelo llegaba solo hasta 46 mm
    ctx.fillStyle = AZUL; ctx.fillRect(0, Y(hb) - 1, W, Y(my(155)) - Y(hb) + 1);
    // logo (recorte del modelo)
    var lx = SEG, lw = 0;
    if (img.logo) {
      var ly = SEG, lh0 = my(137) - 0.6 - ly;     // logo dentro del naranja y lejos del corte
      lw = lh0 * img.logo.width / img.logo.height;
      var lh = lw * img.logo.height / img.logo.width;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img.logo, X(lx), Y(ly), S(lw), S(lh));
    }
    var lineas = ['República Bolivariana de Venezuela.',
      'Ministerio del Poder Popular para Relaciones Interiores Justicia y Paz.',
      'Dirección Municipal de Protección Civil y Administración de Desastres.',
      'Pregonero -  Estado Táchira.'];
    var tx = lx + lw + 0.7, maxw = TRIM_W - SEG - tx;
    var emH = 2.05, k = 1;                                   // alto de letra del modelo
    lineas.forEach(function (l) { k = Math.min(k, S(maxw) / tlen(l, 'reg', S(emH))); });
    lineas.forEach(function (l, i) { textK(ctx, l, 'reg', emH, k, X(tx), Y(my(47 + i * 24)), '#fff', 0.07); });

    // franjas azules de los datos (las pidió Protección Civil tal cual el modelo: azul al 58 %, bordes difuminados)
    // Virginia 03-12: «ellos me pasaron con esas franjas. Hay que ponérselas.»
    ctx.save(); ctx.filter = 'blur(' + Math.round(S(my(5))) + 'px)'; ctx.fillStyle = 'rgba(2,40,236,0.58)';
    [[640, 688], [730, 776], [815, 861], [900, 948]].forEach(function (f) {
      ctx.fillRect(X(mx(37)), Y(my(f[0])), X(mx(612)) - X(mx(37)), Y(my(f[1])) - Y(my(f[0])));
    });
    ctx.restore();

    // foto
    var fx = mx(177), fy = my(190), fw = mx(482) - fx, fh = my(566) - fy;
    var px0 = X(fx), py0 = Y(fy), pw = X(fx + fw) - px0, ph = Y(fy + fh) - py0;
    if (img.foto) drawPhoto(ctx, img.foto, px0, py0, pw, ph); else placeholder(ctx, px0, py0, pw, ph);
    // marco de la foto (Virginia 08-12 18:17): azul del carnet, 0,6 mm, por fuera de la foto
    var mg = S(0.6);
    ctx.lineWidth = mg; ctx.strokeStyle = AZUL; ctx.lineJoin = 'miter';
    ctx.strokeRect(px0 - mg / 2, py0 - mg / 2, pw + mg, ph + mg);

    // pie: banda naranja inclinada y franja azul encima
    function linea(xmm) { return my(974) - (xmm / SX) * 0.097 * SY; }   // borde de arriba del naranja (mm)
    ctx.beginPath(); ctx.moveTo(0, Y(linea(-BLEED))); ctx.lineTo(W, Y(linea(TRIM_W + BLEED)));
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = NARANJA; ctx.fill();
    var bx = mx(120), grosor = my(23);
    ctx.beginPath(); ctx.moveTo(X(bx), Y(linea(bx))); ctx.lineTo(W, Y(linea(TRIM_W + BLEED)));
    ctx.lineTo(W, Y(linea(TRIM_W + BLEED) + grosor)); ctx.lineTo(X(bx), Y(linea(bx) + grosor));
    ctx.closePath(); ctx.fillStyle = AZUL; ctx.fill();

    // bandera y JUSTICIA Y PAZ
    var bw = mx(117), bxIni = TRIM_W - SEG - bw;              // termina a SEG mm del borde
    bandera(ctx, X(bxIni), Y(my(888) - 1.0), S(bw), S(my(58)));
    var jp = 'JUSTICIA Y PAZ', jx = X(bxIni + bw / 2), jy = Y(TRIM_H - SEG - 0.2);
    font(ctx, 'xbold', S(1.75)); var jw = ctx.measureText(jp).width, escala = S(bw) / jw;
    ctx.save(); ctx.translate(jx, jy); ctx.scale(escala, 1);
    ctx.lineJoin = 'round'; ctx.lineWidth = S(0.35); ctx.strokeStyle = '#fff'; ctx.textAlign = 'center';
    ctx.strokeText(jp, 0, 0); ctx.fillStyle = 'rgb(22,36,110)'; ctx.fillText(jp, 0, 0); ctx.restore();

    // etiquetas (como el modelo)
    var L = mx(37), labH = 2.45;                              // mismo alto y ancho que el modelo
    var kl = S(mx(326) - L) / tlen('APELLIDOS Y NOMBRES:', 'reg', S(labH));
    textK(ctx, 'APELLIDOS Y NOMBRES:', 'reg', labH, kl, X(L), Y(my(623)), NEGRO, 0.08);
    textK(ctx, 'C.I.:', 'reg', labH, kl, X(L), Y(my(712)), NEGRO, 0.08);
    textK(ctx, 'CARGO:', 'reg', labH, kl, X(L), Y(my(803)), NEGRO, 0.08);
    textK(ctx, 'RANGO:', 'reg', labH, kl, X(L), Y(my(889)), NEGRO, 0.08);
    textK(ctx, 'TIPO S.:', 'reg', labH, kl, X(mx(251)), Y(my(889)), NEGRO, 0.08);

    // datos (donde el modelo tiene las franjas azules borrosas)
    var D = mx(40), anchoDato = mx(610) - D;
    // nunca se sale de su ancho: baja hasta 1,6 mm y, si aún no cabe, se angosta
    function dato(v, base, ancho, x, minMm, arriba) {
      v = (v || '').toString().trim().toUpperCase(); if (!v) return;
      var s = fit(v, 'bold', Math.max(minMm || 1.6, arriba || 2.6), ancho, minMm || 1.6), w = tlen(v, 'bold', s);
      var k = Math.min(1, S(ancho) / w);
      textK(ctx, v, 'bold', s / MM, k, X(x == null ? D : x), Y(base));
    }
    // nombre: si no cabe a 1,9 mm en una línea, va en dos líneas
    var nom = (p.nombre || '').trim().toUpperCase();
    if (nom) {
      if (tlen(nom, 'bold', S(1.9)) <= S(anchoDato)) dato(nom, my(675), anchoDato);
      else {
        var w = nom.split(/\s+/), best = null;
        for (var i = 1; i < w.length; i++) {
          var a = w.slice(0, i).join(' '), b = w.slice(i).join(' ');
          var m = Math.max(tlen(a, 'bold', 100), tlen(b, 'bold', 100));
          if (!best || m < best.m) best = { a: a, b: b, m: m };
        }
        if (!best) dato(nom, my(675), anchoDato, null, 1.3);       // una sola palabra muy larga
        else {
          var e2 = Math.min(fit(best.a, 'bold', 1.85, anchoDato, 1.3), fit(best.b, 'bold', 1.85, anchoDato, 1.3)) / MM;
          dato(best.a, my(659), anchoDato, null, e2, e2); dato(best.b, my(683), anchoDato, null, e2, e2);
        }
      }
    }
    // con QR, la cédula y el cargo terminan antes del recuadro blanco del QR (4 módulos + 0,6 mm)
    var anchoJuntoQR = anchoDato;          // el QR ya no va adelante (08-12 18:15: va atrás, al lado de la firma)
    dato(p.ci, my(764), anchoJuntoQR);
    dato(p.cargo, my(849), anchoJuntoQR);
    dato(p.rango, my(934), mx(243) - D);
    var finSangre = bxIni - 0.6;                                // antes de la bandera
    while (linea(finSangre) < my(934) + 0.4 && finSangre > mx(300)) finSangre -= 0.1;   // y antes de la franja
    dato(p.sangre, my(934), finSangre - mx(254), mx(254));

    // QR de verificación ADELANTE, a la derecha de la foto (atrás no se ve en el portacarnet; Virginia 08-12)
    return canvas;
  }

  // QR en el blanco a la derecha de la foto: de 1,4 mm después de la foto hasta 1,6 mm antes del borde



  // ---------- Reverso ----------
  // QR ATRÁS, al lado de la firma del alcalde, sobre el sello no (Virginia 08-12 18:15).
  // Hueco libre del modelo: a la derecha del sello (termina en 26 mm) y encima de la firma (empieza en 73 mm).
  // Fondo blanco pegadito de 2 módulos (Virginia 08-12 17:57: «que el cuadro no salga tan grande por fuera»).
  var QR_LADO = 14.0, QR_BORDE = 2, QR_FIRMA = 73.0;
  function qrPos() { var x0 = TRIM_W - SEG - QR_LADO, y0 = QR_FIRMA - 1.4 - QR_LADO; return { x0: x0, y0: y0 }; }
  function reverso(canvas, fondo, qr) {
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    ctx.drawImage(fondo, 0, 0, W, H);
    if (qr) {
      var q;
      try { q = qrCanvas(qr); } catch (e) { throw new Error('El QR trae demasiado texto para el carnet'); }
      var n = q.width, lado = QR_LADO, pos = qrPos(), bm = QR_BORDE * lado / n;
      if (lado / n < 0.30) throw new Error('El QR trae demasiado texto para leerse bien en el carnet');
      ctx.fillStyle = '#fff';
      ctx.fillRect(X(pos.x0 - bm), Y(pos.y0 - bm), S(lado + 2 * bm), S(lado + 2 * bm));
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(q, X(pos.x0), Y(pos.y0), Math.round(S(lado)), Math.round(S(lado)));
      ctx.imageSmoothingEnabled = true;
    }
    return canvas;
  }


  function loadFonts(urls) {
    return Promise.all(Object.keys(urls).map(function (k) {
      var f = new FontFace(FAM[k], 'url(' + urls[k] + ')'); document.fonts.add(f); return f.load();
    }));
  }
  return { frente: frente, reverso: reverso, loadFonts: loadFonts, W: W, H: H, qrCanvas: qrCanvas };
})();
