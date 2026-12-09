/* Lab.models.rat – a white lab rat (rebuilt 2026-12-09 after the user's photo: long pear-shaped body, pointed snout, big thin pink ears,
   long ringed pink tail, pink paws with toes, long whiskers). It faces +z; its origin is on the floor between the feet.
   • pose numbers (walk, head, chew) are eased by update(); breathing and the nose twitch run by themselves.
   • setXray(k): 0 = solid fur, 1 = see-through body that shows the lungs, the airway from the nose to the lungs, the stomach and the
     bladder (md sections 16–17). 1 unit = 10 cm. */
(function (Lab) {
  'use strict';
  var T = window.THREE, M = Lab.mat, P = Lab.prim, U = Lab.util, Mo = Lab.models;
  var FUR = 0xf6f1e7, PINK = 0xf2aeb2;

  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ss(a, b, x) { var k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function bump(t, c, w) { var d = (t - c) / w; return Math.exp(-d * d); }
  /* the body (2026-12-09, after the user's photo of a white lab rat): a long pear shape, round heavy hips, narrower shoulders rising into the neck.
     Built along x by P.loft, then turned so it runs along z (rump at z = -0.74, neck at z = 0.5). */
  function bodyAt(t) {
    var rear = Math.pow(1 - Math.pow(Math.max(0, 1 - 2 * t), 2.4), 1 / 2.4), neck = (1 - 0.22 * ss(0.6, 0.9, t)) * Math.pow(1 - Math.pow(Math.max(0, 2 * t - 1), 3), 1 / 3), f = rear * neck, hip = bump(t, 0.32, 0.24);
    return { x: -0.74 + 1.24 * t, y: 0.41 + 0.04 * hip + 0.1 * ss(0.55, 1, t), top: (0.25 + 0.1 * hip) * f, bottom: (0.23 + 0.05 * bump(t, 0.45, 0.25)) * f, side: (0.24 + 0.11 * hip) * f, p: 2.2 };
  }
  /* the head: from inside the neck to the tip of the pointed snout; full cheeks behind the eyes */
  function headAt(t) {
    var back = Math.sqrt(1 - Math.pow(Math.max(0, 1 - t / 0.32), 2)) * (1 - 0.55 * Math.pow(Math.max(0, (t - 0.82) / 0.18), 2));   // the snout tip closes round     // the back of the head is rounded, so it melts into the neck without a ridge
    return { x: -0.24 + 0.66 * t, y: -0.02 - 0.06 * t, top: (lerp(0.25, 0.055, Math.pow(t, 0.75))) * back, bottom: lerp(0.21, 0.045, Math.pow(t, 0.8)) * back, side: (lerp(0.23, 0.05, Math.pow(t, 0.85)) + 0.03 * bump(t, 0.32, 0.14)) * back, p: 2.2 };
  }
  function alongZ(geo) { geo.rotateY(-Math.PI / 2); return geo; }       // loft x → z
  var ringCache = null;
  function tailRings() {                                              // the scaly rings of the tail: faint darker bands
    if (ringCache) return ringCache;
    var c = document.createElement('canvas'); c.width = 8; c.height = 64; var g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 8, 64); g.fillStyle = 'rgba(150,80,80,0.28)'; for (var y = 0; y < 64; y += 4) g.fillRect(0, y, 8, 1.2);
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, 16); t.userData = { shared: true }; return (ringCache = t);
  }

  Mo.rat = function () {
    var g = new T.Group(); g.name = 'rat';
    var fur = M.fur(FUR, { map: M.tex.fur(), roughness: 0.85 }), belly = M.fur(0xfdfaf4, { map: M.tex.fur(), roughness: 0.88 }), pink = M.std(PINK, { roughness: 0.55 });
    var earMat = M.std(0xf4b9b8, { roughness: 0.55, side: T.DoubleSide, emissive: 0xff9c9c, emissiveIntensity: 0.18 }), tailMat = M.std(0xefb3ad, { roughness: 0.5, map: tailRings() });
    function mesh(geo, mat, x, y, z, parent) { var m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; (parent || g).add(m); return m; }

    var bodyG = new T.Group(); g.add(bodyG);                                    // everything that becomes see-through
    mesh(alongZ(P.loft(40, 32, bodyAt)), fur, 0, 0, 0, bodyG);
    var headG = new T.Group(); headG.position.set(0, 0.6, 0.42); bodyG.add(headG);
    var snout = new T.Group(); headG.add(snout);                                // the whole head mesh chews and twitches a little
    mesh(alongZ(P.loft(30, 28, headAt)), belly, 0, 0, 0, snout);
    var tip = headAt(1);
    mesh(new T.SphereGeometry(0.034, 14, 12), pink, 0, tip.y + 0.004, tip.x - 0.004, snout);       // the pink nose
    var ears = [], he = headAt(0.38), ha = headAt(0.1);
    [-1, 1].forEach(function (s) {
      var pivot = new T.Group(); pivot.position.set(s * ha.side * 0.62, ha.y + ha.top * 0.82, ha.x); headG.add(pivot);
      var sh = new T.Shape(); sh.absellipse(0, 0.12, 0.12, 0.135, 0, Math.PI * 2, false, 0);           // a big round thin ear, cupped forward
      var eg = new T.ShapeGeometry(sh, 24), ep = eg.attributes.position;
      for (var i = 0; i < ep.count; i++) { var ex = ep.getX(i), ey = ep.getY(i) - 0.12; ep.setZ(i, -2.2 * (ex * ex + ey * ey * 0.6)); }
      eg.computeVertexNormals();
      var ear = mesh(eg, earMat, 0, 0, 0, pivot); ear.rotation.set(-0.15, s * 0.55, s * 0.32);
      ears.push({ pivot: pivot, side: s });
      var eye = mesh(new T.SphereGeometry(0.046, 16, 12), M.std(0x140f12, { roughness: 0.08 }), s * he.side * 0.84, he.y + he.top * 0.42, he.x, headG);
      mesh(new T.SphereGeometry(0.012, 8, 8), new T.MeshBasicMaterial({ color: 0xffffff }), s * 0.022, 0.018, 0.022, eye);
    });
    var whiskerPts = [], wz = headAt(0.86);                                    // long fine whiskers fanning out from the snout
    [-1, 1].forEach(function (s) { for (var w = 0; w < 7; w++) {
      var ang = -0.45 + w * 0.15, len = 0.3 + 0.08 * Math.sin(w * 1.7), x0 = s * wz.side * 0.8, y0 = wz.y - 0.005, z0 = wz.x;
      var x1 = x0 + s * len * Math.cos(ang) * 0.92, y1 = y0 + len * Math.sin(ang) * 0.5, z1 = z0 + len * 0.35 - 0.12 * Math.abs(ang);
      whiskerPts.push(x0, y0, z0, x1, y1, z1);
    } });
    var wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(whiskerPts, 3));
    snout.add(new T.LineSegments(wg, new T.LineBasicMaterial({ color: 0xe6ded3, transparent: true, opacity: 0.8 })));

    var legs = [];
    function paw(parent, z, long) {                                            // a pink paw with four small toes
      var pp = new T.Group(); pp.position.set(0, 0.02 - 0.22, z); parent.add(pp);
      mesh(P.ellipsoid(0.05, 0.022, long ? 0.12 : 0.055, 12), pink, 0, 0, long ? 0.02 : 0.01, pp);
      for (var k = 0; k < 4; k++) mesh(new T.CapsuleGeometry(0.011, 0.04, 3, 6), pink, (k - 1.5) * 0.026, -0.004, (long ? 0.13 : 0.06) + 0.015 * (1 - Math.abs(k - 1.5) / 1.5), pp).rotation.x = Math.PI / 2;
    }
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (c, i) {
      var front = c[1] > 0, pv = new T.Group(); pv.position.set(c[0] * (front ? 0.14 : 0.2), 0.24, front ? 0.2 : -0.36); bodyG.add(pv);
      if (front) { mesh(new T.CapsuleGeometry(0.036, 0.1, 4, 8), fur, 0, -0.03, 0.01, pv); mesh(new T.CapsuleGeometry(0.024, 0.08, 4, 8), pink, 0, -0.13, 0.015, pv); }     // furry arm, pink bare wrist
      else { var thigh = mesh(P.ellipsoid(0.1, 0.17, 0.21, 14), fur, -c[0] * 0.01, 0.14, 0.0, pv); thigh.rotation.x = 0.35; mesh(new T.CapsuleGeometry(0.035, 0.1, 4, 8), pink, 0, -0.1, -0.06, pv).rotation.x = -0.5; }
      paw(pv, front ? 0.02 : -0.02, !front);
      legs.push({ pv: pv, side: i % 2 ? 1 : -1, ph: i === 1 || i === 2 ? 0 : Math.PI });
    });
    /* a long pink tail with faint rings: from the rump it drops to the floor and curls to one side; it sways slowly */
    var tailTube = new P.TubeGeo(36, 8), tail = mesh(tailTube.geometry, tailMat, 0, 0, 0); tail.frustumCulled = false;
    var tailPts = []; for (var ti = 0; ti <= 36; ti++) tailPts.push(new T.Vector3());
    function drawTail(sway) {
      for (var i = 0; i <= 36; i++) {
        var u = i / 36, d = u * 1.35, bend = (0.55 + sway) * u * u;
        tailPts[i].set(Math.sin(bend) * d * 0.75, 0.34 - 0.3 * ss(0, 0.28, u) + 0.012 * u, -0.7 - Math.cos(bend) * d * 0.85);
      }
      tailTube.update(tailPts, function (u) { return 0.042 * (1 - u) + 0.008; });
    }
    var shadow = P.blobShadow(0.8, 1.5, 0.8); shadow.position.set(0, 0.006, -0.1); g.add(shadow);

    /* the inside: lungs, the airway from the nose, a stomach and a bladder (only visible when see-through) */
    var organs = new T.Group(); organs.visible = false; g.add(organs);
    var organMats = [];
    function organ(color, emissive) { var m = M.std(color, { roughness: 0.4, transparent: true, opacity: 0, emissive: emissive || 0x000000, emissiveIntensity: 0 }); organMats.push(m); return m; }
    var lungMat = organ(0xff8fa3, 0xff4d6d);
    [-1, 1].forEach(function (s) { mesh(P.ellipsoid(0.14, 0.15, 0.25, 20), lungMat, s * 0.14, 0.48, 0.16, organs); });
    var AIR = [new T.Vector3(0, 0.53, 0.9), new T.Vector3(0, 0.55, 0.74), new T.Vector3(0, 0.56, 0.56), new T.Vector3(0, 0.53, 0.38), new T.Vector3(0, 0.5, 0.24)];     // nose → windpipe → lungs (moved with the new head, 2026-12-09)
    var airMat = organ(0xff9db0, 0xff6f8c); airMat.emissiveIntensity = 0.3;
    organs.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(AIR), 28, 0.05, 8), airMat));
    var stomachMat = organ(0xffd9a0, 0xffb347), bladderMat = organ(0xffe680, 0xffd400);
    mesh(P.ellipsoid(0.18, 0.15, 0.21, 18), stomachMat, 0, 0.42, -0.17, organs);
    mesh(new T.SphereGeometry(0.11, 14, 12), bladderMat, 0, 0.34, -0.48, organs);

    /* ---- animation ---- */
    var pose = { walk: 0, head: 0, chew: 0 }, st = { walk: 0, head: 0, chew: 0, ph: 0 }, xray = 0, tw = 0;
    function draw(time, breath) {
      var sw = Math.sin(st.ph) * 0.42 * st.walk;
      legs.forEach(function (L) { L.pv.rotation.x = (L.ph === 0 ? sw : -sw); });
      var bob = Math.abs(Math.sin(st.ph)) * 0.03 * st.walk;
      bodyG.position.y = bob; bodyG.scale.set(1, 1 + 0.035 * breath, 1 + 0.015 * breath);
      headG.rotation.x = 0.6 * st.head + Math.sin(time * 5.5) * 0.02;
      snout.scale.y = 1 + Math.sin(time * 26) * 0.03 * st.chew; snout.rotation.x = Math.sin(time * 26) * 0.04 * st.chew;     // the whole head chews a little
      snout.rotation.y = Math.sin(time * 11) * 0.03;                                   // the nose twitches
      drawTail(Math.sin(time * 1.1) * 0.12 + Math.sin(st.ph) * 0.15 * st.walk);
      ears.forEach(function (ear) { ear.pivot.rotation.z = ear.side * (0.03 + Math.sin(time * 2.2 + ear.side) * 0.025); });
      lungMat.emissiveIntensity = xray * (0.15 + 0.2 * breath);
      organs.scale.set(1, 1 + 0.03 * breath, 1 + 0.02 * breath);
    }
    var api = {
      group: g, pose: pose, organMats: organMats, airMat: airMat, lungMat: lungMat,
      update: function (dt, time) {
        var e = 1 - Math.exp(-dt * 8);
        st.walk += (pose.walk - st.walk) * e; st.head += (pose.head - st.head) * (1 - Math.exp(-dt * 12)); st.chew += (pose.chew - st.chew) * e;
        if (st.walk > 0.03) st.ph += dt * 10 * (0.5 + st.walk);
        draw(time, Math.sin(time * (3.2 + 2.4 * (api.breathFast || 0))));
      },
      /* 0 = fur, 1 = see-through with the inside shown */
      setXray: function (k) {
        k = U.clamp01(k); xray = k;
        fur.transparent = belly.transparent = k > 0.001; fur.opacity = belly.opacity = 1 - 0.8 * k; fur.depthWrite = belly.depthWrite = k < 0.35;
        fur.needsUpdate = belly.needsUpdate = true;
        organs.visible = k > 0.01; organMats.forEach(function (m) { m.opacity = 0.95 * k; });
        Lab.loop.wake();
      },
      get xray() { return xray; },
      /* world-space helpers for the drop areas, the paths and the camera */
      world: function (v) { g.updateMatrixWorld(true); return g.localToWorld(v.clone()); },
      noseWorld: function () { return api.world(AIR[0]); },
      lungsWorld: function () { return api.world(new T.Vector3(0, 0.49, 0.16)); },
      mouthWorld: function () { return api.world(new T.Vector3(0, 0.5, 0.82)); },
      wasteSpot: function () { return api.world(new T.Vector3(0, 0.32, -0.58)); },
      urineSpot: function () { return api.world(new T.Vector3(0, 0.34, -0.48)); },
      bodyBox: function () { bodyG.updateMatrixWorld(true); return new T.Box3().setFromObject(bodyG); },
      forward: function () { g.updateMatrixWorld(true); return new T.Vector3(0, 0, 1).transformDirection(g.matrixWorld); },
      /* the way the air goes, from far in front of the nose to the lungs (world points) */
      airPath: function (from) {
        var f = api.forward(), start = api.noseWorld().addScaledVector(f, from == null ? 1.5 : from);
        return [start, api.noseWorld().addScaledVector(f, 0.3), api.world(AIR[1]), api.world(AIR[2]), api.world(AIR[3]), api.world(AIR[4]), api.world(new T.Vector3(0.05, 0.49, 0.16))];
      }
    };
    api.setXray(0); draw(0, 0);
    return api;
  };
})(window.Lab);
