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

  function soundEnabled() {
    return !(global.LV && global.LV.settings && global.LV.settings.soundEffects === false);
  }

  function hapticEnabled() {
    return !(global.LV && global.LV.settings && global.LV.settings.vibration === false);
  }

  // Native Capacitor Haptics + Web Vibration fallback
  function haptic(kind) {
    if (!hapticEnabled()) return;
    try {
      var Cap = global.Capacitor;
      var Plugins = (Cap && Cap.Plugins) || global.Plugins;
      var H = Plugins && (Plugins.Haptics || (Cap && Cap.Plugins && Cap.Plugins.Haptics));
      if (H) {
        if (kind === 'selection' && H.selectionChanged) {
          H.selectionChanged().catch(function () {});
          return;
        }
        if ((kind === 'success' || kind === 'warning' || kind === 'error') && H.notification) {
          H.notification({ type: kind.toUpperCase() }).catch(function () {});
          return;
        }
        if (H.impact) {
          var style = kind === 'heavy' ? 'HEAVY' : (kind === 'medium' ? 'MEDIUM' : 'LIGHT');
          H.impact({ style: style }).catch(function () {});
          return;
        }
      }
      var active = !global.navigator || !global.navigator.userActivation || global.navigator.userActivation.hasBeenActive || userActivated;
      if (active && global.navigator && global.navigator.vibrate) {
        var pat = kind === 'success' ? [12, 36, 18]
          : (kind === 'error' ? [22, 40, 22]
          : (kind === 'heavy' ? 24 : (kind === 'medium' ? 14 : 7)));
        global.navigator.vibrate(pat);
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
    haptic('selection');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'sine', f0: 783.99, dur: 0.1, peak: 0.14 });
    tone(c, { type: 'sine', f0: 1567.98, dur: 0.06, peak: 0.03 });
    tone(c, { type: 'sine', f0: 1046.50, dur: 0.19, peak: 0.16, delay: 0.075 });
    tone(c, { type: 'sine', f0: 2093.0, dur: 0.09, peak: 0.025, delay: 0.075 });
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
    var s = (global.LV && global.LV.settings) || {};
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

  // Feather-light wood/glass detent tap for controls, chips & onboarding cards
  function playTap(kind) {
    haptic(kind || 'light');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'sine', f0: 660, f1: 420, dur: 0.028, peak: 0.055, cutoff: 1800 });
  }

  // Two-phase Duolingo APK press+release feedback (inspired by cta_button_press/release .hla)
  function playCtaPress() {
    haptic('medium');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'triangle', f0: 210, f1: 120, dur: 0.026, peak: 0.09, cutoff: 950 });
  }

  function playCtaRelease() {
    haptic('light');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'sine', f0: 460, f1: 690, dur: 0.038, peak: 0.075, cutoff: 2400 });
  }

  // Ascending pentatonic pitch-scaling chime per streak/quiz step
  var STREAK_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  function playStreakStep(step) {
    haptic('selection');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    var idx = Math.max(0, Math.min(STREAK_NOTES.length - 1, (step | 0)));
    var f = STREAK_NOTES[idx];
    tone(c, { type: 'sine', f0: f, dur: 0.13, peak: 0.13 });
    tone(c, { type: 'sine', f0: f * 2, dur: 0.07, peak: 0.03 });
  }

  // Tactile switch toggle detent (Apple / Telegram switch feedback)
  function playSwitch(isOn) {
    haptic('selection');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'triangle', f0: isOn ? 560 : 480, f1: isOn ? 780 : 340, dur: 0.036, peak: 0.065, cutoff: 2000 });
  }

  // Warm muted double-thud for wrong seed quiz word or invalid PIN
  function playError() {
    haptic('error');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'triangle', f0: 210, f1: 160, dur: 0.085, peak: 0.13, cutoff: 750 });
    tone(c, { type: 'triangle', f0: 175, f1: 135, dur: 0.11, peak: 0.11, cutoff: 650, delay: 0.08 });
  }

  // Playful chirpy mascot purr when tapping the bear
  function playMascotPurr() {
    haptic('medium');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    tone(c, { type: 'sine', f0: 587.33, f1: 783.99, dur: 0.085, peak: 0.12 });
    tone(c, { type: 'sine', f0: 880.0, f1: 1046.5, dur: 0.11, peak: 0.13, delay: 0.07 });
    tone(c, { type: 'sine', f0: 1567.98, dur: 0.09, peak: 0.035, delay: 0.09 });
  }

  // Celebratory Duolingo-inspired layered fanfare + shimmer
  function playSuccess() {
    haptic('success');
    if (!soundEnabled()) return;
    var c = getCtx();
    if (!c) return;
    [
      { f: 523.25, t: 0.00, d: 0.14, p: 0.11 },
      { f: 659.25, t: 0.075, d: 0.14, p: 0.11 },
      { f: 783.99, t: 0.15, d: 0.16, p: 0.12 },
      { f: 987.77, t: 0.22, d: 0.22, p: 0.09 },
      { f: 1046.50, t: 0.24, d: 0.36, p: 0.14 },
      { f: 1567.98, t: 0.26, d: 0.28, p: 0.04 }
    ].forEach(function (n) {
      tone(c, { type: 'sine', f0: n.f, dur: n.d, peak: n.p, delay: n.t });
    });
  }

  global.JCSOUND = {
    haptic: haptic,
    playIncomingCall: playIncomingCall,
    playRingback: playRingback,
    playCallConnected: playCallConnected,
    playCallEnded: playCallEnded,
    playMsgSent: playMsgSent,
    playMsgReceived: playMsgReceived,
    playTap: playTap,
    playCtaPress: playCtaPress,
    playCtaRelease: playCtaRelease,
    playStreakStep: playStreakStep,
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
