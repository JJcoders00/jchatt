import React, { useState, useEffect } from 'react';
import { Flame, Clock, Eye } from 'lucide-react';
import './BurnBadge.css';

/**
 * FEATURE 119, 121 & 125: INVISIBLE INK & SELF-DESTRUCT BURN TIMERS
 */
export function BurnBadge({ expiresAt, onBurn }) {
  const [timeLeft, setTimeLeft] = useState(Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));

  useEffect(() => {
    if (timeLeft <= 0) {
      onBurn && onBurn();
      return;
    }

    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
        onBurn && onBurn();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [expiresAt, onBurn, timeLeft]);

  if (timeLeft <= 0) return null;

  return (
    <div className={`burn-badge ${timeLeft < 10 ? 'urgent' : ''}`} title={`Self-destructs in ${timeLeft}s`}>
      <Flame size={12} className="burn-icon" />
      <span>{timeLeft}s</span>
    </div>
  );
}

/**
 * Invisible Ink Message Wrapper
 * Blurs the content until hovered or pressed.
 */
export function InvisibleInk({ children }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div
      className={`invisible-ink-container ${revealed ? 'revealed' : 'concealed'}`}
      onMouseEnter={() => setRevealed(true)}
      onMouseLeave={() => setRevealed(false)}
      onTouchStart={() => setRevealed(true)}
      onTouchEnd={() => setRevealed(false)}
      title="Hold to reveal invisible ink"
    >
      <div className="invisible-ink-content">{children}</div>
      {!revealed && (
        <div className="invisible-ink-hint">
          <Eye size={12} />
          <span>Hold to reveal</span>
        </div>
      )}
    </div>
  );
}
