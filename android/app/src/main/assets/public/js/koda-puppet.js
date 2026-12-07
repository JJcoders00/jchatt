/**
 * Koda 60fps Skeletal Puppet Engine
 * Animates the real 3D polar bear layers (images/koda_rig/*.png) on a Retina Canvas
 * with independent arm waving, blinking eyelids, ear twitches, scarf flutter, and cursor tracking.
 */
(function (global) {
  'use strict';

  var W = 408, H = 494;
  var PART_NAMES = [
    'scarf_tail', 'body', 'ear_l', 'ear_r', 'head',
    'arm_wave', 'wave_lines', 'eyelid_l', 'eyelid_r'
  ];

  function loadRigParts(basePath, cb) {
    var imgs = {}, loaded = 0, failed = false;
    PART_NAMES.forEach(function (name) {
      var im = new Image();
      im.onload = function () {
        loaded++;
        if (loaded === PART_NAMES.length && !failed) cb(null, imgs);
      };
      im.onerror = function () {
        if (!failed) { failed = true; cb(new Error('Failed to load ' + name)); }
      };
      im.src = basePath.replace(/\/$/, '') + '/' + name + '.png';
      imgs[name] = im;
    });
  }

  function drawPivoted(ctx, img, px, py, rotRad, sx, sy, tx, ty, alpha) {
    if (!img) return;
    ctx.save();
    if (alpha !== undefined && alpha < 1) ctx.globalAlpha = Math.max(0, alpha);
    ctx.translate(px + (tx || 0), py + (ty || 0));
    if (rotRad) ctx.rotate(rotRad);
    if (sx !== 1 || sy !== 1) ctx.scale(sx || 1, sy || 1);
    ctx.drawImage(img, -px, -py, W, H);
    ctx.restore();
  }

  function mountKodaPuppet(canvas, opts) {
    if (!canvas || !canvas.getContext) return null;
    opts = opts || {};
    var basePath = opts.basePath || './images/koda_rig';
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    var ctx = canvas.getContext('2d');
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var state = {
      imgs: null,
      hovered: false,
      pokeUntil: 0,
      pokeStart: 0,
      ptrX: 0,
      ptrY: 0,
      smoothPtrX: 0,
      smoothPtrY: 0,
      nextBlinkAt: 1.6,
      blinkProgress: -1,
      doubleBlinkQueued: false,
      nextEarLAt: 2.8,
      nextEarRAt: 4.1,
      rafId: 0,
      startMs: performance.now()
    };

    if (!reduced) {
      document.addEventListener('pointermove', function (ev) {
        var r = canvas.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var cx = r.left + r.width / 2;
        var cy = r.top + r.height / 2;
        state.ptrX = Math.max(-1, Math.min(1, (ev.clientX - cx) / (window.innerWidth * 0.45)));
        state.ptrY = Math.max(-1, Math.min(1, (ev.clientY - cy) / (window.innerHeight * 0.45)));
      }, { passive: true });
    }

    canvas.addEventListener('pointerenter', function () { state.hovered = true; });
    canvas.addEventListener('pointerleave', function () { state.hovered = false; });

    function renderFrame(nowMs) {
      var imgs = state.imgs;
      if (!imgs) return;
      var t = (nowMs - state.startMs) / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      if (reduced) {
        PART_NAMES.slice(0, 7).forEach(function (n) { ctx.drawImage(imgs[n], 0, 0, W, H); });
        return;
      }

      // Smooth cursor tracking
      state.smoothPtrX += (state.ptrX - state.smoothPtrX) * 0.08;
      state.smoothPtrY += (state.ptrY - state.smoothPtrY) * 0.08;

      // Poke bounce envelope (0 -> 1 over 0.65s)
      var isPoked = nowMs < state.pokeUntil;
      var pokeT = isPoked ? Math.min(1, (nowMs - state.pokeStart) / 650) : 0;
      var hopY = isPoked ? -Math.sin(pokeT * Math.PI) * 18 : 0;
      var squash = isPoked ? Math.sin(pokeT * Math.PI * 2) * 0.07 : 0;

      // Natural chest breathing & subtle foot-anchored weight shift
      var breath = Math.sin(t * 2.1);
      var bodySx = 1 + breath * 0.014 + squash;
      var bodySy = 1 - breath * 0.015 - squash;
      var bodyRot = Math.sin(t * 1.15) * 0.018 + state.smoothPtrX * 0.03;

      // Head tilt & nod following cursor + gentle idle rhythm
      var headRot = Math.sin(t * 1.55 + 0.5) * 0.032 + state.smoothPtrX * 0.065 + (isPoked ? Math.sin(pokeT * Math.PI * 3) * 0.08 : 0);
      var headTx = state.smoothPtrX * 3.5;
      var headTy = breath * 1.4 + state.smoothPtrY * 2.5 + hopY * 0.25;

      // Independent ear twitches
      var earLRot = Math.sin(t * 1.9) * 0.02;
      if (t >= state.nextEarLAt) {
        var dtL = t - state.nextEarLAt;
        if (dtL < 0.36) earLRot -= Math.sin((dtL / 0.36) * Math.PI * 2) * 0.14;
        else state.nextEarLAt = t + 3.2 + Math.random() * 3.5;
      }
      var earRRot = Math.cos(t * 1.7) * 0.02;
      if (t >= state.nextEarRAt) {
        var dtR = t - state.nextEarRAt;
        if (dtR < 0.34) earRRot += Math.sin((dtR / 0.34) * Math.PI * 2) * 0.14;
        else state.nextEarRAt = t + 3.8 + Math.random() * 4.0;
      }
      if (state.hovered || isPoked) {
        earLRot -= 0.06;
        earRRot += 0.06;
      }

      // Scarf tail flutter
      var scarfRot = Math.sin(t * 2.4 - 0.6) * 0.045 + Math.sin(t * 4.1) * 0.015;

      // Waving arm (continuous natural wave, faster & bigger when hovered/poked)
      var waveSpeed = isPoked ? 14.0 : (state.hovered ? 7.5 : 4.2);
      var waveAmp = isPoked ? 0.28 : (state.hovered ? 0.20 : 0.145);
      var armRot = Math.sin(t * waveSpeed) * waveAmp;
      var wavePulse = 0.45 + 0.55 * Math.abs(Math.sin(t * waveSpeed));
      var waveScale = 0.94 + 0.12 * Math.abs(Math.sin(t * waveSpeed));

      // Natural blinking
      var blinkAlpha = 0;
      if (t >= state.nextBlinkAt && state.blinkProgress < 0) {
        state.blinkProgress = 0;
        state.doubleBlinkQueued = Math.random() < 0.28;
      }
      if (state.blinkProgress >= 0) {
        state.blinkProgress += 0.095; // ~160ms blink at 60fps
        if (state.blinkProgress >= 1) {
          if (state.doubleBlinkQueued) {
            state.doubleBlinkQueued = false;
            state.blinkProgress = 0;
          } else {
            state.blinkProgress = -1;
            state.nextBlinkAt = t + 2.6 + Math.random() * 2.8;
          }
        } else {
          blinkAlpha = Math.sin(state.blinkProgress * Math.PI);
        }
      }
      if (isPoked && pokeT < 0.55) blinkAlpha = Math.max(blinkAlpha, 0.92);

      // Whole-character hop wrapper
      ctx.save();
      ctx.translate(0, hopY);

      // 1. Scarf tail behind body/head
      drawPivoted(ctx, imgs.scarf_tail, 92, 278, bodyRot + scarfRot, bodySx, bodySy, 0, 0, 1);

      // 2. Body anchored at feet (196, 482)
      drawPivoted(ctx, imgs.body, 196, 482, bodyRot, bodySx, bodySy, 0, 0, 1);

      // 3. Head + Ears + Eyelids (pivoted at neck 192, 265)
      ctx.save();
      ctx.translate(192 + headTx, 265 + headTy);
      ctx.rotate(bodyRot + headRot);
      ctx.translate(-192, -265);

      drawPivoted(ctx, imgs.ear_l, 88, 108, earLRot, 1, 1, 0, 0, 1);
      drawPivoted(ctx, imgs.ear_r, 294, 78, earRRot, 1, 1, 0, 0, 1);
      ctx.drawImage(imgs.head, 0, 0, W, H);

      if (blinkAlpha > 0.04) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, blinkAlpha * 1.15);
        ctx.drawImage(imgs.eyelid_l, 0, 0, W, H);
        ctx.drawImage(imgs.eyelid_r, 0, 0, W, H);
        ctx.restore();
      }
      ctx.restore();

      // 4. Waving right arm pivoted at shoulder (292, 282)
      drawPivoted(ctx, imgs.arm_wave, 292, 282, bodyRot + armRot, 1, 1, headTx * 0.3, breath * 1.1, 1);

      // 5. Animated wave-motion lines above paw
      drawPivoted(ctx, imgs.wave_lines, 372, 134, armRot * 0.55, waveScale, waveScale, Math.sin(t * waveSpeed) * 4, -Math.abs(Math.sin(t * waveSpeed)) * 3, wavePulse);

      ctx.restore();
    }

    function tick(nowMs) {
      if (!document.hidden) renderFrame(nowMs);
      state.rafId = window.requestAnimationFrame(tick);
    }

    loadRigParts(basePath, function (err, imgs) {
      if (err) return;
      state.imgs = imgs;
      renderFrame(performance.now());
      if (!reduced) state.rafId = window.requestAnimationFrame(tick);
    });

    return {
      poke: function () {
        var now = performance.now();
        state.pokeStart = now;
        state.pokeUntil = now + 680;
      },
      destroy: function () {
        if (state.rafId) window.cancelAnimationFrame(state.rafId);
      }
    };
  }

  global.KodaPuppet = { mount: mountKodaPuppet };
})(window);
