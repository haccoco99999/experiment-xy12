/* Lab.turntable – turn a specimen standing on the lab table (the tomato flower, a pot, a cage…) by dragging it.
   The table, the garden backdrop, the camera and every panel stay where they are: only the specimen turns, about
   its own foot, like a model on a turntable.
   • Left button, finger or pen: press ON the specimen and drag. Right button: drag anywhere, it turns the specimen
     nearest to the pointer. Left/right turns it all the way round (360°, no limit); up/down tips it a little toward
     or away from you (at most 20°) so the top and the inside can be seen.
   • A specimen is an object put straight into the scene whose foot is on the table top (y = 0 within 0.3) and that
     is not marked userData.noTurn (the table is). Nothing else is ever turned.
   • Its round contact shadow (prim.blobShadow) stays flat on the table under its foot; the real shadow follows the
     object as it should.
   • It never takes a press from anything else: it starts only after the pointer moved more than 8 px (the limit the
     click handlers use, so a click stays a click), never while a 3D object (Lab.sceneDrag) or a tool card (Lab.drag)
     is being dragged, and never while a dialog is open. Points that experiments use (lens spots, anther, stigma,
     drop areas, labels) are read from the object's own transform every time, so they turn with it.
   • "Đặt lại góc nhìn": a small button under the last specimen turned, or a double-click on the specimen, turns it
     back to the front. A new experiment and LÀM LẠI THÍ NGHIỆM start with nothing turned. */
