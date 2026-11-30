import React, { useState, useEffect } from 'react';
import { Shield } from 'lucide-react';
import './CookieBanner.css';

/**
 * JCHATT v2 ZERO-TRACKING DATA NOTICE
 * JJ CODERS (jjcoders.com)
 */
export default function CookieBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const hasAcknowledged = localStorage.getItem('jchatt_privacy_acknowledged');
    if (!hasAcknowledged) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcknowledge = () => {
    localStorage.setItem('jchatt_privacy_acknowledged', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="cookie-banner-overlay">
      <div className="cookie-banner-card glass-panel" style={{ border: '1px solid rgba(0, 229, 255, 0.3)', background: 'rgba(10, 14, 23, 0.95)' }}>
        <div className="cookie-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Shield size={18} color="#00e5ff" />
            <h4 style={{ margin: 0, color: '#fff', fontSize: 14, fontWeight: 700 }}>Zero Surveillance Guarantee</h4>
          </div>
          <p style={{ margin: 0, fontSize: 12, color: '#94a3b8', lineHeight: 1.5 }}>
            Jchatt v2 stores zero tracking or advertising cookies. All storage is strictly on-device for local cryptographic keys
            and encrypted session ratchets under <a href="/constitution" style={{ color: '#00e5ff' }}>The 7 Laws of Jchatt</a>.
          </p>
        </div>
        <div className="cookie-actions">
          <button
            className="cookie-btn-accept"
            onClick={handleAcknowledge}
            style={{ background: '#00e5ff', color: '#06080c', fontWeight: 700, borderRadius: 8, padding: '8px 16px', border: 'none', cursor: 'pointer' }}
          >
            Acknowledge & Enter
          </button>
        </div>
      </div>
    </div>
  );
}
