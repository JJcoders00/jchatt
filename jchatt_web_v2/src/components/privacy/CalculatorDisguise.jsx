import React, { useState } from 'react';
import './CalculatorDisguise.css';

/**
 * FEATURE 32: FAKE CALCULATOR MODE
 * A fully functioning iOS/Android style calculator.
 * Typing '314159=' (Pi) or the user's custom PIN unlocks Jchatt.
 */
export default function CalculatorDisguise({ onUnlock, secretCode = '314159' }) {
  const [display, setDisplay] = useState('0');
  const [prevValue, setPrevValue] = useState(null);
  const [operation, setOperation] = useState(null);
  const [overwrite, setOverwrite] = useState(false);
  const [sequenceBuffer, setSequenceBuffer] = useState('');
  const [showHint, setShowHint] = useState(false);

  const handleDigit = (digit) => {
    setSequenceBuffer((prev) => (prev + digit).slice(-10));

    if (display === '0' || overwrite) {
      setDisplay(digit);
      setOverwrite(false);
    } else {
      setDisplay(display + digit);
    }
  };

  const handleDecimal = () => {
    setSequenceBuffer((prev) => (prev + '.').slice(-10));
    if (overwrite) {
      setDisplay('0.');
      setOverwrite(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const handleOp = (op) => {
    const current = parseFloat(display);
    if (prevValue === null) {
      setPrevValue(current);
    } else if (operation) {
      const result = compute(prevValue, current, operation);
      setPrevValue(result);
      setDisplay(String(result));
    }
    setOperation(op);
    setOverwrite(true);
  };

  const compute = (a, b, op) => {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '×': return a * b;
      case '÷': return b !== 0 ? a / b : 'Error';
      default: return b;
    }
  };

  const handleEquals = () => {
    // Check if the secret unlock code was entered before '='
    if (sequenceBuffer.includes(secretCode)) {
      if (window.navigator?.vibrate) {
        window.navigator.vibrate([40, 60, 40]);
      }
      onUnlock();
      return;
    }

    if (operation && prevValue !== null) {
      const current = parseFloat(display);
      const result = compute(prevValue, current, operation);
      setDisplay(String(result));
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
    setSequenceBuffer('');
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
    <div className="calc-disguise-container">
      <div className="calc-disguise-header">
        <span className="calc-brand">Calculator</span>
        <button
          className="calc-discreet-hint-btn"
          title="Secret Trigger: Type 314159="
          onClick={() => setShowHint(!showHint)}
        >
          •
        </button>
      </div>

      {showHint && (
        <div className="calc-hint-banner">
          Disguise Active. Enter <code>{secretCode}=</code> to open Jchatt.
        </div>
      )}

      <div className="calc-display-area">
        <span className="calc-display-text">{display}</span>
      </div>

      <div className="calc-keypad">
        <button className="calc-btn calc-btn-util" onClick={handleClear}>AC</button>
        <button className="calc-btn calc-btn-util" onClick={handlePlusMinus}>±</button>
        <button className="calc-btn calc-btn-util" onClick={handlePercent}>%</button>
        <button className="calc-btn calc-btn-op" onClick={() => handleOp('÷')}>÷</button>

        <button className="calc-btn" onClick={() => handleDigit('7')}>7</button>
        <button className="calc-btn" onClick={() => handleDigit('8')}>8</button>
        <button className="calc-btn" onClick={() => handleDigit('9')}>9</button>
        <button className="calc-btn calc-btn-op" onClick={() => handleOp('×')}>×</button>

        <button className="calc-btn" onClick={() => handleDigit('4')}>4</button>
        <button className="calc-btn" onClick={() => handleDigit('5')}>5</button>
        <button className="calc-btn" onClick={() => handleDigit('6')}>6</button>
        <button className="calc-btn calc-btn-op" onClick={() => handleOp('-')}>-</button>

        <button className="calc-btn" onClick={() => handleDigit('1')}>1</button>
        <button className="calc-btn" onClick={() => handleDigit('2')}>2</button>
        <button className="calc-btn" onClick={() => handleDigit('3')}>3</button>
        <button className="calc-btn calc-btn-op" onClick={() => handleOp('+')}>+</button>

        <button className="calc-btn calc-btn-zero" onClick={() => handleDigit('0')}>0</button>
        <button className="calc-btn" onClick={handleDecimal}>.</button>
        <button className="calc-btn calc-btn-op calc-btn-equals" onClick={handleEquals}>=</button>
      </div>
    </div>
  );
}
