/* Lab.mat – materials and canvas-generated textures. Nothing is loaded from disk: every texture is
   painted in code, so the site works from a double-click (browsers block image files on file://). */
(function (Lab) {
  'use strict';
  var U = Lab.util, T = window.THREE;
  var cache = {};

  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function tex(c, o) {
    o = o || {};
    var t = new T.CanvasTexture(c);
    t.colorSpace = o.linear ? T.NoColorSpace : T.SRGBColorSpace;
    t.anisotropy = 8;
    if (o.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
    t.userData = { shared: true };
    return t;
  }
  function once(key, fn) { return cache[key] || (cache[key] = fn()); }

  /* ---------- storybook palette: warm wood, soft garden greens and gentle highlights ---------- */
  var C = {
    terracotta: 0xc9693f, terracottaDark: 0xa4502f, stem: 0x5cab4a, leaf: 0x4fa83f, leafLight: 0x8ccb45,
    water: 0x59bff2, wood: 0xc08a57, black: 0x22242a, plasticBlue: 0x2f86de, plasticGreen: 0x2fb36a,
    yellow: 0xffd24a, orange: 0xf29a2e, red: 0xe5533d, cream: 0xf6ecd8, white: 0xffffff, pink: 0xf59bb8,
    root: 0xf3ead2, sky: 0x6fb8ff
  };

  /* ---------- drawing helpers ---------- */
  function noiseSpeckles(g, w, h, R, n, colors, rmin, rmax, alpha) {
    for (var i = 0; i < n; i++) {
      g.globalAlpha = alpha * (0.4 + R() * 0.6);
      g.fillStyle = colors[(R() * colors.length) | 0];
      g.beginPath();
      g.arc(R() * w, R() * h, rmin + R() * (rmax - rmin), 0, 6.283);
      g.fill();
    }
    g.globalAlpha = 1;
  }

  function drawWood() {
    var W = 1024, H = 512, c = mk(W, H), g = c.getContext('2d'), R = U.rng(7), planks = 6, ph = H / planks;
    for (var p = 0; p < planks; p++) {
      var y0 = p * ph;
      g.fillStyle = 'hsl(' + (29 + R() * 7) + ',' + (42 + R() * 8) + '%,' + (56 + R() * 7) + '%)';
      g.fillRect(0, y0, W, ph);
      for (var i = 0; i < 52; i++) {
        var yy = y0 + R() * ph, amp = 1 + R() * 3.2, ph0 = R() * 6.28, fr = 0.004 + R() * 0.011;
        g.strokeStyle = 'rgba(' + ((112 + R() * 25) | 0) + ',' + ((75 + R() * 22) | 0) + ',40,' + (0.04 + R() * 0.1) + ')';
        g.lineWidth = 0.6 + R() * 1.9;
        g.beginPath();
        for (var x = 0; x <= W; x += 16) { var y = yy + Math.sin(x * fr + ph0) * amp; if (x === 0) g.moveTo(x, y); else g.lineTo(x, y); }
        g.stroke();
      }
      if (R() < 0.7) { // a knot with rings
        var kx = 80 + R() * (W - 160), ky = y0 + ph * (0.3 + R() * 0.4);
        for (var r = 4; r > 0; r--) {
          g.strokeStyle = 'rgba(80,42,16,' + (0.12 + (4 - r) * 0.07) + ')'; g.lineWidth = 1.5;
          g.beginPath(); g.ellipse(kx, ky, 8 * r + 4, 3 * r + 2, 0, 0, 6.283); g.stroke();
        }
      }
      g.fillStyle = 'rgba(91,63,38,0.24)'; g.fillRect(0, y0, W, 2);
      g.fillStyle = 'rgba(255,246,221,0.35)'; g.fillRect(0, y0 + 2, W, 2);
    }
    return tex(c);
  }

  function drawWoodV() {
    var t = drawWood(); t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; return t;
  }

  /* Grey bump maps (white = raised). They add small surface relief under the light without extra geometry. */
  function drawGrainBump(seed, n, rmin, rmax, base) {
    var S = 256, c = mk(S, S), g = c.getContext('2d'), R = U.rng(seed);
    g.fillStyle = base || '#808080'; g.fillRect(0, 0, S, S);
    noiseSpeckles(g, S, S, R, n, ['#ffffff', '#000000', '#a0a0a0', '#505050'], rmin, rmax, 0.55);
    return tex(c, { linear: true, repeat: [1, 1] });
  }

  function drawGrass() {
    var S = 1024, c = mk(S, S), g = c.getContext('2d'), R = U.rng(11);
    g.fillStyle = '#7fae5a'; g.fillRect(0, 0, S, S);
    for (var i = 0; i < 60; i++) { // soft patches: darker clover, lighter dry grass
      var x = R() * S, y = R() * S, rr = 80 + R() * 200, k = R();
      var gr = g.createRadialGradient(x, y, 2, x, y, rr);
      gr.addColorStop(0, k < 0.45 ? 'rgba(52,98,40,0.30)' : k < 0.8 ? 'rgba(196,208,118,0.26)' : 'rgba(150,140,90,0.18)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    var cols = ['#5d8f45', '#6e9e50', '#86b25e', '#9cc06a', '#4f7d3c', '#b2c97a', '#3f6b33'];
    g.lineCap = 'round';
    for (i = 0; i < 16000; i++) {
      var bx = R() * S, by = R() * S, len = 5 + R() * 11, ang = -1.57 + (R() - 0.5) * 1.1;
      g.strokeStyle = cols[(R() * cols.length) | 0]; g.globalAlpha = 0.35 + R() * 0.45; g.lineWidth = 0.8 + R() * 1.5;
      g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + Math.cos(ang) * len * 0.5 + (R() - 0.5) * 3, by + Math.sin(ang) * len * 0.5, bx + Math.cos(ang) * len, by + Math.sin(ang) * len); g.stroke();
    }
    g.globalAlpha = 1;
    noiseSpeckles(g, S, S, R, 500, ['#f4f0d8', '#e9d77a', '#d7c9e8'], 0.8, 1.8, 0.5); // tiny clover flowers
    return tex(c, { repeat: [22, 22] });
  }

  /* Leafy canopy texture for hedges and tree crowns: many small leaves in light and shade. */
  function drawFoliage() {
    var S = 512, c = mk(S, S), g = c.getContext('2d'), R = U.rng(23);
    g.fillStyle = '#d6d6d6'; g.fillRect(0, 0, S, S);
    for (var i = 0; i < 1500; i++) {
      var x = R() * S, y = R() * S, l = 9 + R() * 12, a = R() * 6.283, v = (178 + R() * 77) | 0;
      g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      g.beginPath(); g.ellipse(x, y, l, l * 0.42, a, 0, 6.283); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.08)'; g.lineWidth = 0.8;
      g.beginPath(); g.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    return tex(c, { repeat: [1, 1] });
  }

  /* Tree bark: vertical ridges. */
  function drawBark() {
    var W = 256, H = 512, c = mk(W, H), g = c.getContext('2d'), R = U.rng(31);
    g.fillStyle = '#8a6a4c'; g.fillRect(0, 0, W, H);
    for (var i = 0; i < 140; i++) {
      var x = R() * W, w = 2 + R() * 7, v = R() < 0.5;
      g.strokeStyle = v ? 'rgba(60,40,26,0.55)' : 'rgba(176,150,120,0.35)'; g.lineWidth = w;
      g.beginPath(); g.moveTo(x, 0);
      for (var y = 0; y <= H; y += 24) g.lineTo(x + Math.sin(y * 0.03 + i) * 4 + (R() - 0.5) * 3, y);
      g.stroke();
    }
    return tex(c, { repeat: [2, 1] });
  }

  function drawSky() {
    var W = 512, H = 512, c = mk(W, H), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#91c5da'); gr.addColorStop(0.34, '#c6e0e1'); gr.addColorStop(0.65, '#f2e4c8');
    gr.addColorStop(1, '#e5d2ad');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    var sun = g.createRadialGradient(416, 86, 5, 416, 86, 86);
    sun.addColorStop(0, 'rgba(255,244,198,0.9)'); sun.addColorStop(0.56, 'rgba(255,233,173,0.52)'); sun.addColorStop(1, 'rgba(255,233,173,0)');
    g.fillStyle = sun; g.fillRect(320, 0, 192, 182);
    g.fillStyle = 'rgba(255,239,190,0.62)'; g.beginPath(); g.arc(416, 86, 30, 0, 6.283); g.fill();
    function cloud(x, y, scale) {
      g.fillStyle = 'rgba(108,139,145,0.08)';
      [[0, 8, 40, 20], [28, 0, 38, 28], [58, 9, 44, 21], [28, 14, 58, 22]].forEach(function (b) {
        g.beginPath(); g.ellipse(x + b[0] * scale, y + b[1] * scale, b[2] * scale, b[3] * scale, 0, 0, 6.283); g.fill();
      });
      g.fillStyle = 'rgba(255,252,239,0.66)';
      [[0, 3, 38, 18], [27, -5, 35, 25], [58, 4, 41, 18], [28, 10, 56, 20]].forEach(function (b) {
        g.beginPath(); g.ellipse(x + b[0] * scale, y + b[1] * scale, b[2] * scale, b[3] * scale, 0, 0, 6.283); g.fill();
      });
    }
    cloud(54, 118, 0.72); cloud(250, 54, 0.48); cloud(286, 187, 0.62);
    g.globalAlpha = 0.24; g.fillStyle = '#fff7df';
    for (var i = 0; i < 8; i++) { g.beginPath(); g.ellipse(70 + i * 58, 268 + Math.sin(i * 1.5) * 14, 54, 13, 0, 0, 6.283); g.fill(); }
    g.globalAlpha = 1;
    return tex(c);
  }

  /* The garden photo behind every experiment (Lab.assets.gardenBg, embedded as text so file:// works).
     It is drawn a little blurred, so the experiment in front stays the sharp centre of attention.
     Until the photo is decoded, a plain garden green shows. stage.js crops it to cover the screen. */
  function drawGardenPhoto() {
    var W = 2048, H = 1152, c = mk(W, H), g = c.getContext('2d');
    g.fillStyle = '#7c9d5e'; g.fillRect(0, 0, W, H);
    var t = tex(c); t.userData.cover = W / H;
    var src = Lab.assets && Lab.assets.gardenBg;
    if (src) {
      var img = new Image();
      img.onload = function () {
        g.filter = 'blur(2px)'; g.drawImage(img, -6, -6, W + 12, H + 12); g.filter = 'none';
        g.fillStyle = 'rgba(255,236,200,0.06)'; g.fillRect(0, 0, W, H);       // a touch of warm light
        t.needsUpdate = true; if (Lab.loop) Lab.loop.wake();
      };
      img.src = src;
    }
    return t;
  }

  /* The lab table's wood, from the user's table photo (Lab.assets.tableWood, embedded as text). Each piece is
     painted onto a canvas when its image has decoded; until then a plain wood colour shows.
     tableTop is an atlas: the top surface in the upper three quarters, the front edge strip in the lowest quarter. */
  function photoCanvas(W, H, base, parts) {
    var c = mk(W, H), g = c.getContext('2d'), t;
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    t = tex(c);
    var wood = Lab.assets && Lab.assets.tableWood;
    parts.forEach(function (p) {
      if (!wood || !wood[p.key]) return;
      var img = new Image();
      img.onload = function () { g.drawImage(img, p.x, p.y, p.w, p.h); t.needsUpdate = true; if (Lab.loop) Lab.loop.wake(); };
      img.src = wood[p.key];
    });
    return t;
  }
  function drawTableTop() { return photoCanvas(2048, 1024, '#dcb58a', [{ key: 'top', x: 0, y: 0, w: 2048, h: 768 }, { key: 'edge', x: 0, y: 768, w: 2048, h: 256 }]); }
  function drawTableApron() { return photoCanvas(1024, 64, '#b98552', [{ key: 'apron', x: 0, y: 0, w: 1024, h: 64 }]); }
  function drawTableLeg() { return photoCanvas(128, 768, '#a8723f', [{ key: 'leg', x: 0, y: 0, w: 128, h: 768 }]); }

  /* Fired clay: fine grain, faint wheel rings and soft tonal patches (grey scale; the material colour gives the terracotta). */
  function drawTerracotta() {
    var S = 512, c = mk(S, S), g = c.getContext('2d'), R = U.rng(21);
    g.fillStyle = '#ececec'; g.fillRect(0, 0, S, S);
    for (var i = 0; i < 18; i++) {                                  // soft patches where the clay fired lighter or darker
      var x = R() * S, y = R() * S, rr = 40 + R() * 110, gr = g.createRadialGradient(x, y, 2, x, y, rr);
      gr.addColorStop(0, R() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(150,150,150,0.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    for (i = 0; i < 46; i++) {                                      // wheel rings (horizontal, as the pot turned)
      var yy = R() * S; g.strokeStyle = R() < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(120,120,120,0.10)'; g.lineWidth = 0.6 + R() * 1.6;
      g.beginPath(); g.moveTo(0, yy); for (var xx = 0; xx <= S; xx += 32) g.lineTo(xx, yy + Math.sin(xx * 0.02 + i) * 1.2); g.stroke();
    }
    noiseSpeckles(g, S, S, R, 2600, ['#ffffff', '#9a9a9a', '#c8c8c8'], 0.4, 1.3, 0.28);    // fine grain
    noiseSpeckles(g, S, S, R, 90, ['#7d7d7d'], 0.6, 1.4, 0.3);                               // a few small grit pits
    return tex(c, { repeat: [2, 1] });
  }

  function drawBlob() {
    var c = mk(128, 128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(20,14,8,0.55)'); gr.addColorStop(0.55, 'rgba(20,14,8,0.22)'); gr.addColorStop(1, 'rgba(20,14,8,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return tex(c);
  }

  function drawGlow() {
    var c = mk(128, 128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return tex(c);
  }

  /* Grey-scale leaf shading + veins. The real colour comes from material.color, so a leaf can turn from
     green to yellow to brown just by tinting. Base of the leaf is at the bottom of the canvas (v = 0). */
  function drawLeaf(kind) {
    var W = 256, H = 512, c = mk(W, H), g = c.getContext('2d'), R = U.rng(U.hash('leaf' + kind));
    var gr = g.createLinearGradient(0, 0, W, 0);
    gr.addColorStop(0, '#b9b9b9'); gr.addColorStop(0.5, '#ffffff'); gr.addColorStop(1, '#b9b9b9');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    var gv = g.createLinearGradient(0, 0, 0, H);
    gv.addColorStop(0, 'rgba(255,255,255,0.18)'); gv.addColorStop(1, 'rgba(0,0,0,0.16)');
    g.fillStyle = gv; g.fillRect(0, 0, W, H);
    noiseSpeckles(g, W, H, R, 1600, ['#e8e8e8', '#cfcfcf', '#f7f7f7', '#bdbdbd'], 0.6, 2.4, 0.22);
    g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 0.8;                 // fine net of small veins
    for (var nv = 0; nv < 260; nv++) {
      var vx = R() * W, vy = R() * H, va = R() * 6.283, vl = 6 + R() * 14;
      g.beginPath(); g.moveTo(vx, vy); g.lineTo(vx + Math.cos(va) * vl, vy + Math.sin(va) * vl); g.stroke();
    }
    var veins = kind === 'cabbage' ? 9 : 6;
    g.lineCap = 'round';
    for (var side = -1; side <= 1; side += 2) {
      for (var i = 1; i <= veins; i++) {
        var y0 = H - (i / (veins + 1)) * H * 0.95, x1 = W / 2 + side * (W * (0.36 + R() * 0.08)), y1 = y0 - H * 0.11;
        g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = kind === 'cabbage' ? 5 : 3.2;
        g.beginPath(); g.moveTo(W / 2, y0); g.quadraticCurveTo(W / 2 + side * W * 0.2, y0 - H * 0.02, x1, y1); g.stroke();
        g.strokeStyle = 'rgba(0,0,0,0.10)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(W / 2 + 1, y0 + 1); g.quadraticCurveTo(W / 2 + side * W * 0.2, y0 - H * 0.02 + 1, x1, y1 + 1); g.stroke();
      }
    }
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = kind === 'cabbage' ? 12 : 6;
    g.beginPath(); g.moveTo(W / 2, H); g.lineTo(W / 2, 8); g.stroke();
    var t = tex(c); t.userData.bumpScale = 1.2; return t;
  }

  function drawNoise(seed, base, spread) {
    var c = mk(128, 128), g = c.getContext('2d'), R = U.rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, 128, 128);
    noiseSpeckles(g, 128, 128, R, 900, ['#ffffff', '#000000', '#888888'], 0.5, 2.6, spread);
    return tex(c, { repeat: [2, 2] });
  }

  /* Soil / gravel, painted per state. kind: 'face' (the cut side of the pot, darker at the bottom) or 'top'. */
  var SOIL = {
    rich:        { base: '#5b3a24', bits: ['#2b180c', '#8a6a44', '#c9b89b', '#3d2515'] },
    moist:       { base: '#3d2517', bits: ['#1b0f07', '#6b4a2f', '#94836b', '#2c1a0f'] },
    dry:         { base: '#b58e62', bits: ['#7d5d3b', '#e3caa1', '#a37b53', '#cfae82'] },
    gravel:      { base: '#4a4741' },
    gravelMoist: { base: '#3a3833' },
    soggy:       { base: '#4a3620', bits: ['#211a0e', '#74704a', '#8a9a62', '#34260f'] },
    frozen:      { base: '#6b6f7a', bits: ['#dfe9f5', '#a9bdd6', '#4d5563', '#f4f9ff'] }
  };
  function drawSoil(state, kind) {
    var S = 256, c = mk(S, S), g = c.getContext('2d'), R = U.rng(U.hash('soil' + state + kind)), d = SOIL[state] || SOIL.rich;
    g.fillStyle = d.base; g.fillRect(0, 0, S, S);
    if (state === 'gravel' || state === 'gravelMoist') {
      var wet = state === 'gravelMoist', cols = wet
        ? ['#77746c', '#8a8378', '#6a675f', '#9a8f7d', '#5d5b56']
        : ['#c7c2b6', '#b3ac9c', '#d9d2c2', '#a49c8c', '#8f8a80', '#cbb79a'];
      var pebbles = [];
      for (var i = 0; i < 420; i++) pebbles.push({ x: R() * S, y: R() * S, r: 6 + R() * 9, c: cols[(R() * cols.length) | 0], a: R() * 3 });
      pebbles.sort(function (a, b) { return a.y - b.y; });
      pebbles.forEach(function (p) {
        var gr = g.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.35, 1, p.x, p.y, p.r * 1.05);
        gr.addColorStop(0, wet ? '#b5aa98' : '#f1ece0'); gr.addColorStop(0.55, p.c); gr.addColorStop(1, wet ? '#39372f' : '#5f5a50');
        g.fillStyle = gr; g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * (0.7 + R() * 0.25), p.a, 0, 6.283); g.fill();
      });
    } else {
      noiseSpeckles(g, S, S, R, 1500, d.bits, 0.6, 2.8, 0.7);
      noiseSpeckles(g, S, S, R, 60, ['#f3f0e6'], 1.2, 2.6, 0.55); // perlite dots
      if (state === 'moist' || state === 'soggy') { // glossy wet highlights
        g.fillStyle = 'rgba(255,255,255,0.10)';
        for (var k = 0; k < 40; k++) { g.beginPath(); g.ellipse(R() * S, R() * S, 3 + R() * 6, 1 + R() * 2, R() * 3, 0, 6.283); g.fill(); }
      }
      if (state === 'soggy') { g.fillStyle = 'rgba(120,150,90,0.35)'; for (k = 0; k < 24; k++) { g.beginPath(); g.arc(R() * S, R() * S, 3 + R() * 9, 0, 6.283); g.fill(); } }
      if (state === 'dry') { // cracks
        for (var n = 0; n < 11; n++) {
          var x = R() * S, y = kind === 'face' ? R() * S * 0.25 : R() * S, ang = 1.2 + (R() - 0.5) * 1.2;
          for (var pass = 0; pass < 2; pass++) {
            g.strokeStyle = pass ? 'rgba(235,205,165,0.55)' : 'rgba(58,38,20,0.85)'; g.lineWidth = pass ? 1 : 2.6;
            var cx = x, cy = y, a = ang; g.beginPath(); g.moveTo(cx + pass, cy + pass);
            var rr = U.rng(n * 17 + 5);
            for (var s = 0; s < 14; s++) { a += (rr() - 0.5) * 0.9; cx += Math.cos(a) * 12; cy += Math.sin(a) * 12; g.lineTo(cx + pass, cy + pass); }
            g.stroke();
          }
        }
      }
      if (state === 'frozen') { g.fillStyle = 'rgba(235,245,255,0.35)'; g.fillRect(0, 0, S, S); }
    }
    if (kind === 'face') { // cut face gets a little darker with depth
      var gv = g.createLinearGradient(0, 0, 0, S);
      gv.addColorStop(0, 'rgba(0,0,0,0)'); gv.addColorStop(1, 'rgba(0,0,0,0.30)');
      g.fillStyle = gv; g.fillRect(0, 0, S, S);
    }
    return tex(c);
  }

  function drawCondensation() {
    var S = 512, c = mk(S, S), g = c.getContext('2d'), R = U.rng(99);
    for (var i = 0; i < 210; i++) {                       // droplets of different sizes; a few run down as drips
      var x = R() * S, y = R() * S, big = R() < 0.18, r = big ? 7 + R() * 9 : 3 + R() * 6, len = big ? 1.6 + R() * 1.6 : 1 + R() * 0.4;
      var gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0.5, x, y, r * len);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(205,232,255,0.7)'); gr.addColorStop(1, 'rgba(160,205,240,0.25)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * len, 0, 0, 6.283); g.fill();
    }
    var t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }

  /* Wood shavings for the chick cage floor. */
  function drawBedding() {
    var S = 256, c = mk(S, S), g = c.getContext('2d'), R = U.rng(41);
    g.fillStyle = '#ead9ad'; g.fillRect(0, 0, S, S);
    var cols = ['#f4e7c2', '#d9c18d', '#ecd9a7', '#c8ad76', '#f9edcf'];
    g.lineCap = 'round';
    for (var i = 0; i < 620; i++) {
      var x = R() * S, y = R() * S, len = 10 + R() * 22, a = R() * 6.283;
      g.strokeStyle = cols[(R() * cols.length) | 0]; g.globalAlpha = 0.55 + R() * 0.4; g.lineWidth = 1.2 + R() * 2.2;
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + (R() - 0.5) * 8, y + Math.sin(a) * len * 0.5 + (R() - 0.5) * 8, x + Math.cos(a) * len, y + Math.sin(a) * len);
      g.stroke();
    }
    g.globalAlpha = 1;
    return tex(c, { repeat: [2, 2] });
  }

  /* Text painted on a texture (labels on bags, etc.). Call after fonts are ready. */
  function textTexture(lines, o) {
    o = o || {};
    var W = o.w || 256, H = o.h || 256, c = mk(W, H), g = c.getContext('2d');
    if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); }
    g.fillStyle = o.fg || '#222'; g.textAlign = 'center'; g.textBaseline = 'middle';
    var arr = Array.isArray(lines) ? lines : [lines];
    var size = o.size || 64, lh = size * 1.15, y0 = H / 2 - ((arr.length - 1) * lh) / 2;
    g.font = (o.weight || 800) + ' ' + size + "px Quicksand, 'Segoe UI', sans-serif";
    arr.forEach(function (ln, i) { g.fillText(ln, W / 2, y0 + i * lh); });
    return tex(c);
  }
function drawFur() {
  var S = 256, c = mk(S, S), g = c.getContext('2d'), R = U.rng(77);
  g.fillStyle = '#f4efe6'; g.fillRect(0, 0, S, S);
  g.lineCap = 'round';
  for (var i = 0; i < 4500; i++) {
    var x = R() * S, y = R() * S, len = 4 + R() * 7, a = 1.57 + (R() - 0.5) * 0.35;
    var v = (225 + R() * 30) | 0;
    g.strokeStyle = 'rgba(' + v + ',' + (v - 4) + ',' + (v - 12) + ',0.35)';
    g.lineWidth = 0.7 + R() * 0.9;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
  }
  return tex(c, { repeat: [3, 3] });
}
  Lab.mat = {
    C: C,
    std: function (color, o) {
      o = o || {};
      if (o.map && o.map.userData && o.map.userData.bumpScale && o.bumpMap === undefined) {
        o = Object.assign({}, o, { bumpMap: o.map.userData.bump || o.map, bumpScale: o.map.userData.bumpScale });
      }
      return new T.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.72, metalness: 0.0, envMapIntensity: 0.65 }, o));
    },phys: function (color, o) {
   o = o || {};
   return new T.MeshPhysicalMaterial(Object.assign({ color: color, roughness: 0.76, metalness: 0.0, envMapIntensity: 0.6 }, o));
 },
    /* soft fur / skin: a velvet sheen at grazing angles (light catching fine hair) plus tiny fuzz relief */
    fur: function (color, o) {
      o = o || {};
      var base = new T.Color(color);
      return new T.MeshPhysicalMaterial(Object.assign({
        color: color, roughness: 0.88, metalness: 0, envMapIntensity: 0.5,
        sheen: 1, sheenRoughness: 0.55, sheenColor: base.clone().lerp(new T.Color(0xffffff), 0.55),
        bumpMap: Lab.mat.tex.fur(), bumpScale: 0.7
      }, o));
    },
    /* Leaves let light through: the back of a leaf glows softly in its own colour (green, yellow or brown,
       whatever the material colour is now), and the front gets a hint of it. Returns the same material. */
    leafy: function (m) {
      m.onBeforeCompile = function (sh) {
        sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * ( gl_FrontFacing ? 0.07 : 0.32 );');
      };
      m.customProgramCacheKey = function () { return 'leafy'; };
      return m;
    },
    basic: function (color, o) { return new T.MeshBasicMaterial(Object.assign({ color: color }, o || {})); },
    clearPlastic: function (o) {
      return new T.MeshStandardMaterial(Object.assign({
        color: 0xe6f6ff, transparent: true, opacity: 0.2, roughness: 0.06, metalness: 0.0,
        side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.15
      }, o || {}));
    },
    textTexture: textTexture,
    tex: {
      wood: function () { return once('wood', function () { var t = drawWood(); t.userData.bumpScale = 0.9; return t; }); },
      woodV: function () { return once('woodV', function () { var t = drawWoodV(); t.userData.bumpScale = 0.9; return t; }); },
      grass: function () { return once('grass', drawGrass); },
      foliage: function () { return once('foliage', drawFoliage); },
      bark: function () { return once('bark', function () { var t = drawBark(); t.userData.bumpScale = 2.5; return t; }); },
      sky: function () { return once('sky', drawSky); },
      gardenPhoto: function () { return once('gardenPhoto', drawGardenPhoto); },
      tableTop: function () { return once('tableTop', drawTableTop); },
      tableApron: function () { return once('tableApron', drawTableApron); },
      tableLeg: function () { return once('tableLeg', drawTableLeg); },
      blob: function () { return once('blob', drawBlob); },
      glow: function () { return once('glow', drawGlow); },fur: function () { return once('fur', function () { var t = drawFur(); t.userData.bumpScale = 1.5; return t; }); },
      leaf: function (kind) { return once('leaf' + (kind || 'bean'), function () { return drawLeaf(kind || 'bean'); }); },
      soil: function (state, kind) { return once('soil' + state + (kind || 'face'), function () {
        var t = drawSoil(state, kind || 'face');
        t.userData.bump = once('soilBump', function () { return drawGrainBump(57, 2600, 0.6, 2.6); }); t.userData.bumpScale = 2.2; return t;
      }); },
      terracotta: function () { return once('terra', function () {
        var t = drawTerracotta();
        t.userData.bump = once('terraBump', function () { var b = drawGrainBump(61, 1800, 0.4, 1.6); b.repeat.set(2, 2); b.wrapS = b.wrapT = T.RepeatWrapping; return b; });
        t.userData.bumpScale = 0.5; return t;
      }); },
      plastic: function () { return once('plastic', function () { return drawNoise(33, '#f2f2f2', 0.25); }); },
      condensation: function () { return once('cond', drawCondensation); },
      bedding: function () { return once('bedding', drawBedding); }
    }
  };
})(window.Lab);
