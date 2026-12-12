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

  /* ================= since 2026-12-12 (the user's request): the 3D model "Piglet" by grs (sketchfab.com/sgrosjean, CC-BY-4.0) =================
     embedded in js/models/pig-data.js: the glTF node tree with 54 bones, one skinned mesh and a walk animation. The same model is used for the boar,
     the sow and the piglet, with a different skin picture each (tools/anh-heo-glb.html): the boar reddish brown, the sow deep pink, the piglet pale pink
     as in the model. In the file the snout points to -z and the feet stand on y = 0; here it is turned so the snout points to +x, and scaled by PIG_K.
     The age changes the size and the head (the model is a piglet, so a grown pig gets a smaller head); 'lie' shrinks the upper leg bones so the legs
     fold under the body. The old drawn pig below stays only in case the data file is missing.
     Made cuter for children the same day (the user's request): the skins are soft and bright (boar caramel, sow candy pink, piglet powder pink),
     the material has a velvet sheen and only faint bumps, and CUTE sets bigger eyes and ears, a smaller snout, a bigger head and shorter legs. */
  var CUTE = { eyes: 1.5, ears: 1.15, snout: 0.86, legs: 0.82 };
  /* The standing pose: the file's own rest pose has the feet at different heights, and any single moment of the walk has a leg in the air,
     so the standing pose is the average of the whole walk (40 moments; the walk stays in place), which puts the four legs under the body.
     It is lowered so the lowest hoof touches y = 0. */
  var GLB = Lab.assets && Lab.assets.pigGlb, PIG_K = 0.32, PIG_X = -0.12;
  var LIE_BONES = /^(arm_upper|leg_upper)/, pigImg = {}, pigWait = [], pigCache = {};
  function pigLoaded() { return Object.keys(GLB.tex).every(function (k) { return !GLB.tex[k] || (pigImg[k] && pigImg[k].complete); }); }
  if (GLB) Object.keys(GLB.tex).forEach(function (k) {
    if (!GLB.tex[k]) return;
    var im = new Image(); im.onload = function () { if (pigLoaded()) { var w = pigWait; pigWait = []; w.forEach(function (fn) { fn(); }); } }; im.src = GLB.tex[k]; pigImg[k] = im;
  });
  /* fn runs once the skin pictures are decoded (at once if they already are), so the tray pictures can be made again with the colours (exp8.js) */
  Mo.pigReady = function (fn) { if (!GLB || pigLoaded()) fn(); else pigWait.push(fn); };
  function bytes(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function pigGeo() {                                                // made once, shared by every pig
    if (pigCache.geo) return pigCache.geo;
    var G = GLB.geo, geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(bytes(G.p).buffer), 3));
    geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(bytes(G.n).buffer), 3));
    geo.setAttribute('uv', new T.BufferAttribute(new Float32Array(bytes(G.uv).buffer), 2));
    geo.setAttribute('skinIndex', new T.BufferAttribute(bytes(G.j), 4));
    geo.setAttribute('skinWeight', new T.BufferAttribute(new Float32Array(bytes(G.w).buffer), 4));
    geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(G.i).buffer), 1));
    return (pigCache.geo = geo);
  }
  function pigTex(k, color) {                                        // the skin (colour) or the bumps (normal) picture, shared
    if (pigCache['t' + k]) return pigCache['t' + k];
    var im = pigImg[k], tex = new T.Texture(im);
    if (im.complete) tex.needsUpdate = true; else Mo.pigReady(function () { tex.needsUpdate = true; Lab.loop.wake(); });
    tex.flipY = false; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.anisotropy = 4; tex.userData = { shared: true };     // glTF pictures are not flipped
    if (color) tex.colorSpace = T.SRGBColorSpace;
    return (pigCache['t' + k] = tex);
  }
  function nodeName(i) { return T.PropertyBinding.sanitizeNodeName(GLB.nodes[i].n); }
  function walkClip() {                                              // the model's walk, made once (rotation and position tracks)
    if (pigCache.clip) return pigCache.clip;
    var tracks = GLB.anim.tracks.map(function (tr) {
      return tr.path === 'rotation' ? new T.QuaternionKeyframeTrack(nodeName(tr.node) + '.quaternion', tr.t, tr.v) : new T.VectorKeyframeTrack(nodeName(tr.node) + '.position', tr.t, tr.v);
    });
    return (pigCache.clip = new T.AnimationClip(GLB.anim.name, -1, tracks));
  }
  function buildPig(sex) {                                           // the node tree of the file under one group, with the skin bound to the bones
    var look = GLB.tex[sex] ? sex : 'kitten', mat = new T.MeshPhysicalMaterial({ map: pigTex(look, true), roughness: 0.66, metalness: 0, sheen: 0.7, sheenRoughness: 0.6, sheenColor: new T.Color(0xfff0f3), side: T.DoubleSide });
    if (GLB.tex.normal) { mat.normalMap = pigTex('normal', false); mat.normalScale.set(0.22, 0.22); }
    var objs = GLB.nodes.map(function (n, i) {
      var o = i === GLB.mesh ? new T.SkinnedMesh(pigGeo(), mat) : GLB.joints.indexOf(i) >= 0 ? new T.Bone() : new T.Group();
      o.name = nodeName(i);
      if (n.m) { o.matrix.fromArray(n.m); o.matrix.decompose(o.position, o.quaternion, o.scale); }
      if (n.t) o.position.fromArray(n.t); if (n.r) o.quaternion.fromArray(n.r); if (n.s) o.scale.fromArray(n.s);
      return o;
    });
    GLB.nodes.forEach(function (n, i) { (n.c || []).forEach(function (c) { objs[i].add(objs[c]); }); });
    var top = new T.Group(); GLB.scene.forEach(function (k) { top.add(objs[k]); });
    var ibm = new Float32Array(bytes(GLB.ibm).buffer), bones = GLB.joints.map(function (k) { return objs[k]; });
    var inv = bones.map(function (b, k) { return new T.Matrix4().fromArray(ibm, k * 16); });
    var mesh = objs[GLB.mesh]; top.updateMatrixWorld(true);
    mesh.bind(new T.Skeleton(bones, inv), new T.Matrix4());          // the file's inverse bind matrices already lead from the bones to the vertices
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
    var byName = {}; objs.forEach(function (o) { byName[o.name] = o; });
    sparkles(inv).forEach(function (sp) {                            // a small white light spot in each eye, carried by the head bone
      var dot = new T.Mesh(new T.SphereGeometry(sp.r, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff })); dot.position.copy(sp.p); dot.userData.noPick = true;
      bones[sp.k].add(dot);
    });
    return { top: top, mesh: mesh, mat: mat, bones: bones, byName: byName };
  }
  /* where the eye light spots go, in the head bone's own space (worked out once from the eyeball vertices): on the eyeball, towards the front,
     the top and the outside of the head. The eyeball follows its eye bone only in part (weight about wE), so CUTE.eyes makes it grow about
     the eye bone's origin by 1 + (CUTE.eyes - 1) * wE; the spot is put on that grown eyeball. */
  function sparkles(inv) {
    if (pigCache.sparkles) return pigCache.sparkles;
    var G = GLB.geo, P = new Float32Array(bytes(G.p).buffer), J = bytes(G.j), W = new Float32Array(bytes(G.w).buffer), out = [];
    var jHead = GLB.joints.findIndex(function (k) { return GLB.nodes[k].n === 'head_05'; }), hc = new T.Vector3(), hn = 0;
    function centre(jk) {
      var c = new T.Vector3(), n = 0, pts = [];
      var ws = 0;
      for (var i = 0; i < P.length / 3; i++) for (var q = 0; q < 4; q++) if (J[i * 4 + q] === jk && W[i * 4 + q] > 0.3) { var v = new T.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); c.add(v); pts.push(v); ws += W[i * 4 + q]; n++; }
      return { c: c.multiplyScalar(1 / Math.max(1, n)), pts: pts, w: ws / Math.max(1, n) };
    }
    var head = centre(jHead); hc.copy(head.c);
    GLB.joints.forEach(function (k, jk) {
      if (!/^eye\.[LR]_/.test(GLB.nodes[k].n)) return;
      var e = centre(jk), r = 0; if (!e.pts.length) return; e.pts.forEach(function (v) { r = Math.max(r, v.distanceTo(e.c)); });
      var dir = e.c.clone().sub(hc).setY(0).normalize().multiplyScalar(0.5).add(new T.Vector3(0, 0.3, -1)).normalize();      // the model looks to -z, up is +y
      var grow = 1 + (CUTE.eyes - 1) * e.w, o = new T.Vector3().applyMatrix4(inv[jk].clone().invert());      // the eye bone's origin in model space
      var c2 = o.clone().lerp(e.c, grow), spot = c2.addScaledVector(dir, r * grow * 0.7).applyMatrix4(inv[jHead]);
      out.push({ k: jHead, p: spot, r: r * grow * 0.24 });
    });
    return (pigCache.sparkles = out);
  }
  /* how far the body sinks in the 'lie' pose (model units after PIG_K), measured once on a lying pig */
  /* the lowest point of the skinned pig, in the pig group's units (measured on a pig that is not placed yet) */
  function lowest(b) {
    var v = new T.Vector3(), m = b.mesh, min = 1e9, pos = m.geometry.attributes.position;
    var g = b.top; while (g.parent) g = g.parent; g.updateMatrixWorld(true); m.skeleton.update();
    for (var i = 0; i < pos.count; i += 3) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); if (v.y < min) min = v.y; }
    return min;
  }
  function standPose(b, mixer, action) {                            // the average of the walk, per bone (made once)
    if (pigCache.stand) return pigCache.stand;
    var N = 40, dur = action.getClip().duration, acc = b.bones.map(function () { return { p: new T.Vector3(), q: new T.Vector4(), q0: null }; });
    action.play();
    for (var k = 0; k < N; k++) {
      mixer.setTime(dur * k / N);
      b.bones.forEach(function (x, i) {
        var a = acc[i], q = x.quaternion; a.p.add(x.position);
        if (!a.q0) a.q0 = q.clone(); var sg = a.q0.dot(q) < 0 ? -1 : 1;     // keep every quaternion on the same side before adding
        a.q.x += sg * q.x; a.q.y += sg * q.y; a.q.z += sg * q.z; a.q.w += sg * q.w;
      });
    }
    action.stop();
    return (pigCache.stand = acc.map(function (a) { a.q.normalize(); return { p: a.p.multiplyScalar(1 / N), q: new T.Quaternion(a.q.x, a.q.y, a.q.z, a.q.w) }; }));
  }

  function glbPig(o) {
    var sex = o.sex || 'male', pose = o.pose || 'stand', ph = Math.random() * 6.28, g = new T.Group(); g.name = 'pig-' + sex;
    var root = new T.Group(); g.add(root);
    var holder = new T.Group(); holder.rotation.y = -Math.PI / 2; holder.scale.setScalar(PIG_K); holder.position.x = PIG_X; root.add(holder);
    var b = buildPig(sex); holder.add(b.top);
    var head = b.byName.head_05, tail = b.byName.tailbase_036, ears = [b.byName.earbaseL_06, b.byName.earbaseR_07].filter(Boolean);
    [b.byName.eyeL_010, b.byName.eyeR_011].forEach(function (e) { if (e) e.scale.setScalar(CUTE.eyes); });
    ears.forEach(function (e) { e.scale.setScalar(CUTE.ears); }); if (b.byName.snout_09) b.byName.snout_09.scale.setScalar(CUTE.snout);
    var legBones = b.bones.filter(function (x) { return LIE_BONES.test(x.name); });
    var mixer = new T.AnimationMixer(b.top), action = mixer.clipAction(walkClip()), walking = false, lastT = null, q = new T.Quaternion(), eu = new T.Euler();
    var stand = standPose(b, mixer, action), bind = b.bones.map(function (x, i) { return { b: x, p: stand[i].p, q: stand[i].q }; });
    function restPose() { bind.forEach(function (r) { r.b.position.copy(r.p); r.b.quaternion.copy(r.q); }); }
    restPose();
    var headQ = head ? head.quaternion.clone() : null, tailQ = tail ? tail.quaternion.clone() : null, earQ = ears.map(function (e) { return e.quaternion.clone(); });
    function legs() { legBones.forEach(function (x) { x.scale.setScalar(pose === 'lie' ? 0.3 : CUTE.legs); }); }
    var api = {
      group: g, age: 12, mats: { body: b.mat, legs: b.mat, ears: b.mat, eyes: b.mat }, regions: { body: [b.mesh] },
      setPose: function (p) { pose = p; if (p === 'lie') api.walk(false); legs(); api.setAge(api.age); },
      setAge: function (a) {
        api.age = a; var r = rowAt(a), S = r[1] * 1.04, hs = 0.94 + (r[2] - 1) / 0.38 * 0.2;       // the head: 1.14 of the model's for a newborn, 0.94 when grown (a big head looks young and friendly)
        root.scale.setScalar(S); if (head) head.scale.setScalar(hs);
        legs(); root.position.y = -(pose === 'lie' ? pigCache.lie : pigCache.feet) * S;
        Lab.loop.wake();
      },
      /* the model's walk; it stops in the standing pose */
      walk: function (on, speed) {
        if (speed) action.timeScale = speed;
        if (on === walking || (on && pose === 'lie')) return; walking = on;
        if (on) { restPose(); action.reset().play(); } else { action.stop(); restPose(); }
        Lab.loop.wake();
      },
      update: function (t) {
        var dt = lastT == null ? 0 : Math.max(0, Math.min(0.1, t - lastT)); lastT = t;
        if (walking) { mixer.update(dt); return; }
        if (head) { eu.set(0.05 * Math.sin(t * 1.3 + ph), 0.12 * Math.sin(t * 0.6 + ph), 0); head.quaternion.copy(headQ).multiply(q.setFromEuler(eu)); }
        if (tail) { eu.set(0, 0, Math.sin(t * 3.1 + ph) * 0.35); tail.quaternion.copy(tailQ).multiply(q.setFromEuler(eu)); }
        var f = Math.pow(Math.max(0, Math.sin(t * 0.9 + ph * 2)), 24) * 0.3;
        ears.forEach(function (e, j) { eu.set(j ? f : -f, 0, 0); e.quaternion.copy(earQ[j]).multiply(q.setFromEuler(eu)); });
      },
      highlight: function (name) { api.glow(!!name); },
      /* a soft glow for "this one is chosen" */
      glow: function (on) { b.mat.emissive.setHex(on ? 0xffe27a : 0x000000); b.mat.emissiveIntensity = on ? 0.3 : 0; Lab.loop.wake(); }
    };
    if (pigCache.lie == null) { var p0 = pose; pose = 'stand'; legs(); pigCache.feet = lowest(b); pose = 'lie'; legs(); pigCache.lie = lowest(b); pose = p0; }     // measured once, on the first pig, before it is placed
    legs();
    api.setAge(o.age == null ? 12 : o.age);
    return api;
  };

  Mo.pig = function (o) {
    o = o || {};
    if (GLB) return glbPig(o);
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
