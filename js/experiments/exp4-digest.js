/* Experiment 4: the round close look: how the mouse digests its food and how it breathes, after the user's two pictures (2026-12-13; Lab.assets.exp4.d1 … d6 and
   h1 … h4, cut out by tools/anh-tn4-tieu-hoa.html and tools/anh-tn4-trao-doi-khi.html).
   The mouse on the table keeps its fur all the time (the user's wish: nothing see-through). A round close look opens beside it, with a line to the part of the
   body it shows, and the pictures in it move:
     X.digest.show(step)   'bite' | 'chew' | 'stomach' | 'bowel' | 'stool', and 'inhale' | 'airway' | 'alveoli' | 'exhale' for the gases: opens the close look or changes its picture, and writes the caption on the left
     X.digest.say(step)    only the caption;   X.digest.play(step, seconds): show, then wait; false when the student has left meanwhile
     X.digest.close()      at once;   X.digest.hide(): fades out */
(Lab.exp4mods = Lab.exp4mods || []).push(function (X) {
  'use strict';
  var T = X.T, APP = X.APP, UI = X.UI, SIZE = 600, SVG = 'http://www.w3.org/2000/svg';
  var pics = {}, box = null, ctx = null, line = null, step = null, since = 0, fade = 0, stopTick = null;
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ss(a, b, x) { var k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); }
  function pic(k) { if (!pics[k]) { pics[k] = new Image(); pics[k].src = Lab.assets.exp4[k]; } return pics[k]; }
  /* a smooth line through points of the picture; at(0 … 1) gives a point on it */
  function way(s) { var c = new T.CatmullRomCurve3(s.split(' ').map(function (q) { q = q.split(','); return new T.Vector3(+q[0], +q[1], 0); }), false, 'centripetal'); return function (u) { return c.getPoint(cl(u)); }; }
  function dot(x, y, r, color, a) { ctx.globalAlpha = a == null ? 1 : cl(a); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  function bright(x, y, r, color, a) { dot(x, y, r, color, a); dot(x - r * 0.3, y - r * 0.35, r * 0.32, '#fff', a * 0.8); }
  function drop(x, y, r, a) {                                        // a drop of water
    ctx.globalAlpha = cl(a); ctx.fillStyle = '#4db4f2'; ctx.beginPath(); ctx.moveTo(x, y - r * 1.8); ctx.quadraticCurveTo(x + r * 1.5, y, x, y + r); ctx.quadraticCurveTo(x - r * 1.5, y, x, y - r * 1.8); ctx.fill(); ctx.globalAlpha = 1; dot(x - r * 0.25, y, r * 0.25, '#fff', a * 0.9);
  }
  /* box = the piece of the user's picture that the cut picture shows; view = middle and radius of the round window in the same numbers */
  var BOX = { d1: [105, 225, 215, 215], d2: [482, 226, 216, 216], d3: [880, 246, 145, 152], d4: [1250, 300, 170, 160], d5: [15, 640, 405, 242], h1: [70, 276, 252, 235], h2: [478, 392, 184, 202], h3: [805, 374, 220, 216], h4: [1250, 322, 236, 232] };
  function whole(k) { var b = BOX[k]; ctx.drawImage(pic(k), b[0], b[1], b[2], b[3]); }
  function rows(k, n, shift) {                                       // the picture in thin rows, each pushed a little to the side: the wall of the organ squeezes
    var b = BOX[k], im = pic(k), h = im.height / n, H = b[3] / n, i; if (!im.width) return;
    for (i = 0; i < n; i++) { var s = shift(b[1] + (i + 0.5) * H); ctx.drawImage(im, 0, i * h, im.width, h, b[0] + s[0] - b[2] * (s[1] - 1) / 2, b[1] + i * H, b[2] * s[1], H + 0.4); }
  }
  var layer = null;
  function moved(k, x, y, rx, ry, dx, dy, turn) {                    // one soft round part of the picture moves: the jaw, the paws
    var b = BOX[k], im = pic(k), z = im.width / b[2]; if (!im.width) return;
    if (!layer) layer = document.createElement('canvas'); layer.width = Math.ceil(rx * 2 * z); layer.height = Math.ceil(ry * 2 * z);
    var g = layer.getContext('2d'), r = g.createRadialGradient(0, 0, 0.62, 0, 0, 1); r.addColorStop(0, '#000'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.translate(layer.width / 2, layer.height / 2); g.scale(layer.width / 2, layer.height / 2); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore();
    g.globalCompositeOperation = 'source-in'; g.drawImage(im, -(x - rx - b[0]) * z, -(y - ry - b[1]) * z);
    ctx.save(); ctx.translate(x + dx, y + dy); ctx.rotate(turn || 0); ctx.drawImage(layer, -rx, -ry, rx * 2, ry * 2); ctx.restore();
  }
  function flesh() { var v = SCENE[step].view, g = ctx.createRadialGradient(v[0], v[1], v[2] * 0.2, v[0], v[1], v[2]); g.addColorStop(0, '#fff4ea'); g.addColorStop(1, '#f6d3c0'); ctx.fillStyle = g; ctx.fillRect(v[0] - v[2], v[1] - v[2], v[2] * 2, v[2] * 2); }

  var GULLET = way('946,240 945,262 943,285 950,303 966,316 984,330'), CHURN = way('984,330 996,345 984,364 958,374 938,367 925,357 908,352 897,362 893,384');
  var SMALL = way('1291,396 1286,380 1287,362 1292,350 1310,356 1330,362 1350,358 1370,350 1379,356 1374,370 1356,380 1335,380 1316,376 1306,374'), SMALL2 = way('1379,374 1382,390 1376,406 1356,414 1336,413 1322,410'), SMALL3 = way('1372,396 1350,397 1330,394 1314,399 1309,412 1318,419');
  var CANAL = way('360,712 346,730 330,752 302,780 262,800 212,811 155,803 102,780 70,772 30,790');
  var OUT = new Path2D('M82 746L130 753L170 772L220 778L265 771L305 749L340 716L348 705L361 716L366 728L356 765L324 798L284 826L235 843L186 841L141 824L91 812L76 808L69 766Z');
  var LOOP = [SMALL, SMALL2, SMALL3];
  var IN = ['330,318 300,345 283,368 268,383', '335,350 300,370 283,379 268,384', '332,405 305,396 285,389 268,385'].map(way), OUTBREATH = ['1413,418 1432,420 1456,410 1482,396', '1413,418 1434,426 1458,430 1486,432', '1413,419 1430,434 1454,450 1480,468'].map(way);
  var TUBE = ['541,390 547,416 556,445 563,462 545,474 530,500 520,535', '541,390 547,416 556,445 563,462 584,476 604,505 618,540', '541,390 547,416 556,445 563,462 548,478 540,510 515,560', '541,390 547,416 556,445 563,462 580,480 590,520 630,562'].map(way);
  var TO_BLOOD = ['860,392 884,430 912,438 948,428 966,440 990,470 1025,494', '860,392 880,440 906,475 944,478 975,462 998,478 1030,497', '860,392 890,450 930,470 958,446 978,462 1002,481 1034,500'].map(way);
  var TO_AIR = ['806,540 840,552 872,566 882,530 870,480 872,430 858,388', '806,540 850,556 895,578 928,552 916,500 890,450 858,388', '806,540 836,550 862,560 862,510 852,460 868,420 858,388'].map(way);
  var SCENE = {
    /* 1. the front teeth cut the grain: the jaw goes up and down, crumbs fall */
    bite: { view: [214, 331, 103], at: [0, 0.6, 1.15], draw: function (t) {
      var j = Math.sin(t * 13), i; whole('d1'); moved('d1', 266, 381, 40, 38, 0, 1.6 + 1.6 * j, 0.015 * j); moved('d1', 275, 330, 30, 22, 0.3 * j, -0.5 * j, 0);
      for (i = 0; i < 6; i++) { var u = (t * 0.8 + i / 6) % 1; bright(256 + i * 4 + Math.sin(i * 5) * 9 * u, 366 + 62 * u * u, 1.9 - (i % 3) * 0.35, '#f7c235', u < 0.08 ? u / 0.08 : 1 - ss(0.7, 1, u)); }
    } },
    /* 2. the back teeth grind it: the cheek works, the bits get smaller, drops of saliva wet them */
    chew: { view: [590, 334, 103], at: [0, 0.6, 1.0], draw: function (t) {
      var j = Math.sin(t * 9), i; whole('d2'); moved('d2', 560, 352, 58, 48, 1.4 * j, 1.2 * Math.cos(t * 9), 0.02 * j); moved('d2', 636, 388, 34, 40, 0, 1.2 * j, 0);
      /* a small window on the cheek: the back teeth */
      var X0 = 549, Y0 = 374, bite = 0.5 + 0.5 * Math.sin(t * 9), k, w;
      ctx.save(); ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.moveTo(X0 + 28, Y0 - 26); ctx.lineTo(618, 362); ctx.lineTo(X0 + 38, Y0 - 4); ctx.fill(); ctx.beginPath(); ctx.arc(X0, Y0, 40, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(X0, Y0, 36.5, 0, 7); ctx.clip();
      ctx.fillStyle = '#b8474a'; ctx.fillRect(X0 - 45, Y0 - 40, 90, 80);
      var low = Y0 + 12 - 5.5 * bite; ctx.fillStyle = '#f09a94'; ctx.fillRect(X0 - 45, Y0 - 40, 90, 22); ctx.fillRect(X0 - 45, low + 10, 90, 40);
      for (i = 0; i < 12; i++) {                                     // big bits come in from the mouth on the right and leave small on the left
        var u = (t * 0.16 + i / 12) % 1; bright(X0 + 40 - 80 * u, (Y0 - 7 + low) / 2 + 3.4 * Math.sin(i * 2.6 + t * 5) * (1 - 0.6 * bite), 4.8 - 3.4 * ss(0.15, 0.8, u), '#f3b92c', 1);
      }
      for (k = 0; k < 4; k++) { w = X0 - 29 + k * 19.5; tooth(w, Y0 - 21, 1); tooth(w + 1, low + 13, -1); }
      for (i = 0; i < 5; i++) { var q = (t * 0.45 + i * 0.37) % 1; drop(X0 - 28 + i * 14, Y0 - 22 + 34 * q, 2.6, ss(0, 0.15, q) * (1 - ss(0.75, 1, q))); }
      ctx.restore();
    } },
    /* 3. down the gullet into the stomach, which churns the food to a soft mash */
    stomach: { view: [951, 325, 74], at: [0, 0.5, 0.2], draw: function (t) {
      var i; flesh();
      rows('d3', 76, function (y) { var w = ss(296, 330, y), g = 1 - w; return [w * 1.5 * Math.sin(y * 0.09 - t * 2.6), 1 + w * 0.018 * Math.sin(y * 0.07 - t * 2.6) + g * 0.012 * Math.sin(y * 0.16 - t * 5)]; });
      for (i = 0; i < 6; i++) { var u = (t * 0.3 + i / 6) % 1, p = GULLET(u); bright(p.x, p.y, 3.9 - 0.8 * u, '#ffd34d', ss(0, 0.08, u) * (1 - ss(0.88, 1, u))); }                            // swallowed bits, one after another
      for (i = 0; i < 26; i++) {
        var q = (t * 0.07 + i / 26) % 1, c = CHURN(q), a = t * 1.7 + i * 2.4, r = 10 * ss(0, 0.2, q) * (1 - ss(0.45, 0.75, q)) + 1.2, f = ss(0.1, 0.8, q);
        dot(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, 2.7 - 1.3 * f, f < 0.5 ? '#ffdb70' : '#f2c27a', 0.85 * ss(0, 0.06, q) * (1 - ss(0.9, 1, q)));
      }
    } },
    /* 4. the small bowel: the mash goes along it, the nutrients pass through its wall into the blood */
    bowel: { view: [1334, 366, 93], at: [0, 0.42, -0.25], draw: function (t) {
      var i; flesh();
      ctx.lineCap = 'round'; [['#c33b3b', 5.5, 0], ['#e87a70', 1.8, -1.2]].forEach(function (q) {                  // the blood vessel above, with branches down to the bowel
        ctx.strokeStyle = q[0]; ctx.lineWidth = q[1]; ctx.beginPath(); ctx.moveTo(1236, 296 + q[2]); ctx.bezierCurveTo(1290, 280 + q[2], 1370, 286 + q[2], 1432, 300 + q[2]); ctx.stroke();
        ctx.lineWidth = q[1] * 0.6; [1310, 1336, 1360].forEach(function (x, k) { ctx.beginPath(); ctx.moveTo(x + q[2] * 0.5, 288); ctx.bezierCurveTo(x, 320, x + (k - 1) * 8, 340, x + (k - 1) * 14, 396); ctx.stroke(); });
      });
      rows('d4', 80, function (y) { return [0.55 * Math.sin(y * 0.16 - t * 3), 1 + 0.006 * Math.sin(y * 0.1 - t * 2)]; });
      LOOP.forEach(function (w, k) { for (i = 0; i < 9; i++) { var u = (t * 0.09 + i / 9) % 1, p = w(u); dot(p.x, p.y + 0.8 * Math.sin(t * 4 + i), 2.5, '#ffe08a', 0.9 * ss(0, 0.06, u) * (1 - ss(0.92, 1, u))); } });
      for (i = 0; i < 21; i++) {                                     // nutrients: out of the bowel, up the branch, away with the blood
        var v = (t * 0.17 + i / 21) % 1, from = LOOP[i % 3]((i * 0.37) % 1), b = i % 3, bx = [1310, 1336, 1360][b], x, y;
        if (v < 0.3) { var m = ss(0, 0.3, v); x = from.x + (bx - from.x) * m; y = from.y + (Math.min(from.y, 356) - from.y) * m; }
        else if (v < 0.62) { x = bx; y = Math.min(from.y, 356) + (288 - Math.min(from.y, 356)) * (v - 0.3) / 0.32; } else { x = bx + (v - 0.62) / 0.38 * (1436 - bx); y = 288 + 12 * Math.pow((x - bx) / (1436 - bx), 2); }
        bright(x, y, 2.6, '#3fae4a', ss(0, 0.05, v) * (1 - ss(0.95, 1, v)));
      }
    } },
    /* 5. the large bowel takes the water back; what is left gets dry and firm */
    stool: { view: [204, 772, 168], at: [0, 0.4, -0.6], draw: function (t) {
      var i, im = pic('d6'); flesh(); whole('d5');
      ctx.save(); ctx.clip(OUT);
      for (i = 0; i < 7; i++) {
        var u = (t * 0.055 + i / 7) % 1, p = CANAL(u), z = 8 + 21 * ss(0, 0.75, u), dry = ss(0.12, 0.6, u);
        ctx.save(); ctx.translate(p.x, p.y + 1.2 * Math.sin(t * 3 + i * 2)); ctx.rotate(0.5 * Math.sin(u * 9 + i)); dotSoft(z * 1.12, 1 - dry);
        ctx.globalAlpha = 0.15 + 0.85 * dry; ctx.drawImage(im, -z * 1.16, -z * 1.02, z * 2.32, z * 2.04); ctx.restore(); ctx.globalAlpha = 1;
      }
      ctx.restore();
      for (i = 0; i < 9; i++) {                                      // water goes out through the wall
        var q = (t * 0.28 + i / 9) % 1, c = CANAL(0.18 + 0.6 * ((i * 0.29) % 1)), dir = i % 2 ? 1 : -1; drop(c.x + 5 * Math.sin(i), c.y + dir * (18 + 62 * q), 5, ss(0, 0.15, q) * (1 - ss(0.75, 1, q)));
      }
    } },
    /* breathing 1: air goes in through the nose, the chest rises */
    inhale: { view: [215, 394, 105], at: [0, 0.9, 0.96], draw: function (t) {
      var s = Math.sin(t * 2.4), i; whole('h1'); moved('h1', 262, 386, 17, 16, 0.5 * Math.sin(t * 11), 0.6 * Math.sin(t * 13), 0); moved('h1', 130, 470, 70, 50, 0, -2.2 * s, 0);
      IN.forEach(function (w, k) { for (i = 0; i < 2; i++) streak(w, (t * 0.75 + k * 0.31 + i * 0.5) % 1, 0.45, '#8fdcff', 5); });
      IN.forEach(function (w, k) { for (i = 0; i < 2; i++) { var u = (t * 0.42 + k * 0.33 + i * 0.5) % 1, p = w(u); gas('o2', p.x, p.y, 8.5 - 3.5 * u, ss(0, 0.06, u) * (1 - ss(0.86, 1, u))); } });
    } },
    /* 2: down the windpipe into both lungs, which fill */
    airway: { view: [570, 497, 101], at: [0, 0.55, 0.45], draw: function (t) {
      var s = 0.5 - 0.5 * Math.cos(t * 2), i; flesh(); ctx.save(); ctx.translate(566, 470); ctx.scale(0.95 + 0.07 * s, 0.97 + 0.04 * s); ctx.translate(-566, -470); whole('h2');
      TUBE.forEach(function (w, k) { streak(w, (t * 0.5 + k * 0.25) % 1, 0.3, '#c9f1ff', 4); });
      for (i = 0; i < 8; i++) { var u = (t * 0.22 + i / 8) % 1, p = TUBE[i % 4](u); gas('o2', p.x, p.y, 7.2, ss(0, 0.05, u) * (1 - ss(0.88, 1, u))); }
      ctx.restore();
    } },
    /* 3: the air sacs: O₂ goes from the air into the blood, CO₂ from the blood into the air */
    alveoli: { view: [915, 480, 103], at: [0, 0.55, 0.45], draw: function (t) {
      var s = Math.sin(t * 2), i; whole('h3'); moved('h3', 895, 490, 92, 112, 0, -1.2 * s, 0.006 * s);
      for (i = 0; i < 6; i++) { var u = (t * 0.13 + i / 6) % 1, p = TO_BLOOD[i % 3](u); gas('o2', p.x, p.y, 8.2, ss(0, 0.06, u) * (1 - ss(0.94, 1, u))); }
      for (i = 0; i < 6; i++) { var v = (t * 0.13 + i / 6 + 0.08) % 1, q = TO_AIR[i % 3](v); gas('co2', q.x, q.y, 8.6, ss(0, 0.06, v) * (1 - ss(0.94, 1, v))); }
    } },
    /* 4: the mouse breathes out: CO₂ leaves through the nose */
    exhale: { view: [1374, 434, 108], at: [0, 0.9, 0.96], draw: function (t) {
      var s = Math.sin(t * 2.4), i; whole('h4'); moved('h4', 1300, 500, 64, 50, 0, 2.2 * s, 0); moved('h4', 1412, 418, 16, 15, 0, 0.5 * s, 0);
      for (i = 0; i < 12; i++) { var u = (t * 0.4 + i / 12) % 1, p = OUTBREATH[i % 3](u); dot(p.x, p.y + 3 * Math.sin(i * 3), 4 + 15 * u, '#ffffff', 0.34 * ss(0, 0.1, u) * (1 - ss(0.5, 1, u))); }
      for (i = 0; i < 6; i++) { var v = (t * 0.3 + i / 6) % 1, q = OUTBREATH[i % 3](v); gas('co2', q.x, q.y, 5 + 4.5 * ss(0, 0.4, v), ss(0, 0.08, v) * (1 - ss(0.9, 1, v))); }
    } }
  };
  var GAS = { o2: ['#f0604d', 'O₂'], co2: ['#6f6054', 'CO₂'] };       // the colours of the gases on the table
  function gas(kind, x, y, r, a) {
    if (a <= 0.01) return; dot(x, y, r * 1.16, '#fffdf6', a); dot(x, y, r, GAS[kind][0], a);
    ctx.globalAlpha = cl(a); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 ' + r * (kind === 'o2' ? 1.05 : 0.82) + 'px Quicksand, "Segoe UI", sans-serif'; ctx.fillText(GAS[kind][1], x, y + r * 0.06); ctx.globalAlpha = 1;
  }
  function streak(w, u, len, color, width) {                         // a light line of moving air along a way
    var i, p; ctx.strokeStyle = color; ctx.lineCap = 'round'; for (i = 0; i < 12; i++) { var a = u - len + len * i / 12, b = a + len / 12; if (a < 0 || b > 1) continue; ctx.globalAlpha = 0.85 * i / 12 * ss(0, 0.1, a) * (1 - ss(0.85, 1, b)); ctx.lineWidth = width * (0.4 + 0.6 * i / 12); p = w(a); ctx.beginPath(); ctx.moveTo(p.x, p.y); p = w(b); ctx.lineTo(p.x, p.y); ctx.stroke(); } ctx.globalAlpha = 1;
  }
  function tooth(x, y, d) {                                          // a back tooth: wide, with two low bumps; d = 1 hangs from above
    ctx.save(); ctx.translate(x, y); ctx.scale(1, d); ctx.fillStyle = '#fffbea'; ctx.strokeStyle = '#d9c79a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-8, -3); ctx.lineTo(-8.6, 9); ctx.quadraticCurveTo(-4.5, 15, 0, 10.5); ctx.quadraticCurveTo(4.5, 15, 8.6, 9); ctx.lineTo(8, -3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function dotSoft(r, a) { if (a > 0.01) { ctx.globalAlpha = a; ctx.fillStyle = '#b98a45'; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.1, r * 0.8, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } }

  function paint(name) {
    var v = SCENE[name].view, z = SIZE / 2 / v[2];
    ctx.save(); ctx.translate(SIZE / 2, SIZE / 2); ctx.scale(z, z); ctx.translate(-v[0], -v[1]); SCENE[name].draw(since); ctx.restore();
  }
  function place() {                                                 // to the right above the mouse, between the two side panels, and a line to the mouse
    var I = Lab.stage.insets, W = window.innerWidth, H = window.innerHeight, w = W - I.l - I.r, h = H - I.t - I.b, d = Math.round(Math.max(150, Math.min(h * 0.58, w * 0.44, 460)));
    var x = I.l + w - d / 2 - 14, y = I.t + d / 2 + 8, p = Lab.stage.project(X.rat.world(new T.Vector3().fromArray(SCENE[step].at)));
    box.style.width = box.style.height = d + 'px'; box.style.left = (x - d / 2) + 'px'; box.style.top = (y - d / 2) + 'px';
    var dx = p.x - x, dy = p.y - y, L = Math.hypot(dx, dy) || 1, r = d / 2; line.style.display = L > r + 8 ? '' : 'none';
    var ln = line.firstChild, c = line.lastChild; ln.setAttribute('x1', x + dx / L * r); ln.setAttribute('y1', y + dy / L * r); ln.setAttribute('x2', p.x); ln.setAttribute('y2', p.y); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y);
  }
  function tick(dt) {
    if (!box) return; since += Math.min(dt, 0.1);
    fade = cl(fade + (box.classList.contains('off') ? -dt : dt) / 0.45); box.style.opacity = line.style.opacity = fade; box.style.transform = 'scale(' + (0.75 + 0.25 * ss(0, 1, fade)) + ')';
    if (fade <= 0 && box.classList.contains('off')) { close(); return; }
    place(); paint(step);
  }
  function open() {
    box = X.U.el('div', { class: 'digest-lens' }); var c = document.createElement('canvas'); c.width = c.height = SIZE; ctx = c.getContext('2d'); box.appendChild(c);
    line = document.createElementNS(SVG, 'svg'); line.setAttribute('class', 'digest-line'); line.appendChild(document.createElementNS(SVG, 'line')); var e = document.createElementNS(SVG, 'circle'); e.setAttribute('r', 5); line.appendChild(e);
    UI.el.hud.insertBefore(box, UI.el.hud.firstChild); UI.el.hud.insertBefore(line, box); fade = 0; box.style.opacity = line.style.opacity = 0; stopTick = Lab.loop.add(tick, { ambient: true });
  }
  function close() { if (stopTick) { stopTick(); stopTick = null; } [box, line].forEach(function (o) { if (o && o.parentNode) o.parentNode.removeChild(o); }); box = line = ctx = null; step = null; }
  X.digest = {
    say: function (name) { var t = APP.digest[name]; UI.caption(t[0], { ms: 0, cls: 'day', sub: t[1], note: t[2] }); },
    show: function (name) { Object.keys(Lab.assets.exp4).forEach(pic); step = name; since = 0; if (!box) open(); box.classList.remove('off'); X.U.clear(document.getElementById('toasts')); X.digest.say(name); Lab.audio.play('pop'); },
    play: async function (name, secs) { var seq = X.seq; X.digest.show(name); await Lab.tween.wait(secs).promise; return seq === X.seq; },
    hide: function () { if (box) box.classList.add('off'); UI.clearCaption(); },
    close: function () { close(); UI.clearCaption(); },
    step: function () { return step; }
  };
  X.leaveHooks.push(X.digest.close);

  /* a few maize grains on the tray, like in the picture; take(k) = how much has been eaten */
  X.maize = function (tray) {
    var mat = Lab.mat.std(0xf6bd27, { roughness: 0.35 }), tip = Lab.mat.std(0xfff0bd, { roughness: 0.5 }), L = [];
    [[-0.3, 0.1], [-0.08, -0.12], [0.12, 0.12], [0.32, -0.06], [0.02, 0.02], [-0.22, -0.14], [0.3, 0.16]].forEach(function (p, i) {
      var g = new T.Group(), a = new T.Mesh(new T.SphereGeometry(1, 14, 10), mat), b = new T.Mesh(new T.SphereGeometry(1, 10, 8), tip); a.scale.set(0.1, 0.055, 0.08); b.scale.set(0.04, 0.035, 0.04); b.position.set(0.085, -0.005, 0); a.castShadow = true;
      g.add(a); g.add(b); g.position.set(p[0], 0.22 + (i === 4 ? 0.06 : 0), p[1]); g.rotation.y = i * 1.9; tray.add(g); L.push(g);
    });
    return { take: function (k) { L.forEach(function (g, i) { var q = 1 - ss(i * 0.15, i * 0.15 + 0.14, k * 0.82); if (i === 1 || i === 6) q = 1; g.visible = q > 0.02; g.scale.setScalar(Math.max(0.02, q)); }); } };
  };
});
