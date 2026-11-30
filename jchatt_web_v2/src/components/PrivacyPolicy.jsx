import React from 'react';
import { ShieldCheck, Lock, EyeOff, ArrowLeft } from 'lucide-react';
import './LandingPage.css';

/**
 * JCHATT v2 ZERO-KNOWLEDGE PRIVACY CHARTER
 * JJ CODERS (jjcoders.com)
 * Law 1 & Law 2 Enforcement
 */
export default function PrivacyPolicy() {
  return (
    <div className="landing-sanctuary-container" style={{ padding: '60px 20px', minHeight: '100vh', overflowY: 'auto' }}>
      <div className="glass-panel" style={{ maxWidth: '850px', margin: '0 auto', padding: '40px', borderRadius: '24px', border: '1px solid rgba(0, 229, 255, 0.2)' }}>
        <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#00e5ff', textDecoration: 'none', fontSize: 13, fontWeight: 600, marginBottom: 20 }}>
          <ArrowLeft size={16} /> Back to Sanctuary
        </a>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <ShieldCheck size={28} color="#00e5ff" />
          <h1 style={{ color: '#fff', fontSize: '2rem', fontWeight: 800, margin: 0 }}>Jchatt v2 Privacy Charter</h1>
        </div>
        <p style={{ color: '#00e5ff', fontFamily: 'var(--font-mono)', fontSize: 12, marginBottom: 30 }}>
          OPERATED BY JJ CODERS • jjcoders.com • RATIFIED NOVEMBER 2026
        </p>

        <h2 style={{ color: '#00e5ff', fontSize: '1.25rem', marginTop: 24, marginBottom: 8 }}>1. The Fundamental Covenant: Zero Knowledge</h2>
        <p style={{ color: '#94a3b8', lineHeight: '1.6', marginBottom: 16 }}>
          Unlike conventional platforms that monetize personal metadata, Jchatt v2 is architected under <strong>Law One: Zero Trust</strong>.
          All messages, attachments, calls, and cryptographic session ratchets are processed on-device. The servers receive only authenticated
          ciphertext envelopes (AES-256-GCM + Kyber-1024 post-quantum hybrid).
        </p>

        <h2 style={{ color: '#00e5ff', fontSize: '1.25rem', marginTop: 24, marginBottom: 8 }}>2. What We Explicitly Do NOT Collect</h2>
        <ul style={{ color: '#cbd5e1', paddingLeft: '20px', lineHeight: '1.7', marginBottom: 20 }}>
          <li><strong>Zero Phone Numbers:</strong> You are never required to provide a phone number.</li>
          <li><strong>Zero Address Book Uploads:</strong> We never harvest or inspect your contacts. Contact discovery uses private cryptographic sets.</li>
          <li><strong>Zero Message Plaintext:</strong> We do not hold decryption keys. Even our engineers cannot decrypt your communication.</li>
          <li><strong>Zero IP Tracking:</strong> Message routing strips network identifiers via sealed-sender envelopes.</li>
        </ul>

        <h2 style={{ color: '#00e5ff', fontSize: '1.25rem', marginTop: 24, marginBottom: 8 }}>3. Involuntary Disclosure & Subpoena Immunity</h2>
        <p style={{ color: '#94a3b8', lineHeight: '1.6', marginBottom: 16 }}>
          Under <strong>Law Two: User Sovereignty</strong>, we cannot turn over data to corporations, hackers, or foreign entities because
          mathematically we do not hold it. Any lawful request for content yields only cryptographically indistinguishable random bytes.
        </p>

        <h2 style={{ color: '#00e5ff', fontSize: '1.25rem', marginTop: 24, marginBottom: 8 }}>4. Invisibility, Disguises, and Forensic Erasure</h2>
        <p style={{ color: '#94a3b8', lineHeight: '1.6', marginBottom: 20 }}>
          Jchatt v2 includes multi-trapdoor protections (Fake Calculator <code>314159=</code>, Decoy PIN, Panic Forensic Wipe).
          Executing a Panic Wipe initiates a 7-pass cryptographic overwrite of all local SQLite, IndexedDB, and key vaults.
        </p>

        <div style={{ marginTop: 30, paddingTop: 20, borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#64748b' }}>JJ CODERS INTERNAL ARCHITECTURE • jjcoders.com</span>
          <a href="/constitution" style={{ color: '#a855f7', textDecoration: 'none', fontSize: 13, fontWeight: 600 }}>Read The 7 Laws &rarr;</a>
        </div>
      </div>
    </div>
  );
}
