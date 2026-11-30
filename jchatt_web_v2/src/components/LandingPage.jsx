import React, { useState } from 'react';
import { Shield, Lock, EyeOff, Sparkles, Flame, Globe, ArrowRight, BookOpen, Calculator, Check, Terminal, Zap } from 'lucide-react';
import CalculatorDisguise from './privacy/CalculatorDisguise';
import './LandingPage.css';

/**
 * JCHATT v2 FLAGSHIP LANDING EXPERIENCE
 * Platform: JJ CODERS (jjcoders.com)
 * Version: 4.0 FINAL DEFINITIVE LEGENDARY
 */
export default function LandingPage() {
  const [showDemoCalc, setShowDemoCalc] = useState(false);

  return (
    <div className="landing-sanctuary-container">
      {/* Fake Calculator Demo Modal */}
      {showDemoCalc && (
        <div className="demo-calc-overlay">
          <div className="demo-calc-box">
            <CalculatorDisguise onUnlock={() => setShowDemoCalc(false)} secretCode="314159" />
          </div>
        </div>
      )}

      {/* Ambient Cyber Lights */}
      <div className="ambient-radial glow-cyan"></div>
      <div className="ambient-radial glow-purple"></div>

      {/* Navigation */}
      <nav className="sanctuary-navbar">
        <a href="/" className="nav-brand">
          <div className="brand-shield-icon">
            <Shield size={22} color="#00e5ff" />
          </div>
          <div className="brand-text-block">
            <span className="brand-name">JCHATT <span className="brand-ver">v2</span></span>
            <span className="brand-corp">BY JJ CODERS • jjcoders.com</span>
          </div>
        </a>

        <div className="nav-menu-links">
          <a href="/constitution" className="nav-link">
            <BookOpen size={14} />
            <span>The 7 Laws</span>
          </a>
          <button className="nav-link-btn" onClick={() => setShowDemoCalc(true)}>
            <Calculator size={14} />
            <span>Test Disguise</span>
          </button>
          <a href="/app" className="nav-cta-btn">
            <span>Launch App</span>
            <ArrowRight size={15} />
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="sanctuary-hero">
        <div className="hero-pill-badge">
          <span className="pill-dot"></span>
          <span>THE FINAL FORM OF HUMAN COMMUNICATION</span>
        </div>

        <h1 className="hero-headline">
          Privacy is not a setting.<br />
          <span className="gradient-text">It is a sovereign sanctuary.</span>
        </h1>

        <p className="hero-subline">
          Jchatt v2 combines the encryption of Signal, the features of Telegram, the fun of Snapchat,
          the communities of Discord, and the intelligence of AI—with zero metadata collection,
          25+ app disguises, and post-quantum cryptography.
        </p>

        <div className="hero-motto-strip">
          <em>"We do not compete. We make competition irrelevant."</em> — JJ Coders
        </div>

        <div className="hero-action-buttons">
          <a href="/app" className="hero-btn-primary">
            <span>Enter Sovereign Sanctuary</span>
            <ArrowRight size={18} />
          </a>
          <a href="/constitution" className="hero-btn-secondary">
            <BookOpen size={16} />
            <span>Read The 7 Inviolable Laws</span>
          </a>
        </div>
      </header>

      {/* Pillar Cards (The 4 Pillars of the Remake) */}
      <section className="pillars-section">
        <div className="pillar-card glass-panel">
          <div className="pillar-icon-box cyan">
            <Lock size={24} />
          </div>
          <h3>Law One: Zero Trust</h3>
          <p>
            Messages are encrypted on your device with AES-256-GCM and post-quantum Kyber-1024 hybrid ratchets.
            Servers store only opaque gibberish. We cannot read your data because we do not have it.
          </p>
        </div>

        <div className="pillar-card glass-panel">
          <div className="pillar-icon-box purple">
            <EyeOff size={24} />
          </div>
          <h3>Invisibility & Decoy PINs</h3>
          <p>
            Disguise Jchatt as a working calculator (type <code>314159=</code> to unlock). Decoy PINs open believable
            fake workspaces under coercion, while panic PINs silently wipe all local data.
          </p>
        </div>

        <div className="pillar-card glass-panel">
          <div className="pillar-icon-box green">
            <Shield size={24} />
          </div>
          <h3>Ultra Locked Chats</h3>
          <p>
            Invisible from your chat list until authenticated with isolated per-chat cryptographic derivations.
            Features RAM-only ephemeral mode, customizable burn timers, and observation shields.
          </p>
        </div>

        <div className="pillar-card glass-panel">
          <div className="pillar-icon-box orange">
            <Sparkles size={24} />
          </div>
          <h3>Delight & 700+ Features</h3>
          <p>
            Privacy should feel like a superpower. Experience streaks, message gardens, holographic notes,
            time capsules, collaborative canvas, and sovereign digital wallets.
          </p>
        </div>
      </section>

      {/* Disguise Demo Callout */}
      <section className="disguise-spotlight glass-panel">
        <div className="spotlight-left">
          <div className="spotlight-tag">
            <Calculator size={16} color="#00e5ff" />
            <span>FEATURE 32: INVISIBILITY MODE</span>
          </div>
          <h2>Need total stealth in public?</h2>
          <p>
            Flip Jchatt into a fully working iOS/Android calculator with one touch or by pressing <code>Ctrl+Shift+H</code>.
            Typing <code>314159=</code> returns you safely to your conversations.
          </p>
          <button className="spotlight-demo-btn" onClick={() => setShowDemoCalc(true)}>
            <Calculator size={16} />
            <span>Launch Live Calculator Disguise</span>
          </button>
        </div>
        <div className="spotlight-right">
          <div className="mockup-keypad-preview">
            <div className="mockup-screen">314159=</div>
            <div className="mockup-grid">
              <span>C</span><span>±</span><span>%</span><span className="op">÷</span>
              <span>7</span><span>8</span><span>9</span><span className="op">×</span>
              <span>4</span><span>5</span><span>6</span><span className="op">-</span>
              <span>1</span><span>2</span><span>3</span><span className="op">+</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="sanctuary-footer">
        <div className="footer-left">
          <span className="footer-title">JCHATT v2 • JJ CODERS</span>
          <p className="footer-sub">Engineering sovereign privacy and human connection.</p>
        </div>
        <div className="footer-right">
          <a href="https://jjcoders.com" target="_blank" rel="noopener noreferrer">jjcoders.com</a>
          <a href="/constitution">Constitution</a>
          <a href="/app">Launch App</a>
        </div>
      </footer>
    </div>
  );
}
