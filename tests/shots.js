/* Scripted scenarios for screenshots (developer tool). Open tests/shots.html?e=exp1&s=<scenario>.
   Uses a virtual clock so the result never depends on the machine's speed. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), scenario = q.get('s') || 'start', exp = q.get('e') || 'exp1';
  if (!q.get('intro')) window.Lab.noIntro = true;          // the opening picture of Experiment 5 is skipped unless the address has &intro=1
  function flush() { return new Promise(function (r) { var c = new MessageChannel(); c.port1.onmessage = function () { r(); }; c.port2.postMessage(0); }); }
  var vt = 0;                                    // virtual time in seconds; the tickers (chicks, plant sway) get it too
  async function adv(sec) { var n = Math.ceil(sec * 30); for (var i = 0; i < n; i++) { vt += 1 / 30; Lab.tween._update(1 / 30); Lab.loop.tickAll(1 / 30, vt); await flush(); } Lab.stage.render(0); }
  function press(idx, n) { var b = document.querySelectorAll('.thermo .btn-round')[idx]; for (var i = 0; i < n; i++) { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); } }

  /* Experiment 3: cages A/B, chicks, food / water / lamp / lid, cage 2's thermostat is the 3rd and 4th round button. */
  /* LÀM LẠI twice after the scenario ?upto=… (default `def`): the first round may leave pictures that are made once and kept on purpose,
     the second round must leave exactly the same as the first (the result goes into the page title). Used for the 3D animal models of 2026-12-12. */
  async function resetTwice(list, def) {
    var upto = new URLSearchParams(location.search).get('upto') || def, cur = function () { return Lab.app.current.inst.api; };
    await adv(1.0); var a = JSON.stringify(Lab.app.snapshot());
    await list[upto](cur()); Lab.app.reset(); await adv(1.0); var b = JSON.stringify(Lab.app.snapshot());
    await list[upto](cur()); Lab.app.reset(); await adv(1.0); var c = JSON.stringify(Lab.app.snapshot());
    document.title = (b === c ? 'RESET OK ' : 'RESET DIFF ') + a + ' | ' + b + ' | ' + c;
  }
  var S3 = {
    start: async function () { },
    cages: async function (api) { api.drop('cage1', 'bench'); api.drop('cage2', 'bench'); await adv(3); },
    setup: async function (api) { await S3.cages(api); api.drop('chickA', 'cage1'); api.drop('chickB', 'cage2'); await adv(2.5); },
    /* a close look at chick B and at the lit lamp of cage 1 (looks only) */
    closeB: async function (api) { await S3.setup(api); await adv(2); var p = api.chicks.B.group.getWorldPosition(new THREE.Vector3()); Lab.stage.shot({ tx: p.x, ty: p.y + 0.5, tz: p.z, dist: 3.2, yaw: 0.5, pitch: 0.18 }); await adv(0.3); },
    /* chick B held in one pose (looks only); URL: pose=name:value,name:value (the pose numbers of js/models/chick.js), yaw */
    chickPose: async function (api) {
      await S3.setup(api); await adv(1); var c = api.chicks.B, up = c.update, P = {};
      (new URLSearchParams(location.search).get('pose') || '').split(',').filter(Boolean).forEach(function (e) { var k = e.split(':'); P[k[0]] = +k[1]; });
      c.update = function (dt, t) { Object.assign(c.pose, P); up(dt, t); };
      await adv(1.5); var p = c.group.getWorldPosition(new THREE.Vector3());
      Lab.stage.shot({ tx: p.x, ty: p.y + 0.5, tz: p.z, dist: 3, yaw: +(new URLSearchParams(location.search).get('yaw') || 0.9), pitch: 0.15 }); await adv(0.3);
    },
    closeA: async function (api) { await S3.setup(api); await adv(2); var p = api.chicks.A.group.getWorldPosition(new THREE.Vector3()); Lab.stage.shot({ tx: p.x + 0.3, ty: p.y + 0.8, tz: p.z, dist: 5.5, yaw: -0.2, pitch: 0.25 }); await adv(0.3); },
    run: async function (api, o) {
      await S3.setup(api);
      for (var i = 0; i < (o.tools || []).length; i++) { api.drop(o.tools[i], 'cage2'); await adv(2.4); }
      if (o.temp != null) { var cur = api.state().cage2.temperature; if (o.temp > cur) press(3, o.temp - cur); else press(2, cur - o.temp); }
      api.start(); await adv(o.until || 7 * 2.2 + 6);
    },
    ready: function (api) { return S3.run(api, { tools: ['food', 'water', 'lamp'], temp: 33, until: 0.1 }); },
    healthy: function (api) { return S3.run(api, { tools: ['food', 'water', 'lamp'], temp: 33 }); },
    cold: function (api) { return S3.run(api, { tools: ['food', 'water', 'lamp'], temp: 10 }); },
    hot: function (api) { return S3.run(api, { tools: ['food', 'water', 'lamp'], temp: 45 }); },
    oxygen: function (api) { return S3.run(api, { tools: ['food', 'water', 'lamp', 'lid'], temp: 33 }); },
    food: function (api) { return S3.run(api, { tools: ['water', 'lamp'], temp: 33 }); },
    water: function (api) { return S3.run(api, { tools: ['food', 'lamp'], temp: 33 }); },
    dark: function (api) { return S3.run(api, { tools: ['food', 'water'], temp: 33 }); },
    dead: function (api) { return S3.run(api, { tools: ['lid'], temp: 33 }); },
    default37: function (api) { return S3.run(api, { tools: ['food', 'water', 'lamp'] }); },
    resetCheck: function () { return resetTwice(S3, 'healthy'); }
  };

  /* Experiment 2: the plant, the gases (dragged with real pointer events), water and minerals. */
  function ev(t, x, y, tg, id) { (tg || document).dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: x, clientY: y, pointerId: id || 7, button: 0, pointerType: 'mouse' })); }
  function mols(type) { var out = []; Lab.stage.scene.traverse(function (o) { if (o.userData && o.userData.type === type && o.parent === Lab.stage.scene) { var p = Lab.stage.project(o.getWorldPosition(new THREE.Vector3())); out.push({ x: p.x, y: p.y }); } }); return out; }
  async function dragMol(from, to) { ev('pointerdown', from.x, from.y, Lab.stage.canvas); ev('pointermove', from.x + 15, from.y + 5); await adv(0.1); ev('pointermove', to.x, to.y); await adv(0.1); ev('pointerup', to.x, to.y); await adv(0.2); }
  async function dragCard(id, to) { var c = document.querySelector('.card[data-id="' + id + '"]'), r = c.getBoundingClientRect(), s = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    ev('pointerdown', s.x, s.y, c, 9); ev('pointermove', s.x + 20, s.y + 20, null, 9); await adv(0.1); ev('pointermove', to.x, to.y, null, 9); await adv(0.1); ev('pointerup', to.x, to.y, null, 9); await adv(0.2); }
  function click(sel) { document.querySelector(sel).click(); }
  /* press at (x,y) and drag 10 steps of (sx,sy) px, like a student turning a specimen (Lab.turntable) */
  async function turnDrag(x, y, sx, sy) {
    var cv = Lab.stage.canvas, o = { bubbles: true, pointerId: 3, button: 0, pointerType: 'mouse', isPrimary: true };
    function pe(t, px, py, tg) { (tg || document).dispatchEvent(new PointerEvent(t, Object.assign({ clientX: px, clientY: py }, o))); }
    pe('pointerdown', x, y, cv); for (var i = 1; i <= 10; i++) { pe('pointermove', x + sx * i, y + sy * i); await adv(0.02); } pe('pointerup', x + sx * 10, y + sy * 10); await adv(0.6);
  }
  var S2 = {
    start: async function () { },
    placed: async function (api) { api.drop('pot', 'bench'); await adv(3.2); },
    resp: async function (api) { await S2.placed(api); click('.topic-btn[data-topic=air]'); await adv(1.5); click('.sub-btn[data-sub=resp]'); await adv(1.8); },
    photo: async function (api) { await S2.placed(api); click('.topic-btn[data-topic=air]'); await adv(1.5); click('.sub-btn[data-sub=photo]'); await adv(1.8); },
    root: async function (api) { await S2.placed(api); click('.topic-btn[data-topic=water]'); await adv(1.8); click('.sub-btn[data-sub=water]'); await adv(0.6); },
    lens: async function (api) { await S2.placed(api); api.drop('magnifier', 'leaf'); await adv(1.2); },
    finale: async function (api) {
      var X = api.X, st = api.state();
      function inLeaf(m) { return X.gas.region(m.x, m.y) === 'leaf'; }
      function env() { return { x: Lab.stage.insets.l + 40, y: Lab.stage.insets.t + 230 }; }
      function leafPt() { var r = Lab.stage.rectOf(X.plant.foliageBox(), 0); return { x: r.x + r.w / 2, y: r.y + r.h * 0.4 }; }
      function soilPt() { var r = Lab.stage.rectOf(X.plant.soilBox(), 0); return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }
      await S2.placed(api); click('.topic-btn[data-topic=air]'); await adv(1.5);
      click('.sub-btn[data-sub=resp]'); await adv(1.6);
      await dragMol(mols('o2').filter(function (m) { return !inLeaf(m); })[0], leafPt()); await adv(2.2);
      await dragMol(mols('co2').filter(inLeaf)[0], env()); await adv(4.5);
      click('.sub-btn[data-sub=photo]'); await adv(1.6);
      await dragMol(mols('co2').filter(function (m) { return !inLeaf(m); })[0], leafPt()); await adv(2.2);
      await dragMol(mols('o2').filter(inLeaf)[0], env()); await adv(9);
      click('.topic-btn[data-topic=water]'); await adv(1.8);
      click('.sub-btn[data-sub=water]'); await adv(0.4); await dragCard('water', soilPt()); await adv(9.5);
      click('.sub-btn[data-sub=minerals]'); await adv(0.4); await dragCard('minerals', soilPt()); await adv(17);
      document.getElementById('caption').innerHTML = ''; document.getElementById('toasts').innerHTML = '';
    },
    synth: async function (api) { await S2.finale(api); click('.synth-btn'); await adv(3); }
  };

  /* Experiment 4: the lab rat. Gases are dragged with real pointer events; food, water and the waste use the API. */
  var S4 = {
    start: async function () { },
    placed: async function (api) { api.drop('mouse', 'bench'); await adv(3); },
    ratClose: async function (api) {     /* a close look at the rat model (model check); URL: yaw, pitch, dist, xray */
      await S4.placed(api); await adv(1);
      var q = new URLSearchParams(location.search), p = api.X.rat.group.position;
      if (q.get('xray')) api.X.rat.setXray(1);
      Lab.stage.shot({ tx: p.x, ty: p.y + 0.45, tz: p.z, dist: +(q.get('dist') || 4), yaw: +(q.get('yaw') || 0.6), pitch: +(q.get('pitch') || 0.25) }, 0); await adv(0.6);
    },
    info: async function (api) { await S4.placed(api); var p = Lab.stage.project(api.X.rat.world(new THREE.Vector3(0, 0.5, 0))); ev('pointerdown', p.x, p.y, Lab.stage.canvas); ev('pointerup', p.x, p.y, Lab.stage.canvas); await adv(0.6); },
    air: async function (api) {
      await S4.placed(api); click('.topic-btn[data-topic=air]'); await adv(2.6);
      if (api.X.rat.xray !== 0) throw new Error('the rat should keep its usual appearance during gas exchange');
      var text = document.querySelector('#panel').textContent;
      if (text.includes('Khí ô-xi -> Chuột -> Khí các-bô-níc.') || text.includes('O₂ VÀO') || text.includes('CO₂ RA')) throw new Error('the gas results card should stay hidden before both gases are exchanged');
    },
    airGo: async function (api) {
      var X = api.X;
      function body() { var r = Lab.stage.rectOf(X.rat.bodyBox(), 0); return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }
      await S4.air(api);
      await dragMol(mols('o2')[0], body()); await until('the steps after O₂', function () { return !X.busy; }, 60); await adv(1);
      var text = document.querySelector('#panel').textContent;
      if (text.includes('Khí ô-xi -> Chuột -> Khí các-bô-níc.') || text.includes('O₂ VÀO') || text.includes('CO₂ RA')) throw new Error('the gas results card should stay hidden after O₂ enters and before CO₂ leaves');
      var lungSpot = Lab.stage.project(X.rat.world(new THREE.Vector3(0, 0.7, 0)));
      var lung = mols('co2').sort(function (a, b) { return Math.hypot(a.x - lungSpot.x, a.y - lungSpot.y) - Math.hypot(b.x - lungSpot.x, b.y - lungSpot.y); })[0];
      if (!lung || Math.hypot(lung.x - lungSpot.x, lung.y - lungSpot.y) > 60) throw new Error('the CO₂ molecule should appear at the lungs after O₂ enters');
      await dragMol(lung, { x: Lab.stage.insets.l + 60, y: Lab.stage.insets.t + 190 }); await until('CO₂ is out', function () { return !X.busy; }, 40); await adv(1);
      text = document.querySelector('#panel').textContent;
      if (!text.includes('O₂ VÀO ✓') || !text.includes('CO₂ RA ✓') || !text.includes('Khí ô-xi -> Chuột -> Khí các-bô-níc.')) throw new Error('the gas results card should appear after CO₂ leaves');
    },
    food: async function (api) { await S4.placed(api); click('.topic-btn[data-topic=wfw]'); await adv(1.5); api.drop('food', 'near'); await until('the mouse has eaten', function () { return !api.X.busy; }, 40); },
    water: async function (api) { await S4.food(api); api.drop('water', 'near'); await adv(3.6); },
    later: async function (api) { await S4.water(api); await adv(1.2); },
    waste: async function (api) {
      await S4.water(api); await until('waste and urine', function () { return api.state().urineOut && !api.X.busy; }, 80);
      var lines = Array.from(document.querySelectorAll('.panel-card.task-card .task-text')).map(function (p) { return p.textContent; });
      if (!lines.includes('Các chất hữu cơ trong thức ăn -> Chuột -> Các chất thải.') || !lines.includes('Nước -> Chuột -> Nước tiểu.')) throw new Error('the two updated exchange lines should appear after drinking');
      if (lines.some(function (line) { return line.indexOf('→') >= 0; })) throw new Error('the replaced exchange lines should no longer appear');
    },
    wfwGo: async function (api) { await S4.waste(api); await adv(2); },
    /* the round close look at each step of breathing (?step=inhale, airway, alveoli, exhale) */
    breath: async function (api) {
      var st = new URLSearchParams(location.search).get('step') || 'alveoli', X = api.X;
      function body() { var r = Lab.stage.rectOf(X.rat.bodyBox(), 0); return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }
      await S4.air(api); await dragMol(mols('o2')[0], body());
      if (st === 'exhale') {
        await until('the steps after O₂', function () { return !X.busy; }, 60); await adv(1); var b = Lab.stage.project(X.rat.world(new THREE.Vector3(0, 0.7, 0)));
        await dragMol({ x: b.x, y: b.y }, { x: Lab.stage.insets.l + 60, y: Lab.stage.insets.t + 190 });
      }
      await until(st, function () { return X.digest.step() === st; }, 60); await adv(1.6);
    },
    /* the round close look at each step of the digestion (?step=bite, chew, stomach, bowel, stool) */
    digest: async function (api) {
      var st = new URLSearchParams(location.search).get('step') || 'stomach';
      await S4.placed(api); click('.topic-btn[data-topic=wfw]'); await adv(1.5); api.drop('food', 'near');
      if (st !== 'bite' && st !== 'chew') { await until('the mouse has eaten', function () { return !api.X.busy; }, 40); api.drop('water', 'near'); }
      await until(st, function () { return api.X.digest.step() === st; }, 60); await adv(3.6);
      if (api.X.rat.xray !== 0) throw new Error('the mouse should keep its fur while the food is digested');
    },
    finale: async function (api) {
      await S4.airGo(api); click('.topic-btn[data-topic=wfw]'); await adv(1.5);
      api.drop('food', 'near'); await until('the mouse has eaten', function () { return !api.X.busy; }, 40); api.drop('water', 'near'); await until('all done', function () { return api.state().finished; }, 90); await adv(20);
      document.getElementById('caption').innerHTML = ''; document.getElementById('toasts').innerHTML = '';
    },
    replay: async function (api) { await S4.finale(api); click('.synth-btn'); await adv(1.5); },
    resetCheck: function () { return resetTwice(S4, 'food'); }
  };

  /* Experiment 5: the tomato flower. Tools use the API, the dots and buttons are clicked, the pollen tube and the male cell are dragged with pointer events. */
  function dots5() { return Array.from(document.querySelectorAll('.tag3d.hot')); }
  function tipAt(X, last) {
    var gs = X.scene.children.filter(function (o) { return o.children && o.children.some(function (c) { return c.userData && c.userData.tip; }); });
    var g = last ? gs[gs.length - 1] : gs[0], t = g.children.filter(function (c) { return c.userData && c.userData.tip; })[0], p = Lab.stage.project(t.getWorldPosition(new THREE.Vector3()));
    return { x: p.x, y: p.y };
  }
  var S5 = {
    introZoom: async function () { var b = document.querySelector('.flower-hotspot'); if (!b) throw new Error('no opening picture: add &intro=1'); b.click(); await new Promise(function (r) { setTimeout(r, +(q.get('ms') || 600)); }); },   /* the opening picture zooming in (with &intro=1) */
    resetCheck: function () { return resetTwice(S5, 'buzz'); },
    start: async function () { },
    placed: async function (api) { api.drop('flower', 'bench'); await adv(3); },
    lens: async function (api) { await S5.placed(api); api.drop('lens', 'flower'); await adv(1.2); },
    cut: async function (api) { await S5.lens(api); click('.panel-btn'); await adv(2.8); },
    look: async function (api) { await S5.cut(api); for (var i = 0; i < 7; i++) { dots5()[i].click(); await adv(1.4); } await adv(8); },
    ready: async function (api) { await S5.cut(api); for (var i = 0; i < 8; i++) { dots5()[i].click(); await adv(1.4); } await adv(9); },
    pollen: async function (api) { await S5.ready(api); click('.panel-btn'); await adv(2.8); },
    spin: async function (api) { await S5.placed(api); var X = api.X, c = Lab.stage.project(X.flower.world(new THREE.Vector3(0, X.Y0, 0))); await turnDrag(c.x, c.y, 16, 6); },
    turned: async function (api) {
      await S5.placed(api); var X = api.X, c = Lab.stage.project(X.flower.world(new THREE.Vector3(0, X.Y0, 0)));
      await turnDrag(c.x, c.y, 16, -4);
      function at(x, y, z) { return Lab.stage.project(X.flower.world(new THREE.Vector3(x, y, z))); }
      await dragCard('lens', at(0, X.Y0 + 0.6, 0)); await adv(1.2); click('.panel-btn'); await adv(2.8);
      for (var i = 0; i < 8; i++) { dots5()[i].click(); await adv(1.4); } await adv(9);
      click('.panel-btn'); await adv(2.8);
      await dragCard('stick', at(0.2, X.Y0 + 0.9, 0.05)); await adv(7);
      await dragCard('stick', at(0, X.Y0 + 1.46, 0)); await adv(9);
      var t = X.flower.group.userData.turn || {}; document.title = 'yaw=' + (t.yaw || 0).toFixed(2) + ' step=' + JSON.stringify(api.state().stage || api.state().step || '');
    },
    loaded: async function (api) { await S5.pollen(api); api.drop('stick', 'anther'); await adv(7); },
    info: async function (api) { await S5.placed(api); var X = api.X, p = Lab.stage.project(X.flower.world(new THREE.Vector3(0.6, X.Y0 + 0.45, 0.3))); ev('pointerdown', p.x, p.y, Lab.stage.canvas); ev('pointerup', p.x, p.y, Lab.stage.canvas); await adv(1.5); },
    buzz: async function (api) { await S5.pollen(api); api.drop('stick', 'anther'); await adv(2.2); },
    beeStigma: async function (api) { await S5.loaded(api); api.drop('stick', 'stigma'); await adv(1.6); },
    beeWrong: async function (api) { await S5.pollen(api); api.drop('stick', 'petal'); await adv(1.6); },
    fert: async function (api) { await S5.loaded(api); api.drop('stick', 'stigma'); await adv(9); await adv(8); },
    germ: async function (api) {
      await S5.fert(api); var X = api.X, p = Lab.stage.project(X.flower.world(new THREE.Vector3(0, X.Y0 + 1.6, 0)));
      ev('pointerdown', p.x, p.y, Lab.stage.canvas); ev('pointerup', p.x, p.y, Lab.stage.canvas); await adv(9);
    },
    tube: async function (api) {
      await S5.germ(api); var X = api.X, b = Lab.stage.project(X.flower.world(new THREE.Vector3(0, X.Y0 + 0.36, 0.03)));
      await dragMol(tipAt(X, false), { x: b.x, y: b.y + 30 }); await adv(9);
    },
    ovule: async function (api) {
      await S5.tube(api); var X = api.X, s = Lab.stage.project(X.flower.world(X.flower.ovulePos[5]));
      await dragMol(tipAt(X, true), { x: s.x, y: s.y }); await adv(9);
    },
    male: async function (api) {
      await S5.ovule(api); var X = api.X, c = Lab.stage.project(X.flower.world(X.flower.ovulePos[5]));
      var m = X.scene.children.filter(function (o) { return o.isMesh && o.geometry.type === 'SphereGeometry' && o.material.type === 'MeshBasicMaterial' && Math.abs(o.geometry.parameters.radius - 0.04) < 1e-6; })[0];
      var p = Lab.stage.project(m.getWorldPosition(new THREE.Vector3())); await dragMol({ x: p.x, y: p.y }, { x: c.x, y: c.y }); await adv(12);
    },
    d3: async function (api) { await S5.male(api); click('.panel-btn'); await adv(4.4); },
    d5: async function (api) { await S5.male(api); click('.panel-btn'); await adv(7.2); },
    d7: async function (api) { await S5.male(api); click('.panel-btn'); await adv(16); },
    d14: async function (api) { await S5.d7(api); click('.panel-btn'); await adv(5); },
    seeds: async function (api) {
      await S5.d14(api); var X = api.X, p = Lab.stage.project(X.scene.children.filter(function (o) { return o.userData && o.userData.pick === 'fruit'; })[0].position);
      ev('pointerdown', p.x, p.y, Lab.stage.canvas); ev('pointerup', p.x, p.y, Lab.stage.canvas); await adv(12);
    },
    d30: async function (api) { await S5.seeds(api); click('.panel-btn'); await adv(9); await adv(4); },
    finale: async function (api) {
      await S5.d30(api); var X = api.X, p = Lab.stage.project(X.scene.children.filter(function (o) { return o.userData && o.userData.pick === 'fruit'; })[0].position);
      ev('pointerdown', p.x, p.y, Lab.stage.canvas); ev('pointerup', p.x, p.y, Lab.stage.canvas); await adv(12);
      if (!q.get('cut')) { click('.panel-btn'); await adv(3); }               // ?cut=1 stops at the cut fruit and the magnifier
      document.getElementById('caption').innerHTML = ''; document.getElementById('toasts').innerHTML = '';
    }
  };

  /* Experiment 6: four pots, four samples, water, the days, the classification cards. Everything uses the API (ids as in the tray, zones place0-3 and pot0-3). */
  var S6 = {
    start: async function () { },
    pots: async function (api) { for (var i = 0; i < 4; i++) { api.drop('p' + i, 'place' + i); await adv(1.3); } await adv(1); },
    samples: async function (api) { await S6.pots(api); for (var i = 0; i < 4; i++) { api.drop('s' + i, 'pot' + i); await adv(0.6); } await adv(4); },
    lens: async function (api) { await S6.samples(api); api.drop('lens', 'pot2'); await adv(1.4); },
    water: async function (api) { await S6.samples(api); for (var i = 0; i < 4; i++) { api.drop('can', 'pot' + i); await adv(5.5); } await adv(1); },
    d4: async function (api) { await S6.water(api); click('.panel-btn'); await adv(9); },
    d14: async function (api) { await S6.water(api); click('.panel-btn'); await adv(20); },
    zoom: async function (api) { await S6.d14(api); api.X.lapse.tapPot(1); await adv(1.6); },
    /* the four plants at any growth point (model check). URL: life = 0 … 2, pot = 0 … 3 for a close look (none = the whole table) */
    lifeAt: async function (api) {
      await S6.water(api); var q = new URLSearchParams(location.search), t = +(q.get('life') || 0), pot = q.get('pot');
      api.X.pots.forEach(function (p) { if (p) { p.showSample(true); p.setLife(t); } });
      Lab.stage.shot(pot == null ? api.X.SHOTS.table : api.X.SHOTS.pot(+pot), 0); await adv(0.8);
    },
    strip: async function (api) {    /* model check: one plant (kind=0..3) at four stages side by side, like a row of the user's reference picture */
      await S6.water(api); var q = new URLSearchParams(location.search), kind = +(q.get('kind') || 0), ts = (q.get('ts') || '0,0.4,0.78,1').split(',').map(Number);
      var y = api.X.pots[0].group.position.y; api.X.pots.forEach(function (p) { if (p) p.group.visible = false; });
      ts.forEach(function (t, j) { var p = Lab.models.sproutPot(kind); p.group.position.set((j - (ts.length - 1) / 2) * 2, y, api.X.PZ); p.showSample(true); p.setLife(t); api.X.scene.add(p.group); });
      Lab.stage.shot({ cx: 0, cy: y + 1.0, cz: api.X.PZ, w: 2 * ts.length + 0.2, h: 2.4, pitch: 0.2, fov: 34 }, 0); await adv(0.8);
    },
    zoomPotato: async function (api) { await S6.d14(api); api.X.lapse.tapPot(2); await adv(1.6); },
    classify: async function (api) { await S6.d14(api); for (var i = 0; i < 4; i++) { api.drop('c' + i, 'pot' + i); await adv(0.8); } await adv(2); },
    finale: async function (api) { await S6.classify(api); click('.panel-btn'); await adv(12); document.getElementById('caption').innerHTML = ''; document.getElementById('toasts').innerHTML = ''; },
    /* only pots 1 and 4 (1 to 4 pots since 2026-11-15); pot 2 is placed but gets no sample, so it does not grow */
    two: async function (api) {
      var i, P = [0, 3, 1];
      for (i = 0; i < 3; i++) { api.drop('p' + P[i], 'place' + P[i]); await adv(1.3); }
      await adv(1); api.drop('s0', 'pot0'); await adv(0.6); api.drop('s3', 'pot3'); await adv(4);
      api.drop('can', 'pot0'); await adv(5.5); api.drop('can', 'pot3'); await adv(6.5);
    },
    two14: async function (api) { await S6.two(api); click('.panel-btn'); await adv(20); },
    twoFinale: async function (api) { await S6.two14(api); api.drop('c0', 'pot0'); await adv(0.8); api.drop('c3', 'pot3'); await adv(2.5); click('.panel-btn'); await adv(12); document.getElementById('caption').innerHTML = ''; document.getElementById('toasts').innerHTML = ''; }
  };

  /* ---- helpers for the long playthroughs (Experiments 7 and 8) ---- */
  /* wait (on the virtual clock) until `test` is true; `label` says which step timed out */
  async function until(label, test, max) {
    var t = 0;
    while (!test()) {
      if (t > (max || 90)) throw new Error('timeout: ' + label);
      await adv(1 / 30); t += 1 / 30;
    }
    await adv(0.2);
  }
  function found(id) { var hit = null; Lab.stage.scene.traverse(function (o) { if (!hit && o.userData && o.userData.pick === id && o.visible) hit = o; }); return hit; }
  function at(obj) { var p = Lab.stage.project(new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3())); return { x: p.x, y: p.y }; }
  function head(obj) { var p = Lab.stage.project(obj.getWorldPosition(new THREE.Vector3())); return { x: p.x, y: p.y }; }   // a sperm's head is at its origin (its box centre is on the long tail)
  function world(x, y, z) { var p = Lab.stage.project(new THREE.Vector3(x, y, z)); return { x: p.x, y: p.y }; }
  async function tap(pt) { ev('pointerdown', pt.x, pt.y, Lab.stage.canvas); await adv(0.05); ev('pointerup', pt.x, pt.y, Lab.stage.canvas); await adv(0.6); }
  /* a screen point where a click really lands on the object (its centre can be hidden behind another part) */
  function pickPoint(id) {
    var list = [], fallback = null;
    Lab.stage.scene.traverse(function (o) { if (o.visible && o.userData && o.userData.pick === id) list.push(o); });
    for (var n = 0; n < list.length; n++) {
      var o = list[n], pts = [new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3())];
      o.traverse(function (c) {
        var pos = c.geometry && c.geometry.attributes && c.geometry.attributes.position; if (!pos) return;
        var step = Math.max(1, Math.floor(pos.count / 12));
        for (var i = 0; i < pos.count; i += step) pts.push(c.localToWorld(new THREE.Vector3().fromBufferAttribute(pos, i)));
      });
      for (var k = 0; k < pts.length; k++) {
        var p = Lab.stage.project(pts[k]), hit = Lab.stage.pick(p.x, p.y);
        if (hit && hit.id === id) return { x: p.x, y: p.y };
        if (!fallback && k === 0) fallback = { x: p.x, y: p.y };
      }
    }
    return fallback;
  }
  async function tapPick(id) { var pt = pickPoint(id); if (!pt) throw new Error('cannot click: ' + id); await tap(pt); }
  function panelBtn() { var b = document.querySelectorAll('#panel .panel-btn:not(.locked)'); return b[b.length - 1]; }
  async function pressPanel(api, label) { var b = panelBtn(); if (!b) throw new Error('no panel button: ' + label); b.click(); await adv(0.4); }

  /* Experiment 7: the butterfly, from the two butterflies to the four sorted cards. */
  var S7 = {
    start: async function () { },
    pair: async function (api) {
      api.drop('male', 'garden'); await until('male placed', function () { return api.state().malePlaced && !api.X.busy; }, 30);
      api.drop('female', 'garden'); await until('pair on the branch', function () { return api.state().femalePlaced && !api.X.busy && Lab.sceneDrag.count() > 0; }, 40);
    },
    /* the two butterflies joined back to back on the branch (the fertilization screen is not open yet) */
    mating: async function (api) {
      await S7.pair(api);
      var m = api.X.bf[0].group, f = api.X.bf[1].group;
      await dragMol(at(m), world(f.position.x - 0.25, f.position.y, f.position.z));
      await until('back to back', function () { return api.X.bf[0].mode === 'hold'; }, 30); await adv(1.0);
    },
    mated: async function (api) {
      await S7.pair(api);
      var m = api.X.bf[0].group, f = api.X.bf[1].group;
      await dragMol(at(m), world(f.position.x - 0.25, f.position.y, f.position.z));
      await until('mating', function () { return api.state().mated; }, 30);
      await until('the fertilization button', function () { var b = document.querySelector('#modal-root .panel-btn'); return b && !b.hidden; }, 40);
      document.querySelector('#modal-root .panel-btn').click();
      await until('back in the garden', function () { return api.state().continued && !api.X.busy; }, 30);
    },
    /* LÀM LẠI after the pair is on the branch: what is left must equal a fresh start (the result goes into the page title) */
    resetCheck: async function (api) {
      await adv(1.0); var a = JSON.stringify(Lab.app.snapshot());
      await S7.mating(api); Lab.app.reset(); await adv(1.0); var b = JSON.stringify(Lab.app.snapshot());
      document.title = (a === b ? 'RESET OK ' : 'RESET DIFF ') + a + ' | ' + b;
    },
    /* the fertilization screen (2026-12-12 pictures): the sperm on its way, going in through the micropyle, the zygote */
    fertOpen: async function (api) {
      await S7.pair(api);
      var m = api.X.bf[0].group, f = api.X.bf[1].group;
      await dragMol(at(m), world(f.position.x - 0.25, f.position.y, f.position.z));
      await until('the fertilization screen', function () { return !!document.querySelector('#modal-root .fert-arena'); }, 40);
    },
    fertSwim: async function (api) { await S7.fertOpen(api); await adv(1.0); },
    fertIn: async function (api) { await S7.fertOpen(api); await adv(2.2); },
    fertNuc: async function (api) { await S7.fertOpen(api); await adv(2.9); },
    fertDone: async function (api) { await S7.fertOpen(api); await until('the fertilization button', function () { var b = document.querySelector('#modal-root .panel-btn'); return b && !b.hidden; }, 40); await adv(1.5); },
    laying: async function (api) { await S7.mated(api); api.drop('female', 'leaf'); await adv(4.5); },   // the female under the leaf, laying
    laid: async function (api) { await S7.mated(api); api.drop('female', 'leaf'); await until('eggs laid', function () { return api.state().eggLaid && !api.X.busy; }, 90); },
    eggs: async function (api) { await S7.laid(api); api.drop('lens', 'eggs'); await until('eggs under the glass', function () { return api.state().eggObserved; }, 20); },
    larva: async function (api) { await S7.eggs(api); await pressPanel(api, 'hatch'); await until('the caterpillar', function () { return api.state().larvaAppeared; }, 90); await adv(0.5); },
    /* since 2026-12-12 there is no leaf card: the caterpillar starts eating its own leaf by itself */
    eating: async function (api) { await S7.larva(api); await adv(6.5); },
    fed: async function (api) {
      await S7.larva(api);
      await until('first meal', function () { return api.state().larvaFed; }, 60);
      api.drop('ruler', 'larva'); await adv(2);
    },
    pupa: async function (api) {
      await S7.fed(api);
      await until('three moults and the pupa', function () { return api.state().pupaFormed && !api.X.busy && !api.X.growing; }, 180);
      api.drop('lens', 'pupa'); await until('pupa under the glass', function () { return api.state().pupaObserved; }, 20);
    },
    /* since 2026-12-09 there is no 3D cut: the pupa is whole and the emergence button is there */
    cut: async function (api) {
      await S7.pupa(api);
      await until('the emergence button', function () { return api.state().cutawayObserved && panelBtn(); }, 20);
    },
    /* the case has turned dark, just before it splits */
    dark: async function (api) {
      await S7.cut(api); await pressPanel(api, 'emerge'); await adv(5.0);
    },
    /* the new butterfly hangs below the empty case with its wings folded together (before it flies to the flower) */
    emerging: async function (api) {
      await S7.cut(api); await pressPanel(api, 'emerge');
      await until('the new butterfly spreads its wings', function () { var b = api.X.bf[api.X.bf.length - 1]; return b && b.mode === 'hold' && b.HEAD; }, 180); await adv(3.0);
    },
    adult: async function (api) { await S7.cut(api); await pressPanel(api, 'emerge'); await until('the new butterfly', function () { return api.state().adult && !api.X.busy; }, 180); },
    /* since 2026-11-15 the magnifier and the four dots are optional: the same story without them, ending at the flower */
    quick: async function (api) {
      await S7.laid(api); await pressPanel(api, 'hatch');
      await until('three moults and the pupa', function () { return api.state().pupaFormed && !api.X.busy && !api.X.growing; }, 240);
      await pressPanel(api, 'emerge'); await until('the new butterfly at the flower', function () { return api.state().adult && !api.X.busy; }, 180);
    },
    nectar: async function (api) {     /* the new butterfly drinking at the flower (it lands 3.4 s after it becomes an adult) */
      await S7.cut(api); await pressPanel(api, 'emerge');
      await until('the adult flies off', function () { return api.state().adult; }, 180); await adv(6.0);
    },
    finale: async function (api) {
      await S7.adult(api);
      for (var i = 0; i < 4; i++) { api.drop('c' + i, 'slot' + i); await adv(1.2); }
      await until('sorted', function () { return api.state().complete; }, 30);
      await adv(9);
      document.getElementById('caption').innerHTML = ''; document.getElementById('toasts').innerHTML = '';
    }
  };

  /* Experiment 8: the pig, from the two pigs to the eight sorted cards. */
  async function nextPhase(api, to) {
    await until('the button to phase ' + to, function () { return !api.X.busy && !(api.X.tl && api.X.tl.busy) && !!panelBtn(); }, 40);
    await pressPanel(api, 'phase ' + to);
    await until('phase ' + to, function () { return api.state().phase >= to && !api.X.busy; }, 40);
  }
  async function marks(api, tl, n) {
    for (var i = 0; i < n; i++) {
      await until('mark ' + i + ' of ' + tl, function () { return !api.X.busy && api.X.tl && !api.X.tl.busy; }, 40);
      document.querySelectorAll('#panel .tl-mark')[i].click();
      await until('arrived at mark ' + i + ' of ' + tl, (function (k) { return function () { return api.state().tl[tl][k] && !api.X.tl.busy; }; })(i), 40);
    }
  }
  var S8 = {
    start: async function () { },
    place: async function (api) {
      api.drop('male', 'table'); await until('male cat', function () { return api.state().malePlaced && !api.X.busy; }, 30);
      api.drop('female', 'table'); await until('female cat', function () { return api.state().femalePlaced && !api.X.busy; }, 30);
      await pressPanel(api, 'start'); await until('phase identify', function () { return api.state().phase === 1 && !api.X.busy; }, 30);
    },
    /* LÀM LẠI while the piglet walks (2026-12-12, the skinned pig model), twice: the first round may leave the shared pictures that are made once
       and kept (the sperm and egg photos, the piglet skin), the second round must leave exactly the same as the first (the result goes into the page title) */
    resetCheck: async function (api) {
      var upto = new URLSearchParams(location.search).get('upto') || 'growth', cur = function () { return Lab.app.current.inst.api; };
      await adv(1.0); var a = JSON.stringify(Lab.app.snapshot());
      await S8[upto](api); Lab.app.reset(); await adv(1.0); var b = JSON.stringify(Lab.app.snapshot());
      await S8[upto](cur()); Lab.app.reset(); await adv(1.0); var c = JSON.stringify(Lab.app.snapshot());
      document.title = (b === c ? 'RESET OK ' : 'RESET DIFF ') + a + ' | ' + b + ' | ' + c;
    },
    pigClose: async function (api) {     /* a close look at the two adult pigs (model check) */
      await S8.place(api); await adv(1.5);
      var q = new URLSearchParams(location.search), who = q.get('pig') || 'male', pg = null;
      Lab.stage.scene.traverse(function (o) { if (o.name === 'pig-' + who && !pg) pg = o; });
      var p = new THREE.Vector3(); pg.getWorldPosition(p);
      Lab.stage.shot({ tx: p.x, ty: p.y + 0.35, tz: p.z, dist: +(q.get('dist') || 2.6), yaw: +(q.get('yaw') || 0), pitch: +(q.get('pitch') || 0.15) }, 0); await adv(0.5);
      document.querySelectorAll('.stage-title,.fx-title,.big-title').forEach(function (e) { e.style.display = 'none'; });
    },
    identify: async function (api) {
      await S8.place(api);
      await tapPick('male'); await tapPick('female');
      await until('both named', function () { return api.state().maleIdentified && api.state().femaleIdentified && !api.X.busy; }, 30);
      await nextPhase(api, 2);
    },
    cells: async function (api) {
      await S8.identify(api);
      await until('sperm and egg are there', function () { return !!found('sperm') && !!found('egg') && !api.X.busy; }, 40);
      await tapPick('sperm'); await tapPick('egg');
      await dragMol(head(found('sperm')), world(-3.0, 2.1, 0.3)); await until('sperm in the male area', function () { return api.state().spermPlaced && !api.X.busy; }, 40);
      await dragMol(at(found('egg')), world(3.0, 2.1, 0.3)); await until('egg in the female area', function () { return api.state().eggPlaced && !api.X.busy; }, 40);
      await nextPhase(api, 3);
    },
    fert: async function (api) {
      await S8.cells(api);
      await until('the big egg', function () { return !!found('sperm') && !!found('egg') && !api.X.busy; }, 40);
      await dragMol(head(found('sperm')), at(found('egg')));
      await until('fertilized', function () { return api.state().fertilized; }, 40);
      await until('the zygote phase', function () { return api.state().phase >= 4 && !api.X.busy; }, 60);
    },
    /* 2026-12-12 picture sperm: the ten sperms around the egg, one going in through the coat, its nucleus on the way to the egg's nucleus */
    fertReady: async function (api) { await S8.cells(api); await until('the big egg', function () { return !!found('sperm') && !!found('egg') && !api.X.busy; }, 40); await adv(0.5); },
    fertGo: async function (api) { await S8.fertReady(api); await dragMol(at(found("sperm")), at(found("egg"))); await adv(1.3); },
    fertIn: async function (api) { await S8.fertReady(api); await dragMol(at(found("sperm")), at(found("egg"))); await adv(1.9); },
    fertNuc: async function (api) { await S8.fertReady(api); await dragMol(head(found('sperm')), at(found('egg'))); await adv(3.7); },
    /* since 2026-12-09 everything from the zygote to the adult runs by itself (no magnifier, no clicks): each scenario waits for its stage */
    zygote: async function (api) {
      await S8.fert(api);
      if (document.querySelector('.card[data-id="lens"]')) throw new Error('the magnifier should not be in the tray any more');
      await until('the zygote glows', function () { return api.state().phase === 4; }, 30); await adv(3);
    },
    embryo: async function (api) {
      await S8.fert(api);
      await until('embryo in weeks 4 to 5', function () { return api.state().phase === 5 && api.state().tl.embryo[4] && api.X.grow.model().t > 4.99; }, 120);
    },
    fetus: async function (api) {
      await S8.embryo(api);
      await until('fetus near birth', function () { return api.state().phase === 6 && api.state().tl.fetus[2] && !api.X.tl.busy; }, 90);
      var hasPartPick = false;
      api.X.grow.model().group.traverse(function (o) { if (o.userData.pick) hasPartPick = true; });
      if (hasPartPick) throw new Error('the fetus still exposes clickable body parts');
    },
    kitten: async function (api) {
      await S8.fetus(api);
      await until('the newborn piglet', function () { return api.state().born && !api.X.busy; }, 90);
      if (!api.X.born.kit() || !api.X.born.kit().group.visible || api.X.born.mother) throw new Error('newborn stage should show only the piglet');
    },
    growth: async function (api) {
      await S8.kitten(api);
      var piglet = api.X.born.kit();
      await until('two months old', function () { return api.state().phase === 8 && api.state().tl.growth[3] && !api.X.tl.busy; }, 120);
      if (api.X.born.kit() !== piglet || found('kitten0')) throw new Error('growth stage should show the same single piglet');
    },
    adultCat: async function (api) {
      await S8.growth(api); var pig = api.X.born.kit();
      await until('the sorting starts by itself', function () { return api.state().phase === 10 && !api.X.busy; }, 120);
      if (api.X.born.kit() !== pig) throw new Error('adult stage did not keep the same pig model');
    },
    finale: async function (api) {
      await S8.adultCat(api);
      for (var i = 0; i < 8; i++) { api.drop('c' + i, 'slot' + i); await adv(1.2); }
      await until('sorted', function () { return api.state().complete; }, 40);
      await adv(10);
      document.getElementById('caption').innerHTML = ''; document.getElementById('toasts').innerHTML = '';
    }
  };

  var S = {
    start: async function () { },
    setup: async function (api) { api.drop('potA', 'bench'); api.drop('potB', 'bench'); await adv(2); api.drop('water', 'potB'); await adv(5); },
    bins: async function (api) { await S.setup(api); api.drop('clearBin', 'potB'); await adv(6); },
    /* turn pot B on the table by dragging it, then drag the real watering-can card onto it */
    turn: async function (api) {
      api.drop('potA', 'bench'); api.drop('potB', 'bench'); await adv(2);
      var b = Lab.stage.project(api.pots.B.group.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.6, 0)));
      await turnDrag(b.x, b.y, 14, -3);
      var w = Lab.stage.project(api.pots.B.group.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 1, 0)));
      await dragCard('water', { x: w.x, y: w.y }); await adv(5);
      var t = api.pots.B.group.userData.turn || {};
      document.title = 'yaw=' + (t.yaw || 0).toFixed(2) + ' tilt=' + (t.tilt || 0).toFixed(2) + ' water=' + api.state().B.water + ' cam=' + Lab.stage.camera.position.toArray().map(function (n) { return n.toFixed(2); }).join(',');
    },
    dark: async function (api) { await S.setup(api); api.drop('blackBin', 'potB'); await adv(6); },
    lag: async function (api) { await S.setup(api); api.drop('gravel', 'potB'); await adv(1.9); },
    run: async function (api, o) {
      await S.setup(api);
      for (var i = 0; i < (o.tools || []).length; i++) { api.drop(o.tools[i], 'potB'); await adv(6); }
      if (o.temp != null) { var cur = api.state().B.temperature; if (o.temp > cur) press(1, o.temp - cur); else press(0, cur - o.temp); }
      api.start(); await adv(o.until || 17);
    },
    healthy: function (api) { return S.run(api, { temp: 33 }); },
    dry: async function (api) { api.drop('potA', 'bench'); api.drop('potB', 'bench'); await adv(2); press(1, 5); api.start(); await adv(17); },
    cold: function (api) { return S.run(api, { temp: 10 }); },
    hot: function (api) { return S.run(api, { temp: 45 }); },
    combo: function (api) { return S.run(api, { tools: ['gravel', 'clearBin'], temp: 33 }); },
    night: async function (api) { await S.setup(api); press(1, 5); api.start(); await adv(3.4); }
  };

  async function go() {
    var t0 = Date.now();
    while (!(Lab.app && Lab.app.current && Lab.app.current.inst) && Date.now() - t0 < 8000) await new Promise(function (r) { setTimeout(r, 50); });
    var api = Lab.app.current && Lab.app.current.inst && Lab.app.current.inst.api;
    var list = exp === 'exp8' ? S8 : exp === 'exp7' ? S7 : exp === 'exp6' ? S6 : exp === 'exp5' ? S5 : exp === 'exp4' ? S4 : exp === 'exp3' ? S3 : exp === 'exp2' ? S2 : S;
    try { if (list[scenario]) await list[scenario](api, {}); } catch (e) { console.error(e); document.title = 'ERROR ' + e.message; }
    if (q.get('cam')) { var cv = q.get('cam').split(',').map(Number); Lab.stage.shot({ tx: cv[0], ty: cv[1], tz: cv[2], dist: cv[3], yaw: cv[4] || 0, pitch: cv[5] || 0.2 }, 0); await adv(0.3); }   // close look: cam=tx,ty,tz,dist,yaw,pitch
    await adv(0.1);
    document.body.dataset.ready = '1';
  }
  window.shotAdv = adv;                          // for helpers that film a scene step by step
  if (!location.hash) location.hash = '#' + exp;
  window.addEventListener('load', function () { setTimeout(go, 400); });
})();
