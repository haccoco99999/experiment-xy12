/* Experiment 8: the embryo and the fetus, as the user's drawing shows them (2026-12-13; Lab.assets.exp8.g1 … g9, cut out by tools/anh-tn8-phoi-thai.html).
   Mo.growth(): one group that shows the nine pictures one after another and makes them move.
     api.setT(t)      t = 0 the zygote (day 1), 1 cleavage, 2 blastocyst, 3 implantation, 4 and 5 the embryo, 6 the small fetus, 7 about 3 months,
                      8 weeks 12 to 16; between two whole numbers one picture melts into the next
     api.update(time) the movement: each picture lies on a net of points that bends (cells swell, the head nods, the legs kick, the sac ripples),
                      the heart of the embryo glows as it beats, and light dots run along the umbilical cord to the piglet.
     api.setShow(k)   0 hidden … 1 shown (the first picture over the egg)
   The drawing puts "weeks 12 to 16" before "about 3 months"; 3 months is week 13, so here the 3-month picture comes first. */
(function (Lab) {
  'use strict';
  var T = window.THREE, M = Lab.mat, Mo = Lab.models, N = 36, tex = {};
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ss(a, b, x) { var k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); }

  /* Positions are parts of the picture: u from the left, v from the top.
     turn: [middle u, v, joint u, v, reach, angle, speed, start, kick]: the part around the middle turns about the joint (kick: short pushes with rests)
     swell: [u, v, reach, amount, speed, start]: the part grows and shrinks;  drift: [u, v, reach, amount, speed] goes round a little */
  var PICS = [
    { key: 'g1', h: 2.05, rim: 0.0066, drift: [[0.5, 0.5, 0.3, 0.022, 0.9]], swell: [[0.5, 0.5, 0.34, 0.035, 1.6, 0]] },
    { key: 'g2', h: 2.05, rim: 0.0044, swell: [[0.46, 0.5, 0.13, 0.16, 2.1, 0], [0.31, 0.34, 0.12, 0.15, 1.7, 1.3], [0.66, 0.35, 0.12, 0.15, 1.9, 2.6], [0.7, 0.6, 0.12, 0.16, 1.6, 3.9], [0.36, 0.72, 0.12, 0.15, 2.0, 5.0], [0.57, 0.78, 0.11, 0.14, 1.8, 0.7]] },
    { key: 'g3', h: 2.15, rim: 0.0088, swell: [[0.52, 0.75, 0.2, 0.09, 1.5, 0], [0.5, 0.4, 0.3, 0.06, 0.9, 1.5]] },
    { key: 'g4', h: 2.6, rim: 0.0022, swell: [[0.48, 0.46, 0.22, 0.09, 1.4, 0]], drift: [[0.48, 0.46, 0.26, 0.012, 0.8]] },
    { key: 'g5', h: 2.3, rim: 0.0033, heart: [0.47, 0.39, 0.5], turn: [[0.22, 0.52, 0.36, 0.26, 0.24, 0.085, 1.1, 0, 0], [0.44, 0.9, 0.66, 0.82, 0.2, 0.13, 1.5, 1, 0], [0.57, 0.53, 0.68, 0.53, 0.08, 0.2, 2.2, 2, 0]] },
    { key: 'g6', h: 2.45, rim: 0.0022, heart: [0.5, 0.4, 0.5], turn: [[0.24, 0.36, 0.55, 0.2, 0.27, 0.06, 1.0, 0, 0], [0.44, 0.6, 0.64, 0.46, 0.14, 0.2, 1.3, 1, 1], [0.38, 0.83, 0.58, 0.82, 0.13, 0.2, 1.1, 3, 1]] },
    { key: 'g7', h: 2.7, rim: 0.0044, turn: [[0.32, 0.28, 0.58, 0.32, 0.2, 0.06, 0.9, 0, 0], [0.42, 0.52, 0.6, 0.46, 0.11, 0.2, 1.2, 1, 1], [0.4, 0.77, 0.58, 0.76, 0.12, 0.2, 1.0, 3.2, 1]], cord: [[0.06, 0.57], [0.13, 0.585], [0.2, 0.6], [0.28, 0.62], [0.36, 0.62], [0.43, 0.59], [0.49, 0.55]] },
    { key: 'g9', h: 2.85, rim: 0.00385, turn: [[0.32, 0.33, 0.58, 0.32, 0.21, 0.055, 0.8, 0, 0], [0.46, 0.5, 0.66, 0.43, 0.11, 0.19, 1.1, 1, 1], [0.46, 0.8, 0.62, 0.74, 0.13, 0.2, 0.95, 3.2, 1]], cord: [[0.06, 0.595], [0.13, 0.625], [0.22, 0.65], [0.31, 0.68], [0.4, 0.685], [0.48, 0.65], [0.53, 0.58], [0.58, 0.53]] },
    { key: 'g8', h: 2.75, rim: 0.00385, turn: [[0.38, 0.36, 0.6, 0.25, 0.22, 0.05, 0.8, 0, 0], [0.54, 0.62, 0.64, 0.48, 0.11, 0.2, 1.1, 1, 1], [0.42, 0.77, 0.58, 0.8, 0.12, 0.22, 0.95, 3.2, 1]], cord: [[0.32, 0.89], [0.24, 0.85], [0.2, 0.78], [0.22, 0.7], [0.3, 0.66], [0.41, 0.64], [0.48, 0.6]] }
  ];
  function load(key) {
    if (tex[key]) return tex[key];
    var t = tex[key] = new T.TextureLoader().load(Lab.assets.exp8[key], function () { Lab.loop.wake(); });
    t.colorSpace = T.SRGBColorSpace; t.userData = { shared: true }; return t;
  }
  Mo.growthReady = function () { PICS.forEach(function (p) { load(p.key); }); load('womb'); };

  /* one picture on its net of points, 1 unit high (the width follows the picture) */
  function sheet(p, order) {
    var map = load(p.key), geo = new T.PlaneGeometry(1, 1, N, N), mat = new T.MeshBasicMaterial({ map: map, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false });
    var mesh = new T.Mesh(geo, mat), pos = geo.attributes.position, uv = geo.attributes.uv, n = pos.count, ratio = 1; mesh.renderOrder = order; mesh.userData.noPick = true; mesh.frustumCulled = false; mesh.visible = false;
    var turn = p.turn || [], swell = p.swell || [], drift = p.drift || [], W = null;
    function weights() {                                              // how much each point follows each moving part; made once the size of the picture is known
      ratio = map.image.width / map.image.height;
      W = turn.concat(swell, drift).map(function (q, j) {
        var r = j < turn.length ? q[4] : q[2], a = new Float32Array(n);
        for (var i = 0; i < n; i++) { var dx = (uv.getX(i) - q[0]) * ratio, dy = 1 - uv.getY(i) - q[1]; a[i] = Math.exp(-(dx * dx + dy * dy) / (r * r)); }
        return a;
      });
    }
    return {
      mesh: mesh, pic: p,
      at: function (u, v, z) { return new T.Vector3((u - 0.5) * ratio, 0.5 - v, z || 0); },
      bend: function (t) {
        if (!W) { if (!map.image || !map.image.width) return; weights(); }
        var T1 = turn.map(function (q) { var s = Math.sin(t * q[6] + q[7]); if (q[8]) s = Math.pow(Math.max(0, s), 3) * (0.75 + 0.25 * Math.sin(t * 6.5 + q[7])); return q[5] * s; });
        var S1 = swell.map(function (q) { return q[3] * Math.sin(t * q[4] + q[5]); }), a = turn.length, b = a + swell.length;
        for (var i = 0; i < n; i++) {
          var x = (uv.getX(i) - 0.5) * ratio, y = uv.getY(i) - 0.5, ox = 0, oy = 0, j, w, q, px, py;
          for (j = 0; j < a; j++) { w = W[j][i] * T1[j]; if (w > 1e-4 || w < -1e-4) { q = turn[j]; px = x - (q[2] - 0.5) * ratio; py = y - (0.5 - q[3]); ox -= py * w; oy += px * w; } }
          for (j = 0; j < swell.length; j++) { w = W[a + j][i] * S1[j]; q = swell[j]; ox += (x - (q[0] - 0.5) * ratio) * w; oy += (y - (0.5 - q[1])) * w; }
          for (j = 0; j < drift.length; j++) { w = W[b + j][i] * drift[j][3]; ox += Math.cos(t * drift[j][4]) * w; oy += Math.sin(t * drift[j][4] * 1.3) * w; }
          var rr = Math.sqrt(x * x / (ratio * ratio) + y * y) * 2, th = Math.atan2(y, x), k = p.rim * rr * rr * (Math.sin(3 * th + t * 1.3) + 0.6 * Math.sin(5 * th - t * 1.7));   // the sac ripples like a soft bubble
          pos.setXY(i, x + ox + x * k * 2, y + oy + y * k * 2);
        }
        pos.needsUpdate = true;
      }
    };
  }

  Mo.growth = function () {
    var g = new T.Group(); g.name = 'growth'; var body = new T.Group(); g.add(body);
    var sheets = PICS.map(function (p, i) { var s = sheet(p, 4 + i * 0.1); body.add(s.mesh); return s; });
    function dot(hex, size, order) { var s = new T.Sprite(new T.SpriteMaterial({ map: M.tex.glow(), color: hex, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })); s.scale.setScalar(size); s.renderOrder = order; s.userData.noPick = true; body.add(s); return s; }
    var heart = dot(0xff3040, 0.5, 7), blood = [0, 1, 2, 3, 4, 5].map(function () { return dot(0xfff0c8, 0.16, 7); });
    var curves = sheets.map(function () { return null; });
    var api = {
      group: g, t: 0, show: 0,
      setShow: function (k) { api.show = cl(k); api.setT(api.t); },
      setT: function (t) {
        api.t = t = Math.max(0, Math.min(PICS.length - 1, t)); var i = Math.min(PICS.length - 2, Math.floor(t)), k = t - i, h = PICS[i].h + (PICS[i + 1].h - PICS[i].h) * ss(0.1, 0.9, k);
        sheets.forEach(function (s, j) {                              // the new picture comes up first, then the old one goes: there is always one to see
          var o = j === i ? 1 - ss(0.5, 0.95, k) : j === i + 1 ? ss(0.05, 0.6, k) : 0; o *= api.show;
          s.alpha = o; s.mesh.visible = o > 0.004; s.mesh.material.opacity = o; s.mesh.scale.setScalar(h);
        });
        Lab.loop.wake();
      },
      update: function (time) {
        var beat = time * 1.9 % 1, pump = Math.exp(-Math.pow((beat - 0.12) / 0.07, 2)) + 0.65 * Math.exp(-Math.pow((beat - 0.38) / 0.08, 2)), hb = 0, i;
        blood.forEach(function (b) { b.material.opacity = 0; });
        sheets.forEach(function (s, j) {
          if (!s.mesh.visible) return; s.bend(time);
          var p = s.pic, h = s.mesh.scale.y;
          if (p.heart && s.alpha > hb) { hb = s.alpha; heart.position.copy(s.at(p.heart[0], p.heart[1]).multiplyScalar(h)).setZ(0.02); heart.scale.setScalar(p.heart[2] * (0.8 + 0.35 * pump)); }
          if (p.cord && s.alpha > 0.5) {
            var c = curves[j] || (curves[j] = new T.CatmullRomCurve3(p.cord.map(function (q) { return s.at(q[0], q[1]); })));
            blood.forEach(function (b, m) { var u = (time * 0.16 + m / blood.length) % 1; c.getPoint(u, b.position); b.position.multiplyScalar(h).setZ(0.02); b.material.opacity = 0.85 * s.alpha * Math.sin(u * Math.PI); });
          }
        });
        heart.material.opacity = hb * (0.18 + 0.5 * pump);
        body.position.y = Math.sin(time * 0.9) * 0.05; body.rotation.z = Math.sin(time * 0.55) * 0.045; body.rotation.y = Math.sin(time * 0.45) * 0.16; body.scale.setScalar(1 + 0.012 * Math.sin(time * 1.7));
      }
    };
    api.setT(0);
    return api;
  };

  /* the soft pink tissue of the drawing, far behind the pictures */
  Mo.womb = function () {
    var m = new T.Mesh(new T.PlaneGeometry(46, 19.4), new T.MeshBasicMaterial({ map: load('womb'), transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false }));
    m.renderOrder = -1; m.userData.noPick = true; return m;
  };
})(window.Lab);
