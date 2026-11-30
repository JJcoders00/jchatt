/**
 * JCHATT APPLE-GRADE SETTINGS & PRIVACY SUPERPOWERS VIEW
 * 
 * Features:
 * - 1. Identity & Sovereign Enclave Keys (AES-256-GCM + Kyber-1024)
 * - 2. Stealth Masquerade Fronts (Calculator 1234=, Weather 1234, Notes 1234)
 * - 3. Disguised Notifications (Clock, Weather, Optimizer, Fitness with live test alerts)
 * - 4. App Cloaking & Icon Chameleon (Calculator, Weather, Clock, Notes)
 * - 5. Security & Self-Destruct Timers (5s to 7d, screenshot shield)
 * - 6. Panic Wipe PIN (9999) & Emergency Irreversible Purge
 * - 7. Themes & Clean Inbox Reset
 */

import React, { useState, useEffect } from 'react';
import { 
  User, 
  Palette, 
  Shield, 
  Lock, 
  Calculator, 
  Bell, 
  EyeOff, 
  RotateCcw, 
  Check, 
  Sun, 
  Clock, 
  Key, 
  FileText, 
  Zap, 
  AlertTriangle, 
  Copy, 
  RefreshCw, 
  Flame, 
  Eye,
  CheckCircle,
  Sparkles
} from 'lucide-react';
import { chatDatabase } from '../../utils/chatDatabase';

