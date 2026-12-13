/* Experiment 7: the butterfly leaves the chrysalis, as the user's picture shows it (2026-12-13; Lab.assets.exp7.e1 … eV, cut out by tools/anh-tn7-thoat-nhong.html).
   Mo.chrysalis(): hangs from its top (the origin); 1 unit = the length of the chrysalis. It holds every picture up to the wet butterfly with full wings:
     api.setLook(k)    0 green … 1 clear and dark, the folded wing shows through
     api.setCrack(k)   the split opens;   api.wriggle = 0 … 1 how hard it shakes
     api.setOut(k)     0 whole … 1 the case is broken and the butterfly has pushed its head, legs and wings out
     api.setFree(k)    0 … 1 it is out; only the crumpled empty case stays on the branch
     api.setSoft(k)    0 … 1 it hangs by its legs, the wings small, soft and crumpled
     api.setFill(k)    0 … 1 the wings fill and grow to full size, smooth at the end;   api.pump = 0 … 1 the beat of the pumping
     api.setGone()     the hanging butterfly goes, the open one (Mo.youngButterfly) takes its place;   api.HEAD = where its head is
   Mo.veinLens(): the round close look at the wing veins with drops of fluid running from the body to the wing edge.
   Mo.youngButterfly(o): the same butterfly with open wings, made of the picture, with the same functions as Mo.butterfly (x = forward, y = up, z = its right). */
