/* Lab.glb – builds three.js objects from the model data that tools/make-glb-data.mjs writes (Lab.assets.mouseGlb, chickenGlb, beeGlb).
   (The pig of Experiment 8 has its own older builder in js/models/pig.js.)
   • Lab.glb.ready(data, fn): fn runs once the model's pictures are decoded (at once if they already are).
   • Lab.glb.build(data, o): a new copy of the model: { top, meshes, mats, bones, byName, mixer, clip(name) }.
     Geometry, pictures and animation clips are made once per model and shared; materials are new for every copy (so one copy can glow).
     o.tint: { picture key: replacement picture (an Image or a data URL) } to give a copy other colours.
     o.material(params, m): may change the material parameters before the material is made.
   • Lab.glb.lowest(obj): the lowest y of everything visible in obj, skinned meshes included (in obj's parent space; call it before placing obj). */
(function (Lab) {
  'use strict';
  var T = window.THREE;
  var cache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

  function bytes(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function store(data) { var c = cache.get(data); if (!c) { c = { geo: {}, tex: {}, clips: {}, img: {}, wait: [] }; cache.set(data, c); } return c; }
  function img(c, key, src) {
    if (c.img[key]) return c.img[key];
    var im = new Image(); im.onload = function () { if (loaded(c)) { var w = c.wait; c.wait = []; w.forEach(function (fn) { fn(); }); } };
    im.src = src; return (c.img[key] = im);
  }
  function loaded(c) { return Object.keys(c.img).every(function (k) { return c.img[k].complete; }); }
  function startImages(data) { var c = store(data); Object.keys(data.pics || {}).forEach(function (k) { if (data.pics[k]) img(c, k, data.pics[k]); }); return c; }

  function ready(data, fn) { var c = startImages(data); if (loaded(c)) fn(); else c.wait.push(fn); }
  function texture(data, key, color, src) {
    var c = store(data), id = key + (src ? '|' + src.length + ':' + src.slice(-40) : '');
    if (c.tex[id]) return c.tex[id];
    var im = src ? (typeof src === 'string' ? img(c, id, src) : src) : img(c, key, data.pics[key]), tex = new T.Texture(im);
    if (im.complete) tex.needsUpdate = true; else ready(data, function () { tex.needsUpdate = true; Lab.loop.wake(); });
    tex.flipY = false; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.anisotropy = 4; tex.userData = { shared: true };      // glTF pictures are not flipped
    if (color) tex.colorSpace = T.SRGBColorSpace;
    return (c.tex[id] = tex);
  }
  function unpack(s, lo, hi) {
    var q = new Int16Array(bytes(s).buffer), n = lo.length, out = new Float32Array(q.length);
    for (var i = 0; i < q.length; i++) { var c = i % n; out[i] = lo[c] + (q[i] + 32768) / 65535 * (hi[c] - lo[c]); }
    return out;
  }
  function geometry(data, k) {
    var c = store(data); if (c.geo[k]) return c.geo[k];
    var G = data.meshes[k].geo, geo = new T.BufferGeometry();
    if (G.pq) {                                                   // packed: 16-bit numbers inside the box pmin … pmax (and umin … umax for uv)
      geo.setAttribute('position', new T.BufferAttribute(unpack(G.pq, G.pmin, G.pmax), 3));
      if (G.uq) geo.setAttribute('uv', new T.BufferAttribute(unpack(G.uq, G.umin, G.umax), 2));
    } else geo.setAttribute('position', new T.BufferAttribute(new Float32Array(bytes(G.p).buffer), 3));
    if (G.n) geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(bytes(G.n).buffer), 3));
    if (G.uv) geo.setAttribute('uv', new T.BufferAttribute(new Float32Array(bytes(G.uv).buffer), 2));
    if (G.j) { geo.setAttribute('skinIndex', new T.BufferAttribute(bytes(G.j), 4)); geo.setAttribute('skinWeight', new T.BufferAttribute(new Float32Array(bytes(G.w).buffer), 4)); }
    var ib = bytes(G.i); geo.setIndex(new T.BufferAttribute(G.i32 ? new Uint32Array(ib.buffer) : new Uint16Array(ib.buffer), 1));
    if (!G.n) geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return (c.geo[k] = geo);
  }
  function nodeName(data, i) { return T.PropertyBinding.sanitizeNodeName(data.nodes[i].n || ('node' + i)) + '_' + i; }
  function clip(data, name) {
    var c = store(data), A = null; if (c.clips[name]) return c.clips[name];
    data.anims.forEach(function (a) { if (a.name === name) A = a; }); if (!A) return null;
    var tracks = A.tracks.map(function (tr) {
      return tr.path === 'rotation' ? new T.QuaternionKeyframeTrack(nodeName(data, tr.node) + '.quaternion', tr.t, tr.v) : new T.VectorKeyframeTrack(nodeName(data, tr.node) + '.position', tr.t, tr.v);
    });
    return (c.clips[name] = new T.AnimationClip(name, -1, tracks));
  }

  function build(data, o) {
    o = o || {}; startImages(data);
    var jointSet = {}; data.skins.forEach(function (s) { s.joints.forEach(function (k) { jointSet[k] = true; }); });
    var meshAt = {}; data.meshes.forEach(function (m, k) { meshAt[m.node] = k; });
    var mats = [], meshes = [];
    function material(mi) {
      var d = data.materials[mi], p = { color: new T.Color().setRGB(d.color[0], d.color[1], d.color[2], T.SRGBColorSpace), roughness: d.rough, metalness: d.metal, side: d.double ? T.DoubleSide : T.FrontSide };
      if (d.map) p.map = texture(data, d.map, true, o.tint && o.tint[d.map]);
      if (d.normal) p.normalMap = texture(data, d.normal, false);
      if (d.blend) { p.transparent = true; p.alphaTest = 0.02; p.depthWrite = true; }
      if (d.mask != null) p.alphaTest = d.mask;
      if (d.color[3] < 1) { p.opacity = d.color[3]; p.transparent = true; }
      if (o.material) o.material(p, d);
      var m = new T.MeshStandardMaterial(p); mats.push(m); return m;
    }
    var objs = data.nodes.map(function (n, i) {
      var ob;
      if (meshAt[i] != null) {
        var md = data.meshes[meshAt[i]], geo = geometry(data, meshAt[i]), mat = material(md.mat);
        ob = md.skin != null ? new T.SkinnedMesh(geo, mat) : new T.Mesh(geo, mat); ob.castShadow = true; ob.receiveShadow = true; meshes.push(ob);
      } else ob = jointSet[i] ? new T.Bone() : new T.Group();
      ob.name = nodeName(data, i);
      if (n.m) { ob.matrix.fromArray(n.m); ob.matrix.decompose(ob.position, ob.quaternion, ob.scale); }
      if (n.t) ob.position.fromArray(n.t); if (n.r) ob.quaternion.fromArray(n.r); if (n.s) ob.scale.fromArray(n.s);
      return ob;
    });
    data.nodes.forEach(function (n, i) { (n.c || []).forEach(function (c) { objs[i].add(objs[c]); }); });
    var top = new T.Group(); data.scene.forEach(function (k) { top.add(objs[k]); }); top.updateMatrixWorld(true);
    var bones = [];
    data.meshes.forEach(function (md) {
      if (md.skin == null) return;
      var s = data.skins[md.skin], ibm = new Float32Array(bytes(s.ibm).buffer), bs = s.joints.map(function (k) { return objs[k]; });
      var inv = bs.map(function (b, k) { return new T.Matrix4().fromArray(ibm, k * 16); });
      var mesh = objs[md.node]; mesh.bind(new T.Skeleton(bs, inv), new T.Matrix4()); mesh.frustumCulled = false;      // the inverse bind matrices lead from the bones to the vertices
      bs.forEach(function (b) { if (bones.indexOf(b) < 0) bones.push(b); });
    });
    var byName = {}; data.nodes.forEach(function (n, i) { byName[n.n] = objs[i]; });
    var mixer = data.anims.length ? new T.AnimationMixer(top) : null;
    return { top: top, meshes: meshes, mats: mats, bones: bones, byName: byName, mixer: mixer, clip: function (name) { return clip(data, name); } };
  }

  function lowest(obj) {
    var v = new T.Vector3(), min = 1e9, top = obj; while (top.parent) top = top.parent; top.updateMatrixWorld(true);
    var back = obj.parent ? obj.parent.matrixWorld.clone().invert() : new T.Matrix4();
    obj.traverse(function (m) {
      if (!m.isMesh || !m.visible) return; if (m.isSkinnedMesh) m.skeleton.update();
      var pos = m.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 6000));
      for (var i = 0; i < pos.count; i += step) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld).applyMatrix4(back); if (v.y < min) min = v.y; }
    });
    return min;
  }

  Lab.glb = { ready: ready, build: build, lowest: lowest };
})(window.Lab);
