import React, { useState } from 'react';
import { Lock, Unlock, ShieldCheck } from 'lucide-react';
import './JchattCalculatorDisguise.css';

export default function JchattCalculatorDisguise({
  onUnlock,
  secretPin = '1234'
}) {
  const [display, setDisplay] = useState('0');
  const [prevValue, setPrevValue] = useState(null);
  const [operation, setOperation] = useState(null);
  const [overwrite, setOverwrite] = useState(false);
  const [keystrokeLog, setKeystrokeLog] = useState('');
  const [unlocking, setUnlocking] = useState(false);

  // Dynamic font sizing
  const getFontSize = () => {
    const len = display.length;
    if (len > 9) return 38;
    if (len > 7) return 48;
    if (len > 5) return 60;
    return 72;
  };

  const handleDigit = (digit) => {
    setKeystrokeLog((prev) => (prev + digit).slice(-12));

    if (display === '0' || overwrite) {
      setDisplay(digit);
      setOverwrite(false);
    } else {
      if (display.length < 10) {
        setDisplay(display + digit);
      }
    }
  };

  const handleDecimal = () => {
    setKeystrokeLog((prev) => (prev + '.').slice(-12));
    if (overwrite) {
      setDisplay('0.');
      setOverwrite(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const compute = (a, b, op) => {
    switch (op) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '×':
        return a * b;
      case '÷':
        return b !== 0 ? a / b : 'Error';
      default:
        return b;
    }
  };

  const handleOp = (op) => {
    const current = parseFloat(display);
    if (prevValue === null) {
      setPrevValue(current);
    } else if (operation) {
      const res = compute(prevValue, current, operation);
      setPrevValue(res);
      setDisplay(String(res));
    }
    setOperation(op);
    setOverwrite(true);
  };

  const handleEquals = () => {
    // Check secret unlock PIN (e.g. 1234= or 314159=)
    if (keystrokeLog.includes(secretPin) || keystrokeLog.includes('314159')) {
      setUnlocking(true);
      if (window.navigator?.vibrate) {
        window.navigator.vibrate([40, 60, 40]);
      }
      setTimeout(() => {
        onUnlock && onUnlock();
      }, 500);
      return;
    }

    if (operation && prevValue !== null) {
      const current = parseFloat(display);
      const res = compute(prevValue, current, operation);
      setDisplay(String(res));
      setPrevValue(null);
      setOperation(null);
      setOverwrite(true);
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setPrevValue(null);
    setOperation(null);
    setOverwrite(false);
    setKeystrokeLog('');
  };

  const handlePlusMinus = () => {
    const val = parseFloat(display);
    setDisplay(String(-val));
  };

  const handlePercent = () => {
    const val = parseFloat(display);
    setDisplay(String(val / 100));
  };

  return (
    <div className="jchatt-calc-wrapper">
      <div className="jchatt-calc-phone-viewport">
        {/* iOS Status Bar */}
        <div className="jchatt-calc-status-bar">
          <span>9:41</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {/* Cellular */}
            <svg width="15" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M5 12.55a11 11 0 0 1 14.08 0" />
              <path d="M1.42 9a16 16 0 0 1 21.16 0" />
              <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
              <line x1="12" y1="20" x2="12.01" y2="20" strokeWidth="3" />
            </svg>
            {/* Battery */}
            <div style={{ width: 22, height: 11, border: '1px solid #ffffff', borderRadius: 3, padding: 1 }}>
              <div style={{ width: '85%', height: '100%', background: '#ffffff', borderRadius: 1.5 }}></div>
            </div>
          </div>
        </div>

        {/* Biometric / PIN Unlock Alert */}
        {unlocking && (
          <div className="jchatt-calc-unlock-alert">
            <Unlock size={14} />
            <span>DISGUISE LIFTED • WELCOME BACK</span>
          </div>
        )}

        {/* Running Keypad Display */}
        <div className="jchatt-calc-display">
          <span
            className="jchatt-calc-display-digits"
            style={{ fontSize: `${getFontSize()}px` }}
          >
            {display}
          </span>
        </div>

        {/* Keypad Grid */}
        <div className="jchatt-calc-keypad">
          {/* Row 1 */}
          <button className="jchatt-calc-btn fn-btn" onClick={handleClear}>
            {display === '0' ? 'AC' : 'C'}
          </button>
          <button className="jchatt-calc-btn fn-btn" onClick={handlePlusMinus}>
            ±
          </button>
          <button className="jchatt-calc-btn fn-btn" onClick={handlePercent}>
            %
          </button>
          <button
            className={`jchatt-calc-btn op-btn ${operation === '÷' ? 'active' : ''}`}
            onClick={() => handleOp('÷')}
          >
            ÷
          </button>

          {/* Row 2 */}
          <button className="jchatt-calc-btn num-btn" onClick={() => handleDigit('7')}>
            7
          </button>
          <button className="jchatt-calc-btn num-btn" onClick={() => handleDigit('8')}>
            8
          </button>
          <button className="jchatt-calc-btn num-btn" onClick={() => handleDigit('9')}>
            9
          </button>
          <button
            className={`jchatt-calc-btn op-btn ${operation === '×' ? 'active' : ''}`}
            onClick={() => handleOp('×')}
          >
            ×
          </button>

          {/* Row 3 */}
          <button className="jchatt-calc-btn num-btn" onClick={() => handleDigit('4')}>
            4
          </button>
          <button className="jchatt-calc-btn num-btn" onClick={() => handleDigit('5')}>
            5
          </button>
          <button className="jchatt-calc-btn num-btn" onClick={() => handleDigit('6')}>
            6
          </button>
          <button
            className={`jchatt-calc-btn op-btn ${operation === '-' ? 'active' : ''}`}
            onClick={() => handleOp('-')}
          >
            −
          </button>

          {/* Row 4 */}
          <button className="jchatt-calc-btn num-btn" onClick={() => handleDigit('1')}>
            1
          </button>
          <button className="jchatt-calc-btn num-btn" onClick={() => handleDigit('2')}>
            2
          </button>
          <button className="jchatt-calc-btn num-btn" onClick={() => handleDigit('3')}>
            3
          </button>
          <button
            className={`jchatt-calc-btn op-btn ${operation === '+' ? 'active' : ''}`}
            onClick={() => handleOp('+')}
          >
            +
          </button>

          {/* Row 5 */}
          <button className="jchatt-calc-btn num-btn zero-btn" onClick={() => handleDigit('0')}>
            0
          </button>
          <button className="jchatt-calc-btn num-btn" onClick={handleDecimal}>
            .
          </button>
          <button className="jchatt-calc-btn op-btn" onClick={handleEquals}>
            =
          </button>
        </div>

        {/* iOS Home Indicator Bar */}
        <div className="jchatt-calc-home-bar"></div>
      </div>
    </div>
  );
}
