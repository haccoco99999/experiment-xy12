/* Butterfly models for Experiment 7, built from simple shapes (1 unit = 10 cm, everything is drawn bigger than life).
   • Mo.butterfly(sex, o): 'male' (pale cream, fine black veins) or 'female' (white-grey, soft black dots). Nose points to +x, up is +y, the wings spread along ±z.
     The body is small and slim next to the wings; the feet are at y = -Mo.BUTTERFLY_FEET (times o.scale), so a perch point that high above a branch puts them on it.
     api.mode = 'fly' | 'perch' | 'rest' (wings closed over the back) | 'tremble' | 'hold' (angle api.hold), api.update(time) moves the wings,
     api.setWingSize(k) makes them small and crumpled (0.3) or full size (1), api.tail = the tip of the abdomen (local x, negative).
   • Mo.eggs(): a small cluster hanging under a leaf (setDark, setCrack, setHatched).
   • Mo.larva(): the caterpillar, pale green like the leaf. Natural length 1 (setSize scales it); pose(time, moving, jk) crawls it or bends it into a J (jk = 1); skin() copies the old skin.
   • Mo.pupa(): the chrysalis hanging from its top. setLook(k) darkens it before the butterfly comes out, setCrack, setEmpty. (setGlass and the four inner parts are
     no longer used since 2026-12-09: the user asked to drop the 3D cut.) */
