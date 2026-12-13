/* Experiment 7, part "bướm": the two butterflies are dragged from the tray into the garden (md sections 6.1–6.3); the male is dragged next to the female
   and they mate (7); a diagram screen shows the fertilization (8–9); the female is dragged from the tray to the leaf, hangs under it and lays the eggs (10–11). */
(Lab.exp7mods = Lab.exp7mods || []).push(function (X) {
  'use strict';
  var T = X.T, U = X.U, Mo = X.Mo, L = X.L, MD = X.MD, APP = X.APP, UI = X.UI, state = X.state, V = X.V, el = U.el;
  var male = null, female = null, tags = {};
  function mid() { return male.group.position.clone().lerp(female.group.position, 0.5); }

  /* ---------------- the tray cards BƯỚM ĐỰC and BƯỚM CÁI ---------------- */
  X.drops.male = X.drops.female = function (id, zid) {
    if (X.busy || X.growing) return { ok: false, message: APP.busy };
    var r = L.decideButterfly(state, id, zid === 'leaf' ? 'leaf' : zid ? 'area' : null);
    if (!r.ok) return { ok: false, message: X.msgFor(r.msg) };
    if (r.action === 'layEggs') { layEggs(); return { ok: true }; }
    var res = L.applyButterfly(state, r.action);
    place(id, res.ready); X.refresh(); return { ok: true };
  };

  /* the butterfly flies in from the left and lands on the branch */
  async function place(sex, ready) {
    X.busy++; Lab.audio.play('pop');
    var b = X.newButterfly(sex), spot = X.spot.perch(sex === 'male' ? 0.3 : 0.86);
    b.group.position.copy(X.spot.from); b.group.rotation.y = sex === 'male' ? 0 : Math.PI; b.home = spot.clone();
    if (sex === 'male') male = b; else female = b;
    await X.fly(b, [X.spot.from.clone(), X.spot.from.clone().lerp(spot, 0.55).add(V(0, 0.9, 0.8)), spot.clone().add(V(0, 0.35, 0.15)), spot], 1.9, 'perch');
    tags[sex] = X.tag(MD.labels[sex], function () { return b.group.position.clone().add(V(0, 0.62, 0)); }, 'place');
    Lab.audio.play('ok'); if (sex === 'male') X.toast(MD.right.male, { type: 'ok', ms: 5200 });
    X.busy--; if (ready) await pair(); X.refresh();
  }

  /* both are there: they fly close together on the same branch, the camera comes nearer, the male can now be dragged (md 6.3) */
  async function pair() {
    X.busy++; X.shot('pair', 1000);
    var mu = X.spot.perch(0.44), fu = X.spot.perch(0.9);
    male.home = mu.clone(); female.home = fu.clone();
    await Promise.all([X.fly(male, [male.group.position.clone(), male.group.position.clone().lerp(mu, 0.5).add(V(0, 0.4, 0.2)), mu], 1.5, 'perch'),
      X.fly(female, [female.group.position.clone(), female.group.position.clone().lerp(fu, 0.5).add(V(0, 0.4, 0.2)), fu], 1.5, 'perch')]);
    X.turn(male, 0, 0.4); X.turn(female, Math.PI, 0.4);
    tags.male.setVisible(false); tags.female.setVisible(false);
    tags.pair = X.tag(MD.labels.pair, function () { return mid().add(V(0, 0.8, 0)); }, 'place');
    Lab.audio.play('step'); X.toast(MD.right.pair, { type: 'ok', ms: 5200 });
    Lab.sceneDrag.add({
      id: 'male', object: male.group, radius: 90, home: function () { return male.home; },
      enabled: function () { return L.bothPlaced(state) && !state.mated && !X.busy; },
      onStart: function () { male.mode = 'fly'; X.touch(); }, onEnd: function () { male.mode = 'perch'; },
      onDrop: function (it, info) {
        var r = L.decideMating(state, info.world.distanceTo(female.group.position) < 1.05);
        if (!r.ok) { if (r.msg) { X.toast(X.msgFor(r.msg), { type: 'warn' }); Lab.audio.play('wrong'); } return { ok: false }; }
        mate(); return { ok: true };
      }
    });
    X.busy--; X.refresh();
  }

  /* ---------------- mating (md 7): as real butterflies do, they sit back to back on the branch, facing away from each other, the tips of their
     abdomens joined, the wings closed over their backs (the female's a little more open, so the wings do not cut through each other). A heart between them. ---------------- */
  async function mate() {
    X.busy++; X.touch(); L.applyMating(state); X.refresh();
    var gap = (-male.tail - female.tail) * X.BF - 0.01, target = X.spot.perch(X.spot.uAtX(female.group.position.x - gap));
    target.x = female.group.position.x - gap;
    await X.fly(male, [male.group.position.clone(), target.clone().add(V(-0.3, 0.35, 0.2)), target], 1.1, 'perch');
    await Promise.all([X.turn(male, Math.PI, 0.5), X.turn(female, 0, 0.5)]);
    male.mode = female.mode = 'hold'; male.hold = 1.55; female.hold = 1.25;
    tags.pair.setVisible(false);
    X.tag(MD.labels.mating, function () { return mid().add(V(0, 1.0, 0)); }, 'place', 3600); X.tag('💞', function () { return mid().add(V(0, 0.6, 0)); }, 'love', 3600);
    Lab.fx.sparkles(X.scene, mid().add(V(0, 0.3, 0)), 0xff8fb8, 14); Lab.audio.play('ok'); X.toast(MD.right.mate, { type: 'ok', ms: 5600 });
    await X.wait(3.6);
    X.busy--; fertilization();                                       // they stay joined, wings closed, until the female flies off to lay the eggs
  }

  /* ---------------- the fertilization screen (md 8–9): a diagram, the sperm swims to the egg, they join ---------------- */
  /* since 2026-12-12 the two cells are the user's pictures (js/content/fert-photos.js): the sperm swims with a wavy tail, curves down
     into the micropyle (the little hole on top of the egg), its nucleus slides to the egg's nucleus, they join with a soft glow: the zygote */
  /* late 2026-12-12: both pictures come from the user's drawing of a butterfly sperm and egg (tools/anh-tn7-moi.html): a sperm with an oval head and a
     long segmented tail, and a round egg with a bumpy clear shell around the orange egg cell */
  var SPERM_W = 230, SPERM_H = 230 * 89 / 900, PAD = 14;                     // the picture is 900 × 89, head to the right; PAD leaves room for the waving tail
  var MICRO = [0.5, 0.025], NUC = [0.53, 0.545];                              // the micropyle (top of the shell) and the middle of the egg cell, as fractions of the egg picture
  function waveDraw(cv, img, t, amp) {                                       // the picture cut in thin strips, each strip moved up or down: the tail waves, the head stays still
    var g = cv.getContext('2d'), r = cv.width / (SPERM_W + 2 * PAD), w = SPERM_W, x;
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w + 2 * PAD, SPERM_H + 2 * PAD);
    for (x = 0; x < w; x += 2) {
      var u = 1 - x / w, s = u < 0.16 ? 0 : (u - 0.16) / 0.84, dy = Math.sin(t * 15 - u * 11) * amp * Math.pow(s, 1.3);
      g.drawImage(img, x / w * img.naturalWidth, 0, 2 / w * img.naturalWidth + 1, img.naturalHeight, PAD + x, PAD + dy, 2.4, SPERM_H);
    }
  }
  function bez(a, b, c, d, k) { var j = 1 - k; return j * j * j * a + 3 * j * j * k * b + 3 * j * k * k * c + k * k * k * d; }
  function bezD(a, b, c, d, k) { var j = 1 - k; return 3 * j * j * (b - a) + 6 * j * k * (c - b) + 3 * k * k * (d - c); }   // the direction of the path
  function fertilization() {
    X.busy++;
    var F = MD.fert, P = Lab.assets.exp7, sImg = el('img', { src: P.sperm, alt: '' }), egg = el('img', { class: 'fert-egg', src: P.egg, alt: F.egg });
    var cv = el('canvas', { class: 'fert-sperm' }), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round((SPERM_W + 2 * PAD) * dpr); cv.height = Math.round((SPERM_H + 2 * PAD) * dpr); cv.style.width = (SPERM_W + 2 * PAD) + 'px'; cv.style.height = (SPERM_H + 2 * PAD) + 'px';
    var male = el('span', { class: 'fert-dot male' }), glow = el('span', { class: 'fert-glow' }), arena = el('div', { class: 'fert-arena' }, egg, glow, male, cv);
    var result = el('div', { class: 'fert-result', text: MD.labels.zygote }), msg = el('p', { class: 'fert-msg', text: MD.right.fert }), m;
    var btn = X.button(MD.buttons.go, 'btn-orange', function () { m.close(); afterFert(); }); btn.hidden = true;
    m = UI.modal(el('div', { class: 'fert' },
      el('div', { class: 'fert-top' }, el('div', { class: 'fert-box male', text: F.sperm }), el('span', { class: 'fert-plus', text: '+' }), el('div', { class: 'fert-box female', text: F.egg })),
      el('div', { class: 'fert-arrow', text: '↓' }), el('div', { class: 'fert-step', text: F.step }), arena, result, msg, btn), { wide: true, static: true });
    var Wd, Hd, M, N, t = 0;
    function place(x, y, ang, op) {                                            // the head tip (right middle of the canvas) at x, y
      cv.style.left = (x - SPERM_W - PAD) + 'px'; cv.style.top = (y - SPERM_H / 2 - PAD) + 'px'; cv.style.transform = 'rotate(' + ang.toFixed(3) + 'rad)'; cv.style.opacity = op;
    }
    function dot(el2, x, y) { el2.style.left = x + 'px'; el2.style.top = y + 'px'; }
    function measure() {
      Wd = arena.clientWidth; Hd = arena.clientHeight; var ex = egg.offsetLeft, ey = egg.offsetTop, ew = egg.offsetWidth, eh = egg.offsetHeight;
      M = [ex + MICRO[0] * ew, ey + MICRO[1] * eh]; N = [ex + NUC[0] * ew, ey + NUC[1] * eh]; dot(glow, N[0], N[1]);
    }
    function ready() { return new Promise(function (ok) { if (sImg.complete && egg.complete) ok(); else { var n = 0; [sImg, egg].forEach(function (i) { if (i.complete) n++; else i.onload = i.onerror = function () { if (++n === 2) ok(); }; }); if (n === 2) ok(); } }); }
    ready().then(function () {
      measure(); var p0 = [SPERM_W * 0.55, Hd * 0.62], c1 = [Wd * 0.42, Hd * 0.8], c2 = [M[0] - 120, M[1] - 22], p3 = [M[0], M[1] - 4];
      place(p0[0], p0[1], 0, 1); waveDraw(cv, sImg, 0, 10);
      return Lab.tween.wait(0.6).promise.then(function () {
        return Lab.tween.value(4.0, function (k) {                            // swim from the left, curving up to the top of the egg
          t = k * 4.0; var x = bez(p0[0], c1[0], c2[0], p3[0], k), y = bez(p0[1], c1[1], c2[1], p3[1], k), ang = Math.atan2(bezD(p0[1], c1[1], c2[1], p3[1], k), bezD(p0[0], c1[0], c2[0], p3[0], k));
          place(x, y, ang, 1); waveDraw(cv, sImg, t, 10);
        }, { ease: Lab.tween.ease.inOutSine }).promise;
      });
    }).then(function () {
      Lab.audio.play('pop'); var a0 = Math.atan2(18, 120);
      return Lab.tween.value(0.9, function (k) {                               // the head turns down and goes in through the micropyle; the body fades inside the shell
        t = 4.0 + k * 0.9; place(M[0], M[1] - 4 + k * 26, a0 + (1.1 - a0) * Math.min(1, k * 1.6), (1 - k).toFixed(3)); waveDraw(cv, sImg, t, 10 * (1 - k));
        male.classList.add('show'); dot(male, M[0], M[1] + 8 * k);
      }).promise;
    }).then(function () {
      cv.style.display = 'none'; glow.classList.add('show');
      return Lab.tween.value(1.3, function (k) { dot(male, M[0] + (N[0] - M[0]) * k, M[1] + 8 + (N[1] - M[1] - 8) * k); }, { ease: Lab.tween.ease.inOutSine }).promise;   // the sperm nucleus goes to the egg nucleus
    }).then(function () {
      male.classList.remove('show'); glow.classList.add('joined'); egg.classList.add('joined');                 // the two nuclei join: a soft glow, the zygote
      result.classList.add('show'); msg.classList.add('show'); L.applyFertilization(state);
      Lab.audio.play('ok'); Lab.fx.sparkles(X.scene, mid(), 0xffe066, 8); X.refresh(); btn.hidden = false;
    });
  }
  function afterFert() {                                             // back to the garden, the camera looks at the leaves (md 9)
    L.applyContinue(state); X.busy--; X.shot('leaf', 1200); tags.pair.setVisible(true);
    X.toast(MD.right.afterFert, { type: 'info', ms: 6500 }); UI.setCard('female', { pulse: true }); X.refresh();
  }

  /* ---------------- egg laying (md 10–11): the female flies under the leaf, her wings tremble, a cluster of eggs appears, she flies away ---------------- */
  async function layEggs() {
    X.busy++; UI.setCard('female', { ghost: true }); tags.pair.setVisible(false); X.touch();
    var b = female, from = b.group.position.clone(), egg = X.spot.egg, under = V(egg.x - b.tail * X.BF - 0.04, egg.y - Mo.BUTTERFLY_FEET * X.BF - 0.02, egg.z + 0.02);   // upside down under the leaf: feet on it, abdomen tip at the eggs
    X.shot('under', 1300); X.toast(MD.right.layStart, { type: 'info', ms: 5600 });
    await X.fly(b, [from, from.clone().lerp(under, 0.5).add(V(0.5, 0.4, 1.0)), under.clone().add(V(0.4, -0.15, 1.0)), under], 2.6, 'tremble');
    b.mode = 'hold'; b.hold = 1.3; await Lab.tween.to(b.group.rotation, { x: Math.PI, y: 0, z: 0 }, 0.6, { ease: 'inOutCubic' }).promise;
    await X.wait(0.8);
    X.eggs = X.Mo.eggs(); X.eggs.group.position.copy(egg); X.eggs.group.scale.setScalar(0.01); X.scene.add(X.eggs.group);
    Lab.tween.value(0.9, function (k) { b.group.rotation.z = 0.14 * Math.sin(k * 20); }, { ease: Lab.tween.ease.linear });
    await Lab.tween.to(X.eggs.group.scale, { x: 1, y: 1, z: 1 }, 1.8, { ease: 'outBack' }).promise;
    Lab.audio.play('ok'); X.tag(MD.labels.eggs, function () { return egg.clone().add(V(0, -0.5, 0.35)); }, 'part', 4200); X.toast(MD.right.laid, { type: 'ok', ms: 5600 });
    await X.wait(1.6);
    await X.fly(b, [b.group.position.clone(), b.group.position.clone().add(V(0.3, 0.3, 1.1)), X.spot.away.clone()], 2.4, 'fly');
    X.bf.splice(X.bf.indexOf(b), 1); X.dispose(b.group); tags.male.remove(); tags.female.remove(); tags.pair.remove();
    await X.fly(male, [male.group.position.clone(), male.group.position.clone().add(V(-0.6, 0.7, 1.0)), X.spot.away.clone().add(V(0.4, -0.3, 0))], 2.6, 'fly');   // the male flies away too
    X.bf.splice(X.bf.indexOf(male), 1); X.dispose(male.group);
    L.applyButterfly(state, 'layEggs'); X.busy--; X.refresh(); if (X.afterLaid) X.afterLaid();
  }
});
