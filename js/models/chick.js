/* Lab.models.chick – a toy-style yellow chick built from simple shapes. It faces +z; its origin is on the floor
   between the feet. Its look is driven by a few smooth numbers (`pose`): walking, pecking, panting, stretched
   neck, spread wings, fluffed feathers, shivering, crouching, lying down, blinking. The brain in chick-brain.js
   sets them; `update` eases the real values towards them so nothing ever changes suddenly. 1 unit = 10 cm. */
(function (Lab) {
  'use strict';
  var T = window.THREE, M = Lab.mat, U = Lab.util, Mo = Lab.models;

  var LEG = 0.27;
  var COL = { body: 0xf6c93e, belly: 0xfadc78, wing: 0xf0c75a, tip: 0xdfa93c, pale: 0xf1e9bb, dead: 0xd9d3b8 };   // soft butter-yellow down, like the user's photo
  var SPH = null, UP = new T.Vector3(0, 1, 0);
  var EYE_Y = 0.05;                                               // eye height (scale) when open; blinking squeezes it

  /* ---- looks only, made once and shared by every chick ---- */
  var FUR = null, FEATHER = null, SCALES = null;
  function canvasTex(w, h, draw, o) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h, U.rng(w * 7 + h));
    var t = new T.CanvasTexture(c); t.colorSpace = o && o.linear ? T.NoColorSpace : T.SRGBColorSpace; t.anisotropy = 4;
    if (o && o.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
    return t;
  }
  /* down: thousands of soft dots; each shell around the body keeps only the brighter ones (alphaTest), so the
     outer shells are thinner and the edge of the chick looks fuzzy instead of hard */
  function furTex() {
    if (FUR) return FUR;
    FUR = canvasTex(128, 128, function (g, W, H, R) {
      var img = g.createImageData(W, H);                         // one random value per pixel: each pixel is one hair tip
      for (var i = 0; i < W * H; i++) { var v = (R() * 255) | 0; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
      g.putImageData(img, 0, 0);
      g.filter = 'blur(0.6px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none';   // soft tips, less sparkle
    }, { linear: true, repeat: [14, 7] });
    FUR.generateMipmaps = false; FUR.minFilter = T.LinearFilter;   // no blurring at a distance, or every hair would fade away
    return FUR;
  }
  /* the little wing: rows of rounded feathers, light edges */
  function featherTex() {
    return FEATHER || (FEATHER = canvasTex(256, 256, function (g, W, H) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
      for (var row = 0; row < 7; row++) for (var col = 0; col < 9; col++) {
        var x = (col + (row % 2) * 0.5) * W / 8, y = row * H / 6.5;
        g.fillStyle = 'rgba(190,150,60,0.20)'; g.beginPath(); g.ellipse(x, y + 10, 15, 22, 0, 0, Math.PI); g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 8, 14, 20, 0, 0.15, Math.PI - 0.15); g.stroke();
      }
    }));
  }
  /* legs: small scales */
  function scalesTex() {
    return SCALES || (SCALES = canvasTex(64, 128, function (g, W, H) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(150,70,20,0.35)'; g.lineWidth = 1.4;
      for (var y = 4; y < H; y += 9) { g.beginPath(); for (var x = -8; x < W + 8; x += 16) g.arc(x + ((y / 9) % 2) * 8, y, 8, 0.2, Math.PI - 0.2); g.stroke(); }
    }, { repeat: [3, 1] }));
  }
  /* three shells of down around a ball (they share the ball's colour, so paling and lying down still show) */
  function addDown(ball, mat, layers) {
    var shells = [];
    for (var i = 1; i <= layers; i++) {
      var m = new T.MeshStandardMaterial({ alphaMap: furTex(), alphaTest: 0.2 + 0.22 * i, roughness: 1, metalness: 0, envMapIntensity: 0.4 });
      m.color = mat.color;                                       // the very same colour object
      var sh = new T.Mesh(SPH, m); sh.userData.layer = i; sh.userData.noPick = false; ball.add(sh); shells.push(sh);
    }
    return shells;
  }
  var RATE = { walk: 7, headDown: 15, beak: 26, eye: 30, headYaw: 10, shiver: 12 };

  Mo.chick = function () {
    SPH = SPH || new T.SphereGeometry(1, 20, 14);
    var root = new T.Group(); root.name = 'chick';
    var mats = {
      body: M.fur(COL.body, { sheen: 0.45, sheenColor: new T.Color(0xfff0b0) }), belly: M.fur(COL.belly, { roughness: 0.92, sheen: 0.45, sheenColor: new T.Color(0xfff4c4) }),
      wing: M.fur(COL.wing, { sheen: 0.4 }), tip: M.fur(COL.tip, { sheen: 0.4 }),   // soft down: a gentle warm sheen, not a white plastic shine
      beak: M.std(0xf4b07c, { roughness: 0.42 }), eye: M.phys(0x0c0a08, { roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.2 }),
      cheek: M.std(0xeef0b6, { roughness: 0.7 }), shine: new T.MeshBasicMaterial({ color: 0xffffff }),
      leg: M.std(0xf2a464, { roughness: 0.5, map: scalesTex(), bumpMap: scalesTex(), bumpScale: 1.2 }), claw: M.std(0xf6e2cc, { roughness: 0.35 })
    };
    mats.wing.map = featherTex(); mats.tip.map = featherTex();
    var downs = [];
    function ball(mat, sx, sy, sz, x, y, z, parent) {
      var m = new T.Mesh(SPH, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
    }

    /* legs: a pivot at the hip, a thin shin and three toes */
    function leg(x) {
      var pv = new T.Group(); pv.position.set(x, LEG, 0.02); root.add(pv);
      var shin = new T.Mesh(new T.CylinderGeometry(0.034, 0.042, LEG, 12), mats.leg); shin.position.y = -LEG / 2; shin.castShadow = true; pv.add(shin);
      var ankle = new T.Mesh(SPH, mats.leg); ankle.scale.setScalar(0.045); ankle.position.y = -LEG + 0.025; pv.add(ankle);
      [[-1, 0.13], [0, 0.15], [1, 0.13], [Math.PI / 0.42, 0.07]].forEach(function (d) {     // three toes forward, one short toe behind
        var tg = new T.Group(); tg.position.y = -LEG + 0.02; tg.rotation.y = d[0] * 0.42; pv.add(tg);
        var toe = new T.Mesh(new T.CapsuleGeometry(0.02, d[1], 4, 8), mats.leg); toe.rotation.x = Math.PI / 2 + 0.06; toe.position.z = d[1] / 2 + 0.02; toe.castShadow = true; tg.add(toe);
        var claw = new T.Mesh(new T.ConeGeometry(0.014, 0.05, 6), mats.claw); claw.rotation.x = Math.PI / 2 + 0.5; claw.position.set(0, -0.008, d[1] + 0.045); tg.add(claw);
      });
      return pv;
    }
    var legs = new T.Group(); root.add(legs);
    var legL = leg(-0.13), legR = leg(0.13); legs.add(legL, legR);

    /* body: torso, belly, tail, wings, head */
    var bodyG = new T.Group(); bodyG.position.y = 0.55; root.add(bodyG);
    downs = downs.concat(addDown(ball(mats.body, 0.36, 0.34, 0.42, 0, 0, 0, bodyG), mats.body, 3));
    downs = downs.concat(addDown(ball(mats.belly, 0.3, 0.27, 0.31, 0, -0.08, 0.15, bodyG), mats.belly, 3));
    [-1, 0, 1].forEach(function (i) {
      var t = ball(mats.wing, 0.05, 0.03, 0.15, i * 0.06, 0.13, -0.45, bodyG); t.rotation.set(-0.5, i * 0.25, 0);
    });
    function wing(side) {
      var pv = new T.Group(); pv.position.set(side * 0.33, 0.1, 0.02); bodyG.add(pv);
      var w = ball(mats.wing, 0.07, 0.2, 0.27, 0, -0.13, 0, pv); downs = downs.concat(addDown(w, mats.wing, 2));
      var tip = ball(mats.tip, 0.06, 0.05, 0.2, 0, -0.3, -0.02, pv); tip.scale.setScalar(0.001);
      return { pv: pv, w: w, tip: tip };
    }
    var wL = wing(-1), wR = wing(1);

    var headG = new T.Group(); headG.position.set(0, 0.34, 0.3); bodyG.add(headG);
    downs = downs.concat(addDown(ball(mats.body, 0.27, 0.26, 0.26, 0, 0.07, 0.02, headG), mats.body, 3));
    var eyes = [-1, 1].map(function (s) {
      var ring = ball(mats.cheek, 0.045, 0.053, 0.02, s * 0.152, 0.104, 0.243, headG); ring.rotation.y = s * 0.6; ring.castShadow = false;   // the pale ring round the eye
      var e = ball(mats.eye, 0.038, EYE_Y, 0.026, s * 0.158, 0.104, 0.252, headG); e.rotation.y = s * 0.6;   // on the surface of the head, above the down
      var sh = new T.Mesh(SPH, mats.shine); sh.scale.setScalar(0.26); sh.position.set(0.3 * s, 0.38, 0.8); e.add(sh);
      return e;
    });
    var beakGeo = new T.ConeGeometry(0.075, 0.2, 10); beakGeo.rotateX(Math.PI / 2); beakGeo.translate(0, 0, 0.1);
    var upper = new T.Mesh(beakGeo, mats.beak); upper.position.set(0, 0.06, 0.27); upper.scale.set(0.85, 0.62, 0.8); upper.rotation.x = 0.12; upper.castShadow = true; headG.add(upper);
    [-1, 1].forEach(function (s) { var n = new T.Mesh(SPH, mats.eye); n.scale.set(0.008, 0.006, 0.006); n.position.set(s * 0.024, 0.083, 0.315); headG.add(n); });   // nostrils
    var jaw = new T.Group(); jaw.position.set(0, 0.035, 0.27); headG.add(jaw);
    var lowerGeo = new T.ConeGeometry(0.06, 0.15, 8); lowerGeo.rotateX(Math.PI / 2); lowerGeo.translate(0, 0, 0.075);
    var lower = new T.Mesh(lowerGeo, mats.beak); lower.scale.set(1, 0.55, 1); jaw.add(lower);

    /* fluff: little feather tufts on the back and on top of the head, shown when the chick puffs up */
    var tuftGeo = new T.ConeGeometry(0.05, 0.14, 6); tuftGeo.translate(0, 0.07, 0);
    var tufts = [];
    function tuft(parent, x, y, z, rx, ry, rz) {
      var t = new T.Mesh(tuftGeo, mats.body), n = new T.Vector3(x / (rx * rx), y / (ry * ry), z / (rz * rz)).normalize();
      t.position.set(x, y, z); t.quaternion.setFromUnitVectors(UP, n); t.scale.setScalar(0.001); parent.add(t); tufts.push(t);
    }
    [[0, 0.33, -0.05], [-0.17, 0.27, -0.1], [0.17, 0.27, -0.1], [-0.27, 0.16, 0.05], [0.27, 0.16, 0.05], [0, 0.26, -0.3], [-0.12, 0.28, 0.14], [0.12, 0.28, 0.14]]
      .forEach(function (p) { tuft(bodyG, p[0], p[1], p[2], 0.36, 0.33, 0.42); });
    [[0, 0.3, 0.0], [-0.07, 0.28, -0.02], [0.07, 0.28, -0.02]].forEach(function (p) { tuft(headG, p[0], p[1], p[2], 0.25, 0.24, 0.24); });

    /* ---- the eased pose ---- */
    var tgt = { walk: 0, headDown: 0, headYaw: 0, headTilt: 0, neck: 0, beak: 0, wing: 0, flap: 0, fluff: 0, shiver: 0, crouch: 0, lie: 0, eye: 1, breath: 0.012, rate: 12, pale: 0 };
    var st = Object.assign({ ph: 0, size: 1, growth: 0 }, tgt);
    var cBody = new T.Color(), cTmp = new T.Color(), cPale = new T.Color(COL.pale), cDead = new T.Color(COL.dead);

    function draw(time) {
      var lie = st.lie, cr = Math.max(st.crouch, lie), sw = Math.sin(st.ph) * 0.78 * st.walk;
      legL.rotation.x = sw; legR.rotation.x = -sw;
      legs.scale.y = 1 - 0.9 * cr; legs.visible = cr < 0.97;
      var bob = Math.abs(Math.sin(st.ph)) * 0.04 * st.walk;
      var jx = Math.sin(time * 47) * 0.014 * st.shiver, jz = Math.cos(time * 53) * 0.05 * st.shiver;
      bodyG.position.set(jx, 0.55 - 0.22 * cr + bob + 0.03 * lie, 0);
      bodyG.rotation.set(0.22 * st.headDown, 0, lie * 1.45 + jz + Math.sin(st.ph) * 0.05 * st.walk);
      var br = 1 + Math.sin(time * st.rate) * st.breath, f = (1 + 0.17 * st.fluff) * st.size;
      bodyG.scale.set(f * (1 + (br - 1) * 0.5), f * br, f);
      headG.position.set(0, 0.34 + 0.1 * st.neck, 0.3 + 0.08 * st.neck);
      headG.rotation.set(1.05 * st.headDown - 0.6 * st.neck + 0.55 * lie, st.headYaw, st.headTilt);
      jaw.rotation.x = st.beak * 0.8;
      eyes[0].scale.y = eyes[1].scale.y = EYE_Y * Math.max(0.1, st.eye);
      var puff = 0.03 + 0.035 * st.fluff; downs.forEach(function (d) { d.scale.setScalar(1 + puff * d.userData.layer); });
      var a = 0.14 + 1.2 * st.wing + Math.sin(time * 24) * 0.3 * st.flap * st.wing;
      wR.pv.rotation.z = a; wL.pv.rotation.z = -a;
      var tf = st.fluff * 1.25; tufts.forEach(function (t) { t.scale.setScalar(Math.max(0.001, tf)); });
      cBody.setHex(COL.body).lerp(cPale, st.pale).lerp(cDead, lie * 0.5); mats.body.color.copy(cBody);
      mats.belly.color.setHex(COL.belly).lerp(cPale, st.pale).lerp(cDead, lie * 0.5);
      mats.wing.color.setHex(COL.wing).lerp(cPale, st.pale * 0.8).lerp(cDead, lie * 0.5);
    }

    var api = {
      group: root, pose: tgt, state: st, mats: mats,
      update: function (dt, time) {
        Object.keys(tgt).forEach(function (k) { st[k] += (tgt[k] - st[k]) * (1 - Math.exp(-dt * (RATE[k] || 9))); });
        if (st.walk > 0.03) st.ph += dt * 12 * (0.4 + st.walk);
        draw(time);
      },
      snap: function (time) { Object.keys(tgt).forEach(function (k) { st[k] = tgt[k]; }); draw(time || 0); },
      /* 0 = 7 days old … 1 = grown for another week: rounder, longer two-tone wing feathers */
      setGrowth: function (k) {
        k = U.clamp01(k); st.growth = k; st.size = 1 + 0.13 * k;
        [wL, wR].forEach(function (w) { w.w.scale.set(0.07, 0.2 * (1 + 0.55 * k), 0.27 * (1 + 0.2 * k)); w.w.position.y = -0.13 * (1 + 0.55 * k); w.tip.scale.set(0.06 * k + 0.001, 0.05 * k + 0.001, 0.2 * k + 0.001); w.tip.position.y = -0.3 - 0.11 * k; });
        draw(0);
      }
    };
    api.snap(0);
    return api;
  };
  Mo.CHICK_LEG = LEG;
})(window.Lab);
