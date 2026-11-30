/**
 * JCHATT NEW CONTACT MODAL
 * Clean human dialogue dialog for adding friends & loading demo contacts
 */

import React, { useState } from 'react';
import { X, UserPlus, Users, Sparkles, Check } from 'lucide-react';

export default function NewContactModal({
  isOpen,
  onClose,
  onAddContact,
  onLoadDemoFriends
}) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('Friend');
  const [autoResponder, setAutoResponder] = useState(true);
  const [isLocked, setIsLocked] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddContact({
      name: name.trim(),
      role: role.trim() || 'Friend',
      autoResponder,
      isLocked
    });

    setName('');
    setRole('Friend');
    onClose();
  };

  const handleDemo = () => {
    onLoadDemoFriends();
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={20} color="var(--accent-color)" />
            <span>New Conversation</span>
          </h3>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-group">
            <label className="form-label">Contact Name</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. Alex, Sarah, Design Team..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Role or Subtitle (optional)</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. Product Designer, Friend, Colleague..."
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                Interactive Auto-Responder
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Contact will reply realistically when messaged
              </span>
            </div>
            <label className="switch">
              <input 
                type="checkbox" 
                checked={autoResponder}
                onChange={(e) => setAutoResponder(e.target.checked)}
              />
              <span className="slider" />
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                Lock with PIN 7777
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Hides this contact until PIN 7777 is entered in search
              </span>
            </div>
            <label className="switch">
              <input 
                type="checkbox" 
                checked={isLocked}
                onChange={(e) => setIsLocked(e.target.checked)}
              />
              <span className="slider" />
            </label>
          </div>

          <div className="modal-footer">
            <button 
              type="button" 
              className="action-pill-btn secondary"
              onClick={handleDemo}
              title="Add Davies & Sarah demo conversations"
            >
              <Sparkles size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              Reset Demo Friends
            </button>

            <button type="submit" className="action-pill-btn">
              Create Chat
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
