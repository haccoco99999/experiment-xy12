/* Pig model for Experiment 8 (the user asked on 2026-11-10 to change the cat into a pig; on 2026-12-09 to make it look real). 1 unit = 10 cm, drawn much
   smaller than real size so two pigs fit on the table. Mo.pig({sex:'male'|'female'|'kitten', age: months, pose:'stand'|'lie'}): 'kitten' is a piglet (the
   program keeps the old id). The snout points to +x, up is +y, feet on y = 0.
   The body and the head are each one smooth "lofted" surface: a row of rounded cross sections along the length (a long barrel with heavy hams, a long
   head that narrows to a flat round snout disc). Upright ears cupped forward, short legs with two-toed hooves, a curly tail, two rows of teats on the sow.
   api.setAge(months) changes the proportions (newborn 0 … 1 year and older = adult): smaller body, bigger head, shorter legs. Newborn eyes open gradually by about two weeks.
   api.update(time) breathes, wags the curly tail, flicks the ears and turns the head a little. api.highlight('eyes'|'ears'|'legs'|'body'|null) makes one region glow. */
(function (Lab) {
  'use strict';
  var T = window.THREE, M = Lab.mat, P = Lab.prim, U = Lab.util, Mo = Lab.models;
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  function ell(rx, ry, rz, mat) { var m = new T.Mesh(P.ellipsoid(rx, ry, rz, 16), mat); m.castShadow = true; return m; }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ss(a, b, x) { var k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function bump(t, c, w) { var d = (t - c) / w; return Math.exp(-d * d); }
  function spow(v, e) { return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), e); }

  var loft = P.loft;                                                // the smooth tube along x (js/three/prim.js)

  /* the body: rump at x = -0.74, shoulders at about x = 0.3, the neck goes on into the head */
  function bodyAt(t) {
    var cap = Math.pow(1 - Math.pow(Math.abs(2 * t - 1), 3.4), 1 / 3.4), front = cap;
    var ham = bump(t, 0.24, 0.16), sh = bump(t, 0.76, 0.14), top = (0.34 + 0.03 * ham + 0.015 * sh) * front;
    return { x: -0.74 + 1.3 * t, y: 0.015 * Math.sin(Math.PI * t) - 0.02 * ss(0.75, 1, t), top: top, bottom: (0.37 + 0.02 * bump(t, 0.5, 0.25)) * front, side: (0.31 + 0.035 * ham + 0.01 * sh) * front, p: 2.5 };
  }
  /* the head: from inside the neck (t = 0) to the snout disc (t = 1); a full jowl, a long face and a slight dish over the snout */
  var HEAD_LEN = 0.6, HEAD_X0 = -0.18;
  function headAt(t) {
    var k = ss(0, 1, t), dish = 0.012 * bump(t, 0.72, 0.12);
    return { x: HEAD_X0 + HEAD_LEN * t, y: -0.1 * t, top: lerp(0.27, 0.108, Math.pow(k, 0.85)) - dish, bottom: lerp(0.29, 0.104, ss(0.05, 0.95, t)), side: lerp(0.24, 0.112, Math.pow(k, 0.75)), p: 2.3 };
  }

  /* age (months), overall scale, head, legs, tail, ears; the rows are joined by straight lines */
  var ROWS = [[0, 0.36, 1.38, 0.62, 0.6, 0.82], [0.25, 0.4, 1.33, 0.64, 0.65, 0.86], [0.5, 0.44, 1.28, 0.68, 0.7, 0.9], [1, 0.54, 1.2, 0.76, 0.8, 0.95],
    [2, 0.66, 1.13, 0.83, 0.88, 1], [6, 0.86, 1.04, 0.95, 0.97, 1], [12, 1, 1, 1, 1, 1]];
  function rowAt(a) {
    a = Math.max(0, Math.min(12, a));
    for (var i = 1; i < ROWS.length; i++) if (a <= ROWS[i][0]) { var r0 = ROWS[i - 1], r1 = ROWS[i], k = (a - r0[0]) / (r1[0] - r0[0]); return r0.map(function (v, j) { return v + (r1[j] - v) * k; }); }
    return ROWS[ROWS.length - 1];
  }
  /* skin colour, a darker shade for bristles and creases, number of dark patches: the boar plain pink, the sow pink with dark patches, the piglet light pink */
  var LOOK = { male: ['#efb7aa', '#c98d84', 0], female: ['#f2c6b6', '#43393a', 6], kitten: ['#f8c6bd', '#e0a29b', 0] };
  var skinCache = {};
  function skinTex(sex) {                                            // pink skin with fine bristles running back, a paler belly; painted once
    if (skinCache[sex]) return skinCache[sex];
    var W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d'), R = U.rng(U.hash('pig2-' + sex)), L = LOOK[sex], i;
    g.fillStyle = L[0]; g.fillRect(0, 0, W, H);
    for (i = 0; i < 60; i++) { g.globalAlpha = 0.06; g.fillStyle = R() < 0.5 ? '#ffffff' : L[1]; g.beginPath(); g.ellipse(R() * W, R() * H, 20 + R() * 40, 10 + R() * 20, R() * 3, 0, 6.29); g.fill(); }
    g.strokeStyle = L[1]; g.lineWidth = 0.8;
    for (i = 0; i < 1400; i++) { var x = R() * W, y = R() * H; g.globalAlpha = 0.1 + R() * 0.12; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3 - R() * 4, y + (R() - 0.5) * 2); g.stroke(); }
    g.fillStyle = L[1];
    for (var s = 0; s < L[2]; s++) {                                 // soft-edged patches on the back and sides (the canvas middle is the back)
      var cx = (s + 0.25 + R() * 0.5) / L[2] * W, cy = H * (0.3 + R() * 0.4), rx = 22 + R() * 26, ry = 18 + R() * 22;
      g.save(); g.translate(cx, cy); g.scale(rx, ry); g.globalAlpha = 0.9; var gr0 = g.createRadialGradient(0, 0, 0.6, 0, 0, 1); gr0.addColorStop(0, L[1]); gr0.addColorStop(1, 'rgba(67,57,58,0)'); g.fillStyle = gr0; g.beginPath(); g.arc(0, 0, 1, 0, 6.29); g.fill(); g.restore();
    }
    g.globalAlpha = 1;
    [[0, 0.2], [1, 0.8]].forEach(function (b) { var y0 = b[0] * H, y1 = b[1] * H, gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(255,238,232,0.8)'); gr.addColorStop(1, 'rgba(255,238,232,0)'); g.fillStyle = gr; g.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); });
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { shared: true }; return (skinCache[sex] = t);
  }
  function earGeo() {                                                 // a pointed leaf-shaped ear, cupped so its edges curl back
    var sh = new T.Shape(); sh.moveTo(-0.085, 0); sh.quadraticCurveTo(-0.1, 0.12, -0.012, 0.25); sh.quadraticCurveTo(0, 0.262, 0.012, 0.25); sh.quadraticCurveTo(0.1, 0.12, 0.085, 0); sh.quadraticCurveTo(0, -0.025, -0.085, 0);
    var geo = new T.ShapeGeometry(sh, 10), p = geo.attributes.position;
    for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i); p.setZ(i, -5 * x * x * (0.4 + y * 2) + 0.05 * y * y); }
    geo.computeVertexNormals(); return geo;
  }

  Mo.pig = function (o) {
    o = o || {};
    var sex = o.sex || 'male', pose = o.pose || 'stand', ph = Math.random() * 6.28, g = new T.Group(); g.name = 'pig-' + sex;
    var root = new T.Group(); g.add(root);
    function skin(extra) { return M.fur(0xffffff, Object.assign({ map: skinTex(sex), roughness: 0.78, sheen: 0.5, bumpMap: null, sheenColor: 0xffe4ea }, extra || {})); }
    var plain = LOOK[sex][0];
    var bodyMat = skin(), headMat = skin(), legMat = M.fur(plain, { roughness: 0.8, sheen: 0.5, bumpMap: null, sheenColor: 0xffe4ea }), earMat = M.std(plain, { roughness: 0.6, side: T.DoubleSide, emissive: 0xf2a6a0, emissiveIntensity: 0.28 });
    var eyeMat = M.std(0x24181a, { roughness: 0.2 }), snoutMat = M.std(0xe9979a, { roughness: 0.55 }), dark = M.std(0x4a2b2e, { roughness: 0.6 }), hoof = M.std(0x8a7268, { roughness: 0.55 }), lidMat = M.std(plain, { roughness: 0.7 });

    var bodyG = new T.Group(); root.add(bodyG);
    var body = new T.Mesh(loft(40, 36, bodyAt), bodyMat); body.castShadow = true; body.receiveShadow = true; bodyG.add(body);
    if (sex === 'female') for (var ti = 0; ti < 6; ti++) [-1, 1].forEach(function (s) {   // two rows of teats under the belly
      var t = 0.3 + ti * 0.075, b = bodyAt(t), n = ell(0.016, 0.022, 0.016, headMat); n.position.set(b.x, b.y - b.bottom * 0.955, s * 0.085); bodyG.add(n);
    });

    var headG = new T.Group(); root.add(headG);
    var head = new T.Mesh(loft(28, 32, headAt), headMat); head.castShadow = true; headG.add(head);
    var tip = headAt(1), disc = new T.Mesh(new T.CylinderGeometry(1, 1, 0.035, 26), snoutMat); disc.rotation.z = -Math.PI / 2;
    disc.position.set(tip.x + 0.006, tip.y, 0); disc.castShadow = true; headG.add(disc);
    disc.scale.set(tip.top * 1.02, 1, tip.side * 1.02);
    [-1, 1].forEach(function (s) { var n = ell(0.008, 0.026, 0.018, dark); n.position.set(tip.x + 0.025, tip.y - 0.005, s * 0.045); n.rotation.x = s * 0.25; headG.add(n); });
    var mouth = new T.Mesh(new T.TorusGeometry(0.16, 0.006, 6, 18, 0.9), dark); mouth.rotation.set(Math.PI / 2, 0, 0); mouth.position.set(0.16, -0.135, 0); mouth.rotation.z = Math.PI - 0.45; headG.add(mouth);
    var ears = [], eyes = [], eyeShines = [];
    var hE = headAt(0.36), hA = headAt(0.1);
    [-1, 1].forEach(function (s) {
      var eg = new T.Group(); eg.position.set(hA.x, hA.y + hA.top * 0.8, s * hA.side * 0.55); eg.rotation.set(s * 0.5, 0, -0.55); headG.add(eg);
      var ear = new T.Mesh(earGeo(), earMat); ear.rotation.y = Math.PI / 2 - s * 0.35; ear.castShadow = true; eg.add(ear); ears.push(eg);
      var ey = new T.Group(); ey.position.set(hE.x, hE.y + hE.top * 0.42, s * hE.side * 0.86); ey.rotation.y = -s * 0.75; headG.add(ey);
      var eye = new T.Mesh(new T.SphereGeometry(0.028, 14, 10), eyeMat); ey.add(eye); eyes.push(eye);
      var lid = ell(0.042, 0.022, 0.03, lidMat); lid.position.set(-0.004, 0.02, 0); ey.add(lid);          // a heavy upper lid gives the small, deep pig eye
      var shine = new T.Mesh(new T.SphereGeometry(0.008, 6, 4), M.std(0xffffff, { roughness: 0.2 })); shine.position.set(0.015, 0.008, 0.02); eye.add(shine); eyeShines.push(shine);
    });

    var legs = [];
    [[0.3, 0.15, 0], [0.3, -0.15, 0], [-0.46, 0.15, 1], [-0.46, -0.15, 1]].forEach(function (p) {
      var lg = new T.Group(), rear = p[2];
      var up = new T.Mesh(new T.CylinderGeometry(rear ? 0.1 : 0.088, 0.064, 0.34, 14), legMat); up.position.set(rear ? -0.012 : 0.006, 0.5, 0); up.rotation.z = rear ? 0.1 : -0.03; up.castShadow = true; lg.add(up);
      var low = new T.Mesh(new T.CylinderGeometry(0.068, 0.058, 0.28, 12), legMat); low.position.set(rear ? 0.015 : 0, 0.2, 0); low.rotation.z = rear ? -0.12 : 0.04; low.castShadow = true; lg.add(low);
      var joint = ell(0.072, 0.06, 0.066, legMat); joint.position.set(rear ? 0.03 : 0.004, 0.32, 0); lg.add(joint);
      [-1, 1].forEach(function (s) {                                 // the cloven hoof: two toes side by side, and a small dew claw behind
        var toe = new T.Mesh(new T.CylinderGeometry(0.022, 0.032, 0.065, 8), hoof); toe.position.set(0.012, 0.032, s * 0.024); toe.rotation.z = -0.2; toe.castShadow = true; lg.add(toe);
        var dew = ell(0.012, 0.016, 0.012, hoof); dew.position.set(-0.05, 0.085, s * 0.026); lg.add(dew);
      });
      root.add(lg); legs.push({ g: lg, x: p[0], z: p[1] });
    });

    var tailG = new T.Group(); root.add(tailG);                      // a short curly tail
    var pts = []; for (var i = 0; i <= 18; i++) { var a = i / 18 * Math.PI * 3.4, r = 0.055 * (1 - i / 26); pts.push(V(-0.03 - i * 0.01 - Math.sin(a) * r * 0.25, 0.015 + Math.sin(a) * r - i * 0.004, Math.cos(a) * r - r)); }
    var tube = new P.TubeGeo(18, 6); tube.update(pts, function (t) { return 0.02 - 0.011 * t; });
    var tail = new T.Mesh(tube.geometry, legMat); tail.castShadow = true; tailG.add(tail);

    var api = {
      group: g, age: 12, mats: { body: bodyMat, legs: legMat, ears: earMat, eyes: eyeMat },
      regions: { eyes: eyes, ears: ears, legs: legs.map(function (l) { return l.g; }), body: [body] },
      setPose: function (p) { pose = p; api.setAge(api.age); },
      setAge: function (a) {
        api.age = a; var r = rowAt(a), S = r[1], H = r[2], Lg = r[3] * (pose === 'lie' ? 0.35 : 1), Tl = r[4], er = r[5], legH = 0.3 * Lg, by = legH + 0.33;
        root.scale.setScalar(S); bodyG.position.y = by; headG.position.set(0.5, by + 0.05, 0); headG.scale.setScalar(H);
        var eyesOpen = cl(a / 0.5);
        eyes.forEach(function (eye) { eye.scale.y = 0.12 + 0.88 * eyesOpen; });
        eyeShines.forEach(function (shine) { shine.visible = eyesOpen > 0.6; });
        legs.forEach(function (l) { l.g.scale.y = Lg * 0.86; l.g.position.set(l.x, 0, l.z); });
        tailG.position.set(-0.73, by + 0.2, 0); tailG.scale.setScalar(Tl * 1.4);
        ears.forEach(function (e) { e.scale.setScalar(er); });
        Lab.loop.wake();
      },
      update: function (t) {
        bodyG.scale.y = 1 + 0.016 * Math.sin(t * 2.2 + ph); tailG.rotation.x = Math.sin(t * 3.1 + ph) * 0.35; headG.rotation.y = Math.sin(t * 0.6 + ph) * 0.12;
        headG.rotation.z = 0.05 * Math.sin(t * 1.3 + ph) - 0.03;
        var f = Math.pow(Math.max(0, Math.sin(t * 0.9 + ph * 2)), 24) * 0.25; ears.forEach(function (e, j) { e.rotation.z = -0.55 + (j ? f : -f * 0.6); });
        disc.scale.y = 1 + 0.15 * Math.max(0, Math.sin(t * 7 + ph)) * Math.max(0, Math.sin(t * 0.7 + ph));
      },
      /* one region glows (a soft yellow); null puts the light out */
      highlight: function (name) {
        ['body', 'legs', 'ears', 'eyes'].forEach(function (n) { var m = api.mats[n], on = n === name; m.emissive.setHex(on ? 0xffd84a : 0x000000); m.emissiveIntensity = on ? 0.75 : 0; });
        Lab.loop.wake();
      },
      /* a soft outline for "this one is chosen" */
      glow: function (on) { [bodyMat, headMat].forEach(function (m) { m.emissive.setHex(on ? 0xffe27a : 0x000000); m.emissiveIntensity = on ? 0.35 : 0; }); Lab.loop.wake(); }
    };
    api.setAge(o.age == null ? 12 : o.age);
    return api;
  };
})(window.Lab);
