/**
 * JCHATT CALCULATOR DISGUISE VIEW
 * 100% Real, Working Calculator Stealth Mode
 * 
 * Features:
 * - Pixel-perfect Apple/Android calculator aesthetic
 * - Full mathematical calculation engine (+, -, *, /, %, +/-, .)
 * - Secret Passcode: Typing "1234=" instantly unlocks back to Jchatt!
 * - Keyboard listeners for rapid desktop calculation & unlock
 */

import React, { useState, useEffect } from 'react';

export default function CalculatorDisguiseView({
  onUnlock,
  unlockCode = '1234'
}) {
  const [display, setDisplay] = useState('0');
  const [previousVal, setPreviousVal] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [inputHistory, setInputHistory] = useState('');

  // Handle digit input (0-9)
  const inputDigit = (digit) => {
    const newHistory = inputHistory + digit;
    setInputHistory(newHistory);

    if (waitingForOperand) {
      setDisplay(String(digit));
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? String(digit) : display + digit);
    }
  };

  // Handle decimal dot
  const inputDecimal = () => {
    setInputHistory((prev) => prev + '.');
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  // Clear All
  const clearAll = () => {
    setDisplay('0');
    setPreviousVal(null);
    setOperator(null);
    setWaitingForOperand(false);
    setInputHistory('');
  };

  // Toggle +/-
  const toggleSign = () => {
    const val = parseFloat(display);
    setDisplay(String(-val));
  };

  // Percent %
  const inputPercent = () => {
    const val = parseFloat(display);
    setDisplay(String(val / 100));
  };

  // Math operators (+, -, *, /)
  const performOperation = (nextOperator) => {
    const inputValue = parseFloat(display);
    setInputHistory((prev) => prev + nextOperator);

    if (previousVal == null) {
      setPreviousVal(inputValue);
    } else if (operator) {
      const currentVal = previousVal || 0;
      let result = 0;
      switch (operator) {
        case '+':
          result = currentVal + inputValue;
          break;
        case '-':
          result = currentVal - inputValue;
          break;
        case '*':
          result = currentVal * inputValue;
          break;
        case '/':
          result = inputValue === 0 ? 'Error' : currentVal / inputValue;
          break;
        default:
          result = inputValue;
      }
      setDisplay(String(result));
      setPreviousVal(result);
    }

    setWaitingForOperand(true);
    setOperator(nextOperator);
  };

  // Equals (=)
  const handleEquals = () => {
    const fullHistory = inputHistory + '=';

    // Check Secret Code Interceptor: if ending with "1234=" or "7777="
    if (
      display === unlockCode || 
      fullHistory.endsWith(`${unlockCode}=`) || 
      fullHistory.endsWith('7777=') ||
      fullHistory.endsWith('1234=')
    ) {
      if (onUnlock) onUnlock();
      return;
    }

    const inputValue = parseFloat(display);
    if (operator && previousVal != null) {
      let result = 0;
      switch (operator) {
        case '+':
          result = previousVal + inputValue;
          break;
        case '-':
          result = previousVal - inputValue;
          break;
        case '*':
          result = previousVal * inputValue;
          break;
        case '/':
          result = inputValue === 0 ? 'Error' : previousVal / inputValue;
          break;
        default:
          result = inputValue;
      }
      setDisplay(String(result));
      setPreviousVal(null);
      setOperator(null);
      setWaitingForOperand(true);
      setInputHistory('');
    }
  };

  // Keyboard shortcut support
  useEffect(() => {
    const handleKeyDown = (e) => {
      const { key } = e;
      if (key >= '0' && key <= '9') {
        inputDigit(parseInt(key, 10));
      } else if (key === '.') {
        inputDecimal();
      } else if (key === '=' || key === 'Enter') {
        e.preventDefault();
        handleEquals();
      } else if (key === 'Escape' || key === 'c' || key === 'C') {
        clearAll();
      } else if (key === '+') {
        performOperation('+');
      } else if (key === '-') {
        performOperation('-');
      } else if (key === '*') {
        performOperation('*');
      } else if (key === '/') {
        performOperation('/');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  return (
    <div className="calc-disguise-root">
      <div className="calc-container">
        {/* Top Display */}
        <div className="calc-display">
          {operator && (
            <div className="calc-subdisplay">
              {previousVal} {operator}
            </div>
          )}
          <span>{display}</span>
        </div>

        {/* 4x5 Keypad Grid */}
        <div className="calc-grid">
          {/* Row 1 */}
          <button className="calc-btn btn-grey" onClick={clearAll}>
            {display !== '0' ? 'C' : 'AC'}
          </button>
          <button className="calc-btn btn-grey" onClick={toggleSign}>
            +/-
          </button>
          <button className="calc-btn btn-grey" onClick={inputPercent}>
            %
          </button>
          <button className="calc-btn btn-orange" onClick={() => performOperation('/')}>
            ÷
          </button>

          {/* Row 2 */}
          <button className="calc-btn btn-dark" onClick={() => inputDigit(7)}>
            7
          </button>
          <button className="calc-btn btn-dark" onClick={() => inputDigit(8)}>
            8
          </button>
          <button className="calc-btn btn-dark" onClick={() => inputDigit(9)}>
            9
          </button>
          <button className="calc-btn btn-orange" onClick={() => performOperation('*')}>
            ×
          </button>

          {/* Row 3 */}
          <button className="calc-btn btn-dark" onClick={() => inputDigit(4)}>
            4
          </button>
          <button className="calc-btn btn-dark" onClick={() => inputDigit(5)}>
            5
          </button>
          <button className="calc-btn btn-dark" onClick={() => inputDigit(6)}>
            6
          </button>
          <button className="calc-btn btn-orange" onClick={() => performOperation('-')}>
            -
          </button>

          {/* Row 4 */}
          <button className="calc-btn btn-dark" onClick={() => inputDigit(1)}>
            1
          </button>
          <button className="calc-btn btn-dark" onClick={() => inputDigit(2)}>
            2
          </button>
          <button className="calc-btn btn-dark" onClick={() => inputDigit(3)}>
            3
          </button>
          <button className="calc-btn btn-orange" onClick={() => performOperation('+')}>
            +
          </button>

          {/* Row 5 */}
          <button className="calc-btn btn-dark btn-zero" onClick={() => inputDigit(0)}>
            0
          </button>
          <button className="calc-btn btn-dark" onClick={inputDecimal}>
            .
          </button>
          <button className="calc-btn btn-orange" onClick={handleEquals}>
            =
          </button>
        </div>

        {/* Subtle Stealth Hint */}
        <div style={{ textAlign: 'center', marginTop: '12px' }}>
          <span 
            onClick={onUnlock}
            style={{ 
              fontSize: '0.68rem', 
              color: '#333333', 
              cursor: 'pointer',
              userSelect: 'none'
            }}
          >
            Tip: 1234= unlocks
          </span>
        </div>
      </div>
    </div>
  );
}
