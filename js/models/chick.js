/* Lab.models.chick – the yellow chick of Experiment 3. Since 2026-12-12 it is made from the 3D model "Chicken" (a grown hen,
   Lab.assets.chickenGlb, js/three/glb.js), the user's choice: the picture is turned into yellow down with orange legs and beak and
   no comb or wattles (tools/anh-glb.html?job=chicken), and the bones are changed so that it looks like a chick: a bigger head on a
   short neck, a small tail, a rounder body. The old toy chick made of balls is kept in ../_sao-luu-tep-nhap/chick-truoc-glb-2026-12-12.js.
   It faces +z; its origin is on the floor between the feet. Its look is driven by a few smooth numbers (`pose`): walking, pecking,
   panting, stretched neck, spread wings, fluffed feathers, shivering, crouching, lying down, blinking. The brain in chick-brain.js
   sets them; `update` eases the real values towards them so nothing ever changes suddenly. Every pose is a turn of the model's bones
   on top of its resting shape. 1 unit = 10 cm. */
(function (Lab) {
  'use strict';
  var T = window.THREE, U = Lab.util, Mo = Lab.models;

  var S = 2.6;                                                    // model units -> scene units (the hen is 0.42 high; the chick about 1.1)
  var LEG = 0.16 * S;                                             // hip height
  /* the chick's resting shape: bone name -> [scale] (sc) or how much of the bone's offset to keep (mv) */
  var SC = { Neck1_M_026: 1.35, Head_M_028: 1.35, Tail1_M_019: 0.2, Spine1_M_022: 1.08 };   // (scaling lower on the neck makes the hen's neck feathers stick out)
  var MV = { Neck1_M_026: 0.3, Neck2_M_027: 0.3, Head_M_028: 0.55 };
  var X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1);
  var PALE = new T.Color(0.93, 0.92, 0.84), DEAD = new T.Color(0.8, 0.78, 0.72), WHITE = new T.Color(1.05, 0.96, 0.82);       // a warm tint: the garden light makes plain yellow look greenish
  var RATE = { walk: 7, headDown: 15, beak: 26, eye: 30, headYaw: 10, shiver: 12 };

  Mo.chickReady = function (fn) { if (Lab.assets.chickenGlb) Lab.glb.ready(Lab.assets.chickenGlb, fn); else fn(); };

  Mo.chick = function () {
    var root = new T.Group(); root.name = 'chick';
    var lieG = new T.Group(); lieG.position.y = 0.1 * S; root.add(lieG);          // lying down turns the chick around a point inside its body
    var holder = new T.Group(); holder.position.y = -0.1 * S; holder.scale.setScalar(S); lieG.add(holder);
    var b = Lab.glb.build(Lab.assets.chickenGlb, { material: function (p) { p.roughness = 0.95; p.metalness = 0; p.transparent = false; p.alphaTest = 0.5; } });
    holder.add(b.top);
    var mat = b.meshes[0].material;
    b.meshes.forEach(function (m) { m.castShadow = true; m.receiveShadow = true; });
    function bone(n) { return b.byName[n]; }
    Object.keys(SC).forEach(function (n) { bone(n).scale.setScalar(SC[n]); });
    Object.keys(MV).forEach(function (n) { bone(n).position.multiplyScalar(MV[n]); });
    root.updateMatrixWorld(true);

    /* each bone that moves: its resting turn, and the three main directions of the chick seen from inside the bone */
    var hq = holder.getWorldQuaternion(new T.Quaternion()).invert();
    function rig(n) {
      var o = bone(n), w = hq.clone().multiply(o.getWorldQuaternion(new T.Quaternion())).invert();
      return { o: o, rest: o.quaternion.clone(), pos: o.position.clone(), x: X.clone().applyQuaternion(w), y: Y.clone().applyQuaternion(w), z: Z.clone().applyQuaternion(w) };
    }
    var R = {};
    ['Root_M_02', 'Spine1_M_022', 'Chest_M_024', 'Neck0_M_025', 'Neck1_M_026', 'Neck2_M_027', 'Head_M_028', 'Hip_L_032', 'Hip_R_03', 'Knee_L_033', 'Knee_R_04',
      'Ankle_L_034', 'Ankle_R_05', 'Shoulder_L_031', 'Shoulder_R_030', 'Tail1_M_019'].forEach(function (n) { R[n] = rig(n); });
    var qa = new T.Quaternion(), qt = new T.Quaternion();
    /* turn a bone from its resting turn: ax, ay, az are angles around the chick's own x (nose down), y (left/right) and z (sideways) */
    function turn(n, ax, ay, az) {
      var r = R[n]; qt.copy(r.rest);
      if (ax) qt.multiply(qa.setFromAxisAngle(r.x, ax));
      if (ay) qt.multiply(qa.setFromAxisAngle(r.y, ay));
      if (az) qt.multiply(qa.setFromAxisAngle(r.z, az));
      r.o.quaternion.copy(qt);
    }

    /* ---- the eased pose ---- */
    var tgt = { walk: 0, headDown: 0, headYaw: 0, headTilt: 0, neck: 0, beak: 0, wing: 0, flap: 0, fluff: 0, shiver: 0, crouch: 0, lie: 0, eye: 1, breath: 0.012, rate: 12, pale: 0 };
    var st = Object.assign({ ph: 0, size: 1, growth: 0 }, tgt);

    function draw(time) {
      var lie = st.lie, cr = Math.max(st.crouch, lie), sw = Math.sin(st.ph) * 0.62 * st.walk;
      /* legs: they swing while walking; crouching draws them up under the down */
      var leg = 1 - 0.8 * cr;
      turn('Hip_L_032', -sw, 0, 0); turn('Hip_R_03', sw, 0, 0);
      turn('Knee_L_033', Math.max(0, sw) * 0.7, 0, 0); turn('Knee_R_04', Math.max(0, -sw) * 0.7, 0, 0);
      R.Hip_L_032.o.scale.setScalar(leg); R.Hip_R_03.o.scale.setScalar(leg);
      var bob = Math.abs(Math.sin(st.ph)) * 0.012 * st.walk, drop = 0.115 * cr;
      var jx = Math.sin(time * 47) * 0.005 * st.shiver, jz = Math.cos(time * 53) * 0.05 * st.shiver;
      R.Root_M_02.o.position.copy(R.Root_M_02.pos);
      b.top.position.set(jx, bob - drop + 0.01 * lie, 0);
      /* the body leans forward when it pecks, rolls a little while walking, shivers in the cold */
      turn('Root_M_02', 0.3 * st.headDown, 0, jz + Math.sin(st.ph) * 0.05 * st.walk);
      var br = Math.sin(time * st.rate) * st.breath, f = (1 + 0.12 * st.fluff);
      R.Spine1_M_022.o.scale.set(SC.Spine1_M_022 * f * (1 + br * 0.5), SC.Spine1_M_022 * f * (1 + br), SC.Spine1_M_022 * f);
      /* the neck and the head: pecking bends them down, a stretched neck holds the head high */
      var nk = MV.Neck1_M_026 + 0.45 * st.neck;
      R.Neck1_M_026.o.position.copy(R.Neck1_M_026.pos).multiplyScalar(nk / MV.Neck1_M_026);
      R.Neck2_M_027.o.position.copy(R.Neck2_M_027.pos).multiplyScalar(nk / MV.Neck2_M_027);
      turn('Neck0_M_025', 0.55 * st.headDown - 0.25 * st.neck + 0.35 * lie, 0, 0);
      turn('Neck2_M_027', 0.35 * st.headDown, st.headYaw, 0);
      turn('Head_M_028', 0.35 * st.headDown - 0.2 * st.beak, 0, st.headTilt);           // an open beak (panting) lifts the head a little
      /* the wings: held a little away from the body when hot, flapping when it pants or flutters down */
      var a = 0.05 + 0.6 * st.wing + Math.sin(time * 24) * 0.3 * st.flap * st.wing;
      turn('Shoulder_L_031', 0, 0, -a); turn('Shoulder_R_030', 0, 0, a);
      var wg = 1 + 0.35 * st.growth; R.Shoulder_L_031.o.scale.setScalar(wg); R.Shoulder_R_030.o.scale.setScalar(wg);
      turn('Tail1_M_019', -0.15 * st.fluff + Math.sin(time * 3) * 0.05, 0, 0);
      /* lying on its side */
      lieG.rotation.z = lie * 1.35;
      root.scale.setScalar(st.size);
      mat.color.copy(WHITE).lerp(PALE, st.pale).lerp(DEAD, lie * 0.5);
    }

    var api = {
      group: root, pose: tgt, state: st, mats: { body: mat },
      update: function (dt, time) {
        Object.keys(tgt).forEach(function (k) { st[k] += (tgt[k] - st[k]) * (1 - Math.exp(-dt * (RATE[k] || 9))); });
        if (st.walk > 0.03) st.ph += dt * 12 * (0.4 + st.walk);
        draw(time);
      },
      snap: function (time) { Object.keys(tgt).forEach(function (k) { st[k] = tgt[k]; }); draw(time || 0); },
      /* 0 = 7 days old … 1 = grown for another week: bigger, with longer wings */
      setGrowth: function (k) { k = U.clamp01(k); st.growth = k; st.size = 1 + 0.13 * k; draw(0); }
    };
    api.snap(0);
    return api;
  };
  Mo.CHICK_LEG = LEG;
})(window.Lab);
