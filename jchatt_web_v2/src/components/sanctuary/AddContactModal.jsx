import React, { useState } from 'react';
import { UserPlus, Shield, X, Key } from 'lucide-react';
import { sovereignDB } from '../../utils/sovereignDatabase';
import './AddContactModal.css';

/**
 * FEATURE 13: ZERO-KNOWLEDGE CONTACT ONBOARDING
 * Add contacts via Asymmetric Public Key or Blinded Hash (No phone upload)
 */
export default function AddContactModal({ isOpen, onClose, onContactAdded }) {
  const [peerName, setPeerName] = useState('');
  const [publicKey, setPublicKey] = useState('');
  const [isUltraLock, setIsUltraLock] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!peerName.trim() || !publicKey.trim()) return;

    setIsSubmitting(true);
    try {
      const newContact = await sovereignDB.addContact(peerName, publicKey, null, isUltraLock);
      onContactAdded && onContactAdded(newContact);
      onClose();
    } catch (err) {
      alert('Error adding peer: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="add-contact-backdrop">
      <div className="add-contact-card glass-panel">
        <div className="add-contact-header">
          <div className="add-title-wrap">
            <UserPlus size={20} color="#00e5ff" />
            <h3>Add Sovereign Peer</h3>
          </div>
          <button className="add-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <p className="add-contact-desc">
          Under Law Two, we never upload your phone address book. Connect by entering your peer’s
          cryptographic Public Key or scan their invite QR.
        </p>

        <form onSubmit={handleSubmit} className="add-contact-form">
          <div className="add-field">
            <label>Peer Display Name / Alias</label>
            <input
              type="text"
              placeholder="e.g. Alex (Cipher Lead)"
              value={peerName}
              onChange={(e) => setPeerName(e.target.value)}
              required
              className="sanctuary-input"
            />
          </div>

          <div className="add-field">
            <label>Peer Public Key (Base64 / Fingerprint)</label>
            <textarea
              rows={3}
              placeholder="Paste X25519 / Ed25519 Public Key..."
              value={publicKey}
              onChange={(e) => setPublicKey(e.target.value)}
              required
              className="sanctuary-input mono-input"
            />
          </div>

          <div className="add-ultra-checkbox">
            <label>
              <input
                type="checkbox"
                checked={isUltraLock}
                onChange={(e) => setIsUltraLock(e.target.checked)}
              />
              <span>Protect as an Ultra Locked Chat (Hidden by default)</span>
            </label>
          </div>

          <button
            type="submit"
            className="add-submit-btn"
            disabled={isSubmitting}
          >
            <Key size={16} />
            <span>{isSubmitting ? 'Verifying Key...' : 'Establish Secure Channel'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
