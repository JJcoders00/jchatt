import React, { useState } from 'react';
import { X, Plus, Check, Shield } from 'lucide-react';
import JayMascot from './JayMascot';

export const INITIAL_MASKS = [
  { id: 'mask_main', name: 'Main', handle: '@jx7k-92mq', color: '#2d7bd8', chatsCount: 3, description: 'Default identity for close friends' },
  { id: 'mask_work', name: 'Work', handle: '@jj.work', color: '#2d9d86', chatsCount: 2, description: 'Professional identity for colleagues & clients' },
  { id: 'mask_weekend', name: 'Weekend', handle: '@sunny-owl', color: '#ff6a2b', chatsCount: 1, description: 'Casual identity for social groups & meetups' },
  { id: 'mask_hiker', name: 'Hiker', handle: '@ridge.runner', color: '#3da047', chatsCount: 1, description: 'Outdoor adventures & sports' }
];

export default function MasksModal({ isOpen, onClose, activeMaskId = 'mask_main', onSelectMask }) {
  const [masks, setMasks] = useState(() => {
    try {
      const stored = localStorage.getItem('jchatt_custom_masks');
      return stored ? JSON.parse(stored) : INITIAL_MASKS;
    } catch {
      return INITIAL_MASKS;
    }
  });

  const [isCreating, setIsCreating] = useState(false);
  const [newMaskName, setNewMaskName] = useState('');
  const [newMaskHandle, setNewMaskHandle] = useState('');
  const [newMaskColor, setNewMaskColor] = useState('#2d7bd8');

  if (!isOpen) return null;

  const handleCreateMask = () => {
    if (!newMaskName.trim()) return;
    const cleanHandle = newMaskHandle.trim().startsWith('@') 
      ? newMaskHandle.trim() 
      : '@' + (newMaskHandle.trim() || newMaskName.toLowerCase().replace(/\s+/g, '.'));
    
    const newMask = {
      id: 'mask_' + Date.now(),
      name: newMaskName.trim(),
      handle: cleanHandle,
      color: newMaskColor,
      chatsCount: 0,
      description: 'Custom private mask'
    };

    const updated = [...masks, newMask];
    setMasks(updated);
    try { localStorage.setItem('jchatt_custom_masks', JSON.stringify(updated)); } catch {}
    if (onSelectMask) onSelectMask(newMask);
    setIsCreating(false);
    setNewMaskName('');
    setNewMaskHandle('');
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(10, 34, 48, 0.65)',
      backdropFilter: 'blur(8px)',
      display: 'grid',
      placeItems: 'center',
      zIndex: 1000,
      padding: '16px'
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '28px',
        width: '100%',
        maxWidth: '460px',
        boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
        overflow: 'hidden',
        fontFamily: "'Sora', sans-serif",
        color: '#10222b',
        animation: 'modalSlideUp 0.25s ease-out'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #dfe6e8',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#fafbfc'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <JayMascot size={36} />
            <div>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Masks</h2>
              <span style={{ fontSize: '12px', color: '#7a8c94' }}>One identity per chat</span>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: '#e5eaea',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={16} color="#0a2230" />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 24px', maxHeight: '60vh', overflowY: 'auto' }}>
          <div style={{
            backgroundColor: '#d3e8e5',
            borderRadius: '16px',
            padding: '14px 16px',
            marginBottom: '18px',
            fontSize: '12.5px',
            color: '#0a2230',
            lineHeight: '1.45',
            display: 'flex',
            gap: '12px',
            alignItems: 'flex-start'
          }}>
            <Shield size={20} color="#2d9d86" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <b>Total Persona Isolation:</b> Contacts only see the mask you give them. They can never link your chats, phone, or identity together.
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {masks.map((m) => {
              const isSelected = activeMaskId === m.id;
              return (
                <div
                  key={m.id}
                  onClick={() => {
                    if (onSelectMask) onSelectMask(m);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    padding: '12px 16px',
                    borderRadius: '16px',
                    border: `2px solid ${isSelected ? '#82d82f' : '#e5eaea'}`,
                    backgroundColor: isSelected ? 'rgba(130, 216, 47, 0.08)' : '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    backgroundColor: m.color,
                    color: '#ffffff',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '18px',
                    fontWeight: 700
                  }}>
                    🎭
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontWeight: 700, fontSize: '14px' }}>{m.name}</span>
                      <span style={{ fontSize: '12px', color: '#7a8c94' }}>{m.handle}</span>
                    </div>
                    <div style={{ fontSize: '11px', color: '#7a8c94', marginTop: '2px' }}>
                      {m.chatsCount} chat{m.chatsCount !== 1 ? 's' : ''} active
                    </div>
                  </div>
                  {isSelected && (
                    <div style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: '#82d82f',
                      color: '#0a2230',
                      display: 'grid',
                      placeItems: 'center'
                    }}>
                      <Check size={14} strokeWidth={3} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {isCreating ? (
            <div style={{
              marginTop: '16px',
              padding: '16px',
              backgroundColor: '#f3f5f5',
              borderRadius: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <span style={{ fontWeight: 700, fontSize: '13px' }}>Create New Mask</span>
              <input
                placeholder="Mask Name (e.g. Gaming, Crypto)"
                value={newMaskName}
                onChange={(e) => setNewMaskName(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid #dfe6e8',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
              <input
                placeholder="Handle (e.g. @pixel.knight)"
                value={newMaskHandle}
                onChange={(e) => setNewMaskHandle(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1px solid #dfe6e8',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', color: '#7a8c94' }}>Badge Color:</span>
                {['#2d7bd8', '#2d9d86', '#ff6a2b', '#82d82f', '#9333ea', '#e11d48'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewMaskColor(c)}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: c,
                      border: newMaskColor === c ? '2px solid #0a2230' : 'none',
                      cursor: 'pointer'
                    }}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={handleCreateMask}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: '12px',
                    backgroundColor: '#82d82f',
                    color: '#0a2230',
                    fontWeight: 700,
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Save Mask
                </button>
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '12px',
                    backgroundColor: 'transparent',
                    border: '1px solid #dfe6e8',
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsCreating(true)}
              style={{
                width: '100%',
                marginTop: '16px',
                padding: '12px',
                borderRadius: '16px',
                backgroundColor: '#0a2230',
                color: '#ffffff',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <Plus size={16} />
              <span>Create New Mask</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