(function (Lab) {
  'use strict';
  var T = window.THREE, M = Lab.mat, P = Lab.prim, U = Lab.util, Mo = Lab.models;
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ball(r, mat, x, y, z) { var m = new T.Mesh(new T.SphereGeometry(1, 14, 10), mat); m.scale.setScalar(r); m.position.set(x, y, z); return m; }
  function rod(a, b, r, mat) {                                       // a thin cylinder between two points
    var d = b.clone().sub(a), m = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 6), mat);
    m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
  }

  /* ---------------------------------------------------------------- wings
     Each side is one flat wing (fore + hind together) painted on a 600 x 465 canvas: the left 300 px are the right wings with the body axis at x = 0,
     the right 300 px are the left wings mirrored (body axis at x = 300). Row 225 is where the wings join the thorax. */
  var AW = 600, AH = 465, HALF = 300, ROOT_ROW = 225, PX = 0.0031;            // PX: size of one picture pixel in model units
  var FEET = 0.13;                                                     // how far below the body centre the feet are
  Mo.BUTTERFLY_FEET = FEET;
  var LOOK = { male: { body: 0x2e2822 }, female: { body: 0x3c3c3e } };
  var wingCache = {};
  function bez(seg, n, out) {                                         // points along cubic curves [x0,y0, x1,y1, x2,y2, x3,y3]
    for (var i = 0; i <= n; i++) { var t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      out.push([a * seg[0] + b * seg[2] + c * seg[4] + d * seg[6], a * seg[1] + b * seg[3] + c * seg[5] + d * seg[7]]); }
    return out;
  }
  function outline(segs) { var p = []; segs.forEach(function (s) { bez(s, 16, p); }); return p; }
  var SHAPE = {                                                       // wing outlines in half-picture pixels (x out from the body, y down)
    root: [16, 228],
    hind: outline([[16, 236, 80, 226, 170, 228, 222, 262], [222, 262, 262, 300, 255, 380, 205, 420], [205, 420, 160, 450, 90, 450, 55, 410], [55, 410, 30, 370, 18, 300, 16, 236]]),
    fore: outline([[14, 212, 60, 150, 170, 40, 288, 22], [288, 22, 296, 70, 280, 150, 240, 200], [240, 200, 215, 225, 190, 240, 165, 245], [165, 245, 110, 250, 50, 245, 14, 232]]),
    /* veins as on a real wing: a closed cell near the body, and the veins run from the edge of that cell out to the margin */
    foreCell: [[18, 224], [150, 150], [160, 185], [20, 232]],
    foreVeins: [[18, 220, 200, 50], [150, 150, 262, 34], [152, 157, 287, 72], [155, 168, 281, 126], [160, 185, 255, 182], [128, 193, 222, 216], [88, 205, 172, 243], [20, 232, 120, 246]],
    hindCell: [[18, 238], [110, 270], [120, 302], [20, 248]],
    hindVeins: [[18, 236, 222, 262], [110, 270, 249, 302], [114, 283, 253, 346], [120, 302, 233, 392], [96, 294, 196, 425], [66, 282, 150, 442], [40, 266, 100, 437], [22, 250, 56, 410]]
  };
  /* pale, natural colours (the user's request of 2026-12-09):
     male: light cream with fine black veins and a thin dark edge; female: white-grey, a grey-black wing tip and a few soft black dots */
  var PAL = {
    male: { c: ['#fff8de', '#fbefc8', '#f2dfa6'], edge: '#2b2520', vein: '#2b2520', inset: 0.95, veinW: 1.5, tip: 0, spots: [] },
    female: { c: ['#fcfcfa', '#f1f2ef', '#e0e2de'], edge: '#55565a', vein: '#a9aaa6', inset: 0.97, veinW: 0.9, tip: 1,
      spots: [['fore', 175, 150, 11], ['fore', 205, 196, 9], ['hind', 92, 252, 8]] }
  };
  function paintWings(look) {
    var P = PAL[look] || PAL.male;
    var c = document.createElement('canvas'); c.width = HALF; c.height = AH; var g = c.getContext('2d'), R = U.rng(1066), r0 = SHAPE.root;
    function path(pts, k) { g.beginPath(); pts.forEach(function (p, i) { var x = r0[0] + (p[0] - r0[0]) * k, y = r0[1] + (p[1] - r0[1]) * k; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); }
    function veins(cell, list, w) {
      g.strokeStyle = P.vein; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w * 0.8;
      g.beginPath(); cell.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke();
      list.forEach(function (v) {                                     // a gently bowed line from the cell to the margin
        var dx = v[2] - v[0], dy = v[3] - v[1], mx = (v[0] + v[2]) / 2 - dy * 0.06, my = (v[1] + v[3]) / 2 + dx * 0.06;
        g.lineWidth = w; g.beginPath(); g.moveTo(v[0], v[1]); g.quadraticCurveTo(mx, my, v[2], v[3]); g.stroke();
      });
    }
    function wing(kind) {
      var pts = SHAPE[kind];
      path(pts, 1); g.fillStyle = P.edge; g.fill();                                       // the thin dark edge
      g.save(); path(pts, 1); g.clip();                                                   // everything below stays inside the wing outline
      var gr = g.createRadialGradient(r0[0], r0[1], 10, r0[0], r0[1], 300); gr.addColorStop(0, P.c[0]); gr.addColorStop(0.55, P.c[1]); gr.addColorStop(1, P.c[2]);
      path(pts, P.inset); g.fillStyle = gr; g.fill();
      if (P.tip && kind === 'fore') {                                                     // a soft grey-black wing tip
        var tg = g.createRadialGradient(285, 30, 10, 285, 30, 95); tg.addColorStop(0, P.edge); tg.addColorStop(0.65, P.edge); tg.addColorStop(1, 'rgba(85,86,90,0)');
        g.fillStyle = tg; g.fillRect(170, 0, 130, 140);
      }
      veins(SHAPE[kind + 'Cell'], SHAPE[kind + 'Veins'], (kind === 'hind' ? 2.4 : 2) * P.veinW);
      P.spots.forEach(function (s) {                                                     // soft black dots
        if (s[0] !== kind) return; var sg = g.createRadialGradient(s[1], s[2], 1, s[1], s[2], s[3]);
        sg.addColorStop(0, 'rgba(40,40,42,0.95)'); sg.addColorStop(0.7, 'rgba(40,40,42,0.8)'); sg.addColorStop(1, 'rgba(40,40,42,0)');
        g.fillStyle = sg; g.beginPath(); g.arc(s[1], s[2], s[3], 0, 6.283); g.fill();
      });
      g.restore();
      g.strokeStyle = P.edge; g.lineWidth = 1.6; path(pts, 1); g.stroke();               // a clean edge
    }
    wing('hind'); wing('fore');
    g.globalCompositeOperation = 'source-atop';                                           // fine scales
    for (var i = 0; i < 2200; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.04)'; g.fillRect(R() * HALF, R() * AH, 1.5, 1.5); }
    var a = document.createElement('canvas'); a.width = AW; a.height = AH; var ag = a.getContext('2d');
    ag.drawImage(c, 0, 0); ag.save(); ag.translate(AW, 0); ag.scale(-1, 1); ag.drawImage(c, 0, 0); ag.restore();
    return a;
  }
  function wingTex(look) {
    if (wingCache[look]) return wingCache[look];
    var tex = new T.CanvasTexture(paintWings(look));
    tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; tex.userData = { shared: true };
    return (wingCache[look] = tex);
  }
  var wingGeo = {};
  function wingGeometry(side) {                                       // a flat quad: x along the body (nose +x), y out from the body; uv picks one half of the picture
    var k = side > 0 ? 'r' : 'l'; if (wingGeo[k]) return wingGeo[k];
    var x0 = ROOT_ROW * PX, x1 = (ROOT_ROW - AH) * PX, y1 = HALF * PX, u0 = side > 0 ? 0 : 0.5, u1 = u0 + 0.5;
    var geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array([x0, 0, 0, x0, y1, 0, x1, 0, 0, x1, y1, 0]), 3));
    geo.setAttribute('uv', new T.BufferAttribute(new Float32Array([u0, 1, u1, 1, u0, 0, u1, 0]), 2));
    geo.setIndex([0, 2, 1, 1, 2, 3]); geo.computeVertexNormals(); geo.userData = { shared: true };
    return (wingGeo[k] = geo);
  }

  /* o.look: the wing colours ('male' or 'female', default = sex); o.scale: size of the whole butterfly */
  Mo.butterfly = function (sex, o) {
    o = o || {};
    var look = o.look || sex, g = new T.Group(); g.name = 'butterfly-' + sex; g.userData.pick = null; if (o.scale) g.scale.setScalar(o.scale);
    var L = LOOK[look] || LOOK.male, dark = M.std(0x1e1814, { roughness: 0.6 }), fur = M.std(L.body, { roughness: 0.85 });
    var fem = sex === 'female', abLen = fem ? 0.25 : 0.23, abR = fem ? 0.045 : 0.038;
    var thorax = new T.Mesh(P.ellipsoid(0.1, 0.055, 0.055, 14), fur); thorax.position.set(0.08, 0.02, 0); g.add(thorax);
    var abd = new T.Mesh(P.ellipsoid(abLen, abR, abR, 14), fur); abd.position.set(-0.19, 0.0, 0); g.add(abd);
    g.add(ball(0.048, fur, 0.2, 0.03, 0));                                                   // the head
    [-1, 1].forEach(function (s) {
      g.add(ball(0.022, M.std(0x15181f, { roughness: 0.25 }), 0.23, 0.05, s * 0.03));        // eyes
      var base = V(0.22, 0.07, s * 0.018), tip = V(0.47, 0.29, s * 0.14);                     // antennae with a small club
      g.add(rod(base, tip, 0.006, dark)); g.add(ball(0.018, dark, tip.x, tip.y, tip.z));
      /* three legs on each side, clearly apart: the front pair reaches forward, the middle pair out to the side, the hind pair back.
         Each goes out and a little up to the knee, then down to the foot (y = -FEET) */
      [[0.14, 0.13, 0.1], [0.08, 0.0, 0.16], [0.02, -0.14, 0.12]].forEach(function (p, i) {
        var x = p[0], a = V(x, -0.035, s * 0.022), k = V(x + p[1] * 0.55, -0.005, s * (p[2] * 0.75)), f = V(x + p[1], -FEET, s * p[2]);
        g.add(rod(a, k, 0.0065, dark)); g.add(rod(k, f, 0.0055, dark));
      });
    });
    var wingMat = new T.MeshStandardMaterial({ map: wingTex(look), emissive: 0xffffff, emissiveMap: wingTex(look), emissiveIntensity: 0.22, side: T.DoubleSide, roughness: 0.6, alphaTest: 0.45, transparent: false });   // a little glow: thin wings let light through
    function wing(side) {
      var w = new T.Group(); w.position.set(0.09, 0.05, side * 0.03); if (side < 0) w.scale.z = -1;
      var m = new T.Mesh(wingGeometry(side), wingMat); m.rotation.x = Math.PI / 2; m.castShadow = true; w.add(m);
      g.add(w); return w;
    }
    var wingR = wing(1), wingL = wing(-1);
    g.traverse(function (o) { o.userData.noPick = true; });
    var api = {
      group: g, sex: sex, mode: 'perch', hold: 0.15, phase: Math.random() * 6.28, size: 1, tail: -0.19 - abLen,
      setWingSize: function (k) { api.size = k; wingR.scale.set(k, k, k); wingL.scale.set(k, k, -k); },
      /* the wing angle up from flat (0 = spread flat, about 1.55 = closed above the back). Flying: a soft, even beat; resting: slow opening and closing */
      angle: function (time) {
        var t = time + api.phase;
        return api.mode === 'fly' ? 0.72 + 0.56 * Math.sin(t * 17) : api.mode === 'perch' ? 0.95 + 0.32 * Math.sin(t * 1.5) + 0.06 * Math.sin(t * 3.7)
          : api.mode === 'rest' ? 1.5 + 0.04 * Math.sin(t * 2.2) : api.mode === 'tremble' ? 0.14 + 0.1 * Math.sin(t * 36) : api.hold;
      },
      update: function (time) { var a = api.angle(time); wingR.rotation.x = -a; wingL.rotation.x = a; }
    };
    api.update(0);
    return api;
  };

  /* ---------------------------------------------------------------- eggs (hang below a surface at y = 0) */
  Mo.eggs = function () {
    var g = new T.Group(); g.name = 'eggs';
    var mat = M.std(0xf6f1dc, { roughness: 0.4 }), geo = new T.SphereGeometry(1, 12, 9), eggs = [], R = U.rng(17);
    [[0, 0], [0.11, 0.02], [-0.11, 0.03], [0.05, 0.11], [-0.06, 0.12], [0.17, -0.09], [-0.17, -0.07], [0.02, -0.12], [0.13, 0.14], [-0.14, 0.15], [0.21, 0.05], [-0.22, 0.02]].forEach(function (p) {
      var m = new T.Mesh(geo, mat); m.scale.set(0.055, 0.062, 0.055); m.position.set(p[0], -0.05, p[1]); m.userData.r = R(); g.add(m); eggs.push(m);
    });
    var pale = new T.Color(0xf6f1dc), dark = new T.Color(0x4d4d55), shell = new T.Color(0xe6e0c8);
    var api = {
      group: g, eggs: eggs,
      setDark: function (k) { mat.color.copy(pale).lerp(dark, cl(k)); Lab.loop.wake(); },
      setCrack: function (k) { eggs.forEach(function (m) { m.rotation.z = Math.sin(m.userData.r * 20) * 0.35 * k; m.scale.set(0.055 * (1 + 0.1 * k), 0.062 * (1 + 0.1 * k), 0.055); }); Lab.loop.wake(); },
      setHatched: function (b) { mat.color.copy(b ? shell : dark); eggs.forEach(function (m) { m.scale.y = b ? 0.03 : 0.062; m.position.y = b ? -0.02 : -0.05; }); Lab.loop.wake(); }
    };
    return api;
  };

  /* ---------------------------------------------------------------- the caterpillar */
  var N_SEG = 12;
  Mo.larva = function () {
    var g = new T.Group(); g.name = 'larva';
    var geo = new T.SphereGeometry(1, 14, 10), segs = [], rad = [], i;
    /* pale green like the leaf it eats (2026-12-09): two soft greens and a faint yellow-green ring, a slightly darker green head */
    var bands = [M.std(0xa9d877, { roughness: 0.5 }), M.std(0x9ccd68, { roughness: 0.5 }), M.std(0xc2e08a, { roughness: 0.5 })], headMat = M.std(0x7fae4c, { roughness: 0.45 });
    for (i = 0; i < N_SEG; i++) {
      var r = i === 0 ? 0.095 : 0.088 * (1 - 0.4 * Math.pow(i / (N_SEG - 1), 2.2)), m = new T.Mesh(geo, i === 0 ? headMat : bands[(i - 1) % 3]);
      m.scale.setScalar(r); m.castShadow = true; g.add(m); segs.push(m); rad.push(r);
    }
    [-1, 1].forEach(function (s) { var e = new T.Mesh(geo, M.std(0x1d2414, { roughness: 0.2 })); e.scale.setScalar(0.2); e.position.set(0.8, 0.3, s * 0.55); segs[0].add(e); });   // in head-radius units
    /* legs in clear pairs, one on each side (segment-radius units, so they follow the body): three pairs of small pointed true legs just behind the head,
       four pairs of soft prolegs in the middle and one pair at the tail end */
    var legMat = M.std(0x5f8a3a, { roughness: 0.6 }), proMat = M.std(0x8fbf5c, { roughness: 0.6 }), legGeo = new T.ConeGeometry(0.2, 0.55, 6), proGeo = new T.CylinderGeometry(0.2, 0.26, 0.42, 8);
    [1, 2, 3, 6, 7, 8, 9, N_SEG - 1].forEach(function (k) {
      var pro = k > 3;
      [-1, 1].forEach(function (s) { var l = new T.Mesh(pro ? proGeo : legGeo, pro ? proMat : legMat); l.position.set(0, -0.82, s * 0.5); l.rotation.set(Math.PI + s * 0.35, 0, 0); l.userData.noPick = true; segs[k].add(l); });
    });
    var jpos = [];                                                    // the J shape: the tail hangs from the origin, the head curls up (the tail sits at x = -0.5)
    for (i = 0; i < N_SEG; i++) {
      var u = (N_SEG - 1 - i) / (N_SEG - 1), x, y;
      if (u <= 0.65) { x = 0; y = -u; } else { var ph = (u - 0.65) / 0.35 * 1.75; x = 0.2 * (1 - Math.cos(ph)); y = -0.65 - 0.2 * Math.sin(ph); }
      jpos.push(V(x - 0.5, y, 0));
    }
    var api = {
      group: g, size: 1, segs: segs,
      setSize: function (s) { api.size = s; g.scale.setScalar(s); },
      /* moving: crawl along +x with an arching wave; jk: 0 straight … 1 hanging J */
      pose: function (time, moving, jk) {
        for (var i = 0; i < N_SEG; i++) {
          var sx = 0.5 - i / (N_SEG - 1), arch = moving ? 0.05 * Math.max(0, Math.sin(time * 6 - i * 0.8)) : 0, sy = rad[i] + arch;
          var p = segs[i].position; jk = jk || 0;
          p.set(sx + (jpos[i].x - sx) * jk, sy + (jpos[i].y - sy) * jk, 0);
        }
        Lab.loop.wake();
      },
      /* the pale old skin left behind after a moult (a copy of the body as it is now, same place and size) */
      skin: function () {
        var s = new T.Group(), mat = M.std(0xe4ead0, { roughness: 0.85, transparent: true, opacity: 0.55, depthWrite: false });
        segs.forEach(function (m) { var c = new T.Mesh(geo, mat); c.position.copy(m.position); c.scale.copy(m.scale); c.userData.noPick = true; s.add(c); });
        g.updateMatrix(); s.position.copy(g.position); s.quaternion.copy(g.quaternion); s.scale.copy(g.scale); return s;
      }
    };
    api.pose(0, false, 0);
    return api;
  };

  /* ---------------------------------------------------------------- the chrysalis (hangs from the origin) */
  Mo.pupa = function () {
    var g = new T.Group(); g.name = 'pupa';
    var profile = [[0.0, -1.0], [0.05, -0.97], [0.14, -0.86], [0.22, -0.66], [0.25, -0.46], [0.22, -0.28], [0.13, -0.14], [0.06, -0.06], [0.035, 0]];
    var caseMat = M.std(0x86c85c, { roughness: 0.32, transparent: true, opacity: 1 }), shell = new T.Mesh(P.lathe(profile, 28), caseMat); shell.castShadow = true; shell.userData.pick = 'pupa'; g.add(shell);
    /* no gold dots (2026-12-09): those belong to the monarch; the pale white butterfly here has a plain green pupa */
    var pad = new T.Mesh(new T.CylinderGeometry(0.16, 0.13, 0.03, 16), M.std(0xf4f1e6, { roughness: 0.9 })); pad.position.y = 0.03; pad.userData.noPick = true; g.add(pad);
    /* four parts inside; each has its own material so it can glow */
    var inner = new T.Group(); inner.visible = false; g.add(inner);
    function part(name, mats, meshes) { meshes.forEach(function (m) { m.userData.noPick = true; inner.add(m); }); return { mat: mats, meshes: meshes }; }
    var mw = M.std(0xff9a2e, { roughness: 0.5 }), me = M.std(0x1d2a52, { roughness: 0.3 }), ml = M.std(0x7a5aa0, { roughness: 0.5 }), mp = M.std(0xe870a0, { roughness: 0.4 });
    var parts = {
      wing: part('wing', mw, [-1, 1].map(function (s) { var w = new T.Mesh(P.ellipsoid(0.085, 0.27, 0.05, 14), mw); w.position.set(s * 0.13, -0.42, 0.03); w.rotation.z = -s * 0.1; return w; })),
      eye: part('eye', me, [-1, 1].map(function (s) { return ball(0.05, me, s * 0.075, -0.78, 0.13); })),
      leg: part('leg', ml, [-1, 1].map(function (s) { return rod(V(s * 0.06, -0.48, 0.19), V(s * 0.09, -0.7, 0.16), 0.014, ml); })),
      proboscis: part('proboscis', mp, [(function () { var t = new T.Mesh(new T.TorusGeometry(0.05, 0.014, 8, 20, Math.PI * 1.6), mp); t.position.set(0, -0.68, 0.2); return t; })()])
    };
    var at = { wing: V(0.13, -0.42, 0.06), eye: V(0.075, -0.78, 0.16), leg: V(0.08, -0.6, 0.19), proboscis: V(0, -0.68, 0.24) };
    var crack = new T.Mesh(new T.BoxGeometry(0.012, 0.5, 0.012), M.std(0x1a1410, { roughness: 0.6 })); crack.position.set(0, -0.5, 0.245); crack.scale.y = 0.001; crack.userData.noPick = true; g.add(crack);
    var jade = new T.Color(0x86c85c), aged = new T.Color(0x2c3122), pale = new T.Color(0xe8f0d8);
    var api = {
      group: g, parts: parts, at: at, shell: shell,
      setLook: function (k) { caseMat.color.copy(jade).lerp(aged, cl(k)); Lab.loop.wake(); },
      setGlass: function (k) { caseMat.opacity = 1 - 0.7 * cl(k); caseMat.depthWrite = k < 0.05; inner.visible = k > 0.02; Lab.loop.wake(); },
      setCrack: function (k) { crack.scale.y = Math.max(0.001, k); Lab.loop.wake(); },
      setEmpty: function (b) { caseMat.color.copy(b ? pale : jade); caseMat.opacity = b ? 0.35 : 1; caseMat.depthWrite = !b; inner.visible = false; Lab.loop.wake(); },
      /* the four inner parts glow: name = 'wing' | 'eye' | 'leg' | 'proboscis' or null for none */
      highlight: function (name) {
        Object.keys(parts).forEach(function (n) { var on = n === name; parts[n].mat.emissive.setHex(on ? 0xffe066 : 0x000000); parts[n].mat.emissiveIntensity = on ? 0.9 : 0; parts[n].meshes.forEach(function (m) {
          if (!m.userData.baseScale) m.userData.baseScale = m.scale.clone();          // the eye balls are unit spheres scaled to 0.05: grow from their own size, not from 1
          m.scale.copy(m.userData.baseScale).multiplyScalar(on ? 1.15 : 1);
        }); });
        Lab.loop.wake();
      },
      world: function (v) { g.updateMatrixWorld(true); return g.localToWorld(v.clone()); }
    };
    return api;
  };
})(window.Lab);
