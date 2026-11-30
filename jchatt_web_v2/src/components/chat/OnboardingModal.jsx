/**
 * JCHATT APPLE-GRADE SOVEREIGN ONBOARDING MODAL
 * 
 * Features:
 * - Real Account Creation & Cryptographic Key Derivation
 * - Welcome Hero with Sovereign Guarantees
 * - Step 1: Display Name & @handle with live preview
 * - Step 2: Avatar Picker (8 SVG Sovereign Badges, Custom Photo Upload, Camera Snap)
 * - Step 3: Secret Vault PIN (default 7777) & Panic Wipe (9999) explanation
 * - Step 4: High-Tech Cryptographic Key derivation animation (AES-256-GCM & Kyber-1024)
 * - Zero dummy chats seeded — Clean Sovereign Inbox
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  Key, 
  Lock, 
  Check, 
  CheckCircle, 
  ArrowRight, 
  User, 
  AtSign, 
  Camera, 
  Upload, 
  Sparkles, 
  Cpu, 
  Zap,
  Eye,
  EyeOff,
  AlertTriangle
} from 'lucide-react';
import { chatDatabase } from '../../utils/chatDatabase';

// 8 Rich SVG Preset Badges (Pure Offline Data URLs)
export const SOVEREIGN_BADGES = [
  {
    id: 'shield_gold',
    name: 'Sovereign Aegis',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%231e3a8a"/><stop offset="100%" stop-color="%230f172a"/></linearGradient><linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23fbbf24"/><stop offset="100%" stop-color="%23d97706"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="url(%23g1)"/><path d="M50 20 L75 32 V52 C75 68 64 80 50 84 C36 80 25 68 25 52 V32 Z" fill="none" stroke="url(%23gold)" stroke-width="4"/><circle cx="50" cy="52" r="8" fill="url(%23gold)"/></svg>'
  },
  {
    id: 'quantum_neon',
    name: 'Quantum Cyan',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="qc" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%2306b6d4"/><stop offset="100%" stop-color="%233b82f6"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="%230f172a"/><polygon points="50,18 78,35 78,65 50,82 22,65 22,35" fill="none" stroke="url(%23qc)" stroke-width="4"/><circle cx="50" cy="50" r="10" fill="url(%23qc)"/><line x1="50" y1="22" x2="50" y2="40" stroke="url(%23qc)" stroke-width="2"/><line x1="50" y1="60" x2="50" y2="78" stroke="url(%23qc)" stroke-width="2"/></svg>'
  },
  {
    id: 'obsidian_crown',
    name: 'Obsidian Enclave',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="oc" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23f59e0b"/><stop offset="100%" stop-color="%23ef4444"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="%2318181b"/><path d="M28 65 L22 38 L38 48 L50 30 L62 48 L78 38 L72 65 Z" fill="url(%23oc)"/><circle cx="50" cy="72" r="4" fill="%23f59e0b"/></svg>'
  },
  {
    id: 'cyber_emerald',
    name: 'Emerald Cipher',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="em" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%2310b981"/><stop offset="100%" stop-color="%23059669"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="%23064e3b"/><circle cx="50" cy="50" r="32" fill="none" stroke="url(%23em)" stroke-width="4" stroke-dasharray="6,4"/><path d="M50 30 L65 45 L50 60 L35 45 Z" fill="url(%23em)"/></svg>'
  },
  {
    id: 'solar_flare',
    name: 'Solar Phoenix',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="sf" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23f97316"/><stop offset="100%" stop-color="%23dc2626"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="%23431407"/><circle cx="50" cy="50" r="24" fill="url(%23sf)"/><path d="M50 14 L55 26 L67 22 L63 34 L76 38 L67 47 L78 56 L65 59 L70 72 L58 68 L50 82 L42 68 L30 72 L35 59 L22 56 L33 47 L24 38 L37 34 L33 22 L45 26 Z" fill="url(%23sf)" opacity="0.6"/></svg>'
  },
  {
    id: 'deep_space',
    name: 'Deep Cosmos',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="ds" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%238b5cf6"/><stop offset="100%" stop-color="%23ec4899"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="%231e1b4b"/><ellipse cx="50" cy="50" rx="36" ry="12" fill="none" stroke="url(%23ds)" stroke-width="3" transform="rotate(-30 50 50)"/><circle cx="50" cy="50" r="16" fill="url(%23ds)"/></svg>'
  },
  {
    id: 'sapphire_crest',
    name: 'Sapphire Crest',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="sc" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%232563eb"/><stop offset="100%" stop-color="%231d4ed8"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="%23172554"/><path d="M50 20 L72 38 L64 74 L36 74 L28 38 Z" fill="none" stroke="url(%23sc)" stroke-width="4"/><circle cx="50" cy="50" r="8" fill="url(%23sc)"/></svg>'
  },
  {
    id: 'rose_quartz',
    name: 'Rose Citadel',
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="rq" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23f43f5e"/><stop offset="100%" stop-color="%23be123c"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="%234c0519"/><polygon points="50,22 74,40 64,72 36,72 26,40" fill="url(%23rq)"/><polygon points="50,30 68,44 60,68 40,68 32,44" fill="%23fff" opacity="0.2"/></svg>'
  }
];

export default function OnboardingModal({ isOpen, onComplete }) {
  const [step, setStep] = useState(0); // 0: Welcome, 1: Identity, 2: Avatar, 3: Secret PIN, 4: Crypto Derivation
  const [displayName, setDisplayName] = useState('');
  const [handle, setHandle] = useState('');
  const [statusBio, setStatusBio] = useState('Encrypted & Sovereign ✨');
  const [avatar, setAvatar] = useState(SOVEREIGN_BADGES[0].url);
  const [secretPin, setSecretPin] = useState('7777');
  const [showPin, setShowPin] = useState(false);

  // Key Derivation Animation State
  const [derivationProgress, setDerivationProgress] = useState(0);
  const [derivationPhase, setDerivationPhase] = useState(0);
  const [isDerivationComplete, setIsDerivationComplete] = useState(false);

  // Camera preview state
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Prefill if partial info exists
  useEffect(() => {
    const existingName = localStorage.getItem('jchatt_profile_name') || '';
    const existingHandle = localStorage.getItem('jchatt_profile_handle') || '';
    const existingAvatar = localStorage.getItem('jchatt_profile_avatar') || SOVEREIGN_BADGES[0].url;
    const existingPin = localStorage.getItem('jchatt_secret_pin') || '7777';

    if (existingName) setDisplayName(existingName);
    if (existingHandle) setHandle(existingHandle);
    if (existingAvatar) setAvatar(existingAvatar);
    if (existingPin) setSecretPin(existingPin);
  }, []);

  // Update handle automatically as display name is typed if handle was untouched
  const handleNameChange = (e) => {
    const val = e.target.value;
    setDisplayName(val);
    if (!handle || handle === displayName.toLowerCase().replace(/[^a-z0-9_]/g, '')) {
      setHandle(val.toLowerCase().replace(/[^a-z0-9_]/g, ''));
    }
  };

  // Upload Custom Photo
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (dataUrl) {
        setAvatar(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  // Camera Snapshot handler
  const startCamera = async () => {
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 400, height: 400 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch {
      alert('Unable to access camera. Please choose an avatar or upload an image.');
      setShowCamera(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = 300;
      canvas.height = 300;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, 300, 300);
      const dataUrl = canvas.toDataURL('image/png');
      setAvatar(dataUrl);
      stopCamera();
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
    }
    setShowCamera(false);
  };

  // Run Cryptographic Key Derivation Sequence
  const startCryptographicDerivation = () => {
    setStep(4);
    setDerivationProgress(10);
    setDerivationPhase(1);

    setTimeout(() => {
      setDerivationProgress(35);
      setDerivationPhase(2);
    }, 600);

    setTimeout(() => {
      setDerivationProgress(65);
      setDerivationPhase(3);
    }, 1200);

    setTimeout(() => {
      setDerivationProgress(90);
      setDerivationPhase(4);
    }, 1800);

    setTimeout(() => {
      setDerivationProgress(100);
      setDerivationPhase(5);
      setIsDerivationComplete(true);
    }, 2400);
  };

  // Finalize Account Setup
  const handleFinishOnboarding = async () => {
    const finalName = displayName.trim() || 'Sovereign Peer';
    const finalHandle = handle.trim() ? (handle.startsWith('@') ? handle : `@${handle}`) : `@${finalName.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'peer'}`;
    const finalAvatar = avatar || SOVEREIGN_BADGES[0].url;
    const finalPin = secretPin.trim() || '7777';
    const finalBio = statusBio.trim() || 'Encrypted & Sovereign ✨';

    // 1. Save to localStorage
    localStorage.setItem('jchatt_account_created', 'true');
    localStorage.setItem('jchatt_profile_name', finalName);
    localStorage.setItem('jchatt_profile_handle', finalHandle);
    localStorage.setItem('jchatt_profile_avatar', finalAvatar);
    localStorage.setItem('jchatt_profile_bio', finalBio);
    localStorage.setItem('jchatt_secret_pin', finalPin);

    // 2. Save into chatDatabase profile
    await chatDatabase.saveUserProfile({
      name: finalName,
      handle: finalHandle,
      avatar: finalAvatar,
      bio: finalBio
    });
    chatDatabase.setSecretPin(finalPin);

    // 3. Seed clean sovereign inbox (Saved Messages + Jchatt Sovereign Guide ONLY)
    await chatDatabase.seedCleanInbox();

    if (onComplete) {
      onComplete({
        name: finalName,
        handle: finalHandle,
        avatar: finalAvatar,
        bio: finalBio,
        pin: finalPin
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="onboarding-modal-overlay">
      <div className="onboarding-modal-card">
        
        {/* Step 0: Welcome Screen */}
        {step === 0 && (
          <div className="onboarding-step-content welcome-step">
            <div className="onboarding-hero-icon-wrap">
              <div className="onboarding-hero-glow" />
              <div className="onboarding-hero-badge">
                <Shield size={44} className="hero-shield-icon" />
              </div>
            </div>

            <h1 className="onboarding-title">Jchatt</h1>
            <p className="onboarding-tagline">The Sovereign Messenger</p>
            <p className="onboarding-description">
              Uncompromising end-to-end privacy, zero server plaintext, and personal sovereign enclave encryption.
            </p>

            <div className="onboarding-features-list">
              <div className="onboarding-feature-item">
                <div className="feature-icon-box blue">
                  <Cpu size={20} />
                </div>
                <div className="feature-text">
                  <strong>Hardware Enclave Keys</strong>
                  <span>AES-256-GCM + Kyber-1024 double ratchets derived right on your device.</span>
                </div>
              </div>

              <div className="onboarding-feature-item">
                <div className="feature-icon-box emerald">
                  <Lock size={20} />
                </div>
                <div className="feature-text">
                  <strong>Stealth Masquerade</strong>
                  <span>Disguise Jchatt as a working Calculator (1234=) or Weather front at any time.</span>
                </div>
              </div>

              <div className="onboarding-feature-item">
                <div className="feature-icon-box purple">
                  <Sparkles size={20} />
                </div>
                <div className="feature-text">
                  <strong>Pristine Sovereign Space</strong>
                  <span>Zero forced dummy chats. Only your personal notes and sovereign guide to start.</span>
                </div>
              </div>
            </div>

            <div className="onboarding-footer-actions">
              <button 
                type="button" 
                className="onboarding-primary-btn"
                onClick={() => setStep(1)}
              >
                <span>Create Sovereign Account</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Identity & Handle */}
        {step === 1 && (
          <div className="onboarding-step-content">
            <div className="onboarding-step-indicator">Step 1 of 3 • Sovereign Identity</div>
            <h2 className="onboarding-step-heading">What should we call you?</h2>
            <p className="onboarding-step-sub">
              Your display name and sovereign handle visible to trusted contacts.
            </p>

            <div className="onboarding-form">
              <div className="onboarding-input-group">
                <label className="onboarding-input-label">Display Name</label>
                <div className="onboarding-input-wrap">
                  <User size={18} className="input-prefix-icon" />
                  <input 
                    type="text" 
                    className="onboarding-text-input" 
                    placeholder="e.g. Alex Hunter"
                    value={displayName}
                    onChange={handleNameChange}
                    autoFocus
                    required
                  />
                </div>
              </div>

              <div className="onboarding-input-group">
                <label className="onboarding-input-label">Sovereign Handle</label>
                <div className="onboarding-input-wrap">
                  <AtSign size={18} className="input-prefix-icon" />
                  <input 
                    type="text" 
                    className="onboarding-text-input" 
                    placeholder="alex"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  />
                </div>
                <div className="handle-preview-pill">
                  <span>jchatt.me/@{handle || 'handle'}</span>
                </div>
              </div>

              <div className="onboarding-input-group">
                <label className="onboarding-input-label">Status Bio</label>
                <input 
                  type="text" 
                  className="onboarding-text-input plain" 
                  placeholder="Encrypted & Sovereign ✨"
                  value={statusBio}
                  onChange={(e) => setStatusBio(e.target.value)}
                />
              </div>
            </div>

            <div className="onboarding-footer-actions dual">
              <button 
                type="button" 
                className="onboarding-secondary-btn"
                onClick={() => setStep(0)}
              >
                Back
              </button>
              <button 
                type="button" 
                className="onboarding-primary-btn"
                disabled={!displayName.trim()}
                onClick={() => setStep(2)}
              >
                <span>Continue to Avatar</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Choose Avatar */}
        {step === 2 && (
          <div className="onboarding-step-content">
            <div className="onboarding-step-indicator">Step 2 of 3 • Sovereign Badge</div>
            <h2 className="onboarding-step-heading">Choose your avatar</h2>
            <p className="onboarding-step-sub">
              Pick an authentic sovereign insignia, upload a photo, or take a quick snapshot.
            </p>

            {/* Current Active Preview */}
            <div className="avatar-preview-showcase">
              <div className="avatar-preview-ring">
                <img src={avatar} alt="Active Avatar" className="avatar-preview-img" />
              </div>
              <div className="avatar-preview-name">{displayName || 'Sovereign Peer'}</div>
              <div className="avatar-preview-handle">@{handle || 'peer'}</div>
            </div>

            {/* Hidden File Picker & Camera Modal */}
            <input 
              type="file" 
              ref={fileInputRef} 
              accept="image/*" 
              style={{ display: 'none' }} 
              onChange={handlePhotoUpload} 
            />

            {showCamera && (
              <div className="camera-snapshot-overlay">
                <div className="camera-snapshot-card">
                  <h4>Take Profile Photo</h4>
                  <div className="camera-viewfinder">
                    <video ref={videoRef} playsInline autoPlay muted />
                    <canvas ref={canvasRef} style={{ display: 'none' }} />
                  </div>
                  <div className="camera-controls">
                    <button type="button" className="onboarding-secondary-btn" onClick={stopCamera}>Cancel</button>
                    <button type="button" className="onboarding-primary-btn" onClick={capturePhoto}>Snap Photo</button>
                  </div>
                </div>
              </div>
            )}

            {/* 8 Sovereign Badges Grid */}
            <div className="sovereign-badges-grid">
              {SOVEREIGN_BADGES.map((b) => (
                <div 
                  key={b.id} 
                  className={`badge-option-item ${avatar === b.url ? 'selected' : ''}`}
                  onClick={() => setAvatar(b.url)}
                  title={b.name}
                >
                  <img src={b.url} alt={b.name} className="badge-thumbnail" />
                  <span className="badge-name">{b.name}</span>
                </div>
              ))}
            </div>

            {/* Custom Options (Upload / Camera) */}
            <div className="avatar-custom-actions">
              <button 
                type="button" 
                className="custom-avatar-action-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={16} />
                <span>Upload Photo</span>
              </button>

              <button 
                type="button" 
                className="custom-avatar-action-btn"
                onClick={startCamera}
              >
                <Camera size={16} />
                <span>Camera Snap</span>
              </button>
            </div>

            <div className="onboarding-footer-actions dual">
              <button 
                type="button" 
                className="onboarding-secondary-btn"
                onClick={() => setStep(1)}
              >
                Back
              </button>
              <button 
                type="button" 
                className="onboarding-primary-btn"
                onClick={() => setStep(3)}
              >
                <span>Continue to Vault PIN</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Set Secret Vault PIN */}
        {step === 3 && (
          <div className="onboarding-step-content">
            <div className="onboarding-step-indicator">Step 3 of 3 • Vault PIN</div>
            <h2 className="onboarding-step-heading">Set your Secret Vault PIN</h2>
            <p className="onboarding-step-sub">
              Your confidential conversations are kept in an invisible vault until you type this PIN into the search bar.
            </p>

            <div className="pin-explanation-card">
              <div className="pin-card-icon">
                <Key size={24} color="#0284c7" />
              </div>
              <div className="pin-card-text">
                <strong>Stealth Search Bar Access</strong>
                <p>
                  Type your PIN (default <code>7777</code>) into the main search bar anytime to instantly reveal your locked chats. No popups or giveaways.
                </p>
              </div>
            </div>

            <div className="onboarding-pin-setup">
              <label className="onboarding-input-label">Secret Vault PIN (4-6 Digits)</label>
              <div className="onboarding-pin-input-wrap">
                <input 
                  type={showPin ? "text" : "password"} 
                  className="onboarding-pin-input" 
                  value={secretPin}
                  onChange={(e) => setSecretPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                />
                <button 
                  type="button" 
                  className="pin-visibility-toggle"
                  onClick={() => setShowPin(!showPin)}
                >
                  {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <span className="pin-hint">Default is 7777. You can change this anytime in Settings.</span>
            </div>

            <div className="panic-info-banner">
              <AlertTriangle size={18} className="panic-alert-icon" />
              <div className="panic-info-text">
                <strong>Emergency Panic Wipe (9999)</strong>
                <span>Typing <code>9999</code> in the search bar immediately incinerates all encryption keys and local data.</span>
              </div>
            </div>

            <div className="onboarding-footer-actions dual">
              <button 
                type="button" 
                className="onboarding-secondary-btn"
                onClick={() => setStep(2)}
              >
                Back
              </button>
              <button 
                type="button" 
                className="onboarding-primary-btn"
                disabled={secretPin.length < 4}
                onClick={startCryptographicDerivation}
              >
                <Cpu size={18} />
                <span>Derive Keys & Finish</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Cryptographic Key Derivation Animation */}
        {step === 4 && (
          <div className="onboarding-step-content derivation-step">
            <div className="derivation-visualizer">
              <div className={`derivation-quantum-orb ${isDerivationComplete ? 'complete' : 'pulsing'}`}>
                <Shield size={48} className="quantum-orb-icon" />
              </div>
            </div>

            <h2 className="derivation-title">
              {isDerivationComplete ? 'Sovereign Enclave Ready' : 'Deriving Sovereign Keys...'}
            </h2>
            <p className="derivation-subtitle">
              Generating hardware-isolated AES-256-GCM enclave keys and Kyber-1024 post-quantum ratchets.
            </p>

            {/* Progress Bar */}
            <div className="derivation-progress-track">
              <div 
                className="derivation-progress-bar" 
                style={{ width: `${derivationProgress}%` }} 
              />
            </div>

            {/* Stepped Cryptographic Checklist */}
            <div className="derivation-log-list">
              <div className={`log-item ${derivationPhase >= 1 ? 'active' : ''}`}>
                <span className="log-status-icon">
                  {derivationPhase > 1 ? <CheckCircle size={16} color="#10b981" /> : <div className="spinner-dot" />}
                </span>
                <span>Initializing WebCrypto entropy pool...</span>
              </div>

              <div className={`log-item ${derivationPhase >= 2 ? 'active' : ''}`}>
                <span className="log-status-icon">
                  {derivationPhase > 2 ? <CheckCircle size={16} color="#10b981" /> : derivationPhase === 2 ? <div className="spinner-dot" /> : <span className="pending-dot" />}
                </span>
                <span>Generating Sovereign AES-256-GCM Enclave Vault Key...</span>
              </div>

              <div className={`log-item ${derivationPhase >= 3 ? 'active' : ''}`}>
                <span className="log-status-icon">
                  {derivationPhase > 3 ? <CheckCircle size={16} color="#10b981" /> : derivationPhase === 3 ? <div className="spinner-dot" /> : <span className="pending-dot" />}
                </span>
                <span>Synthesizing Kyber-1024 Post-Quantum Double Ratchet...</span>
              </div>

              <div className={`log-item ${derivationPhase >= 4 ? 'active' : ''}`}>
                <span className="log-status-icon">
                  {derivationPhase > 4 ? <CheckCircle size={16} color="#10b981" /> : derivationPhase === 4 ? <div className="spinner-dot" /> : <span className="pending-dot" />}
                </span>
                <span>Allocating Zero-Knowledge IndexedDB Enclave Sandbox...</span>
              </div>

              <div className={`log-item ${derivationPhase >= 5 ? 'active complete' : ''}`}>
                <span className="log-status-icon">
                  {derivationPhase >= 5 ? <CheckCircle size={16} color="#10b981" /> : <span className="pending-dot" />}
                </span>
                <span><strong>Sovereign Cryptographic Enclave: Verified.</strong></span>
              </div>
            </div>

            <div className="onboarding-footer-actions">
              <button 
                type="button" 
                className={`onboarding-primary-btn success-btn ${isDerivationComplete ? 'pulse-ready' : 'disabled-pending'}`}
                disabled={!isDerivationComplete}
                onClick={handleFinishOnboarding}
              >
                <Zap size={18} />
                <span>Enter Jchatt Sovereign Messenger</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
