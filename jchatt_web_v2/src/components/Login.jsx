import React, { useState } from 'react';
import { Shield, Lock, Ghost, Key, Sparkles, ArrowRight, BookOpen, AlertCircle, CheckCircle } from 'lucide-react';
import { sovereignAuth } from '../utils/sovereignAuth';
import './Login.css';

/**
 * JCHATT v2 SOVEREIGN AUTHENTICATION GATE
 * JJ CODERS (jjcoders.com)
 * Law 1 & Law 2: Zero Trust & Zero Phone Number Requirement
 */
export default function Login({ onLoginSuccess }) {
  const [authMode, setAuthMode] = useState('sovereign'); // 'sovereign', 'burner'
  const [username, setUsername] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdMnemonic, setCreatedMnemonic] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSovereignAuth = async (e) => {
    e.preventDefault();
    if (!username.trim() || !passphrase.trim()) {
      setErrorMessage('Please provide both a sovereign username and passphrase.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const user = await sovereignAuth.authenticate(username, passphrase);
      if (user.mnemonic) {
        setCreatedMnemonic(user.mnemonic);
      } else {
        onLoginSuccess && onLoginSuccess(user);
      }
    } catch (err) {
      setErrorMessage('Authentication error: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateBurner = async () => {
    setIsSubmitting(true);
    try {
      const burner = await sovereignAuth.createBurnerIdentity();
      onLoginSuccess && onLoginSuccess(burner);
    } catch (err) {
      setErrorMessage('Burner creation failed: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProceedAfterMnemonic = () => {
    const user = sovereignAuth.getIdentity();
    onLoginSuccess && onLoginSuccess(user);
  };

  return (
    <div className="sovereign-login-wrapper">
      <div className="login-backdrop-glow"></div>

      <div className="login-card-container">
        {/* Brand Header */}
        <div className="login-brand-header">
          <div className="login-logo-shield">
            <Shield size={32} color="#00e5ff" />
          </div>
          <h1 className="login-brand-title">JCHATT <span className="v2-tag">v2</span></h1>
          <p className="login-brand-sub">The Sovereign Digital Sanctuary by JJ Coders</p>
          <div className="jjcoders-domain-chip">jjcoders.com</div>
        </div>

        {/* If Mnemonic phrase was just generated, show backup screen */}
        {createdMnemonic ? (
          <div className="mnemonic-display-card glass-panel">
            <div className="mnemonic-badge">
              <Key size={16} color="#00e5ff" />
              <span>Cryptographic Recovery Seed</span>
            </div>
            <h3>Your 12-Word Master Key</h3>
            <p className="mnemonic-desc">
              Write down these 12 words in safe storage. Because we store zero plaintext on servers,
              these words are the only way to recover your sovereign identity.
            </p>

            <div className="mnemonic-words-grid">
              {createdMnemonic.split(' ').map((word, i) => (
                <div key={i} className="mnemonic-word-chip">
                  <span className="word-index">{i + 1}.</span>
                  <span className="word-text">{word}</span>
                </div>
              ))}
            </div>

            <button className="primary-sanctuary-btn" onClick={handleProceedAfterMnemonic}>
              <span>I Have Secured My 12 Words</span>
              <ArrowRight size={18} />
            </button>
          </div>
        ) : (
          <div className="login-auth-card glass-panel">
            {/* Mode Switcher */}
            <div className="auth-mode-tabs">
              <button
                className={`mode-tab ${authMode === 'sovereign' ? 'active' : ''}`}
                onClick={() => setAuthMode('sovereign')}
              >
                <Lock size={14} />
                <span>Sovereign Identity</span>
              </button>
              <button
                className={`mode-tab ${authMode === 'burner' ? 'active' : ''}`}
                onClick={() => setAuthMode('burner')}
              >
                <Ghost size={14} />
                <span>24h Burner Mode</span>
              </button>
            </div>

            {errorMessage && (
              <div className="login-error-banner">
                <AlertCircle size={15} />
                <span>{errorMessage}</span>
              </div>
            )}

            {authMode === 'sovereign' ? (
              <form onSubmit={handleSovereignAuth} className="sovereign-form">
                <div className="form-field">
                  <label>Sovereign Username</label>
                  <input
                    type="text"
                    placeholder="e.g. cyber_vanguard"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="sanctuary-input"
                  />
                  <span className="field-hint">No phone number. No email required.</span>
                </div>

                <div className="form-field">
                  <label>Master Secret Passphrase</label>
                  <input
                    type="password"
                    placeholder="••••••••••••••••"
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value)}
                    required
                    className="sanctuary-input"
                  />
                  <span className="field-hint">Derives your local 256-bit AES-GCM vault key.</span>
                </div>

                <button
                  type="submit"
                  className="primary-sanctuary-btn"
                  disabled={isSubmitting}
                >
                  <Shield size={18} />
                  <span>{isSubmitting ? 'Generating Keys...' : 'Enter Sanctuary'}</span>
                </button>
              </form>
            ) : (
              <div className="burner-mode-content">
                <div className="burner-icon-box">
                  <Ghost size={40} color="#a855f7" />
                </div>
                <h3>Instant Disposable Identity</h3>
                <p>
                  Generates an ephemeral cryptographic persona that automatically self-destructs
                  in 24 hours. Zero trace, zero logs, instant anonymity.
                </p>
                <button
                  className="burner-sanctuary-btn"
                  onClick={handleCreateBurner}
                  disabled={isSubmitting}
                >
                  <Sparkles size={18} />
                  <span>Launch 24-Hour Ghost Profile</span>
                </button>
              </div>
            )}

            <div className="login-footer-links">
              <a href="/constitution" className="constitution-link">
                <BookOpen size={13} />
                <span>Read The 7 Inviolable Laws</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