(function (Lab) {
  'use strict';
  var T = window.THREE, S = Lab.stage;
  var TILT_MAX = 20 * Math.PI / 180, K_YAW = 0.012, K_TILT = 0.005, MOVE = 8;
  var press = null, vel = 0, raf = 0, btn = null, canvas = null, last = null;
  var qFlat = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)), qTmp = new T.Quaternion(), box = new T.Box3(), v = new T.Vector3();

  function modalOpen() { return !!document.querySelector('#modal-root .modal-back'); }
  function busyElsewhere() { return (Lab.sceneDrag && Lab.sceneDrag.isDragging()) || (Lab.drag && Lab.drag.isDragging()) || modalOpen(); }

  /* the object directly in the scene that holds o, if it is a specimen standing on the table */
  function specimenOf(o) {
    while (o && o.parent && o.parent !== S.scene) o = o.parent;
    return o && o.parent === S.scene && isSpecimen(o) ? o : null;
  }
  function isSpecimen(o) {
    if (!o.visible || o.userData.noTurn || o.isLight || o.isCamera || o.isSprite || o.isPoints || o.isLine) return false;
    if (Math.abs(o.position.y) > 0.3) return false;                    // only things standing on the table
    box.setFromObject(o); if (box.isEmpty()) return false;
    box.getSize(v); return Math.max(v.x, v.y, v.z) > 0.4;              // not a speck of dust or a particle
  }
  function hitSpecimen(x, y) {
    var hits = S.rayAt(x, y).intersectObjects(S.scene.children, true);
    for (var i = 0; i < hits.length; i++) {
      var o = hits[i].object, vis = true;
      for (var p = o; p; p = p.parent) if (!p.visible) { vis = false; break; }
      if (!vis || o.userData.noPick) continue;
      return specimenOf(o);                                            // the first thing under the pointer, or nothing (the table)
    }
    return null;
  }
  function nearestSpecimen(x, y) {
    var best = null, bd = 1e9;
    S.scene.children.forEach(function (o) {
      if (!isSpecimen(o)) return;
      var p = S.project(o.getWorldPosition(v)); if (p.behind) return;
      var d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = o; }
    });
    return best;
  }

  function turnOf(o) { return o.userData.turn || (o.userData.turn = { yaw: 0, tilt: 0 }); }
  function turned(o) { var t = o && o.userData.turn; return !!t && (Math.abs(t.yaw) > 0.002 || Math.abs(t.tilt) > 0.002); }
  /* turn by dYaw / dTilt (radians), on top of whatever the experiment set */
  function turnBy(o, dYaw, dTilt) {
    var t = turnOf(o), tilt = Math.max(-TILT_MAX, Math.min(TILT_MAX, t.tilt + dTilt)); dTilt = tilt - t.tilt;
    t.yaw += dYaw; t.tilt = tilt;
    o.rotation.y += dYaw; o.rotation.x += dTilt;
    keepShadowsFlat(o); last = o; S._labelsDirty = true; Lab.loop.wake();
  }
  function keepShadowsFlat(o) {
    var blob = Lab.mat.tex.blob();
    o.updateMatrixWorld(true);
    o.traverse(function (m) {
      if (!m.isMesh || !m.material || m.material.map !== blob || !m.parent) return;
      m.parent.getWorldQuaternion(qTmp); m.quaternion.copy(qTmp.invert().multiply(qFlat));
    });
  }

  function onDown(e) {
    if (!S.scene || press || !e.isPrimary || busyElsewhere()) return;
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
    var o = hitSpecimen(e.clientX, e.clientY);
    if (!o && e.pointerType === 'mouse' && e.button === 2) o = nearestSpecimen(e.clientX, e.clientY);
    if (!o) return;
    stopGlide();
    press = { id: e.pointerId, o: o, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), active: false };
  }
  function onMove(e) {
    if (!press || e.pointerId !== press.id) return;
    if (!press.active && busyElsewhere()) { press = null; return; }   // something else took this press
    if (!press.active) {
      if (Math.abs(e.clientX - press.x0) <= MOVE && Math.abs(e.clientY - press.y0) <= MOVE) return;
      press.active = true; press.x = e.clientX; press.y = e.clientY;
      document.body.classList.add('is-turning');
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events have no capture */ }
    }
    var dx = e.clientX - press.x, dy = e.clientY - press.y, now = performance.now(), dt = Math.max(1, now - press.t);
    press.x = e.clientX; press.y = e.clientY; press.t = now;
    turnBy(press.o, dx * K_YAW, dy * K_TILT);
    vel = 0.6 * vel + 0.4 * (dx * K_YAW / dt);                         // radians per ms, for the glide
  }
  function onUp(e) {
    if (!press || e.pointerId !== press.id) return;
    var p = press; press = null;
    if (!p.active) return;
    document.body.classList.remove('is-turning');
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (performance.now() - p.t < 80) glide(p.o);                    // let go while moving: it spins on and slows down
  }
  function glide(o) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var t0 = performance.now();
    function step(now) {
      var dt = Math.min(50, now - t0); t0 = now;
      if (!o.parent) { raf = 0; return; }
      turnBy(o, vel * dt, 0); vel *= Math.pow(0.993, dt);
      raf = Math.abs(vel) > 0.00002 ? requestAnimationFrame(step) : 0;
    }
    raf = requestAnimationFrame(step);
  }
  function stopGlide() { if (raf) cancelAnimationFrame(raf); raf = 0; vel = 0; }

  /* back to the front, the shortest way round */
  function resetTurn(o, ms) {
    if (!o || !turned(o)) return;
    stopGlide();
    var t = turnOf(o), full = Math.PI * 2, y = ((t.yaw % full) + full) % full; if (y > Math.PI) y -= full;
    o.rotation.y += y - t.yaw; t.yaw = y;                              // drop whole turns (they look the same)
    var y0 = y, x0 = t.tilt, doneY = 0, doneX = 0;
    Lab.tween.value((ms || 600) / 1000, function (k) {
      var ny = y0 * k, nx = x0 * k; turnBy(o, -(ny - doneY), -(nx - doneX)); doneY = ny; doneX = nx;
    }, { ease: Lab.tween.ease.inOutCubic });
  }

  function onDblClick(e) {
    if (busyElsewhere()) return;
    var o = hitSpecimen(e.clientX, e.clientY);
    if (o && turned(o)) resetTurn(o, 600);
  }

  Lab.turntable = {
    attach: function (cv) {
      canvas = cv;
      cv.addEventListener('pointerdown', onDown);
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
      document.addEventListener('pointercancel', function (e) { if (press && e.pointerId === press.id) { press = null; document.body.classList.remove('is-turning'); } });
      cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });   // the right button turns, it does not open a menu
      cv.addEventListener('dblclick', onDblClick);
      btn = document.createElement('button');
      btn.className = 'turn-reset'; btn.type = 'button'; btn.hidden = true; btn.textContent = '↺ Đặt lại góc nhìn';
      btn.title = 'Đưa mẫu vật về hướng chính diện (hoặc nhấp đúp vào mẫu vật)';
      btn.addEventListener('click', function () { resetTurn(last, 600); });
      document.body.appendChild(btn);
    },
    /* every frame: keep the button just under the last specimen turned */
    update: function () {
      if (!btn || (!last && btn.hidden)) return;                       // nothing turned: no work at all
      var show = !!last && !!last.parent && last.parent === S.scene && last.visible && turned(last) && !busyElsewhere();
      if (show) {
        var p = S.project(last.getWorldPosition(v));
        show = !p.behind;
        var tr = 'translate3d(' + p.x.toFixed(1) + 'px,' + (p.y + 30).toFixed(1) + 'px,0) translate(-50%,0)';
        if (btn._tr !== tr) { btn._tr = tr; btn.style.transform = tr; }
      }
      if (btn.hidden === show) btn.hidden = !show;
    },
    reset: function () { stopGlide(); press = null; last = null; document.body.classList.remove('is-turning'); if (btn) btn.hidden = true; },
    turn: turnBy, resetTurn: resetTurn, isTurned: turned
  };
})(window.Lab);
