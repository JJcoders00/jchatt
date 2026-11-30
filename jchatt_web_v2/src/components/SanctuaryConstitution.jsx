import React from 'react';
import { Shield, Lock, EyeOff, Sparkles, Flame, Globe, Cpu, ArrowLeft, CheckCircle2 } from 'lucide-react';
import './SanctuaryConstitution.css';

/**
 * THE SEVEN LAWS OF JCHATT V2
 * Document Classification: ULTRA-CONFIDENTIAL, JJ CODERS INTERNAL
 * Authors: JJ (Product Visionary) and AI Agent (Technical Architect)
 * Motto: We do not compete. We make competition irrelevant.
 */
export default function SanctuaryConstitution() {
  const laws = [
    {
      num: '01',
      title: 'Law One: Zero Trust',
      icon: <Lock className="law-icon cyan" size={24} />,
      statement: 'Trust no server, no network, no third party, not even ourselves.',
      details: 'All data is encrypted end-to-end on the user’s device before transmission. The relay servers store only opaque gibberish. Server compromise yields zero readable messages, contacts, or keys.'
    },
    {
      num: '02',
      title: 'Law Two: User Sovereignty',
      icon: <Shield className="law-icon purple" size={24} />,
      statement: 'The user is the absolute sovereign owner of their identity and data.',
      details: 'No phone numbers are required. Email is optional and never stored in plaintext. We cannot sell, share, harvest, or subpoena data because we mathematically do not possess it.'
    },
    {
      num: '03',
      title: 'Law Three: Delight',
      icon: <Sparkles className="law-icon yellow" size={24} />,
      statement: 'Every interaction must spark joy; privacy should feel like a superpower, not a prison.',
      details: 'Fluid micro-interactions, rich animated reactions, confetti blasts, aura vibes, customizable neon themes, and frictionless UI prove that maximum security can feel magical.'
    },
    {
      num: '04',
      title: 'Law Four: Invisibility',
      icon: <EyeOff className="law-icon green" size={24} />,
      statement: 'The app must be invisible to everyone except the authentic user.',
      details: '25+ disguises including fully functional Fake Calculator (314159=), Notes, Weather, and Settings modes. Decoy PIN trapdoors, silent forensic wipes, and observation shields protect against coercion.'
    },
    {
      num: '05',
      title: 'Law Five: Addiction & Investment',
      icon: <Flame className="law-icon orange" size={24} />,
      statement: 'Leaving Jchatt must feel unthinkable because of what the user has built.',
      details: 'Encrypted message gardens, daily streaks, digital lockets, time capsules, memory crystals, and sovereign wallets create emotional and functional permanence.'
    },
    {
      num: '06',
      title: 'Law Six: Universality',
      icon: <Globe className="law-icon blue" size={24} />,
      statement: 'Jchatt must work for every human, everywhere, on everything.',
      details: 'Offline-first architecture, mesh networking resilience, ultra-low data consumption, 50+ languages, and full multi-device zero-knowledge synchronization across Web, Desktop, and Mobile.'
    },
    {
      num: '07',
      title: 'Law Seven: Evolution',
      icon: <Cpu className="law-icon red" size={24} />,
      statement: 'Jchatt must evolve faster than any competitor on Earth.',
      details: 'Privacy-preserving on-device intelligence, community-driven micro-apps, weekly enhancements, and forward-looking research into quantum and neural frontiers.'
    }
  ];

  return (
    <div className="constitution-wrapper">
      <div className="constitution-topbar">
        <a href="/" className="back-link">
          <ArrowLeft size={18} />
          <span>Return to Sanctuary</span>
        </a>
        <div className="jjcoders-badge">
          <span>JJ CODERS • jjcoders.com</span>
        </div>
      </div>

      <div className="constitution-content">
        <header className="constitution-header">
          <div className="manifesto-pill">THE SANCTUARY CONSTITUTION</div>
          <h1 className="constitution-title">The Seven Inviolable Laws of Jchatt v2</h1>
          <p className="constitution-motto">"We do not compete. We make competition irrelevant."</p>
          <p className="constitution-lead">
            Jchatt v2 is not a messaging app. It is a sovereign digital sanctuary where humans communicate,
            collaborate, and transact with absolute privacy, unmatched intelligence, and fearless freedom.
          </p>
        </header>

        <div className="laws-grid">
          {laws.map((law) => (
            <div key={law.num} className="law-card glass-panel">
              <div className="law-card-header">
                <div className="law-icon-wrap">{law.icon}</div>
                <span className="law-number">{law.num}</span>
              </div>
              <h2 className="law-title">{law.title}</h2>
              <p className="law-statement">{law.statement}</p>
              <div className="law-divider" />
              <p className="law-details">{law.details}</p>
            </div>
          ))}
        </div>

        <footer className="constitution-footer glass-panel">
          <div className="footer-seal">
            <CheckCircle2 size={24} color="#00e5ff" />
            <div>
              <h4>Ratified by JJ & AI Architecture Team</h4>
              <p>Canonical Registry: <code>https://jjcoders.com/jchatt</code></p>
            </div>
          </div>
          <a href="/app" className="enter-sanctuary-btn">
            Enter Sovereign Chat
          </a>
        </footer>
      </div>
    </div>
  );
}
