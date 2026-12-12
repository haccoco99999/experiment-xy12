/* Lab.models.rat – the white lab mouse of Experiment 4. Since 2026-12-12 it is the 3D model "House Mouse" (Lab.assets.mouseGlb,
   js/three/glb.js) with white fur and pink ears, paws and tail (tools/anh-glb.html?job=mouse). The old hamster made of simple
   forms is kept in ../_sao-luu-tep-nhap/rat-truoc-glb-2026-12-12.js.
   It faces +z; its origin is on the floor under the body; the nose is near z = 1, the rump near z = -0.95, the tail goes on behind.
   • pose numbers (walk, head, chew) are eased by update(); breathing, the nose twitch and the tail sway run by themselves.
     The model has no bones, so a small vertex shader bends the head down, swings the legs and sways the tail.
   • setXray(k): 0 = solid fur, 1 = see-through body that shows the lungs, the airway from the nose to the lungs, the stomach and the
     bladder (md sections 16–17). 1 unit = 10 cm. */
(function (Lab) {
  'use strict';
  var T = window.THREE, M = Lab.mat, P = Lab.prim, U = Lab.util, Mo = Lab.models;
  /* model units (the mouse faces -x, y up, nose tip at x = -1.57): K scales it, SHIFT moves it so that the nose is at z = 1 */
  var K = 0.8, SHIFT = -0.25;
  var DEFORM = [
    'vec4 mp4 = uToModel * vec4(transformed, 1.0); vec3 mp = mp4.xyz;',
    /* the head bends down around the neck (the nose is at -x) */
    'float hw = smoothstep(-0.55, -1.0, mp.x);',
    'float ha = uHead * hw; vec2 pv = vec2(-0.62, 0.72); vec2 d = mp.xy - pv;',
    'mp.xy = pv + vec2(d.x * cos(ha) - d.y * sin(ha), d.x * sin(ha) + d.y * cos(ha));',
    /* the nose twitches and the mouth moves while it chews */
    'float nw = smoothstep(-1.3, -1.57, mp.x);',
    'mp.y += nw * (sin(uTime * 11.0) * 0.012 + sin(uTime * 26.0) * 0.03 * uChew);',
    /* the legs swing while it walks: front and hind pairs, left and right in turn */
    'float lw = clamp((0.36 - mp.y) / 0.36, 0.0, 1.0) * step(mp.x, 1.0);',
    'float front = step(mp.x, -0.2); float side = step(0.0, mp.z);',
    'mp.x += lw * uWalk * 0.16 * sin(uPhase + 3.14159 * mod(front + side, 2.0));',
    'mp.y += lw * uWalk * 0.05 * max(0.0, cos(uPhase + 3.14159 * mod(front + side, 2.0)));',
    /* the tail sways */
    'float tw = max(0.0, mp.x - 0.9);',
    'mp.z += tw * tw * (sin(uTime * 1.3 + mp.x * 1.5) * 0.06 + sin(uPhase - mp.x * 2.0) * 0.09 * uWalk);',
    'transformed = (uFromModel * vec4(mp, 1.0)).xyz;'
  ].join('\n');

  Mo.ratReady = function (fn) { if (Lab.assets.mouseGlb) Lab.glb.ready(Lab.assets.mouseGlb, fn); else fn(); };

  Mo.rat = function () {
    var g = new T.Group(); g.name = 'rat';
    var bodyG = new T.Group(); g.add(bodyG);                                    // everything that becomes see-through
    var turn = new T.Group(); turn.rotation.y = Math.PI / 2; turn.scale.setScalar(K); turn.position.z = SHIFT; bodyG.add(turn);   // -x (the nose) becomes +z
    var U0 = { uHead: { value: 0 }, uChew: { value: 0 }, uWalk: { value: 0 }, uPhase: { value: 0 }, uTime: { value: 0 } };
    var b = Lab.glb.build(Lab.assets.mouseGlb, {
      material: function (p, d) { if (d.name === 'skin') { p.roughness = 0.9; p.color = new T.Color(0xffffff); } if (d.name === 'eyes') p.roughness = 0.12; }
    });
    turn.add(b.top); turn.updateMatrixWorld(true);
    var topInv = new T.Matrix4().copy(b.top.matrixWorld).invert();
    var fur = b.meshes[0].material;                                             // the body (skin picture); the eyes and whiskers stay solid
    b.meshes.forEach(function (m) {
      var toModel = new T.Matrix4().multiplyMatrices(topInv, m.matrixWorld), fromModel = toModel.clone().invert();
      var mat = m.material;
      mat.onBeforeCompile = function (sh) {
        Object.keys(U0).forEach(function (k) { sh.uniforms[k] = U0[k]; });
        sh.uniforms.uToModel = { value: toModel }; sh.uniforms.uFromModel = { value: fromModel };
        sh.vertexShader = 'uniform float uHead, uChew, uWalk, uPhase, uTime; uniform mat4 uToModel, uFromModel;\n' +
          sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + DEFORM);
      };
      mat.customProgramCacheKey = function () { return 'ratDeform'; };
      m.castShadow = true; m.receiveShadow = true;
    });
    var shadow = P.blobShadow(0.8, 1.9, 0.8); shadow.position.set(0, 0.006, -0.05); g.add(shadow);

    /* the inside: lungs, the airway from the nose, a stomach and a bladder (only visible when see-through) */
    var organs = new T.Group(); organs.visible = false; g.add(organs);
    var organMats = [];
    function mesh(geo, mat, x, y, z, parent) { var m = new T.Mesh(geo, mat); m.position.set(x, y, z); (parent || g).add(m); return m; }
    function organ(color, emissive) { var m = M.std(color, { roughness: 0.4, transparent: true, opacity: 0, emissive: emissive || 0x000000, emissiveIntensity: 0 }); organMats.push(m); return m; }
    var lungMat = organ(0xff8fa3, 0xff4d6d);
    [-1, 1].forEach(function (s) { mesh(P.ellipsoid(0.1, 0.13, 0.19, 20), lungMat, s * 0.1, 0.6, 0.3, organs); });
    var AIR = [new T.Vector3(0, 0.82, 1.0), new T.Vector3(0, 0.79, 0.85), new T.Vector3(0, 0.72, 0.66), new T.Vector3(0, 0.65, 0.5), new T.Vector3(0, 0.61, 0.38)];
    var airMat = organ(0xff9db0, 0xff6f8c); airMat.emissiveIntensity = 0.3;
    organs.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(AIR), 28, 0.032, 8), airMat));
    var stomachMat = organ(0xffd9a0, 0xffb347), bladderMat = organ(0xffe680, 0xffd400);
    mesh(P.ellipsoid(0.12, 0.11, 0.15, 18), stomachMat, 0.03, 0.5, -0.08, organs);
    mesh(new T.SphereGeometry(0.08, 14, 12), bladderMat, 0, 0.42, -0.7, organs);

    /* ---- animation ---- */
    var pose = { walk: 0, head: 0, chew: 0 }, st = { walk: 0, head: 0, chew: 0, ph: 0 }, xray = 0;
    function draw(time, breath) {
      U0.uTime.value = time; U0.uWalk.value = st.walk; U0.uPhase.value = st.ph; U0.uChew.value = st.chew;
      U0.uHead.value = 0.5 * st.head + Math.sin(time * 5.5) * 0.02;
      var bob = Math.abs(Math.sin(st.ph)) * 0.025 * st.walk;
      bodyG.position.y = bob; bodyG.scale.set(1 + 0.02 * breath, 1 + 0.03 * breath, 1);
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
        fur.transparent = k > 0.001; fur.opacity = 1 - 0.8 * k; fur.depthWrite = k < 0.35;
        fur.needsUpdate = true;
        b.mats.forEach(function (m) { if (m === fur) return; m.transparent = k > 0.001; m.opacity = 1 - 0.75 * k; m.needsUpdate = true; });   // the eyes and whiskers fade too
        organs.visible = k > 0.01; organMats.forEach(function (m) { m.opacity = 0.95 * k; });
        Lab.loop.wake();
      },
      get xray() { return xray; },
      /* world-space helpers for the drop areas, the paths and the camera */
      world: function (v) { g.updateMatrixWorld(true); return g.localToWorld(v.clone()); },
      noseWorld: function () { return api.world(AIR[0]); },
      lungsWorld: function () { return api.world(new T.Vector3(0, 0.6, 0.3)); },
      mouthWorld: function () { return api.world(new T.Vector3(0, 0.7, 0.9)); },
      wasteSpot: function () { return api.world(new T.Vector3(0, 0.36, -0.92)); },
      urineSpot: function () { return api.world(new T.Vector3(0, 0.42, -0.7)); },
      /* the body without the long tail (the drop area and the camera use it) */
      bodyBox: function () { g.updateMatrixWorld(true); return new T.Box3(new T.Vector3(-0.38, 0, -0.95), new T.Vector3(0.38, 0.9, 1.02)).applyMatrix4(g.matrixWorld); },
      forward: function () { g.updateMatrixWorld(true); return new T.Vector3(0, 0, 1).transformDirection(g.matrixWorld); },
      /* the way the air goes, from far in front of the nose to the lungs (world points) */
      airPath: function (from) {
        var f = api.forward(), start = api.noseWorld().addScaledVector(f, from == null ? 1.5 : from);
        return [start, api.noseWorld().addScaledVector(f, 0.3), api.world(AIR[1]), api.world(AIR[2]), api.world(AIR[3]), api.world(AIR[4]), api.world(new T.Vector3(0.05, 0.6, 0.3))];
      }
    };
    api.setXray(0); draw(0, 0);
    return api;
  };
})(window.Lab);
