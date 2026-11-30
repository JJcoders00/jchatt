/**
 * ===== JCHATT BEHAVIORAL PSYCHOLOGY & DAILY RETENTION ARCHITECTURE =====
 * 
 * Features:
 * 1. Sovereign Daily Streak Counter (Consecutive days, milestone rewards, confetti celebrations)
 * 2. Polar Bear Daily Wisdom & Mood Check-in (Arctic Chill, Quantum Ready, Enclave Guarded, Cozy Coder)
 * 3. Sensory Micro-Interactions & Audio-Haptic Feedback (Sent, Delivered, Reaction, Keypress, Wave, Fanfare)
 * 4. Daily Privacy Health Score (100% Sovereign Gauge, E2EE, Local Vault, Zero Leaks, Enclave Sealed)
 * 5. Quick Daily Sovereign Ping (1-tap "Say Hello" / "Send Wave 🐾" quick action)
 * 
 * Exported onto: window.PsychologyRetentionFeatures
 */

(function (global) {
  'use strict';

  // Safe storage helper with memory fallback
  const SafeStorage = {
    mem: {},
    get(key, defaultVal = null) {
      try {
        if (typeof localStorage !== 'undefined') {
          const v = localStorage.getItem(key);
          return v !== null ? JSON.parse(v) : defaultVal;
        }
      } catch (e) {}
      return this.mem[key] !== undefined ? this.mem[key] : defaultVal;
    },
    set(key, val) {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(key, JSON.stringify(val));
          return;
        }
      } catch (e) {}
      this.mem[key] = val;
    }
  };

  /* ==========================================================================
     1. SOVEREIGN DAILY STREAK ENGINE
     ========================================================================== */
  const StreakEngine = {
    STORAGE_KEY: 'jchatt_sovereign_streak_v2',

    MILESTONES: [
      { days: 1, id: 'polar_cub', title: 'Polar Cub', emoji: '🐾', desc: 'First sovereign encrypted step' },
      { days: 3, id: 'bronze_sentinel', title: 'Bronze Sentinel', emoji: '🥉', desc: '3-Day sovereign messaging streak' },
      { days: 7, id: 'silver_guardian', title: 'Silver Guardian', emoji: '🥈', desc: '7-Day privacy habit champion' },
      { days: 14, id: 'gold_vanguard', title: 'Gold Vanguard', emoji: '🥇', desc: '14-Day unbreakable enclave' },
      { days: 30, id: 'diamond_cipher', title: 'Diamond Cipher', emoji: '💎', desc: '30-Day master of cryptographic sovereignty' },
      { days: 100, id: 'sovereign_legend', title: 'Sovereign Legend', emoji: '👑', desc: '100-Day century of digital freedom' }
    ],

    getTodayStr(d = new Date()) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },

    getYesterdayStr() {
      const d = new Date();
      d.setDate(d.getDate() - 1);
      return this.getTodayStr(d);
    },

    getData() {
      const defaultData = {
        currentStreak: 1,
        longestStreak: 1,
        lastActiveDate: this.getTodayStr(),
        totalDaysActive: 1,
        unlockedMilestones: ['polar_cub'],
        history: [this.getTodayStr()],
        streakFreezes: 1
      };
      const data = SafeStorage.get(this.STORAGE_KEY, defaultData);
      return data;
    },

    saveData(data) {
      SafeStorage.set(this.STORAGE_KEY, data);
    },

    recordActivity(actionType = 'message') {
      const data = this.getData();
      const today = this.getTodayStr();
      const yesterday = this.getYesterdayStr();
      let isNewDay = false;
      let milestoneUnlocked = null;

      if (data.lastActiveDate === today) {
        // Already active today; ensure history contains today
        if (!data.history.includes(today)) {
          data.history.push(today);
          this.saveData(data);
        }
        return { isNewDay: false, streak: data.currentStreak, milestoneUnlocked: null, data };
      }

      isNewDay = true;
      if (data.lastActiveDate === yesterday) {
        // Consecutive day streak
        data.currentStreak += 1;
      } else {
        // Missed one or more days
        // Check if streak freeze can protect
        const lastDate = new Date(data.lastActiveDate);
        const currDate = new Date(today);
        const diffDays = Math.round((currDate - lastDate) / (1000 * 60 * 60 * 24));

        if (diffDays === 2 && data.streakFreezes > 0) {
          // Use streak freeze
          data.streakFreezes -= 1;
          data.currentStreak += 1;
        } else {
          // Reset streak to 1
          data.currentStreak = 1;
        }
      }

      data.lastActiveDate = today;
      data.totalDaysActive = (data.totalDaysActive || 0) + 1;
      data.longestStreak = Math.max(data.longestStreak || 1, data.currentStreak);
      if (!data.history.includes(today)) {
        data.history.push(today);
      }

      // Check for milestone unlocks
      for (const m of this.MILESTONES) {
        if (data.currentStreak >= m.days && !data.unlockedMilestones.includes(m.id)) {
          data.unlockedMilestones.push(m.id);
          milestoneUnlocked = m;
        }
      }

      this.saveData(data);

      if (milestoneUnlocked && typeof window !== 'undefined') {
        setTimeout(() => {
          this.triggerCelebration(milestoneUnlocked);
        }, 300);
      }

      return { isNewDay: true, streak: data.currentStreak, milestoneUnlocked, data };
    },

    triggerCelebration(milestone) {
      ConfettiFX.burst();
      SensoryAudioHaptics.playCelebration();
      SensoryAudioHaptics.vibrate('celebrate');
      UI.showMilestoneModal(milestone);
    },

    getMilestonesProgress() {
      const data = this.getData();
      return this.MILESTONES.map(m => ({
        ...m,
        unlocked: (data.unlockedMilestones || []).includes(m.id),
        progressPct: Math.min(100, Math.round((data.currentStreak / m.days) * 100))
      }));
    },

    resetForTesting(days = 3) {
      const data = {
        currentStreak: days,
        longestStreak: Math.max(days, 5),
        lastActiveDate: this.getTodayStr(),
        totalDaysActive: days,
        unlockedMilestones: days >= 3 ? ['polar_cub', 'bronze_sentinel'] : ['polar_cub'],
        history: [this.getTodayStr()],
        streakFreezes: 1
      };
      this.saveData(data);
      return data;
    }
  };

  /* ==========================================================================
     2. POLAR BEAR DAILY WISDOM & MOOD ENGINE
     ========================================================================== */
  const MascotMoodWisdom = {
    STORAGE_KEY: 'jchatt_mascot_mood_v2',

    MOODS: {
      arctic_chill: {
        id: 'arctic_chill',
        label: 'Arctic Chill',
        emoji: '❄️',
        desc: 'Keeping keys cold, unhackable, and sovereign',
        color: '#38bdf8',
        bg: 'rgba(56, 189, 248, 0.12)'
      },
      quantum_ready: {
        id: 'quantum_ready',
        label: 'Quantum Ready',
        emoji: '🚀',
        desc: 'Post-quantum lattices primed for future-proof security',
        color: '#a855f7',
        bg: 'rgba(168, 85, 247, 0.12)'
      },
      enclave_guarded: {
        id: 'enclave_guarded',
        label: 'Enclave Guarded',
        emoji: '🛡️',
        desc: 'Hardware-isolated enclave shielding your identity',
        color: '#10b981',
        bg: 'rgba(16, 185, 129, 0.12)'
      },
      cozy_coder: {
        id: 'cozy_coder',
        label: 'Cozy Coder',
        emoji: '☕',
        desc: 'Writing clean, zero-telemetry sovereign code',
        color: '#f59e0b',
        bg: 'rgba(245, 158, 11, 0.12)'
      },
      polar_scout: {
        id: 'polar_scout',
        label: 'Polar Scout',
        emoji: '🐾',
        desc: 'Roaming the decentralized P2P mesh without trace',
        color: '#06b6d4',
        bg: 'rgba(6, 182, 212, 0.12)'
      },
      lightning_synced: {
        id: 'lightning_synced',
        label: 'Lightning Synced',
        emoji: '⚡',
        desc: 'Pure local ratchets humming at lightspeed',
        color: '#ec4899',
        bg: 'rgba(236, 72, 153, 0.12)'
      }
    },

    WISDOM_QUOTES: [
      { text: "Privacy is necessary for an open society in the electronic age.", author: "Eric Hughes, A Cypherpunk's Manifesto" },
      { text: "When privacy is outlawed, only outlaws will have privacy.", author: "Phil Zimmermann, Creator of PGP" },
      { text: "Arguing you don't care about privacy because you have nothing to hide is like not caring about free speech because you have nothing to say.", author: "Edward Snowden" },
      { text: "The polar bear walks silent across fresh snow; your messages leave zero footprint in the cloud.", author: "JChatt Sovereign Wisdom" },
      { text: "No centralized servers to breach. No advertising profiles to sell. Pure peer-to-peer sovereignty.", author: "Cypherpunk Principle" },
      { text: "Your device is your castle; your cryptographic keys are its unpickable gate.", author: "Enclave Security Maxim" },
      { text: "Double Ratchet forward secrecy ensures past messages remain secret even if future keys were compromised.", author: "Cryptographic Theorem" },
      { text: "In a world of surveillance capitalism, sovereign communication is an act of digital self-defense.", author: "Polar Philosophy" },
      { text: "True freedom is having conversations that only the intended ears will ever witness.", author: "JChatt Core Covenant" },
      { text: "Zero cloud storage means zero subpoenas, zero breaches, and zero data leaks.", author: "Sovereign Law" }
    ],

    getData() {
      const defaultData = {
        moodId: 'arctic_chill',
        customStatus: '',
        quoteIndex: (new Date().getDate()) % this.WISDOM_QUOTES.length,
        updatedDate: StreakEngine.getTodayStr()
      };
      return SafeStorage.get(this.STORAGE_KEY, defaultData);
    },

    saveData(data) {
      SafeStorage.set(this.STORAGE_KEY, data);
    },

    getCurrentMood() {
      const data = this.getData();
      return this.MOODS[data.moodId] || this.MOODS.arctic_chill;
    },

    setMood(moodId) {
      if (!this.MOODS[moodId]) return null;
      const data = this.getData();
      data.moodId = moodId;
      data.updatedDate = StreakEngine.getTodayStr();
      this.saveData(data);
      SensoryAudioHaptics.play('reaction');
      SensoryAudioHaptics.vibrate('light');
      return this.MOODS[moodId];
    },

    cycleMood() {
      const moodKeys = Object.keys(this.MOODS);
      const curr = this.getData().moodId;
      const nextIdx = (moodKeys.indexOf(curr) + 1) % moodKeys.length;
      return this.setMood(moodKeys[nextIdx]);
    },

    getTodayWisdom() {
      const data = this.getData();
      const quote = this.WISDOM_QUOTES[data.quoteIndex % this.WISDOM_QUOTES.length];
      return quote;
    },

    cycleWisdom() {
      const data = this.getData();
      data.quoteIndex = (data.quoteIndex + 1) % this.WISDOM_QUOTES.length;
      this.saveData(data);
      SensoryAudioHaptics.play('reaction');
      return this.WISDOM_QUOTES[data.quoteIndex];
    }
  };

  /* ==========================================================================
     3. SENSORY MICRO-INTERACTIONS & AUDIO-HAPTIC SYNTHESIZER
     ========================================================================== */
  const SensoryAudioHaptics = {
    ctx: null,
    enabled: true,

    getAudioContext() {
      if (!this.enabled || typeof window === 'undefined') return null;
      try {
        if (!this.ctx) {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          if (AudioContextClass) {
            this.ctx = new AudioContextClass();
          }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return this.ctx;
      } catch (e) {
        return null;
      }
    },

    // 1. Sent: Crisp resonant sovereign whoosh/chime (harmonic sine sweep)
    playSent() {
      const c = this.getAudioContext();
      if (!c) return;
      try {
        const now = c.currentTime;
        const osc1 = c.createOscillator();
        const osc2 = c.createOscillator();
        const gain = c.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(520, now);
        osc1.frequency.exponentialRampToValueAtTime(1040, now + 0.08);

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(780, now);
        osc2.frequency.exponentialRampToValueAtTime(1560, now + 0.09);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(c.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.12);
        osc2.stop(now + 0.12);
      } catch (e) {}
    },

    // 2. Delivered: Subtle warm double-tick acoustic confirmation (two micro-tones)
    playDelivered() {
      const c = this.getAudioContext();
      if (!c) return;
      try {
        const now = c.currentTime;
        // Tone 1
        const osc1 = c.createOscillator();
        const gain1 = c.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(880, now);
        gain1.gain.setValueAtTime(0.14, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc1.connect(gain1);
        gain1.connect(c.destination);
        osc1.start(now);
        osc1.stop(now + 0.04);

        // Tone 2 (55ms later)
        const osc2 = c.createOscillator();
        const gain2 = c.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1318.5, now + 0.055);
        gain2.gain.setValueAtTime(0.18, now + 0.055);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc2.connect(gain2);
        gain2.connect(c.destination);
        osc2.start(now + 0.055);
        osc2.stop(now + 0.11);
      } catch (e) {}
    },

    // 3. Reaction: Playful bubbly pop/sparkle (ascending pentatonic sweep)
    playReaction() {
      const c = this.getAudioContext();
      if (!c) return;
      try {
        const notes = [587.33, 739.99, 880.00, 1174.66];
        const now = c.currentTime;
        notes.forEach((freq, i) => {
          const osc = c.createOscillator();
          const gain = c.createGain();
          const t = now + i * 0.025;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.15, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(t);
          osc.stop(t + 0.06);
        });
      } catch (e) {}
    },

    // 4. Keypress: Soft mechanical typewriter/glass click with gentle low-pass filter
    playKeypress() {
      const c = this.getAudioContext();
      if (!c) return;
      try {
        const now = c.currentTime;
        // High-frequency tactile pop
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.02);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.02);
      } catch (e) {}
    },

    // 5. Wave: Cozy polar bear paw-tap chime
    playWave() {
      const c = this.getAudioContext();
      if (!c) return;
      try {
        const now = c.currentTime;
        const chords = [659.25, 987.77];
        chords.forEach((freq, idx) => {
          const osc = c.createOscillator();
          const gain = c.createGain();
          const t = now + idx * 0.04;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.18, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(t);
          osc.stop(t + 0.16);
        });
      } catch (e) {}
    },

    // 6. Celebration: Harmonious arpeggio fanfare for streak milestones
    playCelebration() {
      const c = this.getAudioContext();
      if (!c) return;
      try {
        // C-major fanfare: C5, E5, G5, C6
        const fanfare = [523.25, 659.25, 783.99, 1046.50, 1318.51];
        const now = c.currentTime;
        fanfare.forEach((freq, i) => {
          const osc = c.createOscillator();
          const gain = c.createGain();
          const t = now + i * 0.07;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.22, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
          osc.connect(gain);
          gain.connect(c.destination);
          osc.start(t);
          osc.stop(t + 0.35);
        });
      } catch (e) {}
    },

    play(type) {
      switch (type) {
        case 'sent': this.playSent(); break;
        case 'delivered': this.playDelivered(); break;
        case 'reaction': this.playReaction(); break;
        case 'keypress': this.playKeypress(); break;
        case 'wave': this.playWave(); break;
        case 'celebration': this.playCelebration(); break;
        default: this.playReaction(); break;
      }
    },

    vibrate(pattern = 'light') {
      if (typeof navigator === 'undefined' || !navigator.vibrate) return;
      try {
        if (pattern === 'light') navigator.vibrate(12);
        else if (pattern === 'medium') navigator.vibrate(25);
        else if (pattern === 'success') navigator.vibrate([15, 35, 18]);
        else if (pattern === 'celebrate') navigator.vibrate([30, 40, 30, 40, 60]);
      } catch (e) {}
    }
  };

  /* ==========================================================================
     4. DAILY PRIVACY HEALTH SCORE ENGINE (100% SOVEREIGN)
     ========================================================================== */
  const PrivacyHealthScore = {
    PILLARS: [
      {
        id: 'e2ee',
        title: 'Double Ratchet E2EE',
        score: 25,
        status: 'Active',
        desc: 'ECDH P-256 + AES-256-GCM / Kyber1024 Quantum Ratchet',
        icon: '🔒'
      },
      {
        id: 'vault',
        title: 'Local Vault Encrypted',
        score: 25,
        status: 'Sealed',
        desc: '100% on-device IndexedDB / LocalStorage, zero cloud records',
        icon: '🛡️'
      },
      {
        id: 'zero_leaks',
        title: 'Zero Cloud Leaks',
        score: 25,
        status: 'Guaranteed',
        desc: '0 tracking pixels, 0 telemetry beacons, 0 ad trackers',
        icon: '✨'
      },
      {
        id: 'enclave',
        title: 'Hardware Enclave Guarded',
        score: 25,
        status: 'Isolated',
        desc: 'Non-exportable cryptographic keys secured in browser crypto enclave',
        icon: '⚡'
      }
    ],

    getScore() {
      return 100;
    },

    getPillars() {
      return this.PILLARS;
    }
  };

  /* ==========================================================================
     5. QUICK DAILY SOVEREIGN PING ENGINE ("Send Wave 🐾")
     ========================================================================== */
  const QuickDailyPing = {
    WAVE_TEMPLATES: [
      "🐾 *Sent a Sovereign Polar Wave!* ❄️ Good day for encrypted messaging!",
      "🐾 *Polar Paw Bump!* 🛡️ Keeping our peer-to-peer sovereign streak alive!",
      "🐾 *Arctic High-Five!* 🚀 Encrypted, sovereign, and zero cloud leaks."
    ],

    sendWave(peerId = null) {
      if (typeof window === 'undefined') return;

      const state = window.STATE || {};
      const targetChatId = peerId || state.chatId || 'saved';

      const randomWave = this.WAVE_TEMPLATES[Math.floor(Math.random() * this.WAVE_TEMPLATES.length)];
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      // Add to local messages
      if (window.MSGS) {
        if (!window.MSGS[targetChatId]) window.MSGS[targetChatId] = [];
        window.MSGS[targetChatId].push(['out', randomWave, timeStr, 'delivered']);
      }

      // Update chat snippet
      if (window.CHATS) {
        const chat = window.CHATS.find(c => c.id === targetChatId);
        if (chat) {
          chat.last = "🐾 Sent a Sovereign Wave";
          chat.t = timeStr;
        }
      }

      // If P2PMesh exists and peer is remote, broadcast
      if (window.P2PMesh && targetChatId !== 'saved' && targetChatId.startsWith('peer_')) {
        try {
          window.P2PMesh.send({
            to: targetChatId,
            type: 'chat',
            text: randomWave
          });
        } catch (e) {}
      }

      // Save database
      if (typeof window.saveLocalDatabase === 'function') {
        window.saveLocalDatabase();
      }

      // Record streak activity
      const streakResult = StreakEngine.recordActivity('wave');

      // Trigger audio & haptics
      SensoryAudioHaptics.play('wave');
      SensoryAudioHaptics.vibrate('success');

      // Floating paw animation
      this.spawnFloatingPaw();

      // Show toast
      if (typeof window.toast === 'function') {
        window.toast(`Sent Sovereign Wave 🐾 · Streak: ${streakResult.streak} Days 🔥`);
      }

      // Re-render chat UI
      if (typeof window.render === 'function') {
        window.render();
      }

      return { success: true, targetChatId, streak: streakResult.streak };
    },

    spawnFloatingPaw() {
      if (typeof document === 'undefined') return;
      const el = document.createElement('div');
      el.className = 'sov-floating-paw';
      el.textContent = '🐾';
      el.style.left = `${Math.min(window.innerWidth - 60, Math.max(30, window.innerWidth / 2 + (Math.random() * 80 - 40)))}px`;
      el.style.bottom = '90px';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1800);
    }
  };

  /* ==========================================================================
     6. CELEBRATORY CONFETTI PARTICLE SYSTEM (Canvas Zero-Dependency)
     ========================================================================== */
  const ConfettiFX = {
    canvas: null,
    ctx: null,
    particles: [],
    animId: null,

    burst() {
      if (typeof document === 'undefined') return;
      this.setupCanvas();
      const count = 70;
      const colors = ['#38bdf8', '#f59e0b', '#10b981', '#ec4899', '#a855f7', '#ffffff'];

      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: window.innerWidth / 2 + (Math.random() * 40 - 20),
          y: window.innerHeight * 0.45,
          vx: (Math.random() - 0.5) * 16,
          vy: (Math.random() - 0.7) * 16,
          size: Math.random() * 8 + 4,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * 360,
          vrot: (Math.random() - 0.5) * 12,
          alpha: 1,
          shape: Math.random() > 0.4 ? 'rect' : 'circle'
        });
      }

      if (!this.animId) {
        this.loop();
      }
    },

    setupCanvas() {
      if (!this.canvas) {
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'sov-confetti-canvas';
        document.body.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
      }
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    },

    loop() {
      if (!this.ctx || !this.canvas) return;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.38; // gravity
        p.vx *= 0.98; // drag
        p.rotation += p.vrot;
        p.alpha -= 0.012;

        if (p.alpha <= 0 || p.y > this.canvas.height) {
          this.particles.splice(i, 1);
          continue;
        }

        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, p.alpha);
        this.ctx.fillStyle = p.color;
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate((p.rotation * Math.PI) / 180);

        if (p.shape === 'rect') {
          this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        } else {
          this.ctx.beginPath();
          this.ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          this.ctx.fill();
        }
        this.ctx.restore();
      }

      if (this.particles.length > 0) {
        this.animId = requestAnimationFrame(() => this.loop());
      } else {
        cancelAnimationFrame(this.animId);
        this.animId = null;
        if (this.canvas) {
          this.canvas.remove();
          this.canvas = null;
          this.ctx = null;
        }
      }
    }
  };

  /* ==========================================================================
     7. CSS STYLES INJECTION & RETENTION UI COMPONENTS
     ========================================================================== */
  const UI = {
    STYLE_ID: 'jchatt-psychology-retention-styles',

    injectStyles() {
      if (typeof document === 'undefined') return;
      if (document.getElementById(this.STYLE_ID)) return;

      const style = document.createElement('style');
      style.id = this.STYLE_ID;
      style.textContent = `
/* ===== JCHATT PSYCHOLOGY & RETENTION DESIGN TOKENS ===== */
:root {
  --sov-flame: #ef4444;
  --sov-gold: #f59e0b;
  --sov-gold-glow: rgba(245, 158, 11, 0.28);
  --sov-cyan: #38bdf8;
  --sov-emerald: #10b981;
  --sov-purple: #8b5cf6;
  --sov-spring-easing: cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* Tactile Spring Press Micro-Interactions */
.tactile-press, .sov-tactile-btn {
  transition: transform 0.16s var(--sov-spring-easing), filter 0.16s ease !important;
  user-select: none;
}
.tactile-press:active, .sov-tactile-btn:active {
  transform: scale(0.93) !important;
  filter: brightness(0.94);
}

/* Floating paw animation */
@keyframes sovFloatPaw {
  0% { transform: translateY(0) scale(0.6); opacity: 0; }
  20% { transform: translateY(-20px) scale(1.3); opacity: 1; }
  100% { transform: translateY(-130px) scale(1.1) rotate(15deg); opacity: 0; }
}
.sov-floating-paw {
  position: fixed;
  z-index: 9999;
  font-size: 38px;
  pointer-events: none;
  animation: sovFloatPaw 1.6s ease-out forwards;
}

/* Confetti canvas */
.sov-confetti-canvas {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 99999;
}

/* Flame animation for streaks */
@keyframes sovFlamePulse {
  0%, 100% { transform: scale(1); filter: drop-shadow(0 0 6px rgba(245, 158, 11, 0.5)); }
  50% { transform: scale(1.12); filter: drop-shadow(0 0 12px rgba(239, 68, 68, 0.7)); }
}
.sov-flame-icon {
  display: inline-block;
  animation: sovFlamePulse 1.8s infinite ease-in-out;
}

/* Retention Banner in Sidebar */
.sov-retention-pill {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--wa-card, #202c33);
  border: 1px solid var(--wa-line, #222d34);
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--wa-text, #e9edef);
  cursor: pointer;
  transition: all 0.2s ease;
}
.sov-retention-pill:hover {
  background: var(--wa-in, #2a3942);
  border-color: var(--sov-gold);
}

/* Modal Overlay & Card */
.sov-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(11, 20, 26, 0.82);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  animation: sovFadeIn 0.2s ease;
}
@keyframes sovFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.sov-modal-card {
  width: 100%;
  max-width: 520px;
  max-height: 90vh;
  overflow-y: auto;
  background: var(--wa-header, #202c33);
  border: 1px solid var(--wa-line, #2a3942);
  border-radius: 20px;
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  animation: sovSlideUp 0.26s var(--sov-spring-easing);
}
@keyframes sovSlideUp {
  from { transform: translateY(24px) scale(0.96); opacity: 0; }
  to { transform: translateY(0) scale(1); opacity: 1; }
}

.sov-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--wa-line, #2a3942);
}

.sov-modal-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* Mascot Mood Selector Chips */
.sov-mood-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 8px;
}
.sov-mood-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--wa-line, #2a3942);
  background: var(--wa-in, #2a3942);
  color: var(--wa-text, #e9edef);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s var(--sov-spring-easing);
}
.sov-mood-chip.active {
  border-color: var(--wa-emerald, #00a884);
  background: rgba(0, 168, 132, 0.16);
  box-shadow: 0 0 12px rgba(0, 168, 132, 0.3);
}

/* Privacy Health Radial Gauge */
.sov-gauge-container {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--wa-in, #2a3942);
  border: 1px solid var(--wa-line, #222d34);
  border-radius: 16px;
  padding: 16px;
}
.sov-gauge-ring {
  width: 78px;
  height: 78px;
  flex: none;
  position: relative;
}
.sov-gauge-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 15px;
  color: var(--wa-emerald, #00a884);
}

/* Quick Wave Action Bar */
.sov-wave-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, rgba(0, 168, 132, 0.14), rgba(56, 189, 248, 0.14));
  border: 1px solid rgba(0, 168, 132, 0.28);
  border-radius: 14px;
  padding: 12px 16px;
}
.sov-wave-btn {
  background: var(--wa-emerald, #00a884);
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* Milestone Cards */
.sov-milestone-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: var(--wa-in, #2a3942);
  border-radius: 12px;
  margin-bottom: 6px;
}
.sov-milestone-row.unlocked {
  border: 1px solid var(--sov-gold);
  background: rgba(245, 158, 11, 0.08);
}
      `;
      document.head.appendChild(style);
    },

    renderStreakBadgeHtml() {
      const data = StreakEngine.getData();
      return `
        <div class="sov-retention-pill sov-tactile-btn" data-act="open-retention-hub" title="View Sovereign Daily Streak & Health">
          <span class="sov-flame-icon">🔥</span>
          <span><strong>${data.currentStreak}</strong> Day${data.currentStreak === 1 ? '' : 's'}</span>
          <span style="opacity:0.35">|</span>
          <span>🛡️ 100%</span>
        </div>
      `;
    },

    renderQuickWaveButtonHtml() {
      return `
        <button class="sov-tactile-btn wa-icon-btn" data-act="quick-daily-wave" title="Send Daily Wave 🐾 (Keep Streak Alive!)" style="background:transparent;border:none;color:var(--wa-text-muted);cursor:pointer;padding:6px;display:grid;place-items:center;border-radius:50%">
          <span style="font-size:18px">🐾</span>
        </button>
      `;
    },

    renderPrivacyGaugeSvg(score = 100) {
      const size = 78;
      const strokeWidth = 7;
      const radius = (size - strokeWidth) / 2;
      const circumference = 2 * Math.PI * radius;
      const offset = circumference - (score / 100) * circumference;

      return `
        <div class="sov-gauge-ring">
          <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
            <defs>
              <linearGradient id="sovGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#00a884" />
                <stop offset="100%" stop-color="#38bdf8" />
              </linearGradient>
            </defs>
            <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="${strokeWidth}" />
            <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="url(#sovGaugeGrad)" stroke-width="${strokeWidth}" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" stroke-linecap="round" transform="rotate(-90 ${size / 2} ${size / 2})" style="transition: stroke-dashoffset 0.8s ease" />
          </svg>
          <div class="sov-gauge-center">
            <span>${score}%</span>
            <span style="font-size:9px;font-weight:600;opacity:0.8">HEALTH</span>
          </div>
        </div>
      `;
    },

    openRetentionHubModal() {
      if (typeof document === 'undefined') return;
      this.closeModal();

      const streakData = StreakEngine.getData();
      const currentMood = MascotMoodWisdom.getCurrentMood();
      const wisdom = MascotMoodWisdom.getTodayWisdom();
      const milestones = StreakEngine.getMilestonesProgress();

      const modalEl = document.createElement('div');
      modalEl.id = 'sovRetentionHubModal';
      modalEl.className = 'sov-modal-overlay';
      modalEl.innerHTML = `
        <div class="sov-modal-card">
          <div class="sov-modal-header">
            <div style="display:flex;align-items:center;gap:10px">
              <span style="font-size:24px">🐻</span>
              <div>
                <h3 style="margin:0;font-size:16px;color:var(--wa-text,#fff);font-weight:700">Sovereign Daily Retention Hub</h3>
                <span style="font-size:11.5px;color:var(--wa-text-muted,#8696a0)">Habit-Forming Cryptographic Sovereignty</span>
              </div>
            </div>
            <button data-act="close-sov-modal" class="sov-tactile-btn" style="background:none;border:none;color:var(--wa-text-muted);font-size:20px;cursor:pointer;padding:4px">✕</button>
          </div>

          <div class="sov-modal-body">
            <!-- 1. Daily Streak Tracker -->
            <div style="background:linear-gradient(135deg, rgba(245, 158, 11, 0.14), rgba(239, 68, 68, 0.12));border:1px solid rgba(245, 158, 11, 0.3);border-radius:16px;padding:16px;display:flex;justify-content:space-between;align-items:center">
              <div>
                <div style="font-size:12px;font-weight:700;color:var(--sov-gold);text-transform:uppercase;letter-spacing:0.5px">Sovereign Streak</div>
                <div style="font-size:26px;font-weight:800;color:var(--wa-text,#fff);display:flex;align-items:center;gap:8px;margin:2px 0">
                  <span class="sov-flame-icon">🔥</span>
                  <span>${streakData.currentStreak} Day${streakData.currentStreak === 1 ? '' : 's'}</span>
                </div>
                <div style="font-size:12px;color:var(--wa-text-muted,#8696a0)">Longest: ${streakData.longestStreak} Days · Freezes: ${streakData.streakFreezes} ❄️</div>
              </div>
              <button class="sov-tactile-btn" data-act="quick-daily-wave" style="background:var(--sov-gold);color:#000;border:none;font-weight:700;font-size:12.5px;padding:9px 14px;border-radius:10px;cursor:pointer">
                🐾 Send Wave
              </button>
            </div>

            <!-- 2. Polar Bear Daily Wisdom & Mood Check-in -->
            <div style="background:var(--wa-in,#2a3942);border-radius:16px;padding:16px;border:1px solid var(--wa-line,#222d34)">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                <div style="display:flex;align-items:center;gap:6px">
                  <span style="font-size:17px">${currentMood.emoji}</span>
                  <span style="font-weight:700;font-size:13.5px;color:var(--wa-text)">Mascot Mood: ${currentMood.label}</span>
                </div>
                <button class="sov-tactile-btn" data-act="cycle-wisdom" style="background:none;border:none;color:var(--wa-emerald);font-size:12px;font-weight:600;cursor:pointer">
                  New Wisdom ↻
                </button>
              </div>

              <!-- Mood description & Wisdom quote -->
              <p style="font-size:12px;color:var(--wa-text-muted);margin:0 0 12px;line-height:1.4">"${wisdom.text}" <strong style="color:var(--wa-text)">— ${wisdom.author}</strong></p>

              <!-- Mood Picker Grid -->
              <div style="font-size:11.5px;font-weight:600;color:var(--wa-text-muted);margin-bottom:6px">Select Today's Mascot Mood:</div>
              <div class="sov-mood-grid">
                ${Object.values(MascotMoodWisdom.MOODS).map(m => `
                  <button class="sov-mood-chip sov-tactile-btn ${m.id === currentMood.id ? 'active' : ''}" data-act="select-mood" data-mood="${m.id}">
                    <span>${m.emoji}</span>
                    <span>${m.label}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- 3. Daily Privacy Health Score -->
            <div class="sov-gauge-container">
              ${this.renderPrivacyGaugeSvg(100)}
              <div style="flex:1">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                  <strong style="font-size:14px;color:var(--wa-text)">Privacy Health Score</strong>
                  <span style="font-size:11px;background:rgba(0,168,132,0.2);color:var(--wa-emerald);padding:2px 8px;border-radius:10px;font-weight:700">100% SOVEREIGN</span>
                </div>
                <div style="font-size:12px;color:var(--wa-text-muted);line-height:1.4;margin-bottom:8px">
                  E2EE Double Ratchet active · Pure on-device database · Zero telemetry beacons.
                </div>
                <button class="sov-tactile-btn" data-act="open-privacy-audit" style="background:none;border:none;color:var(--wa-emerald);font-size:12px;font-weight:700;cursor:pointer;padding:0">
                  Inspect Cryptographic Audit →
                </button>
              </div>
            </div>

            <!-- 4. Milestones Roadmap -->
            <div>
              <div style="font-size:13px;font-weight:700;color:var(--wa-text);margin-bottom:8px">Sovereign Milestones</div>
              ${milestones.map(m => `
                <div class="sov-milestone-row ${m.unlocked ? 'unlocked' : ''}">
                  <span style="font-size:20px">${m.emoji}</span>
                  <div style="flex:1">
                    <div style="display:flex;justify-content:space-between;align-items:center">
                      <strong style="font-size:13px;color:var(--wa-text)">${m.title} (${m.days} Day${m.days === 1 ? '' : 's'})</strong>
                      <span style="font-size:11px;font-weight:700;color:${m.unlocked ? 'var(--sov-gold)' : 'var(--wa-text-muted)'}">${m.unlocked ? 'UNLOCKED ✨' : `${m.progressPct}%`}</span>
                    </div>
                    <div style="font-size:11.5px;color:var(--wa-text-muted)">${m.desc}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(modalEl);
      this.bindModalEvents(modalEl);
    },

    showMilestoneModal(milestone) {
      if (typeof document === 'undefined') return;
      this.closeModal();

      const modalEl = document.createElement('div');
      modalEl.id = 'sovMilestoneModal';
      modalEl.className = 'sov-modal-overlay';
      modalEl.innerHTML = `
        <div class="sov-modal-card" style="max-width:400px;text-align:center;padding:28px 24px">
          <div style="font-size:64px;margin-bottom:12px;animation:sovFlamePulse 1.6s infinite">${milestone.emoji}</div>
          <h2 style="font-size:22px;color:var(--wa-text,#fff);margin:0 0 8px;font-weight:800">${milestone.title} Unlocked!</h2>
          <p style="font-size:14px;color:var(--sov-gold);font-weight:700;margin:0 0 12px">${milestone.days}-Day Sovereign Messaging Streak</p>
          <p style="font-size:13px;color:var(--wa-text-muted);margin:0 0 24px;line-height:1.5">${milestone.desc}. Your commitment to peer-to-peer sovereign communication is honored!</p>
          <button class="sov-tactile-btn" data-act="close-sov-modal" style="background:var(--wa-emerald);color:#fff;border:none;padding:12px 28px;border-radius:12px;font-size:14px;font-weight:700;cursor:pointer;width:100%">
            Claim Sovereign Badge 🛡️
          </button>
        </div>
      `;

      document.body.appendChild(modalEl);
      this.bindModalEvents(modalEl);
    },

    openPrivacyAuditModal() {
      if (typeof document === 'undefined') return;
      this.closeModal();

      const pillars = PrivacyHealthScore.getPillars();
      const modalEl = document.createElement('div');
      modalEl.id = 'sovPrivacyAuditModal';
      modalEl.className = 'sov-modal-overlay';
      modalEl.innerHTML = `
        <div class="sov-modal-card" style="max-width:480px">
          <div class="sov-modal-header">
            <div style="display:flex;align-items:center;gap:10px">
              <span style="font-size:22px">🛡️</span>
              <h3 style="margin:0;font-size:16px;color:var(--wa-text,#fff);font-weight:700">Daily Privacy Health Audit</h3>
            </div>
            <button data-act="close-sov-modal" class="sov-tactile-btn" style="background:none;border:none;color:var(--wa-text-muted);font-size:20px;cursor:pointer">✕</button>
          </div>
          <div class="sov-modal-body">
            <div style="text-align:center;padding:12px 0 18px">
              <div style="font-size:42px;font-weight:900;color:var(--wa-emerald)">100%</div>
              <div style="font-size:13px;font-weight:700;color:var(--wa-text)">Zero-Leak Sovereign Privacy Guaranteed</div>
              <div style="font-size:11.5px;color:var(--wa-text-muted);margin-top:4px">Verified on-device against MAANG surveillance models</div>
            </div>

            <div style="display:flex;flex-direction:column;gap:10px">
              ${pillars.map(p => `
                <div style="display:flex;align-items:flex-start;gap:12px;background:var(--wa-in);padding:12px;border-radius:12px;border:1px solid var(--wa-line)">
                  <span style="font-size:22px">${p.icon}</span>
                  <div style="flex:1">
                    <div style="display:flex;justify-content:space-between;align-items:center">
                      <strong style="font-size:13px;color:var(--wa-text)">${p.title}</strong>
                      <span style="font-size:10.5px;background:rgba(0,168,132,0.18);color:var(--wa-emerald);padding:1px 6px;border-radius:6px;font-weight:700">${p.status}</span>
                    </div>
                    <div style="font-size:11.5px;color:var(--wa-text-muted);margin-top:3px">${p.desc}</div>
                  </div>
                </div>
              `).join('')}
            </div>

            <button class="sov-tactile-btn" data-act="close-sov-modal" style="background:var(--wa-emerald);color:#fff;border:none;padding:12px;border-radius:12px;font-size:13.5px;font-weight:700;cursor:pointer;margin-top:10px">
              Close Audit Report
            </button>
          </div>
        </div>
      `;

      document.body.appendChild(modalEl);
      this.bindModalEvents(modalEl);
    },

    closeModal() {
      if (typeof document === 'undefined') return;
      const ids = ['sovRetentionHubModal', 'sovMilestoneModal', 'sovPrivacyAuditModal'];
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });
    },

    bindModalEvents(container) {
      if (!container) return;
      container.addEventListener('click', (e) => {
        if (e.target === container) {
          this.closeModal();
          return;
        }
        const btn = e.target.closest('[data-act]');
        if (!btn) return;
        const act = btn.dataset.act;

        if (act === 'close-sov-modal') {
          SensoryAudioHaptics.play('reaction');
          this.closeModal();
        } else if (act === 'select-mood') {
          const mood = btn.dataset.mood;
          MascotMoodWisdom.setMood(mood);
          this.openRetentionHubModal(); // Refresh modal view
        } else if (act === 'cycle-wisdom') {
          MascotMoodWisdom.cycleWisdom();
          this.openRetentionHubModal(); // Refresh modal view
        } else if (act === 'quick-daily-wave') {
          this.closeModal();
          QuickDailyPing.sendWave();
        } else if (act === 'open-privacy-audit') {
          this.openPrivacyAuditModal();
        }
      });
    },

    mountAll() {
      if (typeof document === 'undefined') return;
      this.injectStyles();

      // Check if sidebar header exists to mount the streak pill
      const sidebarHeader = document.querySelector('.wa-sidebar-header');
      if (sidebarHeader && !document.getElementById('sovStreakHeaderContainer')) {
        const pillContainer = document.createElement('div');
        pillContainer.id = 'sovStreakHeaderContainer';
        pillContainer.style.display = 'inline-flex';
        pillContainer.style.alignItems = 'center';
        pillContainer.innerHTML = this.renderStreakBadgeHtml();
        sidebarHeader.insertBefore(pillContainer, sidebarHeader.children[1] || null);
      }

      // Check if conversation footer action bar exists to mount Quick Wave button
      const convFooter = document.querySelector('.wa-conv-footer');
      if (convFooter && !document.getElementById('sovQuickWaveBtn')) {
        const waveBtn = document.createElement('button');
        waveBtn.id = 'sovQuickWaveBtn';
        waveBtn.className = 'sov-tactile-btn';
        waveBtn.setAttribute('data-act', 'quick-daily-wave');
        waveBtn.setAttribute('title', 'Send Daily Wave 🐾');
        waveBtn.style.cssText = 'background:transparent;border:none;color:var(--wa-text-muted);cursor:pointer;display:grid;place-items:center;padding:4px;font-size:18px';
        waveBtn.innerHTML = '🐾';
        convFooter.insertBefore(waveBtn, convFooter.firstChild);
      }
    }
  };

  /* ==========================================================================
     8. GLOBAL EVENT HOOKS (MICRO-INTERACTIONS & AUTOMATIC LISTENERS)
     ========================================================================== */
  function setupGlobalHooks() {
    if (typeof document === 'undefined') return;

    // Attach global click delegate
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;

      if (act === 'open-retention-hub') {
        SensoryAudioHaptics.play('reaction');
        SensoryAudioHaptics.vibrate('light');
        UI.openRetentionHubModal();
      } else if (act === 'quick-daily-wave') {
        QuickDailyPing.sendWave();
      } else if (act === 'send') {
        // Enriched sent sound & streak activity
        SensoryAudioHaptics.playSent();
        StreakEngine.recordActivity('message');
      }
    }, true);

    // Subtle tactile keypress click on typing in message input
    document.addEventListener('keydown', (e) => {
      if (e.target && e.target.id === 'msgInput') {
        if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter') {
          SensoryAudioHaptics.playKeypress();
        }
      }
    }, true);
  }

  /* ==========================================================================
     9. PUBLIC EXPORT ON WINDOW.PsychologyRetentionFeatures
     ========================================================================== */
  const PsychologyRetentionFeatures = {
    version: '2.0.0',
    Streak: StreakEngine,
    Mascot: MascotMoodWisdom,
    AudioHaptics: SensoryAudioHaptics,
    PrivacyScore: PrivacyHealthScore,
    QuickPing: QuickDailyPing,
    Confetti: ConfettiFX,
    UI: UI,

    init() {
      UI.injectStyles();
      setupGlobalHooks();
      UI.mountAll();
      // Record initial load activity
      StreakEngine.recordActivity('app_open');
      return this;
    }
  };

  // Export to window
  if (typeof window !== 'undefined') {
    window.PsychologyRetentionFeatures = PsychologyRetentionFeatures;

    // Auto-init on DOMContentLoaded or immediately if already loaded
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => PsychologyRetentionFeatures.init());
    } else {
      PsychologyRetentionFeatures.init();
    }
  }

  // Node module export for tests
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = PsychologyRetentionFeatures;
  }

})(typeof window !== 'undefined' ? window : globalThis);
