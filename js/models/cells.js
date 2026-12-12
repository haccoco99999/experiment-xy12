/* Cell-stage models for Experiment 8 (drawn far bigger than life, in soft colours, nothing scary).
   • Mo.sperm(): the user's pig sperm picture on a strip (head centre at the origin, nose to +x); api.update(time) waves the tail.
   • Mo.egg(): a big round egg; since late 2026-12-12 the user's picture (Lab.assets.exp8.egg, tools/anh-tn8-moi.html): a ring of helper cells, the clear coat
     (zona pellucida), the orange cytoplasm and the nucleus, always facing the camera. setGlow(k) lights it, setZygote(k) turns it into the zygote (k = 1):
     a brighter cell and a bigger purple nucleus.
   • Mo.embryo(): setT(t), t = 0 one small cell … 3 a curled body with a head (day 35).
   • Mo.fetus(): setStage(k), k = 0 (day 45) … 2 (day 110). Shows a simple whole-piglet model without internal organs; near birth the tail is tucked against the body. */
(function (Lab) {
  'use strict';
  var T = window.THREE, M = Lab.mat, P = Lab.prim, U = Lab.util, Mo = Lab.models;
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ss(a, b, x) { var k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); }
  function ell(rx, ry, rz, mat) { return new T.Mesh(P.ellipsoid(rx, ry, rz, 16), mat); }
  function glowSprite(hex, size) { var s = new T.Sprite(new T.SpriteMaterial({ map: M.tex.glow(), color: hex, transparent: true, opacity: 0, depthWrite: false, fog: false })); s.scale.setScalar(size); s.renderOrder = 9; s.userData.noPick = true; return s; }

  /* ---------------------------------------------------------------- sperm */
  Mo.sperm = function () {          // since 2026-12-12 the user's picture of a pig sperm (Lab.assets.exp8.sperm) on a thin strip that bends: the tail waves, the head stays still
                                    // late 2026-12-12: a new picture from the user's drawing (oval head, segmented middle piece, long tail), and the tail waves more
    var g = new T.Group(); g.name = 'sperm';
    var pic = Lab.assets && Lab.assets.exp8 && Lab.assets.exp8.sperm;
    if (!pic) return oldSperm(g);
    var LW = 2.5, LH = LW * 83 / 900, HX = 0.928, HY = 0.5;                    // the picture is 900 × 83; the head centre is at 92.8 % across, in the middle
    var geo = new T.PlaneGeometry(LW, LH, 96, 1); geo.translate((0.5 - HX) * LW, (HY - 0.5) * LH, 0);    // the head centre at the origin, the nose to +x
    var pos = geo.attributes.position, base = Float32Array.from(pos.array);
    if (!spermTex) { spermTex = new T.TextureLoader().load(pic, function () { Lab.loop.wake(); }); spermTex.colorSpace = T.SRGBColorSpace; }
    var mat = new T.MeshBasicMaterial({ map: spermTex, transparent: true, side: T.DoubleSide, depthWrite: false, fog: false, alphaTest: 0.02 });
    var strip = new T.Mesh(geo, mat); strip.renderOrder = 6; strip.frustumCulled = false; g.add(strip);
    var tipX = (1 - HX) * LW;
    var api = {
      group: g, head: strip, mat: mat, phase: Math.random() * 6.28, speed: 1,
      update: function (t) {
        for (var i = 0; i < pos.count; i++) {
          var x = base[i * 3], u = (tipX - x) / LW, k = u < 0.14 ? 0 : (u - 0.14) / 0.86;    // u = 0 at the nose, 1 at the tail end; the head and the start of the middle piece stay still
          pos.array[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 11 * api.speed + api.phase - u * 10) * 0.2 * Math.pow(k, 1.4);
        }
        pos.needsUpdate = true;
      },
      glow: function (on) { mat.color.setScalar(on ? 1.6 : 1); Lab.loop.wake(); }
    };
    api.update(0);
    return api;
  };
  var spermTex = null;
  function oldSperm(g) {             // the drawn sperm, used only if the picture file is missing
    var mat = M.std(0xa6dcff, { roughness: 0.3, emissive: 0x2a5f8a, emissiveIntensity: 0.55 });
    var head = ell(0.13, 0.085, 0.085, mat); g.add(head);
    var tube = new P.TubeGeo(14, 6), tail = new T.Mesh(tube.geometry, mat); tail.frustumCulled = false; g.add(tail);
    var api = {
      group: g, head: head, mat: mat, phase: Math.random() * 6.28, speed: 1,
      update: function (t) {
        var pts = [];
        for (var i = 0; i <= 14; i++) { var s = i / 14, w = t * 9 * api.speed + api.phase - s * 7; pts.push({ x: -0.09 - s * 0.85, y: Math.sin(w) * 0.075 * (0.25 + s), z: Math.cos(w) * 0.03 * s }); }
        tube.update(pts, function (u) { return 0.05 * (1 - u * 0.8) + 0.01; });
      },
      glow: function (on) { mat.emissiveIntensity = on ? 1.4 : 0.55; Lab.loop.wake(); }
    };
    api.update(0);
    return api;
  }

  /* ---------------------------------------------------------------- egg and zygote */
  Mo.egg = function () {             // since 2026-12-09 one big clean cell: no small grains around it (the user found them confusing)
    var g = new T.Group(); g.name = 'egg';
    var pic = Lab.assets && Lab.assets.exp8 && Lab.assets.exp8.egg;
    if (pic) return photoEgg(g, pic);
    var shellMat = M.clearPlastic({ color: 0xffd3e2, opacity: 0.38 }), shell = new T.Mesh(new T.SphereGeometry(1, 40, 28), shellMat); shell.renderOrder = 4; g.add(shell);   // the clear outer coat
    var rimMat = new T.MeshBasicMaterial({ color: 0xffeef4, transparent: true, opacity: 0.55, side: T.BackSide, depthWrite: false, fog: false }), rim = new T.Mesh(new T.SphereGeometry(1.035, 40, 28), rimMat); rim.renderOrder = 3; rim.userData.noPick = true; g.add(rim);
    var cytoMat = M.std(0xffe6d2, { roughness: 0.45, transparent: true, opacity: 0.82, depthWrite: false, emissive: 0xffd9c0, emissiveIntensity: 0.18 }), cyto = new T.Mesh(new T.SphereGeometry(0.86, 36, 26), cytoMat); cyto.renderOrder = 2; g.add(cyto);
    var nucMat = M.std(0xc76ba7, { roughness: 0.35, transparent: true, opacity: 0.9 }), nuc = new T.Mesh(new T.SphereGeometry(0.3, 28, 20), nucMat); nuc.position.set(0.15, 0.05, 0.36); nuc.renderOrder = 5; g.add(nuc);
    var dotMat = M.std(0x7d3470, { roughness: 0.4 }), dot = new T.Mesh(new T.SphereGeometry(0.09, 16, 12), dotMat); dot.position.set(0.06, 0.04, 0.12); nuc.add(dot);   // the nucleolus inside the nucleus
    var halo = glowSprite(0xffe9a0, 3.4); g.add(halo);
    var c0 = new T.Color(0xc76ba7), c1 = new T.Color(0x8e4bd0), p0 = V(0.15, 0.05, 0.36);
    var api = {
      group: g, shell: shell, nucleus: nuc,
      setGlow: function (k) { halo.material.opacity = 0.85 * cl(k); halo.scale.setScalar(3.2 + 0.7 * cl(k)); cytoMat.emissive.setHex(k > 0 ? 0xffe0a0 : 0xffd9c0); cytoMat.emissiveIntensity = 0.18 + 0.3 * cl(k); Lab.loop.wake(); },
      setZygote: function (k) {
        k = cl(k); nucMat.color.copy(c0).lerp(c1, k); nuc.scale.setScalar(1 + 0.45 * k); nuc.position.lerpVectors(p0, V(0, 0, 0.32), k); shellMat.opacity = 0.38 + 0.18 * k; Lab.loop.wake();
      }
    };
    return api;
  };

  /* the user's egg picture (640 × 598, tools/anh-tn8-moi.html) on a sprite that always faces the camera. In the picture the clear coat has a radius of
     243 points and the whole egg is 593 × 554 points, so the coat keeps radius 1 like the drawn egg. An invisible ball of radius 1 is what the pointer
     picks. The nucleus of the picture is 15 points right and 16 up from the middle, radius 40: a purple ball there shows only as the egg becomes the zygote. */
  var eggTex = null;
  function photoEgg(g, pic) {
    if (!eggTex) { eggTex = new T.TextureLoader().load(pic, function () { Lab.loop.wake(); }); eggTex.colorSpace = T.SRGBColorSpace; eggTex.userData = { shared: true }; }
    var smat = new T.SpriteMaterial({ map: eggTex, transparent: true, depthWrite: false, fog: false }), sprite = new T.Sprite(smat);
    sprite.scale.set(593 / 243, 554 / 243, 1); sprite.renderOrder = 3; sprite.userData.noPick = true; g.add(sprite);
    var shell = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })); g.add(shell);
    var nucMat = M.std(0x8e4bd0, { roughness: 0.35, transparent: true, opacity: 0, depthWrite: false, emissive: 0x5a2a8a, emissiveIntensity: 0.3 });
    var p0 = V(15 / 243, 16 / 243, 0.6), nuc = new T.Mesh(new T.SphereGeometry(40 / 243, 24, 16), nucMat); nuc.position.copy(p0); nuc.renderOrder = 5; g.add(nuc);
    var halo = glowSprite(0xffe9a0, 3.4); g.add(halo);
    return {
      group: g, shell: shell, nucleus: nuc,
      setGlow: function (k) { halo.material.opacity = 0.85 * cl(k); halo.scale.setScalar(3.2 + 0.7 * cl(k)); smat.color.setScalar(1 + 0.12 * cl(k)); Lab.loop.wake(); },
      setZygote: function (k) { k = cl(k); nucMat.opacity = 0.92 * k; nuc.scale.setScalar(1 + 0.45 * k); smat.color.setScalar(1 + 0.08 * k); Lab.loop.wake(); }
    };
  }

  /* ---------------------------------------------------------------- embryo */
  Mo.embryo = function () {
    var g = new T.Group(); g.name = 'embryo';
    var N = 44, R = U.rng(21), geo = new T.SphereGeometry(1, 14, 10), mat = M.std(0xf7b6c4, { roughness: 0.5 }), cells = [], P1 = [], P2 = [], i;
    var membraneMat = M.clearPlastic({ color: 0xffc7d9, opacity: 0.25 }), membrane = new T.Mesh(new T.SphereGeometry(1, 24, 16), membraneMat); membrane.renderOrder = 4; g.add(membrane);
    for (i = 0; i < N; i++) {
      var y = 1 - (i + 0.5) / N * 2, rad = Math.sqrt(1 - y * y), th = i * 2.399963, rr = 0.72 * (0.8 + 0.2 * R());
      P1.push(V(Math.cos(th) * rad * rr, y * rr, Math.sin(th) * rad * rr));
      var u = i / (N - 1), a = -2.1 + u * 4.4, c = V(Math.cos(a) * 0.85 - 0.2, Math.sin(a) * 0.95, 0), thick = u < 0.15 ? 0.13 : 0.3 + 0.2 * ss(0.6, 1, u);
      P2.push(c.add(V((R() - 0.5) * thick * 1.5, (R() - 0.5) * thick * 1.5, (R() - 0.5) * thick * 1.4)));
      var m = new T.Mesh(geo, mat); m.visible = false; m.userData.noPick = true; g.add(m); cells.push(m);
    }
    var eyeMat = M.std(0x2a1d22, { roughness: 0.3 }), eyes = [-1, 1].map(function (s) { var e = ell(0.06, 0.06, 0.06, eyeMat); e.visible = false; g.add(e); return e; });
    var c0 = new T.Color(0xf7b6c4), c1 = new T.Color(0xf08fa0), tmp = V(0, 0, 0);
    var api = {
      group: g, t: 0,
      setT: function (t) {
        api.t = t; var count = 1 + (N - 1) * ss(0, 2, t), size = 0.28 + 0.72 * ss(0, 2, t), body = ss(2, 3, t), rc = t < 1 ? 0.5 - 0.2 * t : t < 2 ? 0.3 - 0.13 * (t - 1) : 0.17 + 0.16 * (t - 2);
        g.scale.setScalar(0.9 + 0.75 * ss(0, 3, t));
        for (i = 0; i < N; i++) {
          var m = cells[i], k = cl(count - i), u = i / (N - 1), shape = u < 0.2 ? 0.55 + 2.25 * u : u > 0.72 ? 1 + 1.6 * (u - 0.72) : 1, sc = rc * ss(0, 1, k) * (1 + (shape - 1) * body) * (1 + 0.6 * body * (i % 9 === 0 ? 1 : 0));
          m.visible = sc > 0.004; m.scale.setScalar(Math.max(0.001, sc));
          if (i === 0 && t < 0.05) tmp.set(0, 0, 0); else tmp.copy(P1[i]).multiplyScalar(size * (i === 0 ? 0 : 1));
          m.position.copy(tmp).lerp(P2[i], body);
        }
        membrane.scale.setScalar(size + 0.3 - 0.1 * body); membraneMat.opacity = 0.25 * (1 - ss(1.6, 2.4, t)); membrane.visible = membraneMat.opacity > 0.01;
        mat.color.copy(c0).lerp(c1, body);
        var head = P2[N - 1];
        eyes.forEach(function (e, j) { e.visible = t > 2.55; e.position.set(head.x + 0.28, head.y + 0.05, (j ? 1 : -1) * 0.2).multiplyScalar(1); });
        Lab.loop.wake();
      }
    };
    api.setT(0);
    return api;
  };

  /* ---------------------------------------------------------------- fetus */
  Mo.fetus = function () {
    var g = new T.Group(); g.name = 'fetus';
    var skin = M.std(0xf2b5b0, { roughness: 0.7 });
    var body = ell(0.85, 0.5, 0.5, skin); body.rotation.z = 0.22; body.castShadow = true; g.add(body);
    var head = new T.Mesh(new T.SphereGeometry(0.46, 20, 14), skin); head.position.set(0.95, 0.36, 0.04); head.castShadow = true; g.add(head);
    var eyeM = M.std(0x2a1d22, { roughness: 0.4 });
    [-1, 1].forEach(function (s) { var e = ell(0.07, 0.014, 0.05, eyeM); e.position.set(0.4, 0.06, s * 0.19); e.rotation.y = s * 0.5; e.userData.noPick = true; head.add(e); });
    var snout = new T.Mesh(new T.CylinderGeometry(0.15, 0.18, 0.2, 16), skin); snout.rotation.z = -Math.PI / 2; snout.position.set(0.48, -0.1, 0); head.add(snout);
    var ears = [-1, 1].map(function (s) { var e = new T.Mesh(new T.ConeGeometry(0.16, 0.34, 4), skin); e.position.set(0.88, 0.84, s * 0.26); e.rotation.x = s * 0.3; e.castShadow = true; g.add(e); return e; });
    var legs = [[0.55, -0.42, 0.3, 0.5], [0.55, -0.42, -0.3, 0.5], [-0.55, -0.4, 0.34, -0.4], [-0.55, -0.4, -0.34, -0.4]].map(function (p) {
      var l = new T.Mesh(new T.CylinderGeometry(0.085, 0.07, 0.5, 8), skin); l.position.set(p[0], p[1], p[2]); l.rotation.z = p[3]; l.castShadow = true; g.add(l); return l;
    });
    /* the tail sticks out early on; near birth (k from 1.3 to 2) it curls down and in, tucked against the rump and between the hind legs */
    var OPEN = [V(-0.8, 0.06, 0), V(-1.1, -0.02, 0.05), V(-1.3, -0.3, 0.1), V(-1.2, -0.62, 0.05)], TUCK = [V(-0.8, 0.06, 0), V(-0.95, -0.12, 0.12), V(-0.86, -0.38, 0.22), V(-0.62, -0.5, 0.24)];
    var tc = new T.CatmullRomCurve3(OPEN.map(function (p) { return p.clone(); })), tube = new P.TubeGeo(10, 8);
    function tailTo(k) { tc.points.forEach(function (p, i) { p.lerpVectors(OPEN[i], TUCK[i], k); }); tube.update(tc.getPoints(10), function (t) { return 0.09 - 0.05 * t; }); }
    tailTo(0);
    var tail = new T.Mesh(tube.geometry, skin); g.add(tail);
    var api = {
      group: g, stage: 0,
      setStage: function (k) {
        api.stage = k; var s = 0.6 + 0.4 * ss(0, 2, k), fine = ss(0, 1, k);
        g.scale.setScalar(s); ears.forEach(function (e) { e.scale.setScalar(0.15 + 0.85 * ss(0.2, 1.1, k)); });
        legs.forEach(function (l) { l.scale.set(1, 0.4 + 0.6 * fine, 1); }); tail.scale.setScalar(0.45 + 0.55 * ss(0, 1.6, k)); tailTo(ss(1.3, 2, k));
        Lab.loop.wake();
      }
    };
    api.setStage(0);
    return api;
  };
})(window.Lab);
