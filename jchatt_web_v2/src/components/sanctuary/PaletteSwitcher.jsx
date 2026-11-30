import React from 'react';
import { Sparkles, Moon, Sun, Smartphone, Monitor } from 'lucide-react';
import './PaletteSwitcher.css';

export default function PaletteSwitcher({
  currentPalette,
  onSelectPalette,
  isPhoneMockup,
  onTogglePhoneMockup,
  onOpenAI,
  onOpenWallet,
  onOpenMagic
}) {
  return (
    <header className="legendary-top-nav-bar" role="navigation" aria-label="Brand Controls">
      {/* Brand Identity Lockup */}
      <div className="brand-quantum-lockup">
        <div className="quantum-logo-cube">
          <span className="quantum-logo-j">J</span>
        </div>
        <div className="brand-title-stack">
          <div className="brand-name-row">
            <span className="brand-name-bold">Jchatt</span>
            <span className="version-pill">v2.0</span>
          </div>
          <span className="brand-subtext">Private by design • Powerful by nature</span>
        </div>
      </div>

      {/* Center: Brand Palettes Switcher */}
      <div className="palette-switch-segment">
        <button
          className={`palette-chip-btn ${currentPalette === 'signature' ? 'chip-active' : ''}`}
          onClick={() => onSelectPalette('signature')}
          title="Signature Palette (Sage Teal & Warm Cream)"
        >
          <span className="palette-color-dot dot-signature"></span>
          <span className="chip-label">Signature</span>
        </button>

        <button
          className={`palette-chip-btn ${currentPalette === 'midnight' ? 'chip-active' : ''}`}
          onClick={() => onSelectPalette('midnight')}
          title="Midnight Palette (Deep Indigo & Electric Violet)"
        >
          <span className="palette-color-dot dot-midnight"></span>
          <span className="chip-label">Midnight</span>
        </button>

        <button
          className={`palette-chip-btn ${currentPalette === 'daylight' ? 'chip-active' : ''}`}
          onClick={() => onSelectPalette('daylight')}
          title="Daylight Palette (Pure White & Royal Blue)"
        >
          <span className="palette-color-dot dot-daylight"></span>
          <span className="chip-label">Daylight</span>
        </button>
      </div>

      {/* Right: Quick Features & Viewport Switcher */}
      <div className="nav-actions-group">
        {/* JJ AI Assistant Quick Trigger */}
        <button className="nav-feature-btn btn-ai" onClick={onOpenAI} title="JJ AI Sovereign Assistant">
          <Sparkles size={15} />
          <span>JJ AI</span>
        </button>

        {/* Jchatt Wallet Quick Trigger */}
        <button className="nav-feature-btn" onClick={onOpenWallet} title="Jchatt Sovereign Wallet">
          <span>💳 Wallet</span>
        </button>

        {/* Magic Features (Message Garden, Time Capsule) */}
        <button className="nav-feature-btn" onClick={onOpenMagic} title="Magic Features (Garden & Time Capsule)">
          <span>✨ Magic</span>
        </button>

        {/* Mobile Mockup Toggle */}
        <button
          className={`nav-mockup-toggle-btn ${isPhoneMockup ? 'mockup-active' : ''}`}
          onClick={onTogglePhoneMockup}
          title={isPhoneMockup ? 'Switch to Desktop Enclave' : 'Switch to Mobile iPhone Mockup'}
        >
          {isPhoneMockup ? <Monitor size={15} /> : <Smartphone size={15} />}
          <span>{isPhoneMockup ? 'Desktop' : 'Mobile View'}</span>
        </button>
      </div>
    </header>
  );
}
