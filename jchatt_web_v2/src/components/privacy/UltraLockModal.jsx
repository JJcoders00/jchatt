import React, { useState, useEffect } from 'react';
import { Lock, Shield, Shuffle, AlertTriangle, EyeOff, X, KeyRound } from 'lucide-react';
import { ultraVault } from '../../utils/ultraVault';
import './UltraLockModal.css';

/**
 * FEATURE: FISHER-YATES SCRAMBLED PIN ENCLAVE
 * - Anti-shoulder-surfing randomized keypad
 * - Master PIN (1234), Decoy PIN (0000), Panic PIN (9999)
 */
export default function UltraLockModal({ isOpen, onClose, onSuccess, targetChat = null }) {
  const [pin, setPin] = useState('');
  const [randomizePad, setRandomizePad] = useState(true);
  const [digits, setDigits] = useState(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']);
  const [statusMessage, setStatusMessage] = useState({ text: '', type: '' });
  const [isVerifying, setIsVerifying] = useState(false);

  // Fisher-Yates CSPRNG Shuffle
  const shuffleDigits = () => {
    const arr = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
    const randomBuffer = new Uint32Array(arr.length);
    window.crypto.getRandomValues(randomBuffer);

    for (let i = arr.length - 1; i > 0; i--) {
      const j = randomBuffer[i] % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  useEffect(() => {
    if (randomizePad) {
      setDigits(shuffleDigits());
    } else {
      setDigits(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']);
    }
  }, [randomizePad, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setStatusMessage({ text: '', type: '' });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDigitPress = (d) => {
    if (pin.length < 4) {
      const nextPin = pin + d;
      setPin(nextPin);
      if (nextPin.length === 4) {
        verifyPin(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  const verifyPin = async (pinToCheck) => {
    setIsVerifying(true);
    setStatusMessage({ text: 'Verifying cryptographic authority...', type: 'info' });

    const realPin = localStorage.getItem('jchatt_ultra_real_pin') || '1234';
    const decoyPin = localStorage.getItem('jchatt_ultra_decoy_pin') || '0000';
    const panicPin = localStorage.getItem('jchatt_ultra_panic_pin') || '9999';

    const result = await ultraVault.unlock(pinToCheck, realPin, decoyPin, panicPin);
    setIsVerifying(false);

    if (result.status === 'wiped') {
      setStatusMessage({ text: 'Sanitization initiated. Device wiping...', type: 'error' });
      return;
    }

    if (result.status === 'decoy') {
      setStatusMessage({ text: 'Decoy session active.', type: 'info' });
      setTimeout(() => {
        onSuccess && onSuccess(null);
        onClose();
      }, 500);
      return;
    }

    if (result.status === 'success') {
      setStatusMessage({ text: 'Enclave unlocked.', type: 'success' });
      setTimeout(() => {
        onSuccess && onSuccess(targetChat);
        onClose();
      }, 400);
      return;
    }

    setStatusMessage({ text: 'Invalid PIN. Try again.', type: 'error' });
    setPin('');
    if (randomizePad) {
      setDigits(shuffleDigits());
    }
  };

  return (
    <div className="ultra-modal-backdrop" onClick={onClose}>
      <div className="ultra-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="ultra-modal-header">
          <div className="ultra-shield-badge">
            <KeyRound size={20} className="ultra-badge-icon" />
            <span>Sovereign Enclave</span>
          </div>
          <button className="ultra-close-btn" onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>

        <p className="ultra-modal-desc">
          Enter Sovereign PIN to access protected conversations or trigger duress protocols.
        </p>

        {/* PIN Indicators */}
        <div className="ultra-pin-display">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className={`pin-dot ${pin.length > idx ? 'filled' : ''}`} />
          ))}
        </div>

        {/* Status Notification */}
        {statusMessage.text && (
          <div className={`ultra-status-banner status-${statusMessage.type}`}>
            {statusMessage.text}
          </div>
        )}

        {/* Scrambled Keypad */}
        <div className="ultra-keypad-grid">
          {digits.slice(0, 9).map((d) => (
            <button
              key={d}
              className="keypad-btn"
              onClick={() => handleDigitPress(d)}
              disabled={isVerifying}
            >
              {d}
            </button>
          ))}

          {/* Randomizer Toggle */}
          <button
            className={`keypad-btn keypad-action-btn ${randomizePad ? 'active-shuffle' : ''}`}
            onClick={() => {
              const next = !randomizePad;
              setRandomizePad(next);
              if (next) setDigits(shuffleDigits());
            }}
            title="Toggle Anti-Shoulder-Surfing Scramble"
          >
            <Shuffle size={18} />
          </button>

          {/* 0 digit */}
          <button
            className="keypad-btn"
            onClick={() => handleDigitPress(digits[9])}
            disabled={isVerifying}
          >
            {digits[9]}
          </button>

          {/* Backspace */}
          <button
            className="keypad-btn keypad-action-btn"
            onClick={handleBackspace}
            disabled={isVerifying || pin.length === 0}
          >
            ⌫
          </button>
        </div>

        {/* Footer Hints */}
        <div className="ultra-footer-hints">
          <span className="hint-badge">Master: <strong>1234</strong></span>
          <span className="hint-badge">Decoy: <strong>0000</strong></span>
          <span className="hint-badge text-danger">Panic: <strong>9999</strong></span>
        </div>
      </div>
    </div>
  );
}
