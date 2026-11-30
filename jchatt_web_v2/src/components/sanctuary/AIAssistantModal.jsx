import React, { useState } from 'react';
import { Sparkles, X, Send, Bot, Shield, ArrowRight } from 'lucide-react';
import './AIAssistantModal.css';

const INITIAL_PROMPTS = [
  'Summarize my unread messages',
  'Translate this chat to Spanish',
  'Help me draft a cryptographic reply',
  'Set an encrypted time capsule reminder'
];

export default function AIAssistantModal({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      id: 'jj_1',
      sender: 'jj',
      text: 'Greetings, Arianna. I am JJ, your on-device sovereign AI. All intelligence runs in a zero-knowledge sandbox with zero telemetry. How may I empower your communications today?'
    }
  ]);
  const [inputVal, setInputVal] = useState('');

  if (!isOpen) return null;

  const handleSend = (textToSend = inputVal) => {
    if (!textToSend.trim()) return;

    const userMsg = {
      id: 'usr_' + Date.now(),
      sender: 'user',
      text: textToSend.trim()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal('');

    setTimeout(() => {
      let replyText = 'Understood. Analyzing your sovereign request inside the local encrypted enclave...';
      if (textToSend.includes('Summarize')) {
        replyText = '📊 Unread Summary: You have 3 messages in Peak Seekers discussing the hike meetup, and Davies shared an IMAX Spider-Man edit.';
      } else if (textToSend.includes('Translate')) {
        replyText = '🌐 Translation: "¿Quién más se siente como un mago al diseñar? Quiero decir, el proceso es estimulante."';
      } else if (textToSend.includes('draft') || textToSend.includes('reply')) {
        replyText = '✍️ Suggested Reply: "Looks stunning! Let\'s proceed with the signature sage teal palette for the next sprint."';
      }

      setMessages((prev) => [
        ...prev,
        {
          id: 'jj_' + Date.now(),
          sender: 'jj',
          text: replyText
        }
      ]);
    }, 600);
  };

  return (
    <div className="ai-modal-backdrop" onClick={onClose}>
      <div className="ai-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="ai-modal-header">
          <div className="ai-header-left">
            <div className="jj-quantum-avatar quantum-pulse">
              <Sparkles size={18} color="#ffffff" />
            </div>
            <div>
              <h3 className="jj-title">JJ Sovereign AI</h3>
              <span className="jj-status-tag">On-Device Zero-Knowledge Enclave</span>
            </div>
          </div>
          <button className="ai-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Message Stream */}
        <div className="ai-chat-stream">
          {messages.map((m) => (
            <div key={m.id} className={`ai-msg-row ${m.sender === 'user' ? 'ai-msg-user' : 'ai-msg-jj'}`}>
              {m.sender === 'jj' && (
                <div className="jj-tiny-glyph">
                  <Bot size={13} color="#ffffff" />
                </div>
              )}
              <div className="ai-msg-bubble">
                <p>{m.text}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Contextual Suggestion Pills (Screen 14) */}
        <div className="ai-suggestions-row">
          {INITIAL_PROMPTS.map((prompt, i) => (
            <button key={i} className="ai-prompt-pill" onClick={() => handleSend(prompt)}>
              <span>{prompt}</span>
              <ArrowRight size={11} />
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form className="ai-input-dock" onSubmit={(e) => { e.preventDefault(); handleSend(); }}>
          <input
            type="text"
            className="ai-text-field"
            placeholder="Ask JJ anything or request a summary..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
          />
          <button type="submit" className="ai-send-btn" disabled={!inputVal.trim()}>
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
