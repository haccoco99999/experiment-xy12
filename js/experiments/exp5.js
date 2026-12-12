/* Experiment 5 – "Tìm hiểu cơ quan sinh sản của thực vật có hoa và quá trình tạo quả, hạt ở cây cà chua".
   This file: the scene, the tool tray, the side panel, placing the flower, its information table, the magnifier, the cameras and the small
   helpers. exp5-look.js (parts of the flower), exp5-pollen.js (stick and pollination), exp5-fert.js (pollen tube and fertilization) and
   exp5-fruit.js (fast forward, fruit, seeds, the end) add the rest through Lab.exp5mods and share the object `X`. */
(function (Lab) {
  'use strict';
  var T = window.THREE, U = Lab.util, UI = Lab.ui, L = Lab.logic.exp5, Mo = Lab.models;
  var CT = Lab.content.exp5, MD = CT.md, APP = CT.app;
  var POS = { x: 0, z: 0.3 }, Y0 = 1.4;
  var CARDS = ['flower', 'lens', 'stick'];
  var SHOTS = {
    table: { cx: 0, cy: 1.2, cz: 0.3, w: 6.8, h: 3.7, pitch: 0.4, fov: 34 },
    flower: { cx: 0, cy: 1.75, cz: 0.3, w: 4.4, h: 3.2, pitch: 0.55, fov: 34 },
    cut: { cx: 0, cy: 2.1, cz: 0.3, w: 3.4, h: 2.4, pitch: 0.06, fov: 34 },
    pollen: { cx: 0, cy: 2.45, cz: 0.3, w: 2.8, h: 2.0, pitch: 0.4, fov: 34 },
    fert: { cx: 0, cy: 2.35, cz: 0.3, w: 2.5, h: 1.8, pitch: 0.04, fov: 34 },
    fruit: { cx: 0, cy: 1.8, cz: 0.3, w: 4.4, h: 3.2, pitch: 0.3, fov: 34 },
    plant: { cx: 0, cy: 2.45, cz: 0.3, w: 4.2, h: 5.3, pitch: 0.12, fov: 34 },
    halves: { cx: -0.5, cy: 1.0, cz: 0.4, w: 5.6, h: 3.0, pitch: 0.12, fov: 34 },
    halvesEnd: { cx: 0.6, cy: 1.0, cz: 0.4, w: 8.4, h: 3.6, pitch: 0.12, fov: 34 }
  };

  Lab.experiments.exp5 = { id: 'exp5', number: 5, title: APP.titlePrefix + MD.title, help: APP.help, create: create };

  function create(ctx) {
    var scene = ctx.scene, env = Lab.env.build(scene), state = L.initialState();
    if (Lab.stage.renderer) Lab.stage.renderer.localClippingEnabled = true;          // the flower is cut with clipping planes
    var X = {
      T: T, U: U, UI: UI, L: L, Mo: Mo, MD: MD, APP: APP, scene: scene, env: env, state: state, POS: POS, Y0: Y0, SHOTS: SHOTS,
      flower: null, fruit: null, mode: 'table', busy: 0, seq: 0, fx: [], leaveHooks: [], lastAction: performance.now(), note: null
    };
    var hintTimer = null, timed = [];

    /* ------------------------------------------------------------------ helpers shared with the other files */
    X.esc = function (s) { return U.esc(s); };
    X.touch = function () { X.lastAction = performance.now(); CARDS.forEach(function (id) { UI.setCard(id, { pulse: false }); }); };
    X.toast = function (text, o) { if (text) UI.toast(text, o); };
    X.msgFor = function (key, r) {
      var t = (key && (MD.msg[key] || APP[key])) || '';
      return key === 'obsOrder' && r ? t.replace('{0}', MD.parts[r.want]) : t;
    };
    X.addFx = function (h) { X.fx.push(h); return h; };
    X.stopFx = function () { X.fx.forEach(function (f) { f.stop(); }); X.fx.length = 0; };
    X.tag = function (text, world, cls, ms, extra) {
      var o = { text: text, cls: cls || 'part', world: world, anchor: 'center' }; if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
      var h = Lab.labels.add(o);
      if (ms) { timed.push(h); Lab.tween.wait(ms / 1000).promise.then(function () { h.remove(); var i = timed.indexOf(h); if (i >= 0) timed.splice(i, 1); }); }
      return h;
    };
    X.dispose = function (o) { if (o.parent) o.parent.remove(o); Lab.prim.disposeTree(o); };
    X.shot = function (name, ms) { var s = typeof name === 'string' ? SHOTS[name] : name; return Lab.stage.shot(s, ms == null ? 900 : ms); };
    X.wpos = function (v) { return X.flower.world(v); };
    X.leave = function () {
      X.seq++; X.stopFx(); timed.forEach(function (h) { h.remove(); }); timed.length = 0;
      X.leaveHooks.forEach(function (fn) { fn(); });
    };
    X.go = function (mode, shotName, ms) { X.leave(); X.mode = mode; X.shot(shotName || mode, ms); X.refresh(); };
    Lab.stage.shot(SHOTS.table, 0);
    UI.fitStage();

    /* ------------------------------------------------------------------ tray */
    function thumb(fn, o) { return Lab.stage.bakeThumb(function (h) { h.add(fn()); }, o); }
    var th = {
      flower: thumb(function () { return Mo.tomatoFlower().group; }, { yaw: 0.3, pitch: 0.5 }),
      lens: thumb(function () { return Mo.magnifier(); }, { yaw: 0.3, pitch: 0.3 }),
      stick: Lab.assets.exp5.bee                                      // the bee photo (it replaces the pollen stick of the md, see exp5-pollen.js)
    };
    /* with the opening picture the flower comes onto the table by itself, so it has no card in the tray (asked 2026-12-12) */
    var opening = !!(Lab.assets.exp5 && Lab.assets.exp5.plant);
    UI.setTray(CARDS.filter(function (id) { return id !== 'flower' || !opening; }).map(function (id) { return { id: id, label: id === 'stick' ? APP.bee : MD.tray[id], thumb: th[id] }; }), { onClick: function (item) { if (item.id === 'flower' && !state.placed) return; } });

    /* ------------------------------------------------------------------ side panel */
    var el = U.el;
    function button(text, cls, fn, off) {
      return el('button', { class: 'btn ' + (cls || 'btn-orange') + ' panel-btn', text: text, attrs: off ? { disabled: 'disabled' } : {}, on: { click: function () { X.touch(); fn(); } } });
    }
    X.button = button;
    function partsCard() {
      var next = L.nextObs(state);
      return el('div', { class: 'panel-card' }, el('div', { class: 'obs-head', text: APP.partsTitle }), el('div', { class: 'marks' }, L.OBS.map(function (p) {
        var st = state.observed[p] ? 'done' : p === next ? 'active' : 'locked';
        return el('span', { class: 'mark-chip ' + st, text: MD.parts[p] + (st === 'done' ? ' ✓' : '') });
      })));
    }
    function timeCard() {
      var ds = L.dayStates(state);
      return el('div', { class: 'panel-card' }, el('div', { class: 'obs-head', text: APP.timeTitle }), el('div', { class: 'timeline' }, MD.days.map(function (d, i) {
        return el('div', { class: 'tl-item ' + ds[i] }, el('span', { class: 'tl-dot' }), el('span', { class: 'tl-text', text: d }));
      })));
    }
    /* the photo of a real tomato flower (the user's picture), shown beside the 3D flower until the cut opens, and in the information table */
    function photo(cls) { return el('img', { class: cls, attrs: { src: Lab.assets.exp5.flower, alt: APP.realPhoto, draggable: 'false' } }); }
    function photoCard() { return el('div', { class: 'panel-card photo-card' }, photo('real-photo'), el('p', { class: 'photo-cap', text: APP.realPhoto })); }
    function renderPanel() {
      var stack = el('div', { class: 'panel-stack' }), key = L.promptKey(state);
      if (state.finished && X.finale && X.finaleShown) X.finale.render(stack);
      else if (state.finished) {                                             // the cut fruit and the magnifier first; the results when the student is ready
        stack.appendChild(el('div', { class: 'panel-card task-card' }, el('p', { class: 'task-text', text: MD.right.manySeeds }), X.busy ? null : button(APP.seeResults, 'btn-orange', function () { X.finale.begin(); })));
      } else {
        if (!state.placed) stack.appendChild(el('div', { class: 'panel-card task-card' }, el('p', { class: 'task-text', text: opening ? APP.introHint : APP.dragFlower })));
        else if (!state.cut) {
          var canOpen = L.canOpenStructure(state);
          stack.appendChild(el('div', { class: 'panel-card task-card' }, el('p', { class: 'task-text', text: canOpen ? APP.lensHint : APP.dragLens }),
            canOpen ? button(MD.buttons.structure, 'btn-orange', function () { X.look.open(); }, !!X.busy) : null));
          stack.appendChild(photoCard());
        } else {
          if (state.obsDone && !state.pollStarted) stack.appendChild(el('div', { class: 'panel-card task-card' }, el('p', { class: 'task-text', text: APP.obsDone }), button(MD.buttons.pollinate, 'btn-orange', function () { X.pollen.start(); }, !!X.busy)));
          else if (!state.obsDone) stack.appendChild(el('div', { class: 'panel-card task-card' }, el('p', { class: 'task-text', text: APP.tapDots })));
          if (!state.obsDone || !state.pollStarted) stack.appendChild(partsCard());
        }
        if (state.pollStarted && key && !X.busy) stack.appendChild(el('div', { class: 'panel-card task-card' }, el('p', { class: 'task-text', text: MD.prompt[key] || APP[key] })));
        if (state.fertilized && state.lapse === 'idle' && !X.busy) stack.appendChild(el('div', { class: 'panel-card task-card' }, button(MD.buttons.lapse, 'btn-orange', function () { X.fruit.start(); })));
        if (state.lapse !== 'idle') stack.appendChild(timeCard());
        if (L.canContinue(state) && !X.busy) stack.appendChild(el('div', { class: 'panel-card task-card' }, X.note ? el('p', { class: 'task-text', text: X.note }) : null, button(APP.keepGoing, 'btn-orange', function () { X.fruit.next(); })));
        else if (X.note && state.lapse !== 'idle') stack.appendChild(el('div', { class: 'panel-card task-card' }, el('p', { class: 'task-text', text: X.note })));
      }
      UI.setPanel(stack);
    }
    X.refresh = function () {
      UI.setProgress(MD.steps, L.stepStates(state));
      UI.setCard('flower', { ghost: state.placed });
      UI.setCard('lens', { ghost: Lab.lens.active() });
      var c = UI.card('stick');                                    // the bee card shows up only once pollination has started
      if (c) { c.style.display = state.pollStarted ? '' : 'none'; c.classList.toggle('is-loaded', state.hasPollen); c.classList.toggle('is-ghost', state.pollinated); var lb = c.querySelector('.card-label'); if (lb) lb.textContent = state.hasPollen ? APP.loaded : APP.bee; }
      renderPanel(); Lab.loop.wake();
    };

    /* ------------------------------------------------------------------ drop areas for the tools from the tray */
    var benchBox = new T.Box3(new T.Vector3(-4.3, 0, -2.0), new T.Vector3(4.3, 0.05, 2.35));
    var ZONES = [['bench', 0, 0], ['flower', 2, 6], ['petal', 3, 0], ['ovary', 6, 6], ['style', 7, 10], ['anther', 9, 6], ['stigma', 10, 8]];
    ZONES.forEach(function (z) {
      Lab.drag.addZone({
        id: z[0], label: z[0] === 'bench' ? 'BÀN QUAN SÁT' : '', pad: z[2], priority: z[1],
        rect: function () { return z[0] === 'bench' ? Lab.stage.rectOf(benchBox, 0) : X.flower && X.flower.group.visible && X.mode !== 'fruit' && X.mode !== 'halves' ? Lab.stage.rectOf(X.flower.box(z[0]), 0) : null; },
        accepts: function (item) { return L.decideTool(state, item.id, z[0]).ok; }
      });
    });
    Lab.drag.setHandler({ onStart: X.touch, onDrop: function (item, hits, pt) { X.touch(); return handleDrop(item.id, hits[0] || null, pt); } });

    function handleDrop(tool, zoneId, pt) {
      if (X.busy) return { ok: false, message: APP.busy };
      var r = L.decideTool(state, tool, zoneId);
      if (!r.ok) {
        var beeMsg = tool === 'stick' && { collectWrong: APP.beeToAnther, pollenWrong: APP.beeToStigma }[r.msg];
        if (beeMsg && X.pollen) { X.pollen.spill(r.fall, zoneId); return { ok: false, message: beeMsg }; }     // the bee hovers there, then flies off
        return { ok: false, message: X.msgFor(r.msg, r) };
      }
      L.applyTool(state, r.action);
      Lab.audio.play('pop');
      if (r.action === 'place') placeFlower(false);
      else if (r.action === 'lens') showLens();
      else if (r.action === 'collect') X.pollen.collect();
      else if (r.action === 'pollinate') X.pollen.pollinate();
      X.refresh();
      return { ok: true };
    }
    X.handleDrop = handleDrop;

    /* ------------------------------------------------------------------ placing the flower (md section 6) */
    /* direct: the flower grows in its place (after the click on the opening picture); otherwise it drops onto the table */
    function placeFlower(direct) {
      var fl = X.flower = Mo.tomatoFlower();
      fl.group.position.set(POS.x, direct ? 0 : 4.6, POS.z); if (direct) fl.group.scale.setScalar(0.4); fl.group.userData.pick = 'flower'; scene.add(fl.group);
      X.busy++;
      (direct ? Lab.tween.to(fl.group.scale, { x: 1, y: 1, z: 1 }, 0.5, { ease: 'outCubic' }) : Lab.tween.to(fl.group.position, { y: 0 }, 0.9, { ease: 'outBounce' })).promise.then(function () {
        X.busy--; X.mode = 'flower'; X.shot('flower', 900);
        Lab.fx.ringPulse(scene, new T.Vector3(POS.x, 0, POS.z), 0x4caf50, 2.2); Lab.fx.sparkles(scene, new T.Vector3(POS.x, Y0 + 0.8, POS.z), 0xffe066, 10);
        Lab.audio.play('ok'); X.toast(APP.placed, { type: 'ok', ms: 5200 }); X.refresh();
      });
    }

    /* ------------------------------------------------------------------ information table (md section 7) and the magnifier (section 8) */
    function showInfo() {
      var t = MD.info;
      var html = '<table class="info-table"><thead><tr>' + t.head.map(function (h) { return '<th>' + X.esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        t.rows.map(function (r) { return '<tr><th>' + X.esc(r[0]) + '</th><td>' + X.esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table>';
      var m = UI.modal(el('div', {}, photo('real-photo info-photo'), el('div', { html: html }), el('div', { class: 'confirm-actions', style: { marginTop: '18px' } },
        el('button', { class: 'btn', text: t.close, attrs: { 'data-autofocus': '1', 'aria-label': 'Đóng' }, on: { click: function () { m.close(); } } }))), { wide: false });
    }
    function showLens() {
      var fl = X.flower;
      Lab.lens.show({ world: function () { return fl.world(new T.Vector3(0, Y0 + 0.75, 0)); }, radius: 125, viewSize: 1.7, distance: 3.2, onClose: function () { X.refresh(); } });
      X.toast(APP.lensOn, { type: 'info', ms: 5000 });
    }
    Lab.stage.onPick(function (hit) {
      if (!state.placed || X.busy) return; X.touch();
      if (hit.id === 'pollen') X.fert.tapPollen(true);
      else if (hit.id === 'ovule') X.look.tapOvule(hit.object);
      else if (hit.id === 'fruit') X.fruit.tapFruit();
      else if (hit.id === 'flower') {
        if (state.pollinated && !state.germinated) X.fert.tapPollen(false);         // a click anywhere else on the flower
        else if (X.mode === 'flower' || X.mode === 'cut') showInfo();
      }
    });

    /* ------------------------------------------------------------------ the other files add their parts */
    (Lab.exp5mods || []).forEach(function (m) { m(X); });

    Lab.loop.add(function (dt, time) { if (X.flower && X.flower.update) X.flower.update(dt, time); }, { ambient: true });
    hintTimer = setInterval(function () {
      if (X.busy || performance.now() - X.lastAction < 10000 || state.finished) return;
      if (!state.placed) UI.setCard('flower', { pulse: true });
      else if (!state.lens && !state.cut) UI.setCard('lens', { pulse: true });
    }, 1000);

    /* ------------------------------------------------------------------ the opening picture (asked 2026-12-12, before the md steps)
       The user's drawing of a flowering tomato plant (cut out of its paper) stands in a small clay pot in the middle of the lab table,
       where the flower will be placed. The tray and the panel wait. A clear button over the flowers glows softly; clicking it zooms smoothly
       into the flowers (1.2 s, css .exp-intro.zoom), then the plant fades and the 3D flower is already on the table: no dragging. The button's place is set
       in css/app.css (.flower-hotspot: left, top, width, height in % of the picture), so it can be moved if it does not sit on the flowers. */
    function intro() {
      var lab = document.getElementById('lab');
      var spot = el('button', { class: 'flower-hotspot', attrs: { type: 'button', 'aria-label': APP.introSpot, title: APP.introSpot } });
      /* the pot is two drawings: the back (rim top and soil) behind the plant, the front (lip and body) in front of it, so the stem comes out of the soil */
      var potBack = el('div', { class: 'intro-pot back', html: '<svg viewBox="0 0 120 100" aria-hidden="true"><defs>' +
        '<linearGradient id="ipRim" x1="0" x2="1"><stop offset="0" stop-color="#b7653a"/><stop offset=".45" stop-color="#eeb084"/><stop offset="1" stop-color="#b05d33"/></linearGradient>' +
        '<radialGradient id="ipSoil" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#6b4a32"/><stop offset=".7" stop-color="#4a3122"/><stop offset="1" stop-color="#2c1d13"/></radialGradient></defs>' +
        '<ellipse cx="60" cy="14" rx="57" ry="11.5" fill="url(#ipRim)"/><ellipse cx="60" cy="15" rx="48" ry="8.2" fill="url(#ipSoil)"/>' +
        '<g fill="#8a6a4d" opacity=".7"><circle cx="38" cy="14" r="1.1"/><circle cx="51" cy="18" r=".9"/><circle cx="74" cy="13" r="1"/><circle cx="83" cy="17" r="1.2"/><circle cx="64" cy="19.5" r=".8"/><circle cx="29" cy="17" r=".8"/></g></svg>' });
      var potFront = el('div', { class: 'intro-pot front', html: '<svg viewBox="0 0 120 100" aria-hidden="true"><defs>' +
        '<linearGradient id="ipBody" x1="0" x2="1"><stop offset="0" stop-color="#7c391c"/><stop offset=".22" stop-color="#b8653a"/><stop offset=".42" stop-color="#e09468"/><stop offset=".52" stop-color="#d9895b"/><stop offset=".8" stop-color="#a9552f"/><stop offset="1" stop-color="#6e3118"/></linearGradient>' +
        '<linearGradient id="ipLip" x1="0" x2="1"><stop offset="0" stop-color="#8e4423"/><stop offset=".4" stop-color="#e7a175"/><stop offset=".55" stop-color="#dc9265"/><stop offset="1" stop-color="#7e3a1c"/></linearGradient>' +
        '<linearGradient id="ipShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1a0a" stop-opacity=".35"/><stop offset=".25" stop-color="#3a1a0a" stop-opacity="0"/></linearGradient></defs>' +
        '<path d="M10 22 L22 93 Q60 101 98 93 L110 22 Z" fill="url(#ipBody)"/><path d="M10 22 L22 93 Q60 101 98 93 L110 22 Z" fill="url(#ipShade)"/>' +
        '<path d="M13.5 40 Q60 48 106.5 40" fill="none" stroke="#6e3118" stroke-opacity=".28" stroke-width="1.4"/>' +
        '<path d="M3 14 A57 11.5 0 0 0 117 14 L117 23 A57 11.5 0 0 1 3 23 Z" fill="url(#ipLip)"/>' +
        '<path d="M3 14 A57 11.5 0 0 0 117 14" fill="none" stroke="#f6c9a6" stroke-opacity=".8" stroke-width="1"/>' +
        '<path d="M40 30 Q38 60 44 86" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="5" stroke-linecap="round"/></svg>' });
      var zoom = el('div', { class: 'intro-zoom' }, potBack,
        el('div', { class: 'intro-plantbox' }, el('img', { class: 'intro-plant', src: Lab.assets.exp5.plant, alt: APP.introAlt, attrs: { draggable: 'false' } }), spot), potFront);
      var stand = el('div', { class: 'intro-stand' }, el('div', { class: 'intro-shadow' }), zoom);
      var hint = el('p', { class: 'intro-hint', text: APP.introHint }), box = el('div', { class: 'exp-intro' }, stand, hint);
      var raf = 0, timer = 0;
      function place() {                                         // the pot stands on the front half of the table, in the middle
        var p = Lab.stage.project(new T.Vector3(POS.x, 0, POS.z + 1.2));
        if (isFinite(p.x) && isFinite(p.y) && p.y > 0) {
          var h = Math.round(Math.max(220, Math.min(p.y - 150, window.innerWidth * 0.42)));   // the whole plant fits under the progress bar
          stand.style.left = p.x + 'px'; stand.style.top = p.y + 'px'; stand.style.height = h + 'px';
        }
      }
      /* placed again every frame while the picture shows: the camera may still be moving in, or the stage may not have its size yet */
      function follow() { place(); raf = requestAnimationFrame(follow); }
      spot.addEventListener('click', function () {
        if (box.classList.contains('zoom')) return;
        cancelAnimationFrame(raf);                               // hold the plant still while it zooms
        X.touch(); Lab.audio.play('click'); box.classList.add('zoom');
        timer = setTimeout(function () {
          box.classList.add('gone'); lab.classList.remove('intro-on');
          L.applyTool(state, 'place'); placeFlower(true); X.refresh();
          timer = setTimeout(function () { box.remove(); }, 450);
        }, 1250);
      });
      place(); follow();
      lab.classList.add('intro-on'); document.getElementById('hud').appendChild(box);
      return { remove: function () { cancelAnimationFrame(raf); clearTimeout(timer); lab.classList.remove('intro-on'); box.remove(); } };
    }
    if (!Lab.noIntro && opening) X.intro = intro();

    X.refresh(); Lab.loop.wake();
    return {
      dispose: function () { clearInterval(hintTimer); Lab.stage.onPick(null); X.stopFx(); Lab.stage.afterRender = null; if (X.veil) X.veil.remove(); if (X.intro) X.intro.remove(); },
      api: { state: function () { return state; }, X: X, drop: handleDrop, busy: function () { return X.busy; } }
    };
  }
})(window.Lab);
