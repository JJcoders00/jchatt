import React, { useState } from 'react';
import { Sparkles, Calendar, Flower2, Globe2, X, Lock, Check, Send } from 'lucide-react';
import './MagicFeaturesModal.css';

const GARDEN_PLANTS = [
  { id: 1, name: 'Davies Friendship Tree', streak: '100 Days', flower: '🌸 Ancient Cherry Blossom', height: '94% Full Bloom', water: 'Watered today' },
  { id: 2, name: 'Peak Seekers Pine', streak: '65 Days', flower: '🌲 Highland Evergreen', height: '82% Mature', water: 'Active room' },
  { id: 3, name: 'Sarah Rollins Rose', streak: '42 Days', flower: '🌹 Velvet Coral Rose', height: '70% Budding', water: 'New message' }
];

export default function MagicFeaturesModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('garden'); // 'garden' | 'capsule' | 'universe'
  const [capsuleDate, setCapsuleDate] = useState('2027-01-01');
  const [capsuleMsg, setCapsuleMsg] = useState('');
  const [capsuleSealed, setCapsuleSealed] = useState(false);

  if (!isOpen) return null;

  const handleSealCapsule = (e) => {
    e.preventDefault();
    if (!capsuleMsg.trim()) return;
    setCapsuleSealed(true);
    setTimeout(() => {
      setCapsuleSealed(false);
      setCapsuleMsg('');
      alert('Time Capsule sealed into quantum crystal vault! Unlock date: ' + capsuleDate);
    }, 1800);
  };

  return (
    <div className="magic-modal-backdrop" onClick={onClose}>
      <div className="magic-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="magic-modal-header">
          <div className="magic-title-stack">
            <div className="magic-badge-row">
              <Sparkles size={16} color="var(--palette-primary)" />
              <span className="magic-badge-text">JCHATT EXCLUSIVE SUPERPOWERS</span>
            </div>
            <h3 className="magic-main-title">The Sovereign Magic Enclave</h3>
          </div>
          <button className="magic-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Feature Navigation Tabs */}
        <div className="magic-nav-tabs">
          <button
            className={`magic-tab-btn ${activeTab === 'garden' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('garden')}
          >
            <Flower2 size={16} />
            <span>Message Garden</span>
          </button>
          <button
            className={`magic-tab-btn ${activeTab === 'capsule' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('capsule')}
          >
            <Calendar size={16} />
            <span>Time Capsule</span>
          </button>
          <button
            className={`magic-tab-btn ${activeTab === 'universe' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('universe')}
          >
            <Globe2 size={16} />
            <span>Universe Mode</span>
          </button>
        </div>

        {/* Feature Body */}
        <div className="magic-body-content">
          {/* 1. Message Garden */}
          {activeTab === 'garden' && (
            <div className="garden-view-pane">
              <div className="garden-sky-banner">
                <span className="garden-sun-indicator">☀️ Daylight Cycle • Spring Bloom</span>
                <p className="garden-quote">"Your conversations grow into living flora. Nurture your bonds with words."</p>
              </div>

              <div className="plants-grid">
                {GARDEN_PLANTS.map((plant) => (
                  <div key={plant.id} className="plant-card">
                    <span className="plant-icon">{plant.flower.split(' ')[0]}</span>
                    <h4 className="plant-name">{plant.name}</h4>
                    <span className="plant-flower-type">{plant.flower}</span>
                    <div className="plant-growth-bar">
                      <div className="plant-growth-fill" style={{ width: plant.height.split('%')[0] + '%' }}></div>
                    </div>
                    <div className="plant-meta-footer">
                      <span className="plant-streak">🔥 {plant.streak}</span>
                      <span className="plant-water">{plant.water}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Time Capsule Messages */}
          {activeTab === 'capsule' && (
            <div className="capsule-view-pane">
              <div className="capsule-crystal-graphic">
                <span className="crystal-glyph">💎</span>
                <h4>Cryptographic Time Crystal</h4>
                <p>Seal an encrypted message now that unlocks automatically on a designated future date.</p>
              </div>

              <form className="capsule-form" onSubmit={handleSealCapsule}>
                <div className="capsule-date-row">
                  <label>Unlock Date:</label>
                  <input
                    type="date"
                    className="capsule-date-input"
                    value={capsuleDate}
                    onChange={(e) => setCapsuleDate(e.target.value)}
                  />
                </div>

                <textarea
                  className="capsule-textarea"
                  placeholder="Write your confidential future memory..."
                  rows={4}
                  value={capsuleMsg}
                  onChange={(e) => setCapsuleMsg(e.target.value)}
                />

                <button type="submit" className="capsule-seal-btn" disabled={!capsuleMsg.trim() || capsuleSealed}>
                  {capsuleSealed ? (
                    <>
                      <Check size={16} />
                      <span>Encrypting into Quantum Crystal...</span>
                    </>
                  ) : (
                    <>
                      <Lock size={16} />
                      <span>Seal Time Capsule</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* 3. Universe Mode */}
          {activeTab === 'universe' && (
            <div className="universe-view-pane">
              <div className="solar-system-canvas">
                <div className="sun-core">
                  <span>Arianna</span>
                </div>
                <div className="orbit-ring ring-1">
                  <div className="planet planet-davies" title="Davies (100 days)">
                    <span>🪐 Davies</span>
                  </div>
                </div>
                <div className="orbit-ring ring-2">
                  <div className="planet planet-peak" title="Peak Seekers">
                    <span>🌍 Peak Seekers</span>
                  </div>
                </div>
                <div className="orbit-ring ring-3">
                  <div className="planet planet-sarah" title="Sarah Rollins">
                    <span>🌙 Sarah</span>
                  </div>
                </div>
              </div>
              <span className="universe-caption">Your human network mapped as an orbiting solar system. Gravity proportional to affinity.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