(function (Lab) {
  'use strict';
  var T = window.THREE, M = Lab.mat, Mo = Lab.models, P = Lab.prim, PX = 265, tex = {};
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ss(a, b, x) { var k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); }
  /* box in the user's picture [x, y, width, height] (the same numbers as in the tool) and the point that lies on the origin */
  var PIC = {
    e1: { box: [492, 182, 140, 276], at: [561, 187] }, e2: { box: [492, 182, 140, 276], at: [561, 187] }, e3: { box: [492, 182, 140, 276], at: [561, 187] },
    e4: { box: [798, 182, 186, 244], at: [925, 187] }, e5: { box: [820, 245, 232, 215], at: [925, 187] },
    e6: { box: [1182, 180, 190, 288], at: [1304, 187] }, e7: { box: [1206, 208, 234, 264], at: [1304, 187] },
    e8: { box: [90, 612, 184, 306], at: [132, 586], root: [180, 718] }, e9: { box: [554, 608, 200, 316], at: [584, 583], root: [645, 712] },
    eL: { box: [1170, 676, 176, 182], at: [1346, 750] }, eR: { box: [1346, 676, 170, 182], at: [1346, 750] }, eB: { box: [1288, 640, 110, 190], at: [1346, 750] }
  };
  function load(key) {
    if (tex[key]) return tex[key];
    var t = tex[key] = new T.TextureLoader().load(Lab.assets.exp7[key], function () { Lab.loop.wake(); });
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { shared: true }; return t;
  }
  Mo.emergenceReady = function () { Object.keys(PIC).concat('eV').forEach(load); };
  function flat(key, o) { return new T.MeshBasicMaterial(Object.assign({ map: load(key), transparent: true, depthWrite: false, fog: false, toneMapped: false }, o)); }

  /* one picture on a net of points, in its place below the branch */
  function sheet(key, order, nx, ny) {
    var p = PIC[key], b = p.box, geo = new T.PlaneGeometry(b[2] / PX, b[3] / PX, nx || 1, ny || 1); geo.translate((b[0] + b[2] / 2 - p.at[0]) / PX, (p.at[1] - b[1] - b[3] / 2) / PX, 0);
    var m = new T.Mesh(geo, flat(key)); m.position.z = order * 0.004; m.renderOrder = 4 + order * 0.1; m.visible = false; m.userData.noPick = true; m.frustumCulled = false;
    var base = geo.attributes.position.array.slice(), pos = geo.attributes.position;
    return {
      mesh: m, show: function (o) { m.visible = o > 0.004; m.material.opacity = o; },
      bend: function (fn) { for (var i = 0; i < pos.count; i++) { var q = fn(base[i * 3], base[i * 3 + 1]); pos.setXY(i, q[0], q[1]); } pos.needsUpdate = true; }
    };
  }

  Mo.chrysalis = function () {
    var g = new T.Group(); g.name = 'pupa'; var S = {};
    [['e6', 0], ['e5', 1, 20, 20], ['e4', 2, 12, 16], ['e1', 3, 12, 20], ['e2', 4, 12, 20], ['e3', 5, 12, 20], ['e7', 6, 20, 22], ['e8', 7, 24, 34], ['e9', 8, 24, 34]].forEach(function (q) { S[q[0]] = sheet(q[0], q[1], q[2], q[3]); g.add(S[q[0]].mesh); });
    S.full = sheet('e7', 9, 20, 22); g.add(S.full.mesh);              // the smooth wings of e7 again, turned upright and at full size: the wings are filled
    S.e1.mesh.userData.noPick = false; S.e1.mesh.userData.pick = 'pupa';
    /* the hanging butterfly fills its wings: the part below the root of the wings is short and narrow at first, with wrinkles */
    function hang(key, size, wrinkle, time) {
      var p = PIC[key], rx = (p.root[0] - p.at[0]) / PX, ry = (p.at[1] - p.root[1]) / PX, beat = api.pump * 0.022 * Math.sin(time * 5.2), sway = 0.02 * Math.sin(time * 1.3);
      S[key].bend(function (x, y) {
        var d = Math.max(0, ry - y), w = ss(0, 0.16, d), kx = 1 + (0.74 + 0.26 * size - 1 + beat) * w, ky = 0.62 + 0.38 * size + beat;
        var dy = d - (d - d * ky) * w, r = wrinkle * w * 0.011;
        return [rx + (x - rx) * kx + sway * d + r * Math.sin(y * 34 + x * 9), (d > 0 ? ry - dy : y) + r * Math.sin(x * 41 - y * 7)];
      });
    }
    var api = {
      group: g, look: 0, crack: 0, out: 0, free: 0, soft: 0, fill: 0, gone: false, wriggle: 0, pump: 0,
      HEAD: new T.Vector3(71 / PX, -96 / PX, 0.06),
      set: function (name, k) { api[name] = k; Lab.loop.wake(); },
      setLook: function (k) { api.set('look', cl(k)); }, setCrack: function (k) { api.set('crack', cl(k)); }, setOut: function (k) { api.set('out', cl(k)); },
      setFree: function (k) { api.set('free', cl(k)); }, setSoft: function (k) { api.set('soft', cl(k)); }, setFill: function (k) { api.set('fill', cl(k)); },
      setHang: function (o) { S.e9.show(0); S.full.show(o); },
      setGone: function () { api.gone = true; S.e8.show(0); S.e9.show(0); S.full.show(0); Lab.loop.wake(); },
      world: function (v) { g.updateMatrixWorld(true); return g.localToWorld(v.clone()); },
      update: function (time) {
        var w = api.wriggle, whole = 1 - ss(0.06, 0.3, api.out), broken = ss(0, 0.16, api.out) * (1 - ss(0.45, 1, api.free));
        /* the whole chrysalis: shakes about its stalk, and its tip bends */
        S.e1.show(whole * (1 - ss(0.6, 1, api.look))); S.e2.show(whole * ss(0, 0.75, api.look) * (1 - ss(0.5, 1, api.crack))); S.e3.show(whole * ss(0, 0.7, api.crack));
        if (whole > 0) {
          var a = w * (0.05 * Math.sin(time * 9) + 0.035 * Math.sin(time * 14.3)) + 0.008 * Math.sin(time * 0.9), fat = w * 0.02 * Math.sin(time * 6.1);
          ['e1', 'e2', 'e3'].forEach(function (k) { if (S[k].mesh.visible) S[k].bend(function (x, y) { var t = a * (0.4 - y * 0.9), q = 1 + fat * Math.sin(Math.min(1, -y) * Math.PI); return [x * q - y * t, y + x * t]; }); });
        }
        /* the broken case, and the butterfly behind it that works its way out: from the middle of the case to the right */
        S.e4.show(broken); S.e5.show(ss(0, 0.12, api.out) * (1 - ss(0, 0.5, api.free)));
        if (S.e4.mesh.visible) { var sh = w * 0.03 * Math.sin(time * 8); S.e4.bend(function (x, y) { return [x - y * sh, y + x * sh]; }); }
        if (S.e5.mesh.visible) {
          var o = ss(0.1, 1, api.out), dx = -0.13 * (1 - o), dy = 0.02 * (1 - o), z = 0.74 + 0.26 * o, kick = w * Math.sin(time * 7);
          S.e5.bend(function (x, y) {
            var leg = ss(-0.42, -0.26, y) * ss(0.16, 0.05, x), px = x - 0.05, py = y + 0.6, t = 0.05 * kick + 0.16 * leg * w * Math.sin(time * 10);       // the legs grope for a hold
            return [0.05 + dx + (px - py * t) * z, -0.6 + dy + (py + px * t) * z];
          });
        }
        /* free: the empty case hangs like paper, the butterfly climbs to its edge */
        S.e6.show(ss(0.1, 0.6, api.free)); S.e6.mesh.rotation.z = 0.012 * Math.sin(time * 1.1);
        S.e7.show(ss(0.05, 0.55, api.free) * (1 - ss(0.35, 1, api.soft)));
        if (S.e7.mesh.visible) {
          var f = 1 - api.free, up = 0.03 * f;
          S.e7.bend(function (x, y) { var d = Math.max(0, -0.46 - y), s = 0.66, t = 0.03 * Math.sin(time * 2.2) * w; return [0.27 + (x - 0.27) * (1 - (1 - s) * ss(0, 0.2, d)) - 0.04 * f - (y + 0.4) * t, y + d * (1 - s) + up]; });   // fresh wings are still small
        }
        /* it hangs by its legs; the wings fill */
        var full = ss(0.4, 0.68, api.fill), taut = ss(0.78, 1, api.fill);
        if (!api.gone) {
          S.e8.show(ss(0, 0.6, api.soft) * (1 - ss(0.35, 1, full))); S.e9.show(ss(0, 0.65, full) * (1 - ss(0.5, 1, taut))); S.full.show(ss(0, 0.6, taut));
          if (S.e8.mesh.visible) hang('e8', api.fill, 1 - api.fill, time);
          if (S.e9.mesh.visible) hang('e9', api.fill, 1 - api.fill, time);
          if (S.full.mesh.visible) {
            var z7 = 1.16 + 0.04 * taut + api.pump * 0.012 * Math.sin(time * 5.2), a7 = 0.5 + 0.02 * Math.sin(time * 1.3), c7 = Math.cos(a7) * z7, s7 = Math.sin(a7) * z7, hx = api.HEAD.x, hy = api.HEAD.y;
            S.full.bend(function (x, y) { var px = x - hx, py = y - hy; return [hx + px * c7 - py * s7, hy + px * s7 + py * c7]; });
          }
        }
      }
    };
    api.update(0);
    return api;
  };

  /* the close look: the picture of the veins in a white ring, drops of fluid in the veins, and a thin line to the wing */
  Mo.veinLens = function () {
    var R = 0.33, g = new T.Group(); g.name = 'vein-lens'; g.userData.noPick = true;
    var pic = new T.Mesh(new T.PlaneGeometry(R * 2, R * 2), flat('eV', { depthTest: false })); pic.renderOrder = 8; g.add(pic);
    /* the veins in parts of the picture: from the body on the right to the edge of the wing */
    var VEIN = [[[0.95, 0.54], [0.78, 0.515], [0.61, 0.485], [0.47, 0.465], [0.37, 0.43], [0.25, 0.36], [0.12, 0.27], [0.05, 0.25]], [[0.95, 0.54], [0.61, 0.485], [0.42, 0.47], [0.3, 0.58], [0.16, 0.65], [0.05, 0.69]],
      [[0.95, 0.56], [0.8, 0.61], [0.62, 0.71], [0.45, 0.77], [0.3, 0.86], [0.22, 0.9]], [[0.93, 0.5], [0.85, 0.37], [0.7, 0.25], [0.5, 0.14], [0.3, 0.06]]];
    var lines = VEIN.map(function (v) { return new T.CatmullRomCurve3(v.map(function (q) { return new T.Vector3((q[0] - 0.5) * 2 * R, (0.5 - q[1]) * 2 * R, 0.01); })); }), drops = [], N = 6;
    var dotMap = M.tex.glow();
    lines.forEach(function (c, i) {
      for (var j = 0; j < N; j++) { var s = new T.Sprite(new T.SpriteMaterial({ map: dotMap, color: 0x9fe8ff, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); s.renderOrder = 9; s.userData.noPick = true; s.scale.setScalar(0.075); g.add(s); drops.push({ s: s, c: c, u: j / N + i * 0.04 }); }
    });
    var rod = new T.Mesh(new T.PlaneGeometry(1, 0.012), new T.MeshBasicMaterial({ color: 0xfffdf6, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); rod.renderOrder = 7.9; rod.userData.noPick = true; g.add(rod);
    var api = {
      group: g, k: 0,
      /* to: the point on the wing, in the space of this group at scale 1 */
      link: function (to) { var d = Math.hypot(to.x, to.y), L = d - R * 0.97; rod.scale.x = L; rod.position.set(to.x / d * (R * 0.97 + L / 2), to.y / d * (R * 0.97 + L / 2), 0); rod.rotation.z = Math.atan2(to.y, to.x); },
      setShow: function (k) { api.k = cl(k); pic.material.opacity = rod.material.opacity = api.k; pic.scale.setScalar(0.6 + 0.4 * api.k); g.visible = k > 0.004; Lab.loop.wake(); },
      update: function (time) {
        var push = time * 0.2 + 0.03 * Math.sin(time * 5.2);          // the fluid goes forward in beats
        drops.forEach(function (d) { var u = ((push + d.u) % 1 + 1) % 1; d.c.getPoint(u, d.s.position); d.s.material.opacity = api.k * 0.95 * ss(0, 0.06, u) * (1 - ss(0.9, 1, u)); });
      }
    };
    api.setShow(0);
    return api;
  };

  /* the open butterfly. 1 unit = the length of the chrysalis, like above */
  Mo.youngButterfly = function (o) {
    o = o || {}; var g = new T.Group(); g.name = 'butterfly-young'; g.userData.pick = null; if (o.scale) g.scale.setScalar(o.scale);
    function piece(key, y) {                                          // lies flat: the top of the picture points forward (+x), its right side to +z
      var p = PIC[key], b = p.box, geo = new T.PlaneGeometry(b[2] / PX, b[3] / PX); geo.translate((b[0] + b[2] / 2 - p.at[0]) / PX, (p.at[1] - b[1] - b[3] / 2) / PX, 0);
      geo.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0)));
      var m = new T.Mesh(geo, flat(key, { side: T.DoubleSide, depthWrite: true, alphaTest: 0.02 })); m.position.y = y; m.renderOrder = key === 'eB' ? 4.95 : 4.9; return m;
    }
    function wing(key) { var w = new T.Group(); w.position.y = 0.012; w.add(piece(key, 0)); g.add(w); return w; }
    var wingL = wing('eL'), wingR = wing('eR'), top = piece('eB', 0.03); g.add(top);
    var dark = M.std(0x17120f, { roughness: 0.7, transparent: true }), body = new T.Mesh(P.ellipsoid(0.235, 0.026, 0.03, 14), dark); body.position.set(-0.02, 0, 0); g.add(body);
    [-1, 1].forEach(function (s) { [[0.13, 0.05], [0.07, 0.0], [0.01, -0.05]].forEach(function (p) {
      var a = new T.Vector3(p[0], -0.01, s * 0.02), b = new T.Vector3(p[0] + p[1], -0.1, s * 0.07), m = new T.Mesh(new T.CylinderGeometry(0.004, 0.004, a.distanceTo(b), 6), dark);
      m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(m);
    }); });
    g.traverse(function (c) { c.userData.noPick = true; });
    var api = {
      group: g, sex: 'male', mode: 'perch', hold: 0.15, phase: 0, size: 1, tail: -0.27, FEET: 0.1, HEAD: 0.19,
      setWingSize: function (k) { api.size = k; wingR.scale.setScalar(k); wingL.scale.setScalar(k); },
      setShow: function (k) { [wingL, wingR].forEach(function (w) { w.children[0].material.opacity = k; }); top.material.opacity = dark.opacity = k; Lab.loop.wake(); },
      angle: function (time) {
        return api.mode === 'fly' ? 0.6 + 0.62 * Math.sin(time * 15) : api.mode === 'perch' ? 0.72 + 0.4 * Math.sin(time * 1.5) : api.mode === 'rest' ? 1.45 + 0.04 * Math.sin(time * 2.2) : api.mode === 'tremble' ? 0.4 + 0.1 * Math.sin(time * 9) : api.hold;
      },
      update: function (time) { var a = api.angle(time); wingR.rotation.x = -a; wingL.rotation.x = a; }
    };
    api.update(0);
    return api;
  };

  /* soft curved lines of moving air beside the drying wings (in the plane of the picture) */
  Mo.breeze = function () {
    var g = new T.Group(), L = [];
    [[-0.85, 0.34, 0], [-0.95, 0.02, 1.4], [-0.75, -0.36, 2.6], [-0.9, 0.52, 3.5], [-0.8, -0.2, 4.6]].forEach(function (q) {
      var pts = [], i; for (i = 0; i <= 24; i++) pts.push(new T.Vector3(i / 24 * 0.55, 0.035 * Math.sin(i / 24 * 5), 0));
      var m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 30, 0.006, 5), new T.MeshBasicMaterial({ color: 0xd8f4ff, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false }));
      m.userData.noPick = true; m.renderOrder = 8; g.add(m); L.push({ m: m, x: q[0], y: q[1], p: q[2] });
    });
    var api = { group: g, k: 0, update: function (time) { L.forEach(function (l) { var u = (time * 0.32 + l.p / 5) % 1; l.m.position.set(l.x + u * 1.3, l.y, 0.1); l.m.material.opacity = api.k * 0.75 * Math.sin(u * Math.PI); }); } };
    return api;
  };
})(window.Lab);
