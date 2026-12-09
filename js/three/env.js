/* Lab.env – the garden and the wooden lab table that every experiment stands on.
   Table top surface is at y = 0, centred on x = 0, z = 0; the camera looks at it from +z. 1 unit ≈ 10 cm. */
(function (Lab) {
  'use strict';
  var T = window.THREE, U = Lab.util, M = Lab.mat, P = Lab.prim;

  var TABLE = { w: 9.4, d: 4.9, thick: 0.42, height: 6.2 };
  var HAZE = 0xd3e0d4;

  function build(scene, opts) {
    opts = opts || {};
    var g = new T.Group(); g.name = 'env'; g.userData.noTurn = true; scene.add(g);      // the table never turns (js/three/turntable.js)
    var groundY = -TABLE.height;

    /* backdrop: a real garden photo (lawn, white fence, trees). The 3D ground is invisible and only catches the
       shadows, so the table and everything on it seem to stand on the photo's lawn. */
    scene.background = M.tex.gardenPhoto();
    scene.backgroundIntensity = 1;
    scene.fog = new T.Fog(HAZE, 60, 220);

    var lawn = new T.Mesh(new T.CircleGeometry(60, 48), new T.ShadowMaterial({ color: 0x1c2a12, opacity: 0.22 }));
    lawn.rotation.x = -Math.PI / 2; lawn.position.y = groundY; lawn.receiveShadow = true; lawn.userData.noPick = true;
    g.add(lawn);

    /* the lab table, dressed in the wood of the user's table photo (js/three/bg-table.js) */
    var topGeo = P.roundedBox(TABLE.w, TABLE.thick, TABLE.d, 0.1, 4), tp = topGeo.attributes.position, tn = topGeo.attributes.normal, tuv = topGeo.attributes.uv;
    for (var vi = 0; vi < tp.count; vi++) {                        // atlas: top surface above v = 0.25, the edge strip below it
      var nx = Math.abs(tn.getX(vi)), ny = Math.abs(tn.getY(vi)), nz = Math.abs(tn.getZ(vi)), px = tp.getX(vi), py = tp.getY(vi), pz = tp.getZ(vi);
      var ey = 0.25 * U.clamp01(py / TABLE.thick + 0.5);
      if (ny >= nx && ny >= nz) tuv.setXY(vi, px / TABLE.w + 0.5, 0.25 + 0.75 * U.clamp01(0.5 - pz / TABLE.d));
      else if (nz >= nx) tuv.setXY(vi, px / TABLE.w + 0.5, ey);
      else tuv.setXY(vi, pz / TABLE.d * 0.5 + 0.5, ey);
    }
    tuv.needsUpdate = true;
    var top = new T.Mesh(topGeo, M.std(0xffffff, { map: M.tex.tableTop(), roughness: 0.55, envMapIntensity: 0.5 }));
    top.position.y = -TABLE.thick / 2; top.castShadow = true; top.receiveShadow = true; top.userData.noPick = true; top.name = 'tableTop';
    g.add(top);
    var apron = new T.Mesh(P.boxUV(new T.BoxGeometry(TABLE.w - 0.9, 0.5, TABLE.d - 0.9), TABLE.w - 0.9, 0.5, TABLE.d - 0.9), M.std(0xffffff, { map: M.tex.tableApron(), roughness: 0.65 }));
    apron.position.y = -TABLE.thick - 0.22; apron.castShadow = true; apron.receiveShadow = true; apron.userData.noPick = true; g.add(apron);
    var legWood = M.std(0xffffff, { map: M.tex.tableLeg(), roughness: 0.65 });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) {
      var leg = new T.Mesh(new T.BoxGeometry(0.55, TABLE.height - TABLE.thick, 0.55), legWood);
      leg.position.set(c[0] * (TABLE.w / 2 - 0.65), -TABLE.thick - (TABLE.height - TABLE.thick) / 2, c[1] * (TABLE.d / 2 - 0.65));
      leg.castShadow = true; leg.receiveShadow = true; leg.userData.noPick = true; g.add(leg);
    });
    var tableShadow = P.blobShadow(TABLE.w * 0.62, TABLE.d * 0.75, 0.5); tableShadow.position.y = groundY + 0.02; g.add(tableShadow);

    /* lights */
    var hemi = new T.HemisphereLight(0xdcebf5, 0x9c8a6a, 0.8); scene.add(hemi);
    var sun = new T.DirectionalLight(0xffe8c8, 2.7);
    sun.position.set(6.5, 11, 7.5); sun.target.position.set(0, 0, 0);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 34 });
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 5; sun.shadow.blurSamples = 16;
    scene.add(sun); scene.add(sun.target);
    var fill = new T.DirectionalLight(0xcfe0f0, 0.5); fill.position.set(-7, 4, 6); scene.add(fill);
    var rim = new T.DirectionalLight(0xfff1dc, 0.9); rim.position.set(-3, 6, -9); scene.add(rim);   // back light: a soft bright edge on every object

    var base = { hemi: hemi.intensity, sun: sun.intensity, fill: fill.intensity, rim: rim.intensity, env: 0.55, sunColor: sun.color.clone(), hemiSky: hemi.color.clone() };
    var tint = new T.Color();
    var env = {
      group: g, table: TABLE, top: top, sun: sun, hemi: hemi, fill: fill, surfaceY: 0,
      /* 1 = bright day … 0 = night. Also used for the day/night flicker during time-lapse. */
      setDay: function (k) {
        k = U.clamp01(k);
        sun.intensity = base.sun * k; rim.intensity = base.rim * k; hemi.intensity = base.hemi * (0.28 + 0.72 * k); fill.intensity = base.fill * (0.4 + 0.6 * k);
        scene.environmentIntensity = base.env * (0.25 + 0.75 * k); scene.backgroundIntensity = 0.16 + 0.84 * k;
        scene.fog.color.setHex(HAZE).multiplyScalar(0.18 + 0.82 * k);
        sun.color.copy(base.sunColor).lerp(new T.Color(0xc98b67), (1 - k) * 0.5);
        Lab.loop.wake();
      },
      /* gentle colour cast for very cold / very hot air (amount 0..1) */
      setTint: function (hex, amount) {
        hemi.color.copy(base.hemiSky);
        if (hex != null && amount > 0) hemi.color.lerp(tint.set(hex), amount);
        Lab.loop.wake();
      },
      dispose: function () { /* geometry/materials are freed with the scene */ }
    };
    return env;
  }

  Lab.env = { build: build, TABLE: TABLE };
})(window.Lab);
