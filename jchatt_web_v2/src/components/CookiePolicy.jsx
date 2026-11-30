import React from 'react';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import './LandingPage.css';

/**
 * JCHATT v2 COOKIE & LOCAL DATA CHARTER
 * JJ CODERS (jjcoders.com)
 */
export default function CookiePolicy() {
  return (
    <div className="landing-sanctuary-container" style={{ padding: '60px 20px', minHeight: '100vh', overflowY: 'auto' }}>
      <div className="glass-panel" style={{ maxWidth: '850px', margin: '0 auto', padding: '40px', borderRadius: '24px', border: '1px solid rgba(0, 229, 255, 0.2)' }}>
        <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#00e5ff', textDecoration: 'none', fontSize: 13, fontWeight: 600, marginBottom: 20 }}>
          <ArrowLeft size={16} /> Back to Sanctuary
        </a>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <ShieldCheck size={28} color="#00e5ff" />
          <h1 style={{ color: '#fff', fontSize: '2rem', fontWeight: 800, margin: 0 }}>Cookie & Storage Policy</h1>
        </div>
        <p style={{ color: '#00e5ff', fontFamily: 'var(--font-mono)', fontSize: 12, marginBottom: 30 }}>
          ZERO SURVEILLANCE • JJ CODERS • jjcoders.com
        </p>

        <h2 style={{ color: '#00e5ff', fontSize: '1.25rem', marginTop: 24, marginBottom: 8 }}>1. Zero Advertising or Tracking Cookies</h2>
        <p style={{ color: '#94a3b8', lineHeight: '1.6', marginBottom: 16 }}>
          Jchatt v2 does not employ marketing, profiling, or third-party advertising cookies. We do not sell user attention or partner with ad exchanges.
        </p>

        <h2 style={{ color: '#00e5ff', fontSize: '1.25rem', marginTop: 24, marginBottom: 8 }}>2. Strictly Necessary On-Device Storage</h2>
        <p style={{ color: '#94a3b8', lineHeight: '1.6', marginBottom: 16 }}>
          Local storage and IndexedDB are used exclusively for essential functions:
        </p>
        <ul style={{ color: '#cbd5e1', paddingLeft: '20px', lineHeight: '1.7', marginBottom: 20 }}>
          <li><strong>Encrypted Vaults:</strong> Storing on-device AES-256-GCM encrypted message history and ratchet keys.</li>
          <li><strong>Disguise Preferences:</strong> Remembering whether fake calculator mode or observation shields are active.</li>
          <li><strong>Session Integrity:</strong> Maintaining your active sovereign session without phone or email verification.</li>
        </ul>

        <h2 style={{ color: '#00e5ff', fontSize: '1.25rem', marginTop: 24, marginBottom: 8 }}>3. One-Click Erasure</h2>
        <p style={{ color: '#94a3b8', lineHeight: '1.6', marginBottom: 20 }}>
          You can purge all stored cookies and local vaults at any moment using the Panic Wipe function in Settings or by typing the duress PIN.
        </p>

        <div style={{ marginTop: 30, paddingTop: 20, borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#64748b' }}>JJ CODERS (jjcoders.com)</span>
          <a href="/constitution" style={{ color: '#a855f7', textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>The 7 Laws &rarr;</a>
        </div>
      </div>
    </div>
  );
}
