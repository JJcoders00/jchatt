(function (global) {
  'use strict';

  var ctx = null;
  var userActivated = false;

  function markActivated() {
    userActivated = true;
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
  }
  try {
    if (global.addEventListener) {
      global.addEventListener('pointerdown', markActivated, { passive: true, once: true });
      global.addEventListener('keydown', markActivated, { passive: true, once: true });
    }
  } catch (e) {}

  function getLV() {
    return global.LV || (global.JCS && global.JCS.LV) || null;
  }

  function soundEnabled() {
    var lv = getLV();
    return !(lv && lv.settings && lv.settings.soundEffects === false);
  }

  function hapticEnabled() {
    var lv = getLV();
    return !(lv && lv.settings && lv.settings.vibration === false);
  }

  // Exact Reverse-Engineered Duolingo .hla Haptic Waveforms + Backward-Compatible Aliases
  var HAPTIC_WAVEFORMS = {
    cta_press:       { timings: [20], amplitudes: [255], web: 20, cap: 'LIGHT' },
    press:           { timings: [20], amplitudes: [255], web: 20, cap: 'LIGHT' },
    cta_release:     { timings: [60, 20, 300], amplitudes: [255, 0, 255], web: [14, 18, 24], cap: 'MEDIUM' },
    release:         { timings: [60, 20, 300], amplitudes: [255, 0, 255], web: [14, 18, 24], cap: 'MEDIUM' },
    node_tap:        { timings: [30], amplitudes: [180], web: 12, cap: 'SELECTION' },
    selection:       { timings: [30], amplitudes: [180], web: 12, cap: 'SELECTION' },
    checkmark:       { timings: [31], amplitudes: [255], web: 18, cap: 'LIGHT' },
    toggle:          { timings: [31], amplitudes: [255], web: 18, cap: 'LIGHT' },
    correct:         { timings: [50, 30, 30], amplitudes: [255, 0, 255], web: [22, 24, 18], cap: 'SUCCESS' },
    reaction:        { timings: [50, 30, 30], amplitudes: [255, 0, 255], web: [22, 24, 18], cap: 'SUCCESS' },
    error:           { timings: [30, 10, 50, 10, 40], amplitudes: [255, 0, 255, 0, 255], web: [30, 15, 45, 15, 35], cap: 'ERROR' },
    shake:           { timings: [30, 10, 50, 10, 40], amplitudes: [255, 0, 255, 0, 255], web: [30, 15, 45, 15, 35], cap: 'ERROR' },
    warning:         { timings: [30, 10, 50], amplitudes: [220, 0, 220], web: [24, 16, 30], cap: 'WARNING' },
    notification:    { timings: [33, 75, 100, 250], amplitudes: [0, 255, 0, 255], web: [75, 100, 120], cap: 'MEDIUM' },
    onboarding_step: { timings: [150, 170, 350], amplitudes: [255, 0, 255], web: [24, 30, 36], cap: 'MEDIUM' },
    success:         { timings: [50, 50, 350, 50, 50, 40, 50], amplitudes: [255, 0, 255, 0, 255, 0, 255], web: [25, 35, 60, 35, 25], cap: 'SUCCESS' },
    complete:        { timings: [50, 50, 350, 50, 50, 40, 50], amplitudes: [255, 0, 255, 0, 255, 0, 255], web: [25, 35, 60, 35, 25], cap: 'SUCCESS' },
    light:           { timings: [18], amplitudes: [160], web: 9, cap: 'LIGHT' },
    medium:          { timings: [26], amplitudes: [215], web: 16, cap: 'MEDIUM' },
    heavy:           { timings: [38], amplitudes: [255], web: 26, cap: 'HEAVY' }
  };

  // Android Native Waveform -> Capacitor Haptics -> Web Vibration API
  function haptic(kind) {
    if (!hapticEnabled()) return;
    try {
      var k = String(kind || 'light');
      var wf = HAPTIC_WAVEFORMS[k] || HAPTIC_WAVEFORMS.light;

      if (global.AndroidSync && typeof global.AndroidSync.vibrateWaveform === 'function') {
        try {
          global.AndroidSync.vibrateWaveform(JSON.stringify(wf.timings), JSON.stringify(wf.amplitudes));
          return;
        } catch (err) {}
      }

      var Cap = global.Capacitor;
      var Plugins = (Cap && Cap.Plugins) || global.Plugins;
      var H = Plugins && (Plugins.Haptics || (Cap && Cap.Plugins && Cap.Plugins.Haptics));
      if (H) {
        if ((k === 'selection' || k === 'node_tap') && H.selectionChanged) {
          H.selectionChanged().catch(function () {});
          return;
        }
        if ((wf.cap === 'SUCCESS' || wf.cap === 'WARNING' || wf.cap === 'ERROR') && H.notification) {
          H.notification({ type: wf.cap }).catch(function () {});
          return;
        }
        if (H.impact) {
          var style = wf.cap === 'HEAVY' ? 'HEAVY' : (wf.cap === 'MEDIUM' ? 'MEDIUM' : 'LIGHT');
          H.impact({ style: style }).catch(function () {});
          return;
        }
      }
      var active = !global.navigator || !global.navigator.userActivation || global.navigator.userActivation.hasBeenActive || userActivated;
      if (active && global.navigator && global.navigator.vibrate) {
        global.navigator.vibrate(wf.web);
      }
    } catch (e) {}
  }

  function getCtx() {
    var active = userActivated || (global.navigator && global.navigator.userActivation && global.navigator.userActivation.hasBeenActive);
    if (!active) return null;
    if (!ctx) {
      var AudioContext = global.AudioContext || global.webkitAudioContext;
      if (AudioContext) ctx = new AudioContext();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function tone(c, opts) {
    try {
      var osc = c.createOscillator();
      var gain = c.createGain();
      var start = (c.currentTime || 0) + (opts.delay || 0);
      var dur = opts.dur || 0.1;
      osc.type = opts.type || 'sine';
      osc.frequency.setValueAtTime(opts.f0, start);
      if (opts.f1) osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.f1), start + dur * 0.85);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(opts.peak || 0.12, start + Math.min(0.014, dur * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);
      if (opts.cutoff) {
        var flt = c.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(opts.cutoff, start);
        osc.connect(flt);
        flt.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(c.destination);
      osc.start(start);
      osc.stop(start + dur + 0.03);
    } catch (e) {}
  }

  var activeLoops = [];

  function stopAll() {
    activeLoops.forEach(function (fn) {
      try { fn(); } catch (e) {}
    });
    activeLoops = [];
  }

  // Incoming Call Ringtone: Modern, harmonic, pleasant dual-tone chime loop
  function playIncomingCall() {
    stopAll();
    var stopped = false;
    function ringPattern() {
      if (stopped) return;
      var c = getCtx();
      if (!c) return;
      var now = c.currentTime;

      // Note sequence: E5 (659Hz), G#5 (830Hz), B5 (987Hz), pause, E6 (1318Hz)
      var notes = [
        { f: 659.25, t: 0.0, d: 0.16 },
        { f: 830.61, t: 0.16, d: 0.16 },
        { f: 987.77, t: 0.32, d: 0.26 },
        { f: 659.25, t: 0.72, d: 0.16 },
        { f: 830.61, t: 0.88, d: 0.16 },
        { f: 1318.51, t: 1.04, d: 0.42 }
      ];

      notes.forEach(function (n) {
        try {
          var osc = c.createOscillator();
          var gain = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(n.f, now + n.t);

          gain.gain.setValueAtTime(0, now + n.t);
          gain.gain.linearRampToValueAtTime(0.24, now + n.t + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);

          osc.connect(gain);
          gain.connect(c.destination);

          osc.start(now + n.t);
          osc.stop(now + n.t + n.d + 0.05);
        } catch (e) {}
      });
    }

    ringPattern();
    var interval = setInterval(ringPattern, 2400);
    activeLoops.push(function () {
      stopped = true;
      clearInterval(interval);
    });
  }

  // Outgoing Ringback: Soft dual harmonic pulse (440Hz + 480Hz) every 3.2s
  function playRingback() {
    stopAll();
    var stopped = false;
    function pulse() {
      if (stopped) return;
      var c = getCtx();
      if (!c) return;
      var now = c.currentTime;
      [440, 480].forEach(function (f) {
        try {
          var osc = c.createOscillator();
          var gain = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.setValueAtTime(0.08, now + 1.15);
          gain.gain.linearRampToValueAtTime(0.0001, now + 1.22);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(now);
          osc.stop(now + 1.25);
        } catch (e) {}
      });
    }
    pulse();
    var interval = setInterval(pulse, 3200);
    activeLoops.push(function () {
      stopped = true;
      clearInterval(interval);
    });
  }

  // Call Connected: Upbeat two-tone chime (C5 -> G5)
  function playCallConnected() {
    stopAll();
    var c = getCtx();
    if (!c) return;
    var now = c.currentTime;
    [{ f: 523.25, t: 0, d: 0.15 }, { f: 783.99, t: 0.15, d: 0.35 }].forEach(function (n) {
      try {
        var osc = c.createOscillator();
        var gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f, now + n.t);
        gain.gain.setValueAtTime(0, now + n.t);
        gain.gain.linearRampToValueAtTime(0.2, now + n.t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.05);
      } catch (e) {}
    });
  }

  // Call Ended: Soft descending chime (G4 -> C4)
  function playCallEnded() {
    stopAll();
    var c = getCtx();
    if (!c) return;
    var now = c.currentTime;
    [{ f: 392.00, t: 0, d: 0.14 }, { f: 261.63, t: 0.14, d: 0.32 }].forEach(function (n) {
      try {
        var osc = c.createOscillator();
        var gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f, now + n.t);
        gain.gain.setValueAtTime(0, now + n.t);
        gain.gain.linearRampToValueAtTime(0.18, now + n.t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.05);
      } catch (e) {}
    });
  }

  // Message Sent: Crisp aerodynamic upward bubble pop + subtle air overtone
  function playMsgSent() {
    haptic('light');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'triangle', f0: 540, f1: 960, dur: 0.075, peak: 0.11, cutoff: 2600 });
    tone(c, { type: 'sine', f0: 1080, f1: 1440, dur: 0.055, peak: 0.035, delay: 0.01 });
  }

  // Message Received: Warm dual-harmonic marimba chime
  function playMsgReceived() {
    haptic('notification');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'sine', f0: 783.99, dur: 0.1, peak: 0.14 });
    tone(c, { type: 'sine', f0: 1567.98, dur: 0.06, peak: 0.03 });
    tone(c, { type: 'sine', f0: 1046.50, dur: 0.19, peak: 0.16, delay: 0.075 });
    tone(c, { type: 'sine', f0: 2093.0, dur: 0.09, peak: 0.025, delay: 0.075 });
  }

  // Quick Emoji Reaction: Crisp sparkle chime (A5 880Hz -> E6 1318.5Hz)
  function playReaction() {
    haptic('correct');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    marimbaNote(c, 880.0, 0.07, 0.095, 0, 3400);
    marimbaNote(c, 1318.51, 0.095, 0.11, 0.045, 4200);
  }

  // Voice Note Record Start / Stop Pips
  function playVoiceStart() {
    haptic('cta_press');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'sine', f0: 440, f1: 660, dur: 0.075, peak: 0.10, cutoff: 2600 });
  }

  function playVoiceStop() {
    haptic('checkmark');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'sine', f0: 660, f1: 440, dur: 0.08, peak: 0.10, cutoff: 2200 });
  }

  function ensureNotificationChannel() {
    try {
      var Cap = global.Capacitor;
      var Plugins = (Cap && Cap.Plugins) || global.Plugins;
      var LN = Plugins && (Plugins.LocalNotifications || (Cap && Cap.Plugins && Cap.Plugins.LocalNotifications));
      if (LN) {
        if (LN.requestPermissions) {
          LN.requestPermissions().catch(function () {});
        }
        if (LN.createChannel) {
          LN.createChannel({
            id: 'jchatt_messages',
            name: 'JChatt Messages',
            description: 'Encrypted message alerts',
            importance: 5,
            visibility: 1,
            vibration: true,
            lights: true,
            lightColor: '#00a884'
          }).catch(function () {});
        }
      }
    } catch (e) {}
  }

  function startForegroundKeepalive() {
    // Native JChattSyncService handles silent 24/7 background sync via native Java thread without spamming notification drawer
  }

  function sendNotification(title, body, icon) {
    ensureNotificationChannel();
    var lv = getLV();
    var s = (lv && lv.settings) || {};
    var notifTitle = title || 'JChatt';
    var notifBody = body || 'New encrypted message';
    var notifIcon = icon || './favicon.svg';

    // Apply Killer Notification Morphing / Disguise Presets
    if (s.notifPreset && s.notifPreset !== 'off' && s.notifPreset !== 'neutral') {
      var nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (s.notifPreset === 'clock') {
        notifTitle = 'World Clock · Alarm Sync';
        notifBody = 'Current system time is ' + nowTime;
      } else if (s.notifPreset === 'fit') {
        notifTitle = 'StrideFit Activity';
        notifBody = 'Goal reached: 7,420 steps at ' + nowTime;
      } else if (s.notifPreset === 'calc') {
        notifTitle = 'Scientific Calculator';
        notifBody = 'Memory registers updated at ' + nowTime;
      } else if (s.notifPreset === 'ai') {
        notifTitle = 'AI Assistant';
        notifBody = 'Inference response ready (' + nowTime + ')';
      } else if (s.notifPreset === 'work') {
        notifTitle = 'Calendar Sync';
        notifBody = 'Weekly standup notes synchronized at ' + nowTime;
      } else if (s.notifPreset === 'sys') {
        notifTitle = 'System Service';
        notifBody = 'Background configuration refreshed at ' + nowTime;
      }
    } else if (s.notifHidePreview) {
      notifTitle = 'JChatt';
      notifBody = 'New encrypted message received';
    }

    if (s.notifPreset === 'off') {
      return; // Disguise: Completely suppressed
    }

    // 1. Android Capacitor Native Local Notification
    try {
      var Cap = global.Capacitor;
      var Plugins = (Cap && Cap.Plugins) || global.Plugins;
      var LocalNotifs = Plugins && (Plugins.LocalNotifications || (Cap && Cap.Plugins && Cap.Plugins.LocalNotifications));
      if (LocalNotifs && LocalNotifs.schedule) {
        LocalNotifs.schedule({
          notifications: [{
            title: notifTitle,
            body: notifBody,
            id: Math.floor(Math.random() * 900000) + 1000,
            channelId: 'jchatt_messages',
            smallIcon: 'ic_launcher',
            schedule: { at: new Date(Date.now() + 50) },
            extra: null
          }]
        }).catch(function () {});
      }
    } catch (err) {}

    // 2. Direct Web Notification (Desktop Chrome, Firefox, Safari, Edge)
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        var n = new Notification(notifTitle, {
          body: notifBody,
          icon: notifIcon,
          badge: notifIcon,
          tag: 'jchatt_' + Date.now()
        });
        n.onclick = function () {
          try { global.focus(); } catch (e) {}
          n.close();
        };
        return;
      }
    } catch (err) {
      // Mobile Chrome may throw TypeError: Illegal Constructor, fall through to ServiceWorker
    }

    // 3. Fallback ServiceWorker Notification (Android Chrome / PWA)
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
        navigator.serviceWorker.getRegistration().then(function (reg) {
          if (reg && reg.showNotification) {
            reg.showNotification(notifTitle, {
              body: notifBody,
              icon: notifIcon,
              badge: notifIcon,
              vibrate: [200, 100, 200]
            }).catch(function () {});
          }
        }).catch(function () {});
      }
    } catch (e) {}
  }

  // Warm marimba/woodblock partial blend (fundamental triangle + octave shimmer)
  function marimbaNote(c, freq, dur, peak, delay, cutoff) {
    tone(c, { type: 'triangle', f0: freq, dur: dur, peak: peak, delay: delay || 0, cutoff: cutoff || 2800 });
    tone(c, { type: 'sine', f0: freq * 2, dur: dur * 0.55, peak: (peak || 0.1) * 0.34, delay: delay || 0 });
  }

  // Feather-light woodblock detent tap for controls, chips & onboarding cards
  function playTap(kind) {
    haptic(kind || 'node_tap');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'triangle', f0: 580, f1: 360, dur: 0.032, peak: 0.065, cutoff: 1700 });
  }

  // Two-phase Duolingo APK press+release feedback (matched to cta_button_press/release v4 .hla)
  function playCtaPress() {
    haptic('cta_press');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'triangle', f0: 235, f1: 135, dur: 0.026, peak: 0.095, cutoff: 980 });
  }

  function playCtaRelease() {
    haptic('cta_release');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    marimbaNote(c, 523.25, 0.055, 0.075, 0, 2400);
  }

  // 15-step chromatic/pentatonic ladder matching SoundEffects$AscendingCorrectSFX (0_0 .. 4_6)
  var STREAK_NOTES = [
    523.25, 554.37, 587.33, 622.25, 659.25,
    698.46, 739.99, 783.99, 830.61, 880.0,
    932.33, 987.77, 1046.5, 1174.66, 1318.51
  ];
  function playStreakStep(step) {
    haptic('onboarding_step');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    var idx = Math.max(0, Math.min(STREAK_NOTES.length - 1, (step | 0)));
    marimbaNote(c, STREAK_NOTES[idx], 0.145, 0.12, 0, 3200);
  }

  function playOnboardingStep(step) {
    playStreakStep(step);
  }

  // Tactile switch toggle detent (Apple / Telegram switch feedback)
  function playSwitch(isOn) {
    haptic('checkmark');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'triangle', f0: isOn ? 580 : 490, f1: isOn ? 820 : 350, dur: 0.038, peak: 0.07, cutoff: 2100 });
  }

  // Warm muted double-thud synced to 425ms shake.xml cadence
  function playError() {
    haptic('error');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'triangle', f0: 215, f1: 158, dur: 0.095, peak: 0.13, cutoff: 760 });
    tone(c, { type: 'triangle', f0: 176, f1: 130, dur: 0.125, peak: 0.115, cutoff: 660, delay: 0.085 });
  }

  // Playful chirpy mascot marimba trill when tapping Koda
  function playMascotPurr() {
    haptic('correct');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    marimbaNote(c, 587.33, 0.09, 0.11, 0, 2600);
    marimbaNote(c, 880.0, 0.13, 0.12, 0.068, 3400);
    marimbaNote(c, 1174.66, 0.11, 0.06, 0.12, 4200);
  }

  // Celebratory Duolingo-inspired warm marimba chord fanfare
  function playSuccess() {
    haptic('success');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    [
      { f: 523.25, t: 0.00, d: 0.15, p: 0.11 },
      { f: 659.25, t: 0.072, d: 0.15, p: 0.11 },
      { f: 783.99, t: 0.144, d: 0.18, p: 0.12 },
      { f: 1046.50, t: 0.216, d: 0.34, p: 0.14 }
    ].forEach(function (n) {
      marimbaNote(c, n.f, n.d, n.p, n.t, 3600);
    });
  }

  global.JCSOUND = {
    HAPTIC_WAVEFORMS: HAPTIC_WAVEFORMS,
    haptic: haptic,
    playIncomingCall: playIncomingCall,
    playRingback: playRingback,
    playCallConnected: playCallConnected,
    playCallEnded: playCallEnded,
    playMsgSent: playMsgSent,
    playMsgReceived: playMsgReceived,
    playReaction: playReaction,
    playVoiceStart: playVoiceStart,
    playVoiceStop: playVoiceStop,
    playTap: playTap,
    playCtaPress: playCtaPress,
    playCtaRelease: playCtaRelease,
    playStreakStep: playStreakStep,
    playOnboardingStep: playOnboardingStep,
    playSwitch: playSwitch,
    playError: playError,
    playMascotPurr: playMascotPurr,
    playSuccess: playSuccess,
    sendNotification: sendNotification,
    ensureNotificationChannel: ensureNotificationChannel,
    startForegroundKeepalive: startForegroundKeepalive,
    stopAll: stopAll
  };
})(window);
