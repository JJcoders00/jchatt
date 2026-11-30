/**
 * JChatt Sovereign Messenger - Voice Memo & Photo Media Advanced Engine
 * 
 * Features:
 * 1. Voice Message Speed Selector (1x -> 1.5x -> 2x cycle button with instant audio.playbackRate update)
 * 2. Interactive Waveform Audio Scrubber (28 dynamic bars, click & drag scrubbing, animated progress fill)
 * 3. Photo Media Enhancements (Multi-photo attachments with thumbnail carousel, caption input, Fullscreen Lightbox with Zoom +, Zoom -, Reset, and Download Photo)
 * 4. Real-time Audio Visualizer during recording (Animated frequency bars reactive to mic audio / voice rhythm)
 * 
 * Exported onto: window.VoiceMediaFeatures
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.VoiceMediaFeatures = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ==========================================================================
     CSS STYLES INJECTION
     ========================================================================== */
  const VM_STYLES = `
    /* === Voice Memo Speed Selector === */
    .vm-speed-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.12);
      color: var(--wa-text, #e9edef);
      border: 1px solid rgba(255, 255, 255, 0.18);
      cursor: pointer;
      margin-left: 6px;
      transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
      user-select: none;
      line-height: 1;
      flex-shrink: 0;
    }
    .vm-speed-btn:hover {
      background: rgba(255, 255, 255, 0.22);
      border-color: rgba(255, 255, 255, 0.3);
      transform: translateY(-1px);
    }
    .vm-speed-btn:active {
      transform: scale(0.92);
    }
    .vm-speed-btn.active-speed {
      background: rgba(37, 211, 102, 0.2);
      color: var(--wa-emerald, #25d366);
      border-color: rgba(37, 211, 102, 0.5);
      box-shadow: 0 0 8px rgba(37, 211, 102, 0.25);
    }

    /* === Interactive Waveform Audio Scrubber === */
    .wa-waveform.vm-waveform {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px 2px;
      min-width: 230px;
      max-width: 340px;
      user-select: none;
    }
    .vm-play-btn {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: var(--wa-emerald, #25d366);
      color: #ffffff;
      border: none;
      display: grid;
      place-items: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: transform 0.15s ease, background 0.15s ease;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
    }
    .vm-play-btn:hover {
      background: #1eb857;
      transform: scale(1.05);
    }
    .vm-play-btn:active {
      transform: scale(0.95);
    }
    .vm-waveform-track {
      display: flex;
      align-items: center;
      gap: 2.5px;
      height: 28px;
      flex: 1;
      cursor: pointer;
      position: relative;
      padding: 2px 0;
      touch-action: none;
    }
    .vm-bar-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      flex: 1;
      pointer-events: none;
    }
    .vm-bar {
      width: 3px;
      border-radius: 2px;
      background: rgba(255, 255, 255, 0.28);
      transition: background 0.08s ease;
      pointer-events: none;
    }
    .vm-bar.active {
      background: var(--wa-emerald, #25d366);
    }
    .vm-scrub-thumb {
      position: absolute;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #ffffff;
      box-shadow: 0 0 6px rgba(37, 211, 102, 0.9), 0 2px 4px rgba(0, 0, 0, 0.3);
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.15s ease;
      left: 0%;
      z-index: 2;
    }
    .vm-waveform:hover .vm-scrub-thumb,
    .vm-waveform.playing .vm-scrub-thumb,
    .vm-waveform.scrubbing .vm-scrub-thumb {
      opacity: 1;
    }

    /* === Real-time Audio Visualizer during recording === */
    .vm-recording-visualizer {
      display: flex;
      align-items: center;
      gap: 2.5px;
      height: 26px;
      padding: 0 10px;
      flex: 1;
      justify-content: center;
      overflow: hidden;
    }
    .vm-rec-bar {
      width: 3px;
      border-radius: 2px;
      background: var(--wa-emerald, #25d366);
      min-height: 4px;
      height: 4px;
      transition: height 0.06s ease;
      box-shadow: 0 0 4px rgba(37, 211, 102, 0.3);
    }

    /* === Photo Media & Lightbox === */
    .vm-photo-caption {
      padding: 6px 4px 2px;
      font-size: 13.5px;
      color: var(--wa-text, #e9edef);
      line-height: 1.4;
      word-break: break-word;
    }
    .vm-lightbox-overlay {
      position: fixed;
      inset: 0;
      z-index: 3000;
      background: rgba(0, 0, 0, 0.94);
      backdrop-filter: blur(12px);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      animation: vmFadeIn 0.2s ease;
    }
    @keyframes vmFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .vm-lightbox-toolbar {
      position: absolute;
      top: 18px;
      right: 22px;
      display: flex;
      align-items: center;
      gap: 8px;
      z-index: 3100;
    }
    .vm-lightbox-btn {
      background: rgba(255, 255, 255, 0.15);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #ffffff;
      padding: 7px 12px;
      border-radius: 20px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      backdrop-filter: blur(10px);
      transition: all 0.15s ease;
      user-select: none;
      line-height: 1;
    }
    .vm-lightbox-btn:hover {
      background: rgba(255, 255, 255, 0.28);
      transform: translateY(-1px);
    }
    .vm-lightbox-btn:active {
      transform: scale(0.95);
    }
    .vm-download-btn {
      background: var(--wa-emerald, #25d366);
      color: #ffffff;
      border-color: transparent;
      box-shadow: 0 2px 10px rgba(37, 211, 102, 0.35);
    }
    .vm-download-btn:hover {
      background: #1eb857;
    }
    .vm-zoom-badge {
      font-size: 12px;
      font-weight: 700;
      color: #ffffff;
      min-width: 48px;
      text-align: center;
      background: rgba(0, 0, 0, 0.5);
      padding: 5px 8px;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      user-select: none;
    }
    .vm-lightbox-viewport {
      position: relative;
      width: 100vw;
      height: calc(100vh - 90px);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      user-select: none;
    }
    .vm-lightbox-img {
      max-width: 90vw;
      max-height: 82vh;
      object-fit: contain;
      border-radius: 10px;
      box-shadow: 0 24px 70px rgba(0, 0, 0, 0.7);
      will-change: transform;
      user-select: none;
      -webkit-user-drag: none;
    }
    .vm-lightbox-caption {
      position: absolute;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(11, 20, 26, 0.88);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.12);
      color: #e9edef;
      padding: 10px 24px;
      border-radius: 24px;
      font-size: 14px;
      max-width: 80vw;
      text-align: center;
      z-index: 3100;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
    }

    /* === Multi-Photo Attachment Preview Modal === */
    .vm-media-modal-overlay {
      position: fixed;
      inset: 0;
      z-index: 3000;
      background: rgba(0, 0, 0, 0.9);
      backdrop-filter: blur(12px);
      display: flex;
      align-items: center;
      justify-content: center;
      animation: vmFadeIn 0.2s ease;
    }
    .vm-media-modal-box {
      width: 580px;
      max-width: 94vw;
      max-height: 90vh;
      background: var(--wa-card, #111b21);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 18px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.7);
    }
    .vm-media-modal-header {
      padding: 14px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--wa-line, rgba(255, 255, 255, 0.08));
    }
    .vm-media-preview-container {
      height: 300px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0b141a;
      position: relative;
      overflow: hidden;
    }
    .vm-media-preview-img {
      max-width: 94%;
      max-height: 94%;
      object-fit: contain;
      border-radius: 8px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
    }
    .vm-thumb-strip {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 16px;
      overflow-x: auto;
      background: rgba(0, 0, 0, 0.25);
      border-bottom: 1px solid var(--wa-line, rgba(255, 255, 255, 0.08));
    }
    .vm-thumb-card {
      position: relative;
      width: 64px;
      height: 64px;
      border-radius: 8px;
      overflow: hidden;
      border: 2px solid transparent;
      cursor: pointer;
      flex-shrink: 0;
      background: #111b21;
      transition: all 0.15s ease;
    }
    .vm-thumb-card.active {
      border-color: var(--wa-emerald, #25d366);
      box-shadow: 0 0 10px rgba(37, 211, 102, 0.4);
    }
    .vm-thumb-card img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .vm-thumb-remove {
      position: absolute;
      top: 3px;
      right: 3px;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.75);
      color: #fff;
      border: none;
      display: grid;
      place-items: center;
      font-size: 11px;
      cursor: pointer;
      transition: background 0.1s ease;
    }
    .vm-thumb-remove:hover {
      background: var(--wa-danger, #ef4444);
    }
    .vm-thumb-add-btn {
      width: 64px;
      height: 64px;
      border-radius: 8px;
      border: 2px dashed rgba(255, 255, 255, 0.25);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: var(--wa-text-muted, #8696a0);
      background: transparent;
      cursor: pointer;
      flex-shrink: 0;
      font-size: 11px;
      font-weight: 600;
      gap: 4px;
      transition: all 0.15s ease;
    }
    .vm-thumb-add-btn:hover {
      border-color: var(--wa-emerald, #25d366);
      color: var(--wa-emerald, #25d366);
      background: rgba(37, 211, 102, 0.05);
    }
    .vm-caption-bar {
      padding: 12px 16px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .vm-caption-input {
      flex: 1;
      background: var(--wa-in, #202c33);
      border: 1px solid var(--wa-line, rgba(255, 255, 255, 0.1));
      border-radius: 20px;
      padding: 10px 16px;
      font-size: 14px;
      color: var(--wa-text, #e9edef);
      font-family: inherit;
      outline: none;
      transition: border-color 0.15s ease;
    }
    .vm-caption-input:focus {
      border-color: var(--wa-emerald, #25d366);
    }
    .vm-media-modal-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 10px;
      padding: 8px 16px 16px;
    }
  `;

  /* ==========================================================================
     HELPERS & UTILITIES
     ========================================================================== */
  function injectStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('vm-features-styles')) return;
    const styleEl = document.createElement('style');
    styleEl.id = 'vm-features-styles';
    styleEl.textContent = VM_STYLES;
    document.head.appendChild(styleEl);
  }

  function escapeHtml(str) {
    if (typeof window !== 'undefined' && window.escapeHtml) {
      return window.escapeHtml(str);
    }
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function parseDurationSec(durStr) {
    if (!durStr) return 3;
    const parts = durStr.split(':');
    if (parts.length === 2) {
      return parseInt(parts[0], 10) * 60 + parseFloat(parts[1]);
    }
    return parseFloat(durStr) || 3;
  }

  function formatTime(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function generateWaveformHeights(seed, count = 28) {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = ((hash << 5) - hash) + seed.charCodeAt(i);
      hash |= 0;
    }
    const heights = [];
    const baseCurve = [6, 12, 18, 10, 16, 22, 14, 8, 20, 24, 16, 10, 14, 26, 20, 12, 18, 14, 8, 22, 16, 10, 16, 24, 14, 10, 14, 8];
    for (let i = 0; i < count; i++) {
      const pseudo = Math.abs(Math.sin((hash + i * 17) * 0.13));
      const base = baseCurve[i % baseCurve.length];
      const h = Math.round(6 + pseudo * (base - 6) + 4);
      heights.push(Math.max(6, Math.min(26, h)));
    }
    return heights;
  }

  /* ==========================================================================
     1. VOICE MESSAGE SPEED SELECTOR
     ========================================================================== */
  const VoiceSpeed = {
    speeds: [1, 1.5, 2],
    currentSpeed: 1,
    speedMap: {}, // msgId -> speed

    getSpeedForMsg(msgId) {
      return this.speedMap[msgId] || this.currentSpeed || 1;
    },

    cycleSpeed(msgId, btnElement) {
      const cur = this.getSpeedForMsg(msgId);
      let next = 1;
      if (cur === 1) next = 1.5;
      else if (cur === 1.5) next = 2;
      else next = 1;

      this.speedMap[msgId] = next;
      this.currentSpeed = next;

      // Update button text and visual state
      if (btnElement) {
        btnElement.textContent = `${next}x`;
        if (next > 1) {
          btnElement.classList.add('active-speed');
        } else {
          btnElement.classList.remove('active-speed');
        }
      }

      // If active audio is currently playing this voice memo, adjust rate immediately
      if (WaveformScrubber.activeAudio && WaveformScrubber.activeMsgId === msgId) {
        this.setPlaybackRate(WaveformScrubber.activeAudio, next);
      }

      if (typeof window !== 'undefined' && window.toast) {
        window.toast(`Playback speed: ${next}x`);
      }
      return next;
    },

    setPlaybackRate(audio, rate) {
      if (!audio) return;
      try {
        audio.playbackRate = rate;
      } catch (e) {
        console.warn('Could not set playback rate:', e);
      }
    }
  };

  /* ==========================================================================
     2. INTERACTIVE WAVEFORM AUDIO SCRUBBER
     ========================================================================== */
  const WaveformScrubber = {
    activeAudio: null,
    activeMsgId: null,
    isPlaying: false,
    isScrubbing: false,

    renderWaveform(audioUrl, duration, msgId) {
      const dur = duration || '0:03';
      const heights = generateWaveformHeights(audioUrl + msgId, 28);
      const curSpeed = VoiceSpeed.getSpeedForMsg(msgId);
      const isSpeedActive = curSpeed > 1;

      const barsHtml = heights.map((h, i) => `
        <div class="vm-bar-wrap" data-bar-idx="${i}" style="height:${h}px">
          <span class="vm-bar" style="height:${h}px"></span>
        </div>
      `).join('');

      return `
        <div class="wa-waveform waveform-container vm-waveform" data-msgid="${msgId}" data-url="${audioUrl}" data-duration="${dur}">
          <button class="wa-waveform-play vm-play-btn" data-act="play-audio" data-url="${audioUrl}" data-msgid="${msgId}" title="Play voice note">
            <svg class="vm-play-icon" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d="M7 4l13 8-13 8z"/>
            </svg>
          </button>
          <div class="wa-wave-bars voice-wave-bars vm-waveform-track" data-act="scrub-waveform" data-msgid="${msgId}">
            ${barsHtml}
            <div class="vm-scrub-thumb"></div>
          </div>
          <span class="vm-dur-text" style="font-size:11.5px;font-weight:700;color:var(--wa-text-muted);margin-left:4px;min-width:30px">${dur}</span>
          <button class="vm-speed-btn ${isSpeedActive ? 'active-speed' : ''}" data-act="cycle-voice-speed" data-msgid="${msgId}" title="Voice playback speed">${curSpeed}x</button>
        </div>
      `;
    },

    togglePlay(audioUrl, msgId, btnElement) {
      // If clicking already playing audio: toggle pause
      if (this.activeAudio && this.activeMsgId === msgId) {
        if (this.isPlaying) {
          this.pauseAudio(msgId);
        } else {
          this.resumeAudio(msgId);
        }
        return;
      }

      // Stop any other active audio
      this.stopCurrentAudio();

      // Start new audio
      this.playAudio(audioUrl, msgId, btnElement);
    },

    playAudio(audioUrl, msgId, btnElement) {
      if (!audioUrl) {
        if (typeof window !== 'undefined' && window.Sounds && window.Sounds.playSent) {
          window.Sounds.playSent();
        }
        return;
      }

      const audio = new Audio(audioUrl);
      const speed = VoiceSpeed.getSpeedForMsg(msgId);
      VoiceSpeed.setPlaybackRate(audio, speed);

      this.activeAudio = audio;
      this.activeMsgId = msgId;
      this.isPlaying = true;

      this.updatePlayBtnUi(msgId, true);

      audio.addEventListener('timeupdate', () => {
        if (!this.isScrubbing) {
          const cur = audio.currentTime;
          const dur = audio.duration || parseDurationSec(this.getTrackDuration(msgId));
          this.updateProgress(msgId, cur, dur);
        }
      });

      audio.addEventListener('ended', () => {
        this.isPlaying = false;
        this.updatePlayBtnUi(msgId, false);
        const dur = this.getTrackDuration(msgId);
        this.updateProgress(msgId, 0, parseDurationSec(dur));
      });

      audio.addEventListener('error', () => {
        console.warn('Audio playback failed or format unsupported, playing fallback sound');
        if (typeof window !== 'undefined' && window.Sounds && window.Sounds.playSent) {
          window.Sounds.playSent();
        }
        this.isPlaying = false;
        this.updatePlayBtnUi(msgId, false);
      });

      audio.play().catch(() => {
        if (typeof window !== 'undefined' && window.Sounds && window.Sounds.playSent) {
          window.Sounds.playSent();
        }
      });
    },

    pauseAudio(msgId) {
      if (this.activeAudio) {
        this.activeAudio.pause();
        this.isPlaying = false;
        this.updatePlayBtnUi(msgId, false);
      }
    },

    resumeAudio(msgId) {
      if (this.activeAudio) {
        this.activeAudio.play().then(() => {
          this.isPlaying = true;
          this.updatePlayBtnUi(msgId, true);
        }).catch(() => {});
      }
    },

    stopCurrentAudio() {
      if (this.activeAudio) {
        try {
          this.activeAudio.pause();
          this.activeAudio.currentTime = 0;
        } catch (e) {}
        if (this.activeMsgId) {
          this.updatePlayBtnUi(this.activeMsgId, false);
          const dur = this.getTrackDuration(this.activeMsgId);
          this.updateProgress(this.activeMsgId, 0, parseDurationSec(dur));
        }
        this.activeAudio = null;
        this.activeMsgId = null;
        this.isPlaying = false;
      }
    },

    updatePlayBtnUi(msgId, isPlaying) {
      const container = document.querySelector(`.vm-waveform[data-msgid="${msgId}"]`);
      if (!container) return;

      if (isPlaying) {
        container.classList.add('playing');
      } else {
        container.classList.remove('playing');
      }

      const btn = container.querySelector('.vm-play-btn, .wa-waveform-play');
      if (btn) {
        if (isPlaying) {
          btn.innerHTML = `
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" rx="1.5"/>
              <rect x="14" y="4" width="4" height="16" rx="1.5"/>
            </svg>
          `;
          btn.title = 'Pause';
        } else {
          btn.innerHTML = `
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d="M7 4l13 8-13 8z"/>
            </svg>
          `;
          btn.title = 'Play voice note';
        }
      }
    },

    getTrackDuration(msgId) {
      const container = document.querySelector(`.vm-waveform[data-msgid="${msgId}"]`);
      return container ? container.dataset.duration || '0:03' : '0:03';
    },

    updateProgress(msgId, currentTime, duration) {
      const container = document.querySelector(`.vm-waveform[data-msgid="${msgId}"]`);
      if (!container) return;

      const durSec = duration || parseDurationSec(container.dataset.duration);
      const ratio = durSec > 0 ? Math.max(0, Math.min(1, currentTime / durSec)) : 0;

      // Update bars
      const bars = container.querySelectorAll('.vm-bar');
      const activeCount = Math.round(ratio * bars.length);
      bars.forEach((bar, idx) => {
        if (idx < activeCount) {
          bar.classList.add('active');
        } else {
          bar.classList.remove('active');
        }
      });

      // Update scrubber thumb
      const thumb = container.querySelector('.vm-scrub-thumb');
      if (thumb) {
        thumb.style.left = `${(ratio * 100).toFixed(1)}%`;
      }

      // Update time text
      const durText = container.querySelector('.vm-dur-text');
      if (durText) {
        if (currentTime > 0) {
          durText.textContent = formatTime(currentTime);
        } else {
          durText.textContent = container.dataset.duration || '0:03';
        }
      }
    },

    handleSeek(trackEl, e) {
      const msgId = trackEl.dataset.msgid;
      const rect = trackEl.getBoundingClientRect();
      const clientX = e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));

      const container = trackEl.closest('.vm-waveform');
      const totalDurSec = parseDurationSec(container ? container.dataset.duration : '0:03');
      const seekTime = ratio * totalDurSec;

      this.updateProgress(msgId, seekTime, totalDurSec);

      // If active audio is for this message, update its current time
      if (this.activeAudio && this.activeMsgId === msgId) {
        try {
          this.activeAudio.currentTime = seekTime;
        } catch (err) {}
      }
      return seekTime;
    }
  };

  /* ==========================================================================
     3. PHOTO MEDIA ENHANCEMENTS & FULLSCREEN LIGHTBOX
     ========================================================================== */
  const PhotoMedia = {
    pendingFiles: [],
    activeIndex: 0,
    caption: '',

    // Lightbox state
    lightboxUrl: null,
    lightboxCaption: null,
    zoomScale: 1.0,
    panX: 0,
    panY: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,

    /* --- Multi-photo attachment preview modal --- */
    openAttachmentModal(fileList) {
      if (!fileList || fileList.length === 0) return;
      const files = Array.from(fileList);
      this.pendingFiles = files.map((file, idx) => ({
        id: 'file_' + Date.now() + '_' + idx,
        file: file,
        url: URL.createObjectURL(file),
        name: file.name
      }));
      this.activeIndex = 0;
      this.caption = '';
      this.renderPreviewModal();
    },

    addMoreFiles(fileList) {
      if (!fileList || fileList.length === 0) return;
      const newFiles = Array.from(fileList).map((file, idx) => ({
        id: 'file_' + Date.now() + '_' + idx,
        file: file,
        url: URL.createObjectURL(file),
        name: file.name
      }));
      this.pendingFiles.push(...newFiles);
      this.renderPreviewModal();
    },

    removeFile(index) {
      if (index >= 0 && index < this.pendingFiles.length) {
        const removed = this.pendingFiles.splice(index, 1)[0];
        if (removed && removed.url) {
          try { URL.revokeObjectURL(removed.url); } catch (e) {}
        }
        if (this.pendingFiles.length === 0) {
          this.closePreviewModal();
          return;
        }
        if (this.activeIndex >= this.pendingFiles.length) {
          this.activeIndex = this.pendingFiles.length - 1;
        }
        this.renderPreviewModal();
      }
    },

    setActivePreview(index) {
      if (index >= 0 && index < this.pendingFiles.length) {
        this.activeIndex = index;
        this.renderPreviewModal();
      }
    },

    renderPreviewModal() {
      let modal = document.getElementById('vmMediaModal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'vmMediaModal';
        modal.className = 'vm-media-modal-overlay';
        document.body.appendChild(modal);
      }

      if (this.pendingFiles.length === 0) {
        modal.style.display = 'none';
        return;
      }

      modal.style.display = 'flex';
      const activeItem = this.pendingFiles[this.activeIndex] || this.pendingFiles[0];

      const thumbsHtml = this.pendingFiles.map((item, idx) => `
        <div class="vm-thumb-card ${idx === this.activeIndex ? 'active' : ''}" data-act="vm-select-thumb" data-idx="${idx}">
          <img src="${item.url}" alt="Thumbnail">
          <button class="vm-thumb-remove" data-act="vm-remove-thumb" data-idx="${idx}" title="Remove photo">&times;</button>
        </div>
      `).join('');

      modal.innerHTML = `
        <div class="vm-media-modal-box">
          <div class="vm-media-modal-header">
            <div style="display:flex;align-items:center;gap:8px">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--wa-emerald)">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
              <h3 style="font-size:16px;font-weight:700;color:var(--wa-text);margin:0">Preview Media</h3>
              <span style="font-size:12px;background:rgba(255,255,255,0.1);padding:2px 8px;border-radius:12px;color:var(--wa-text-muted)">
                ${this.pendingFiles.length} photo${this.pendingFiles.length > 1 ? 's' : ''}
              </span>
            </div>
            <button class="vm-lightbox-btn" data-act="vm-cancel-media" style="padding:4px 8px;border-radius:50%;width:30px;height:30px">&times;</button>
          </div>

          <div class="vm-media-preview-container">
            <img class="vm-media-preview-img" src="${activeItem.url}" alt="Preview">
          </div>

          <div class="vm-thumb-strip">
            ${thumbsHtml}
            <button class="vm-thumb-add-btn" data-act="vm-add-more-photos" title="Add more photos">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              <span>Add</span>
            </button>
            <input type="file" id="vmAddMoreInput" accept="image/*" multiple style="display:none">
          </div>

          <div class="vm-caption-bar">
            <input type="text" id="vmMediaCaptionInput" class="vm-caption-input" placeholder="Add a caption..." value="${escapeHtml(this.caption)}" autocomplete="off">
          </div>

          <div class="vm-media-modal-actions">
            <button class="vm-lightbox-btn" data-act="vm-cancel-media" style="color:var(--wa-text-muted)">Cancel</button>
            <button class="vm-lightbox-btn vm-download-btn" data-act="vm-send-media" style="padding:9px 20px;font-size:13px;border-radius:24px">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right:6px">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
              Send ${this.pendingFiles.length > 1 ? `(${this.pendingFiles.length})` : ''}
            </button>
          </div>
        </div>
      `;

      const captionInp = modal.querySelector('#vmMediaCaptionInput');
      if (captionInp) {
        captionInp.addEventListener('input', (e) => {
          this.caption = e.target.value;
        });
        captionInp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            this.sendPendingMedia();
          }
        });
      }
    },

    closePreviewModal() {
      const modal = document.getElementById('vmMediaModal');
      if (modal) modal.style.display = 'none';
      this.pendingFiles.forEach(item => {
        if (item.url) {
          try { URL.revokeObjectURL(item.url); } catch (e) {}
        }
      });
      this.pendingFiles = [];
      this.caption = '';
    },

    async sendPendingMedia() {
      if (this.pendingFiles.length === 0) return;
      const targetId = typeof window !== 'undefined' && window.STATE ? window.STATE.chatId : null;
      if (!targetId) {
        this.closePreviewModal();
        return;
      }

      if (typeof window !== 'undefined' && window.toast) {
        window.toast(`Sending ${this.pendingFiles.length} photo${this.pendingFiles.length > 1 ? 's' : ''}...`);
      }

      const captionInp = document.getElementById('vmMediaCaptionInput');
      const captionText = (captionInp && captionInp.value) ? captionInp.value.trim() : (this.caption ? this.caption.trim() : '');

      for (let i = 0; i < this.pendingFiles.length; i++) {
        const item = this.pendingFiles[i];
        let dataUrl = '';
        if (typeof window !== 'undefined' && window.compressImage) {
          dataUrl = await window.compressImage(item.file, 1280, 0.82);
        } else {
          dataUrl = await new Promise((res) => {
            const reader = new FileReader();
            reader.onload = () => res(reader.result);
            reader.readAsDataURL(item.file);
          });
        }

        // Only first or single photo gets caption, or each gets if desired
        const photoCaption = (i === 0 && captionText) ? captionText : '';
        const payload = dataUrl + (photoCaption ? '|caption=' + encodeURIComponent(photoCaption) : '');

        const msgId = 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
        const curTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const newMsg = ['out', 'img_attachment:' + payload, curTime, 'sent', msgId];

        if (window.MSGS) {
          if (!window.MSGS[targetId]) window.MSGS[targetId] = [];
          window.MSGS[targetId].push(newMsg);
        }

        if (targetId !== 'saved' && window.P2PMesh && window.P2PMesh.send) {
          window.P2PMesh.send({
            to: targetId,
            type: 'image',
            imageUrl: dataUrl,
            caption: photoCaption,
            msgId: msgId
          });
        }
      }

      if (typeof window !== 'undefined') {
        if (window.saveLocalDatabase) window.saveLocalDatabase();
        if (window.Sounds && window.Sounds.playSent) window.Sounds.playSent();
        if (window.render) window.render();
        if (window.updateSidebarSnippet) window.updateSidebarSnippet(targetId, '📷 Photo', 0);
      }

      this.closePreviewModal();
    },

    /* --- Fullscreen Lightbox with Zoom In, Zoom Out, Reset, Download --- */
    openLightbox(url, caption = '') {
      this.lightboxUrl = url;
      this.lightboxCaption = caption;
      this.zoomScale = 1.0;
      this.panX = 0;
      this.panY = 0;
      this.isDragging = false;

      if (typeof window !== 'undefined' && window.STATE) {
        window.STATE.lightboxUrl = url;
      }
      this.renderLightbox();
    },

    closeLightbox() {
      this.lightboxUrl = null;
      this.lightboxCaption = null;
      this.zoomScale = 1.0;
      this.panX = 0;
      this.panY = 0;

      if (typeof window !== 'undefined' && window.STATE) {
        window.STATE.lightboxUrl = null;
        if (window.render) window.render();
      }
      const box = document.getElementById('vmLightboxContainer');
      if (box) box.remove();
    },

    zoomIn() {
      this.zoomScale = Math.min(4.0, Math.round((this.zoomScale + 0.25) * 100) / 100);
      this.updateLightboxTransform();
    },

    zoomOut() {
      this.zoomScale = Math.max(0.5, Math.round((this.zoomScale - 0.25) * 100) / 100);
      this.updateLightboxTransform();
    },

    resetZoom() {
      this.zoomScale = 1.0;
      this.panX = 0;
      this.panY = 0;
      this.updateLightboxTransform();
    },

    updateLightboxTransform() {
      const img = document.getElementById('vmLightboxImg');
      const badge = document.getElementById('vmZoomBadge');
      if (img) {
        img.style.transform = `translate(${this.panX}px, ${this.panY}px) scale(${this.zoomScale})`;
        img.style.cursor = this.zoomScale > 1 ? (this.isDragging ? 'grabbing' : 'grab') : 'default';
      }
      if (badge) {
        badge.textContent = `${Math.round(this.zoomScale * 100)}%`;
      }
    },

    downloadPhoto(url) {
      const downloadUrl = url || this.lightboxUrl;
      if (!downloadUrl) return;

      const filename = `jchatt_photo_${Date.now()}.png`;
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      if (typeof window !== 'undefined' && window.toast) {
        window.toast('Downloading photo...');
      }
    },

    renderLightboxHtml() {
      const url = this.lightboxUrl || (typeof window !== 'undefined' && window.STATE ? window.STATE.lightboxUrl : null);
      if (!url) return '';

      const caption = this.lightboxCaption || '';

      return `
        <div class="wa-modal-overlay modal-overlay vm-lightbox-overlay" id="vmLightboxContainer">
          <!-- Lightbox Toolbar -->
          <div class="vm-lightbox-toolbar">
            <button class="vm-lightbox-btn" data-act="vm-zoom-out" title="Zoom Out (-)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <circle cx="11" cy="11" r="8"/>
                <line x1="8" y1="11" x2="14" y2="11"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </button>
            <span class="vm-zoom-badge" id="vmZoomBadge">${Math.round(this.zoomScale * 100)}%</span>
            <button class="vm-lightbox-btn" data-act="vm-zoom-in" title="Zoom In (+)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <circle cx="11" cy="11" r="8"/>
                <line x1="11" y1="8" x2="11" y2="14"/>
                <line x1="8" y1="11" x2="14" y2="11"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </button>
            <button class="vm-lightbox-btn" data-act="vm-zoom-reset" title="Reset Zoom (0)">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-right:4px">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                <path d="M3 3v5h5"/>
              </svg>
              <span>Reset</span>
            </button>
            <button class="vm-lightbox-btn vm-download-btn" data-act="vm-download-photo" title="Download Photo">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-right:4px">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
              <span>Download</span>
            </button>
            <button class="vm-lightbox-btn" data-act="close-lightbox" title="Close (Esc)" style="background:rgba(255,255,255,0.22)">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>

          <!-- Interactive Viewport -->
          <div class="vm-lightbox-viewport">
            <img id="vmLightboxImg" class="vm-lightbox-img" src="${url}" alt="Enlarged Photo" style="transform:translate(${this.panX}px, ${this.panY}px) scale(${this.zoomScale})">
          </div>

          ${caption ? `<div class="vm-lightbox-caption">${escapeHtml(caption)}</div>` : ''}
        </div>
      `;
    },

    renderLightbox() {
      let box = document.getElementById('vmLightboxContainer');
      if (box) box.remove();

      const html = this.renderLightboxHtml();
      if (!html) return;

      document.body.insertAdjacentHTML('beforeend', html);
      this.attachLightboxEvents();
    },

    attachLightboxEvents() {
      const img = document.getElementById('vmLightboxImg');
      const viewport = document.querySelector('.vm-lightbox-viewport');
      if (!img || !viewport) return;

      // Mouse drag for panning
      img.addEventListener('mousedown', (e) => {
        if (this.zoomScale > 1) {
          this.isDragging = true;
          this.dragStartX = e.clientX - this.panX;
          this.dragStartY = e.clientY - this.panY;
          img.style.cursor = 'grabbing';
          e.preventDefault();
        }
      });

      window.addEventListener('mousemove', (e) => {
        if (this.isDragging) {
          this.panX = e.clientX - this.dragStartX;
          this.panY = e.clientY - this.dragStartY;
          this.updateLightboxTransform();
        }
      });

      window.addEventListener('mouseup', () => {
        if (this.isDragging) {
          this.isDragging = false;
          if (img) img.style.cursor = this.zoomScale > 1 ? 'grab' : 'default';
        }
      });

      // Mouse wheel zoom
      viewport.addEventListener('wheel', (e) => {
        e.preventDefault();
        if (e.deltaY < 0) {
          this.zoomIn();
        } else {
          this.zoomOut();
        }
      }, { passive: false });

      // Double click to zoom toggle
      img.addEventListener('dblclick', () => {
        if (this.zoomScale > 1) {
          this.resetZoom();
        } else {
          this.zoomScale = 2.0;
          this.updateLightboxTransform();
        }
      });
    }
  };

  /* ==========================================================================
     4. REAL-TIME AUDIO VISUALIZER DURING RECORDING
     ========================================================================== */
  const RecordingVisualizer = {
    audioCtx: null,
    analyser: null,
    source: null,
    animId: null,
    isVisualizing: false,
    barCount: 22,

    start(stream) {
      this.stop();
      this.isVisualizing = true;

      // Setup Web Audio Analyser if stream available
      if (stream && typeof window !== 'undefined') {
        try {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          if (AudioContextClass) {
            this.audioCtx = new AudioContextClass();
            if (this.audioCtx.state === 'suspended') {
              this.audioCtx.resume();
            }
            this.analyser = this.audioCtx.createAnalyser();
            this.analyser.fftSize = 64;
            this.source = this.audioCtx.createMediaStreamSource(stream);
            this.source.connect(this.analyser);
          }
        } catch (e) {
          console.warn('Web Audio input setup failed, using harmonic visualizer animation:', e);
          this.analyser = null;
        }
      }

      this.runAnimationLoop();
    },

    stop() {
      this.isVisualizing = false;
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
      if (this.source) {
        try { this.source.disconnect(); } catch (e) {}
        this.source = null;
      }
      if (this.audioCtx) {
        try { this.audioCtx.close(); } catch (e) {}
        this.audioCtx = null;
      }
      this.analyser = null;
    },

    renderBarsHtml() {
      let html = '<div class="vm-recording-visualizer" id="vmRecordingVisualizer">';
      for (let i = 0; i < this.barCount; i++) {
        html += '<span class="vm-rec-bar"></span>';
      }
      html += '</div>';
      return html;
    },

    runAnimationLoop() {
      const dataArray = this.analyser ? new Uint8Array(this.analyser.frequencyBinCount) : null;

      const loop = () => {
        if (!this.isVisualizing) return;
        this.animId = requestAnimationFrame(loop);

        const container = document.getElementById('vmRecordingVisualizer');
        if (!container) return;

        const bars = container.querySelectorAll('.vm-rec-bar');
        if (bars.length === 0) return;

        let hasLiveAudio = false;

        if (this.analyser && dataArray) {
          this.analyser.getByteFrequencyData(dataArray);
          for (let i = 0; i < bars.length; i++) {
            const val = dataArray[i % dataArray.length] || 0;
            if (val > 15) hasLiveAudio = true;
            const h = Math.max(4, Math.round((val / 255) * 22) + 4);
            bars[i].style.height = `${h}px`;
          }
        }

        // If mic is silent or simulated, provide dynamic organic voice frequency rhythm
        if (!hasLiveAudio) {
          const t = Date.now() * 0.007;
          for (let i = 0; i < bars.length; i++) {
            const w1 = Math.sin(t + i * 0.45);
            const w2 = Math.cos(t * 0.8 + i * 0.25);
            const h = Math.max(4, Math.round(5 + ((w1 + w2 + 2) / 4) * 18));
            bars[i].style.height = `${h}px`;
          }
        }
      };

      this.animId = requestAnimationFrame(loop);
    }
  };

  /* ==========================================================================
     GLOBAL RENDERERS & EVENT DISPATCHERS
     ========================================================================== */
  function renderVoiceMemo({ idx, msgId, dur, audioUrl, out, time, status, tickIcon }) {
    return `
      <div class="wa-bubble-row ${out ? 'out' : 'in'}">
        <div class="wa-bubble wbub ${out ? 'out' : 'in'}" data-idx="${idx}" data-msgid="${msgId}">
          ${WaveformScrubber.renderWaveform(audioUrl, dur, msgId)}
          <div class="wa-bubble-meta wbtm">
            <span class="wtm">${time}</span>
            ${out ? `<span class="wa-tick-icon wck ${status === 'read' ? 'read' : ''}">${tickIcon}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function renderImageBubble({ idx, msgId, url, caption, out, time, status, tickIcon }) {
    const rawCaption = caption || '';
    return `
      <div class="wa-bubble-row ${out ? 'out' : 'in'}">
        <div class="wa-bubble wbub ${out ? 'out' : 'in'}" style="padding:6px" data-idx="${idx}" data-msgid="${msgId}">
          <div style="max-width:280px;max-height:240px;border-radius:8px;overflow:hidden;cursor:pointer" data-act="open-lightbox" data-url="${url}" data-caption="${escapeHtml(rawCaption)}">
            <img src="${url}" alt="Photo" style="width:100%;height:100%;object-fit:cover;display:block">
          </div>
          ${rawCaption ? `<div class="vm-photo-caption">${escapeHtml(rawCaption)}</div>` : ''}
          <div class="wa-bubble-meta wbtm" style="margin-top:4px">
            <span class="wtm">${time}</span>
            ${out ? `<span class="wa-tick-icon wck ${status === 'read' ? 'read' : ''}">${tickIcon}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  /* ==========================================================================
     INITIALIZATION & DOM HOOKS
     ========================================================================== */
  function init() {
    injectStyles();

    if (typeof document === 'undefined') return;

    // Enable multiple file selection on standard image input
    const fileInp = document.getElementById('imageFileInput');
    if (fileInp) {
      fileInp.multiple = true;
    }

    // Hook AudioRecorder start/stop for real-time visualizer
    if (typeof window !== 'undefined' && window.AudioRecorder) {
      const origStart = window.AudioRecorder.start;
      window.AudioRecorder.start = async function () {
        const res = await origStart.apply(this, arguments);
        if (window.AudioRecorder.stream) {
          RecordingVisualizer.start(window.AudioRecorder.stream);
        } else {
          RecordingVisualizer.start(null);
        }
        return res;
      };

      const origStop = window.AudioRecorder.stop;
      window.AudioRecorder.stop = async function () {
        RecordingVisualizer.stop();
        return await origStop.apply(this, arguments);
      };

      const origCancel = window.AudioRecorder.cancel;
      window.AudioRecorder.cancel = function () {
        RecordingVisualizer.stop();
        return origCancel.apply(this, arguments);
      };
    }

    // Intercept clicks on voice/media controls
    document.addEventListener('click', (e) => {
      // 1. Voice playback speed toggle
      const speedBtn = e.target.closest('[data-act="cycle-voice-speed"], .vm-speed-btn');
      if (speedBtn) {
        e.stopPropagation();
        e.preventDefault();
        const msgId = speedBtn.dataset.msgid;
        VoiceSpeed.cycleSpeed(msgId, speedBtn);
        return;
      }

      // 2. Play / Pause Voice Audio
      const playBtn = e.target.closest('[data-act="play-audio"], .vm-play-btn, .wa-waveform-play');
      if (playBtn) {
        e.stopPropagation();
        e.preventDefault();
        const url = playBtn.dataset.url;
        const msgId = playBtn.dataset.msgid || (playBtn.closest('.wa-waveform') ? playBtn.closest('.wa-waveform').dataset.msgid : 'msg_active');
        WaveformScrubber.togglePlay(url, msgId, playBtn);
        return;
      }

      // 3. Open Lightbox
      const lightboxTrigger = e.target.closest('[data-act="open-lightbox"], img[alt="Photo"]');
      if (lightboxTrigger) {
        const triggerEl = lightboxTrigger.dataset.url ? lightboxTrigger : lightboxTrigger.closest('[data-url]');
        if (triggerEl) {
          const url = triggerEl.dataset.url;
          const caption = triggerEl.dataset.caption || '';
          PhotoMedia.openLightbox(url, caption);
          return;
        }
      }

      // 4. Zoom In (+)
      const zoomInBtn = e.target.closest('[data-act="vm-zoom-in"]');
      if (zoomInBtn) {
        e.stopPropagation();
        PhotoMedia.zoomIn();
        return;
      }

      // 5. Zoom Out (-)
      const zoomOutBtn = e.target.closest('[data-act="vm-zoom-out"]');
      if (zoomOutBtn) {
        e.stopPropagation();
        PhotoMedia.zoomOut();
        return;
      }

      // 6. Reset Zoom
      const zoomResetBtn = e.target.closest('[data-act="vm-zoom-reset"]');
      if (zoomResetBtn) {
        e.stopPropagation();
        PhotoMedia.resetZoom();
        return;
      }

      // 7. Download Photo
      const downloadBtn = e.target.closest('[data-act="vm-download-photo"]');
      if (downloadBtn) {
        e.stopPropagation();
        PhotoMedia.downloadPhoto();
        return;
      }

      // 8. Close Lightbox
      const closeLightboxBtn = e.target.closest('button[data-act="close-lightbox"], .vm-close-lightbox-btn');
      const isBackdropClick = (e.target.id === 'vmLightboxContainer' || (e.target.classList && e.target.classList.contains('vm-lightbox-overlay')));
      if (closeLightboxBtn || isBackdropClick) {
        PhotoMedia.closeLightbox();
        return;
      }

      // 9. Media Attachment preview modal events
      const cancelMediaBtn = e.target.closest('[data-act="vm-cancel-media"]');
      if (cancelMediaBtn) {
        PhotoMedia.closePreviewModal();
        return;
      }

      const sendMediaBtn = e.target.closest('[data-act="vm-send-media"]');
      if (sendMediaBtn) {
        PhotoMedia.sendPendingMedia();
        return;
      }

      const selectThumb = e.target.closest('[data-act="vm-select-thumb"]');
      if (selectThumb && !e.target.closest('.vm-thumb-remove')) {
        const idx = parseInt(selectThumb.dataset.idx, 10);
        PhotoMedia.setActivePreview(idx);
        return;
      }

      const removeThumb = e.target.closest('[data-act="vm-remove-thumb"]');
      if (removeThumb) {
        e.stopPropagation();
        const idx = parseInt(removeThumb.dataset.idx, 10);
        PhotoMedia.removeFile(idx);
        return;
      }

      const addMoreBtn = e.target.closest('[data-act="vm-add-more-photos"]');
      if (addMoreBtn) {
        const inp = document.getElementById('vmAddMoreInput');
        if (inp) inp.click();
        return;
      }
    });

    // File input changes: multi-photo support
    document.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'imageFileInput') {
        const files = e.target.files;
        if (files && files.length > 0) {
          e.stopImmediatePropagation();
          PhotoMedia.openAttachmentModal(files);
          e.target.value = '';
        }
      } else if (e.target && e.target.id === 'vmAddMoreInput') {
        const files = e.target.files;
        if (files && files.length > 0) {
          PhotoMedia.addMoreFiles(files);
          e.target.value = '';
        }
      }
    }, true);

    // Waveform scrubber drag & click seeking
    let activeScrubTrack = null;

    document.addEventListener('pointerdown', (e) => {
      const track = e.target.closest('[data-act="scrub-waveform"], .vm-waveform-track');
      if (track) {
        activeScrubTrack = track;
        WaveformScrubber.isScrubbing = true;
        const container = track.closest('.vm-waveform');
        if (container) container.classList.add('scrubbing');
        WaveformScrubber.handleSeek(track, e);
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (WaveformScrubber.isScrubbing && activeScrubTrack) {
        WaveformScrubber.handleSeek(activeScrubTrack, e);
      }
    });

    window.addEventListener('pointerup', () => {
      if (WaveformScrubber.isScrubbing) {
        WaveformScrubber.isScrubbing = false;
        if (activeScrubTrack) {
          const container = activeScrubTrack.closest('.vm-waveform');
          if (container) container.classList.remove('scrubbing');
        }
        activeScrubTrack = null;
      }
    });

    // Lightbox keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const hasLightbox = document.getElementById('vmLightboxContainer') || (window.STATE && window.STATE.lightboxUrl);
      if (!hasLightbox) return;

      if (e.key === 'Escape') {
        PhotoMedia.closeLightbox();
      } else if (e.key === '+' || e.key === '=') {
        PhotoMedia.zoomIn();
      } else if (e.key === '-' || e.key === '_') {
        PhotoMedia.zoomOut();
      } else if (e.key === '0') {
        PhotoMedia.resetZoom();
      }
    });
  }

  // Auto-init on script evaluation
  if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  /* ==========================================================================
     PUBLIC API EXPORT
     ========================================================================== */
  return {
    version: '2.0.0',
    init,
    styles: VM_STYLES,
    VoiceSpeed,
    WaveformScrubber,
    PhotoMedia,
    RecordingVisualizer,

    // Public method aliases
    renderVoiceMemo,
    renderImageBubble,
    renderLightbox: () => PhotoMedia.renderLightboxHtml(),
    renderRecordingVisualizer: () => RecordingVisualizer.renderBarsHtml(),
    cycleSpeed: (msgId, btn) => VoiceSpeed.cycleSpeed(msgId, btn),
    togglePlayAudio: (url, msgId, btn) => WaveformScrubber.togglePlay(url, msgId, btn),
    openAttachmentModal: (files) => PhotoMedia.openAttachmentModal(files),
    openLightbox: (url, caption) => PhotoMedia.openLightbox(url, caption),
    closeLightbox: () => PhotoMedia.closeLightbox(),
    zoomIn: () => PhotoMedia.zoomIn(),
    zoomOut: () => PhotoMedia.zoomOut(),
    resetZoom: () => PhotoMedia.resetZoom(),
    downloadPhoto: (url) => PhotoMedia.downloadPhoto(url)
  };
}));