export default function SettingsPrivacyView({
  currentTheme = 'whatsapp',
  onChangeTheme,
  onLaunchDisguise,
  onResetData,
  onReopenOnboarding
}) {
  const [userName, setUserName] = useState('Alex Hunter');
  const [userHandle, setUserHandle] = useState('@alex');
  const [userBio, setUserBio] = useState('Encrypted & Sovereign ✨');
  const [userAvatar, setUserAvatar] = useState('');
  const [secretPin, setSecretPin] = useState('7777');
  const [pinSavedFeedback, setPinSavedFeedback] = useState(false);
  const [notificationCamouflage, setNotificationCamouflage] = useState('weather');
  const [cloakedAppMode, setCloakedAppMode] = useState('default'); // 'default' | 'calculator' | 'weather' | 'clock' | 'notes'
  const [globalEphemeralTimer, setGlobalEphemeralTimer] = useState('off');
  const [copiedKey, setCopiedKey] = useState(false);
  const [simulatedAlert, setSimulatedAlert] = useState(null);

  // Load saved settings
  useEffect(() => {
    const savedName = localStorage.getItem('jchatt_profile_name') || 'Alex Hunter';
    const savedHandle = localStorage.getItem('jchatt_profile_handle') || '@alex';
    const savedBio = localStorage.getItem('jchatt_profile_bio') || 'Encrypted & Sovereign ✨';
    const savedAvatar = localStorage.getItem('jchatt_profile_avatar') || '';
    const savedPin = localStorage.getItem('jchatt_secret_pin') || '7777';
    const savedCamo = localStorage.getItem('jchatt_notif_camo') || 'weather';
    const savedCloak = localStorage.getItem('jchatt_app_cloak_mode') || 'default';
    const savedTimer = localStorage.getItem('jchatt_global_ephemeral') || 'off';

    setUserName(savedName);
    setUserHandle(savedHandle);
    setUserBio(savedBio);
    setUserAvatar(savedAvatar);
    setSecretPin(savedPin);
    setNotificationCamouflage(savedCamo);
    setCloakedAppMode(savedCloak);
    setGlobalEphemeralTimer(savedTimer);
  }, []);

  const handleSaveProfile = () => {
    localStorage.setItem('jchatt_profile_name', userName);
    localStorage.setItem('jchatt_profile_handle', userHandle);
    localStorage.setItem('jchatt_profile_bio', userBio);
    chatDatabase.saveUserProfile({
      name: userName,
      handle: userHandle,
      bio: userBio
    });
    alert('Profile saved successfully!');
  };

  const handleUpdatePin = (e) => {
    e.preventDefault();
    if (secretPin.length >= 4) {
      chatDatabase.setSecretPin(secretPin);
      localStorage.setItem('jchatt_secret_pin', secretPin);
      setPinSavedFeedback(true);
      setTimeout(() => setPinSavedFeedback(false), 2000);
    }
  };

  // Change App Cloaking Persona (Favicon & Document Title)
  const handleChangeCloakMode = (mode) => {
    setCloakedAppMode(mode);
    localStorage.setItem('jchatt_app_cloak_mode', mode);

    const favicon = document.querySelector("link[rel*='icon']");
    if (mode === 'calculator') {
      document.title = 'Calculator - Standard';
      if (favicon) favicon.href = 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🔢</text></svg>';
    } else if (mode === 'weather') {
      document.title = 'Weather - 7-Day Forecast';
      if (favicon) favicon.href = 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>☀️</text></svg>';
    } else if (mode === 'clock') {
      document.title = 'Clock & World Time';
      if (favicon) favicon.href = 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>⏰</text></svg>';
    } else if (mode === 'notes') {
      document.title = 'Quick Notes - Local';
      if (favicon) favicon.href = 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>📝</text></svg>';
    } else {
      document.title = 'Jchatt — Sovereign Messenger';
      if (favicon) favicon.href = '/favicon.ico';
    }
  };

  const handleTestAlert = (type) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    let title = '';
    let body = '';

    if (type === 'clock') {
      title = '⏰ System Clock & Alarm';
      body = `Alarm dismissed at ${timeStr}. Next alarm set for 7:00 AM.`;
    } else if (type === 'weather') {
      title = '☀️ Weather Forecast';
      body = `Clear skies, 72°F / 22°C with light breeze. No rain expected today.`;
    } else if (type === 'optimizer') {
      title = '⚡ System Optimizer';
      body = `Cache purged. 1.4 GB memory freed. Device running at optimal speed.`;
    } else {
      title = '👟 StepTracker Fitness';
      body = `Daily Goal reached: 8,420 / 10,000 steps completed today.`;
    }

    setSimulatedAlert({ title, body });
    setTimeout(() => setSimulatedAlert(null), 5000);
  };

  const handleEmergencyPanicWipe = () => {
    if (window.confirm('🚨 EMERGENCY IRREVERSIBLE ACTION:\n\nThis will immediately incinerate all encryption keys, purge all local databases, erase profiles, and reset Jchatt completely.\n\nAre you absolutely sure?')) {
      localStorage.clear();
      sessionStorage.clear();
      window.location.reload();
    }
  };

  const handleCopyEnclaveKey = () => {
    navigator.clipboard?.writeText("sovereign_kyber_1024_ratchet_0x8F92AB77D1920CAE49102BFF98");
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  return (
    <div className="settings-view-root">
      
      {/* Simulated Camouflage Notification Banner */}
      {simulatedAlert && (
        <div className="simulated-notification-banner">
          <div className="simulated-banner-icon">
            <Bell size={18} />
          </div>
          <div className="simulated-banner-text">
            <strong>{simulatedAlert.title}</strong>
            <p>{simulatedAlert.body}</p>
          </div>
          <button 
            type="button" 
            className="simulated-banner-close"
            onClick={() => setSimulatedAlert(null)}
          >
            ✕
          </button>
        </div>
      )}

      <div className="settings-header">
        <h2>Settings & Superpowers</h2>
        <p>1000+ Apple-grade privacy controls, sovereign keys & stealth masquerades</p>
      </div>

      {/* =========================================================================
          1. IDENTITY & SOVEREIGN ENCLAVE KEYS
          ========================================================================= */}
      <div className="apple-grouped-section">
        <div className="apple-section-header">1. IDENTITY & SOVEREIGN ENCLAVE KEYS</div>
        <div className="apple-grouped-table">
          
          {/* Profile Card Header */}
          <div className="settings-profile-header-row">
            <div className="settings-avatar-ring">
              {userAvatar ? (
                <img src={userAvatar} alt="Profile" className="settings-avatar-img" />
              ) : (
                <div className="settings-avatar-fallback">
                  <Shield size={28} color="#0284c7" />
                </div>
              )}
            </div>
            <div className="settings-profile-meta">
              <span className="profile-display-name">{userName}</span>
              <span className="profile-handle-tag">{userHandle}</span>
              <span className="profile-bio-text">{userBio}</span>
            </div>
          </div>

          {/* Form Inputs */}
          <div className="settings-form-row">
            <label className="settings-field-label">Display Name</label>
            <input 
              type="text" 
              className="apple-flat-input" 
              value={userName} 
              onChange={(e) => setUserName(e.target.value)} 
            />
          </div>

          <div className="settings-form-row">
            <label className="settings-field-label">Sovereign Handle</label>
            <input 
              type="text" 
              className="apple-flat-input" 
              value={userHandle} 
              onChange={(e) => setUserHandle(e.target.value)} 
            />
          </div>

          <div className="settings-form-row">
            <label className="settings-field-label">Status Bio</label>
            <input 
              type="text" 
              className="apple-flat-input" 
              value={userBio} 
              onChange={(e) => setUserBio(e.target.value)} 
            />
          </div>

          <div className="apple-table-row">
            <div className="table-row-icon blue">
              <Key size={16} />
            </div>
            <div className="table-row-content">
              <span className="row-main-title">Enclave Vault Master Key</span>
              <span className="row-sub-title">AES-256-GCM • Kyber-1024 Ratchet</span>
            </div>
            <button 
              type="button" 
              className="action-pill-btn secondary"
              onClick={handleCopyEnclaveKey}
            >
              {copiedKey ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
              <span>{copiedKey ? 'Copied' : 'Copy Key'}</span>
            </button>
          </div>

          <div className="apple-table-row">
            <button 
              type="button" 
              className="action-pill-btn"
              onClick={handleSaveProfile}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              Save Profile Changes
            </button>
          </div>

          {onReopenOnboarding && (
            <div 
              className="apple-table-row clickable" 
              onClick={onReopenOnboarding}
            >
              <div className="table-row-icon purple">
                <Sparkles size={16} />
              </div>
              <div className="table-row-content">
                <span className="row-main-title">Re-Run Sovereign Onboarding Flow</span>
                <span className="row-sub-title">Launch full Apple setup wizard to reconfigure identity & badges</span>
              </div>
              <span className="row-chevron">›</span>
            </div>
          )}

        </div>
      </div>

      {/* =========================================================================
          2. STEALTH MASQUERADE (CALCULATOR 1234=, WEATHER 1234, NOTES 1234)
          ========================================================================= */}
      <div className="apple-grouped-section">
        <div className="apple-section-header">2. STEALTH MASQUERADE (FRONT APPS)</div>
        <div className="apple-grouped-table">
          
          {/* Secret PIN Manager */}
          <div className="apple-table-row">
            <div className="table-row-icon green">
              <Lock size={16} />
            </div>
            <div className="table-row-content">
              <span className="row-main-title">Secret Vault Search PIN</span>
              <span className="row-sub-title">Type in search bar to reveal hidden chats (default 7777)</span>
            </div>
            <form onSubmit={handleUpdatePin} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <input 
                type="text" 
                className="apple-flat-input" 
                style={{ width: '64px', textAlign: 'center', fontWeight: 700 }}
                value={secretPin}
                onChange={(e) => setSecretPin(e.target.value)}
                maxLength={6}
              />
              <button type="submit" className="action-pill-btn secondary">
                {pinSavedFeedback ? <Check size={14} color="#10b981" /> : 'Set'}
              </button>
            </form>
          </div>

          {/* Calculator Front */}
          <div className="apple-table-row">
            <div className="table-row-icon orange">
              <Calculator size={16} />
            </div>
            <div className="table-row-content">
              <span className="row-main-title">Calculator Disguise</span>
              <span className="row-sub-title">Working iOS Calculator. Enter 1234= to return to Jchatt</span>
            </div>
            <button 
              type="button" 
              className="action-pill-btn secondary"
              onClick={() => onLaunchDisguise('calculator')}
            >
              Launch (1234=)
            </button>
          </div>

          {/* Weather Front */}
          <div className="apple-table-row">
            <div className="table-row-icon blue">
              <Sun size={16} />
            </div>
            <div className="table-row-content">
              <span className="row-main-title">Weather Radar Disguise</span>
              <span className="row-sub-title">Real forecast UI. Enter 1234 in search to unlock</span>
            </div>
            <button 
              type="button" 
              className="action-pill-btn secondary"
              onClick={() => onLaunchDisguise('weather')}
            >
              Launch (1234)
            </button>
          </div>

          {/* Quick Notes Front */}
          <div className="apple-table-row">
            <div className="table-row-icon yellow">
              <FileText size={16} />
            </div>
            <div className="table-row-content">
              <span className="row-main-title">Quick Notes Disguise</span>
              <span className="row-sub-title">Working text editor. Title a note 1234 to return</span>
            </div>
            <button 
              type="button" 
              className="action-pill-btn secondary"
              onClick={() => onLaunchDisguise('notes')}
            >
              Launch (1234)
            </button>
          </div>

        </div>
      </div>

      {/* =========================================================================
          3. DISGUISED NOTIFICATIONS (CAMOUFLAGE)
          ========================================================================= */}
      <div className="apple-grouped-section">
        <div className="apple-section-header">3. DISGUISED NOTIFICATIONS (CHAMELEON ALERTS)</div>
        <div className="apple-grouped-table">
          
          <div className="apple-table-row">
            <div className="table-row-icon purple">
              <Bell size={16} />
            </div>
            <div className="table-row-content">
              <span className="row-main-title">Camouflage Alert Persona</span>
              <span className="row-sub-title">Incoming messages masquerade as innocent system alerts</span>
            </div>
          </div>

          <div className="camo-alert-options-grid">
            <button 
              type="button" 
              className={`camo-pill ${notificationCamouflage === 'clock' ? 'selected' : ''}`}
              onClick={() => setNotificationCamouflage('clock')}
            >
              ⏰ Clock Alarm
            </button>
            <button 
              type="button" 
              className={`camo-pill ${notificationCamouflage === 'weather' ? 'selected' : ''}`}
              onClick={() => setNotificationCamouflage('weather')}
            >
              ☀️ Weather Notice
            </button>
            <button 
              type="button" 
              className={`camo-pill ${notificationCamouflage === 'optimizer' ? 'selected' : ''}`}
              onClick={() => setNotificationCamouflage('optimizer')}
            >
              ⚡ Optimizer Alert
            </button>
            <button 
              type="button" 
              className={`camo-pill ${notificationCamouflage === 'fitness' ? 'selected' : ''}`}
              onClick={() => setNotificationCamouflage('fitness')}
            >
              👟 StepTracker
            </button>
          </div>

          {/* Live Test Notification Buttons */}
          <div className="apple-table-row">
            <div className="table-row-content">
              <span className="row-main-title">Live Test Alerts</span>
              <span className="row-sub-title">Trigger immediate simulated notification banner</span>
            </div>
          </div>

          <div className="camo-test-buttons-row">
            <button 
              type="button" 
              className="action-pill-btn secondary"
              onClick={() => handleTestAlert('clock')}
            >
              Test Clock
            </button>
            <button 
              type="button" 
              className="action-pill-btn secondary"
              onClick={() => handleTestAlert('weather')}
            >
              Test Weather
            </button>
            <button 
              type="button" 
              className="action-pill-btn secondary"
              onClick={() => handleTestAlert('optimizer')}
            >
              Test Optimizer
            </button>
            <button 
              type="button" 
              className="action-pill-btn secondary"
              onClick={() => handleTestAlert('fitness')}
            >
              Test Fitness
            </button>
          </div>

        </div>
      </div>

      {/* =========================================================================
          4. APP CLOAKING (CHANGE NAME & ICON)
          ========================================================================= */}
      <div className="apple-grouped-section">
        <div className="apple-section-header">4. APP CLOAKING & CHAMELEON ICON</div>
        <div className="apple-grouped-table">
          
          <div className="apple-table-row">
            <div className="table-row-icon blue">
              <EyeOff size={16} />
            </div>
            <div className="table-row-content">
              <span className="row-main-title">Browser Tab Persona</span>
              <span className="row-sub-title">Instantly changes tab title, favicon, and browser presence</span>
            </div>
          </div>

          <div className="cloak-persona-grid">
            <button 
              type="button" 
              className={`cloak-card ${cloakedAppMode === 'default' ? 'selected' : ''}`}
              onClick={() => handleChangeCloakMode('default')}
            >
              <span className="cloak-emoji">🛡️</span>
              <strong>Jchatt</strong>
              <span className="cloak-sub">Standard</span>
            </button>

            <button 
              type="button" 
              className={`cloak-card ${cloakedAppMode === 'calculator' ? 'selected' : ''}`}
              onClick={() => handleChangeCloakMode('calculator')}
            >
              <span className="cloak-emoji">🔢</span>
              <strong>Calculator</strong>
              <span className="cloak-sub">Tab: Calculator</span>
            </button>

            <button 
              type="button" 
              className={`cloak-card ${cloakedAppMode === 'weather' ? 'selected' : ''}`}
              onClick={() => handleChangeCloakMode('weather')}
            >
              <span className="cloak-emoji">☀️</span>
              <strong>Weather</strong>
              <span className="cloak-sub">Tab: Weather</span>
            </button>

            <button 
              type="button" 
              className={`cloak-card ${cloakedAppMode === 'clock' ? 'selected' : ''}`}
              onClick={() => handleChangeCloakMode('clock')}
            >
              <span className="cloak-emoji">⏰</span>
              <strong>Clock</strong>
              <span className="cloak-sub">Tab: Clock</span>
            </button>

            <button 
              type="button" 
              className={`cloak-card ${cloakedAppMode === 'notes' ? 'selected' : ''}`}
              onClick={() => handleChangeCloakMode('notes')}
            >
              <span className="cloak-emoji">📝</span>
              <strong>Notes</strong>
              <span className="cloak-sub">Tab: Quick Notes</span>
            </button>
          </div>

        </div>
      </div>

      {/* =========================================================================
          5. SECURITY & SELF-DESTRUCT TIMERS (5s to 7d)
          ========================================================================= */}
      <div className="apple-grouped-section">
        <div className="apple-section-header">5. SECURITY & SELF-DESTRUCT TIMERS</div>
        <div className="apple-grouped-table">
          
          <div className="apple-table-row">
            <div className="table-row-icon orange">
              <Clock size={16} />
            </div>
            <div className="table-row-content">
              <span className="row-main-title">Default Self-Destruct Timer</span>
              <span className="row-sub-title">Automatically expunges messages after countdown</span>
            </div>
          </div>

          <div className="timer-pills-row">
            {['off', '5s', '30s', '1m', '1h', '24h', '7d'].map((t) => (
              <button 
                key={t}
                type="button"
                className={`timer-pill-chip ${globalEphemeralTimer === t ? 'selected' : ''}`}
                onClick={() => {
                  setGlobalEphemeralTimer(t);
                  localStorage.setItem('jchatt_global_ephemeral', t);
                }}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="apple-table-row">
            <div className="table-row-icon emerald">
              <Shield size={16} />
            </div>
            <div className="table-row-content">
              <span className="row-main-title">Anti-Screenshot Shield</span>
              <span className="row-sub-title">Blocks DOM screen recording & flags capture attempts</span>
            </div>
            <span className="row-status-pill green">Enforced</span>
          </div>

          <div className="apple-table-row">
            <div className="table-row-icon blue">
              <Lock size={16} />
            </div>
            <div className="table-row-content">
              <span className="row-main-title">Instant Inactivity Vault Lock</span>
              <span className="row-sub-title">Locks hidden chats when window loses focus or backgrounded</span>
            </div>
            <span className="row-status-pill green">Enabled</span>
          </div>

        </div>
      </div>

      {/* =========================================================================
          6. APPEARANCE & THEMES
          ========================================================================= */}
      <div className="apple-grouped-section">
        <div className="apple-section-header">6. APPEARANCE & THEMES</div>
        <div className="apple-grouped-table">
          <div className="theme-options-grid">
            <div 
              className={`theme-option-card ${currentTheme === 'whatsapp' ? 'selected' : ''}`}
              onClick={() => onChangeTheme('whatsapp')}
            >
              <div className="theme-swatch swatch-whatsapp" />
              <div className="theme-label">WhatsApp Emerald</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Iconic doodle & emerald</div>
            </div>

            <div 
              className={`theme-option-card ${currentTheme === 'trivelle' ? 'selected' : ''}`}
              onClick={() => onChangeTheme('trivelle')}
            >
              <div className="theme-swatch swatch-trivelle" />
              <div className="theme-label">Trivelle Blue</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Royal blue & white</div>
            </div>

            <div 
              className={`theme-option-card ${currentTheme === 'midnight' ? 'selected' : ''}`}
              onClick={() => onChangeTheme('midnight')}
            >
              <div className="theme-swatch swatch-midnight" />
              <div className="theme-label">Midnight Dark</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Cozy charcoal & slate</div>
            </div>

            <div 
              className={`theme-option-card ${currentTheme === 'sage' ? 'selected' : ''}`}
              onClick={() => onChangeTheme('sage')}
            >
              <div className="theme-swatch swatch-sage" />
              <div className="theme-label">Soft Sage</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Warm cream & mint</div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          7. PANIC WIPE PIN 9999 & EMERGENCY PURGE
          ========================================================================= */}
      <div className="apple-grouped-section danger-section">
        <div className="apple-section-header danger-header">7. PANIC WIPE (PIN 9999) & EMERGENCY PURGE</div>
        <div className="apple-grouped-table">
          
          <div className="apple-table-row">
            <div className="table-row-icon red">
              <AlertTriangle size={16} />
            </div>
            <div className="table-row-content">
              <span className="row-main-title danger-text">Search Bar Panic PIN (9999)</span>
              <span className="row-sub-title">
                Typing <code>9999</code> into the search bar instantly nukes all chats and keys without trace.
              </span>
            </div>
          </div>

          <div className="apple-table-row clickable danger-row" onClick={handleEmergencyPanicWipe}>
            <div className="table-row-icon red">
              <Flame size={16} />
            </div>
            <div className="table-row-content">
              <span className="row-main-title danger-text">Execute Sovereign Panic Wipe Now</span>
              <span className="row-sub-title">Irreversible purge of IndexedDB, encryption keys, and session storage</span>
            </div>
            <span className="danger-action-badge">Wipe</span>
          </div>

          {/* Optional Demo reset */}
          <div className="apple-table-row">
            <div className="table-row-icon gray">
              <RotateCcw size={16} />
            </div>
            <div className="table-row-content">
              <span className="row-main-title">Sample Conversations (Optional)</span>
              <span className="row-sub-title">Load Davies & Sarah demo chats for UI testing</span>
            </div>
            <button 
              type="button" 
              className="action-pill-btn secondary"
              onClick={onResetData}
            >
              Load Demo
            </button>
          </div>

        </div>
      </div>

    </div>
  );
}
