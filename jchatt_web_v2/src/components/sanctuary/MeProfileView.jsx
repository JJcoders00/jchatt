import React, { useState } from 'react';
import {
  Shield, Key, Lock, EyeOff, Flame, QrCode, Share2, Edit3,
  Award, Sparkles, AlertTriangle, RefreshCw, Terminal, Check
} from 'lucide-react';
import { APP_IDENTITIES, CHAMELEON_PROFILES } from '../../utils/privacyEngine';
import SanctuaryBottomNav from './SanctuaryBottomNav';
import './MeProfileView.css';

export default function MeProfileView({
  currentUser,
  currentPalette,
  onSelectPalette,
  onToggleDisguise,
  onToggleNotesDisguise,
  onToggleCamo,
  onOpenUltraModal,
  onChangeTab
}) {
  const [copiedKey, setCopiedKey] = useState(false);
  const [activeTab, setActiveTab] = useState('privacy'); // 'privacy' | 'appearance' | 'emergency'
  const [chameleonMode, setChameleonMode] = useState(
    localStorage.getItem('jchatt_chameleon_mode') || 'time'
  );

  const handleCopyKey = () => {
    if (currentUser?.publicIdentityKey) {
      navigator.clipboard.writeText(currentUser.publicIdentityKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const handleSelectChameleon = (mode) => {
    setChameleonMode(mode);
    localStorage.setItem('jchatt_chameleon_mode', mode);
  };

  return (
    <div className="me-profile-root">
      {/* 1. Hero Profile Card (Screen 11) */}
      <div className="profile-hero-card">
        <div className="hero-avatar-wrap">
          <div className="avatar-mood-aura hero-aura" style={{ '--aura-color-1': '#7FB5A8', '--aura-color-2': '#FF8A75' }}>
            <img
              src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80"
              alt="Profile"
              className="hero-avatar-img"
            />
          </div>
          <span className="hero-online-status"></span>
        </div>

        <div className="hero-identity-text">
          <div className="hero-name-row">
            <h2 className="hero-display-name">{currentUser?.displayName || 'Arianna'}</h2>
            <span className="sovereign-badge-verified" title="Quantum Post-Cryptographic Protected">
              <Shield size={14} color="#10b981" />
              <span>Sovereign Citizen</span>
            </span>
          </div>
          <span className="hero-username-handle">@arianna.sovereign</span>
          <span className="hero-mood-status">Mood: Designing the future of private communication ✨</span>
        </div>

        {/* Stats Row: Level, Streak Flames, Badges */}
        <div className="hero-stats-row">
          <div className="stat-pill-box">
            <span className="stat-val">Lvl 12</span>
            <span className="stat-label">Enclave Rank</span>
          </div>
          <div className="stat-pill-box streak-box">
            <div className="streak-val-row">
              <span className="streak-flame-icon">🔥</span>
              <span className="stat-val">100 Days</span>
            </div>
            <span className="stat-label">Legendary Streak</span>
          </div>
          <div className="stat-pill-box">
            <span className="stat-val">14 Badges</span>
            <span className="stat-label">Zero-Trust Shield</span>
          </div>
        </div>

        {/* Quick Action Tiles */}
        <div className="hero-quick-tiles">
          <button className="quick-tile-btn" onClick={handleCopyKey}>
            {copiedKey ? <Check size={18} color="#10b981" /> : <QrCode size={18} />}
            <span>{copiedKey ? 'Key Copied' : 'QR / Key'}</span>
          </button>
          <button className="quick-tile-btn" onClick={() => alert('Sovereign Invite Link: https://jjcoders.com/jchatt#sov-enclave')}>
            <Share2 size={18} />
            <span>Share Profile</span>
          </button>
          <button className="quick-tile-btn" onClick={onOpenUltraModal}>
            <Lock size={18} />
            <span>Vault (#7777)</span>
          </button>
          <button className="quick-tile-btn pro-tile" onClick={() => alert('Jchatt Pro: Sovereign Citizen Tier is 100% Free Forever.')}>
            <Sparkles size={18} />
            <span>Jchatt Pro</span>
          </button>
        </div>
      </div>

      {/* 2. Organized Settings Sections (Screen 12) */}
      <div className="settings-section-card">
        <div className="settings-nav-tabs">
          <button
            className={`setting-tab-pill ${activeTab === 'privacy' ? 'tab-pill-active' : ''}`}
            onClick={() => setActiveTab('privacy')}
          >
            Privacy & Security
          </button>
          <button
            className={`setting-tab-pill ${activeTab === 'appearance' ? 'tab-pill-active' : ''}`}
            onClick={() => setActiveTab('appearance')}
          >
            Brand Palettes
          </button>
          <button
            className={`setting-tab-pill ${activeTab === 'emergency' ? 'tab-pill-active' : ''}`}
            onClick={() => setActiveTab('emergency')}
          >
            Emergency & Camouflage
          </button>
        </div>

        {/* Tab 1: Privacy & Security */}
        {activeTab === 'privacy' && (
          <div className="settings-tab-pane">
            {/* Identity Fingerprint */}
            <div className="setting-row-group">
              <div className="group-left-meta">
                <Key size={18} color="var(--palette-primary)" />
                <div>
                  <span className="group-title">Sovereign Identity Key</span>
                  <span className="group-desc">Asymmetric Ed25519 public key. No server holds private key.</span>
                </div>
              </div>
              <button className="copy-fingerprint-btn" onClick={handleCopyKey}>
                {copiedKey ? 'Copied' : 'Copy Key'}
              </button>
            </div>

            {/* Post-Quantum Status */}
            <div className="setting-row-group">
              <div className="group-left-meta">
                <Shield size={18} color="#10b981" />
                <div>
                  <span className="group-title">Post-Quantum Encryption</span>
                  <span className="group-desc">AES-256-GCM + Kyber Hybrid KEM active for all sessions.</span>
                </div>
              </div>
              <span className="quantum-protected-badge">Quantum Protected</span>
            </div>

            {/* Chameleon Stenographic Notifications */}
            <div className="setting-row-group column-group">
              <div className="group-left-meta">
                <Sparkles size={18} color="#f59e0b" />
                <div>
                  <span className="group-title">Chameleon Stenographic Push Disguise</span>
                  <span className="group-desc">Disguises lock screen incoming message notifications as innocuous events.</span>
                </div>
              </div>
              <div className="chameleon-grid">
                {Object.values(CHAMELEON_PROFILES).map((prof) => (
                  <button
                    key={prof.id}
                    className={`chameleon-card-btn ${chameleonMode === prof.id ? 'chameleon-selected' : ''}`}
                    onClick={() => handleSelectChameleon(prof.id)}
                  >
                    <span className="chameleon-icon">{prof.icon}</span>
                    <span className="chameleon-name">{prof.name}</span>
                    <span className="chameleon-preview">"{prof.generate ? prof.generate().title : prof.name}"</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Brand Palettes */}
        {activeTab === 'appearance' && (
          <div className="settings-tab-pane">
            <span className="section-instruction">Select one of three legendary brand aesthetics:</span>
            <div className="palettes-selection-grid">
              <div
                className={`palette-preview-card ${currentPalette === 'signature' ? 'palette-card-active' : ''}`}
                onClick={() => onSelectPalette('signature')}
              >
                <div className="palette-color-strip strip-signature"></div>
                <div className="palette-card-content">
                  <h4>Signature (Default)</h4>
                  <p>Sage Teal (#7FB5A8) & Warm Cream (#F5F0E8). Calm, safe, warm, and trustworthy.</p>
                </div>
              </div>

              <div
                className={`palette-preview-card ${currentPalette === 'midnight' ? 'palette-card-active' : ''}`}
                onClick={() => onSelectPalette('midnight')}
              >
                <div className="palette-color-strip strip-midnight"></div>
                <div className="palette-card-content">
                  <h4>Midnight Palette</h4>
                  <p>Deep Indigo (#0F0E1A) & Electric Violet (#8B5CF6). Dark, moody, and premium.</p>
                </div>
              </div>

              <div
                className={`palette-preview-card ${currentPalette === 'daylight' ? 'palette-card-active' : ''}`}
                onClick={() => onSelectPalette('daylight')}
              >
                <div className="palette-color-strip strip-daylight"></div>
                <div className="palette-card-content">
                  <h4>Daylight Palette</h4>
                  <p>Pure White (#FFFFFF) & Royal Blue (#2563EB). Clean, minimal, and modern.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Emergency & Camouflage */}
        {activeTab === 'emergency' && (
          <div className="settings-tab-pane">
            <div className="emergency-actions-grid">
              <button className="camo-trigger-card" onClick={onToggleDisguise}>
                <span className="camo-icon">🧮</span>
                <div>
                  <h4>Fake Calculator Mode</h4>
                  <p>Full working calculator. Type 314159= to unlock real sanctuary.</p>
                </div>
              </button>

              <button className="camo-trigger-card" onClick={onToggleNotesDisguise}>
                <span className="camo-icon">📝</span>
                <div>
                  <h4>Personal Notes Camouflage</h4>
                  <p>Mutates window into developer notes and code scratchpad.</p>
                </div>
              </button>

              <button className="camo-trigger-card panic-card" onClick={onToggleCamo}>
                <span className="camo-icon">🚨</span>
                <div>
                  <h4>Instant Camouflage (Escape)</h4>
                  <p>Instantly blacks out screen with decoy safe screen.</p>
                </div>
              </button>
            </div>
          </div>
        )}
      </div>

      <SanctuaryBottomNav activeTab="me" onChangeTab={onChangeTab} />
    </div>
  );
}
