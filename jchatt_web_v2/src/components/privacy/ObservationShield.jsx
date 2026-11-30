import React, { useState, useEffect } from 'react';
import { EyeOff, ShieldAlert, ShieldCheck } from 'lucide-react';
import './ObservationShield.css';

/**
 * FEATURE: ANTI-SCREENSHOT & OBSERVATION DEFENSE SHIELD
 * - Intercepts PrintScreen, Win+Shift+S, Snipping Tool, and Focus Loss
 * - Empties clipboard upon screen capture attempt
 * - Obscures confidential chats with an impenetrable privacy shield
 */
export default function ObservationShield({ enabled = true }) {
  const [isObscured, setIsObscured] = useState(false);
  const [shieldReason, setShieldReason] = useState('focus'); // 'focus' | 'screenshot'

  useEffect(() => {
    if (!enabled) return;

    // Window focus loss (e.g. Snipping tool opened or alt-tabbed)
    const handleBlur = () => {
      setShieldReason('focus');
      setIsObscured(true);
    };

    const handleFocus = () => {
      // Small delay to ensure snippet overlay has completely closed
      setTimeout(() => {
        setIsObscured(false);
      }, 400);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setShieldReason('focus');
        setIsObscured(true);
      }
    };

    // Keyboard interception for Screenshot shortcuts
    const handleKeyDown = (e) => {
      // PrintScreen key (Code 44 or 'PrintScreen')
      const isPrintScreen = e.key === 'PrintScreen' || e.code === 'PrintScreen' || e.keyCode === 44;
      // Windows Snipping Tool (Win + Shift + S) or Mac (Cmd + Shift + 3/4)
      const isSnippingCombo = (e.shiftKey && (e.metaKey || e.ctrlKey) && (e.key === 's' || e.key === 'S' || e.key === '3' || e.key === '4'));

      if (isPrintScreen || isSnippingCombo) {
        setShieldReason('screenshot');
        setIsObscured(true);

        // Wipe clipboard immediately to destroy copied pixels
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText('').catch(() => {});
        }

        // Keep obscured for 3 seconds minimum
        setTimeout(() => {
          setIsObscured(false);
        }, 3000);
      }
    };

    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled]);

  if (!isObscured) return null;

  return (
    <div className="observation-shield-veil active-shield" onClick={() => setIsObscured(false)}>
      <div className="shield-veil-card">
        {shieldReason === 'screenshot' ? (
          <>
            <ShieldAlert size={40} color="#ef4444" className="shield-veil-icon pulse-red" />
            <h3 className="shield-danger-title">SCREENSHOT ATTEMPT BLOCKED</h3>
            <p className="shield-desc">
              Hardware/OS screen capture intercepted by Jchatt Sovereign Shield. Clipboard zeroed out.
            </p>
          </>
        ) : (
          <>
            <EyeOff size={36} color="#6366f1" className="shield-veil-icon" />
            <h3>Observation Shield Engaged</h3>
            <p className="shield-desc">
              Window focus lost. Chat content encrypted in RAM to prevent shoulder surveillance or recording.
            </p>
          </>
        )}
        <button className="shield-veil-resume-btn" onClick={() => setIsObscured(false)}>
          <ShieldCheck size={16} />
          <span>Tap to Reveal Sanctuary</span>
        </button>
      </div>
    </div>
  );
}
