import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Shield,
  Lock,
  Phone,
  Video,
  MoreVertical,
  Play,
  Pause,
  FileText,
  Download,
  Smile,
  Paperclip,
  Mic,
  Send,
  CheckCheck,
  Check,
  Radio,
  FileCode,
  Image as ImageIcon,
  Key
} from 'lucide-react';
import './JchattChatRoom.css';

const WAVEFORM_HEIGHTS = [
  8, 16, 24, 12, 20, 16, 24, 20, 12, 20, 8, 16, 12, 20, 8, 16
];

export default function JchattChatRoom({
  contact = {
    id: 'alex_rivera',
    name: 'Alex Rivera',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCLFCCJScU9aRedSJe_qXOhNzrjGxHXBcIpe8vAKFiOEo2yMEw2MG8aXIO2ocnEMgl9uGJdyNINaVSzcZLTscXnhnDFT3s_gk6vbZhJ7FDrepF8laiQun6ZLEgHbovNlYMAyhrNR9D9ZsggPDZ6Vtnf-ogcTs_1Q9l8jsYd1HkoV2H7C0LXw95mXCLwSnJeBuXM983kIDOe2frtonQ_YPPxL_fA7WBqcE9eZPOqxB4BqyZBFNbBeXubWRbtrjRfMIv70nSYhTwchKTO',
    role: 'Security Researcher',
    isOnline: true,
    isVerified: true
  },
  onBack,
  onAudioCall,
  onVideoCall
}) {
  const [messages, setMessages] = useState([
    {
      id: 'm1',
      sender: 'incoming',
      type: 'text',
      text: 'Hey! Did you review the encrypted handshake protocol for the release?',
      time: '10:14 AM'
    },
    {
      id: 'm2',
      sender: 'incoming',
      type: 'voice',
      duration: '0:42',
      time: '10:15 AM'
    },
    {
      id: 'm3',
      sender: 'outgoing',
      type: 'text',
      text: 'Yes, verified the cryptographic keys. Zero leaks detected across all nodes 🛡️',
      time: '10:16 AM',
      status: 'read'
    },
    {
      id: 'm4',
      sender: 'outgoing',
      type: 'attachment',
      caption: 'Here are the updated specs',
      fileName: 'protocol_v3.pdf',
      fileSize: '1.2 MB',
      fileHash: 'SHA-256',
      time: '10:17 AM',
      status: 'read'
    },
    {
      id: 'm5',
      sender: 'incoming',
      type: 'text',
      text: 'Awesome, ready to deploy whenever you are.',
      time: '10:18 AM'
    }
  ]);

  const [inputText, setInputText] = useState('');
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [voiceElapsed, setVoiceElapsed] = useState(0);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTyping, setIsTyping] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const canvasRef = useRef(null);

  // Auto-scroll on new message
  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current.scrollTop = canvasRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Voice playback simulation
  useEffect(() => {
    let interval = null;
    if (isPlayingVoice) {
      interval = setInterval(() => {
        setVoiceElapsed((prev) => {
          if (prev >= 42) {
            setIsPlayingVoice(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlayingVoice]);

  const toggleVoicePlayback = () => {
    setIsPlayingVoice((prev) => !prev);
  };

  const handleSendMessage = (e) => {
    e && e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg = {
      id: `m_${Date.now()}`,
      sender: 'outgoing',
      type: 'text',
      text: inputText.trim(),
      time: '10:20 AM',
      status: 'read'
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');
    setShowEmojiPicker(false);
    setShowAttachMenu(false);

    // Simulate contact reply after a brief moment
    setTimeout(() => {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `m_rep_${Date.now()}`,
            sender: 'incoming',
            type: 'text',
            text: 'Synchronized with quantum ratchet. Message decrypted in RAM.',
            time: '10:21 AM'
          }
        ]);
      }, 1800);
    }, 1200);
  };

  const handleSelectEmoji = (emoji) => {
    setInputText((prev) => prev + emoji);
  };

  const handleAttachMock = (type) => {
    setShowAttachMenu(false);
    const newMsg = {
      id: `m_att_${Date.now()}`,
      sender: 'outgoing',
      type: 'attachment',
      caption: type === 'image' ? 'Encrypted snapshot' : 'Sovereign security audit',
      fileName: type === 'image' ? 'audit_matrix.png' : 'quantum_report.pdf',
      fileSize: '2.4 MB',
      fileHash: 'SHA-256',
      time: '10:21 AM',
      status: 'read'
    };
    setMessages((prev) => [...prev, newMsg]);
  };

  return (
    <div className="jchatt-chatroom-shell">
      <div className="jchatt-chatroom-viewport">
        {/* 1. iOS Status Bar */}
        <header className="jchatt-cr-status-bar">
          <span className="jchatt-cr-time">9:41</span>
          <div className="jchatt-cr-status-right">
            {/* Cellular */}
            <div className="jchatt-cellular-bars">
              <span className="jchatt-bar jchatt-bar-1"></span>
              <span className="jchatt-bar jchatt-bar-2"></span>
              <span className="jchatt-bar jchatt-bar-3"></span>
              <span className="jchatt-bar jchatt-bar-4"></span>
            </div>
            {/* Wi-Fi */}
            <svg width="15" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M5 12.55a11 11 0 0 1 14.08 0" />
              <path d="M1.42 9a16 16 0 0 1 21.16 0" />
              <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
              <line x1="12" y1="20" x2="12.01" y2="20" strokeWidth="3" />
            </svg>
            {/* Battery */}
            <div className="jchatt-battery-pill">
              <div className="jchatt-battery-body">
                <div className="jchatt-battery-fill"></div>
              </div>
              <div className="jchatt-battery-cap"></div>
            </div>
          </div>
        </header>

        {/* 2. Top App Bar Header */}
        <nav className="jchatt-cr-header">
          <div className="jchatt-cr-header-left">
            <button
              className="jchatt-cr-back-btn"
              aria-label="Go back"
              onClick={onBack}
            >
              <ArrowLeft size={22} />
            </button>

            <div className="jchatt-cr-contact-profile" onClick={onBack}>
              <div className="jchatt-cr-avatar-wrap">
                {contact.avatar ? (
                  <img
                    src={contact.avatar}
                    alt={contact.name}
                    className="jchatt-cr-avatar-img"
                  />
                ) : (
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: '#1d1f27',
                      color: '#77d8b9',
                      borderRadius: '50%'
                    }}
                  >
                    <Radio size={18} />
                  </div>
                )}
                {contact.isOnline && <span className="jchatt-cr-online-dot"></span>}
              </div>

              <div className="jchatt-cr-contact-info">
                <div className="jchatt-cr-name-row">
                  <h2 className="jchatt-cr-contact-name">{contact.name}</h2>
                  {contact.isVerified && (
                    <span className="jchatt-cr-verified-badge" title="Verified Sovereign Node">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                      </svg>
                    </span>
                  )}
                </div>
                <div className="jchatt-cr-e2ee-status">
                  <Lock size={11} strokeWidth={2.8} />
                  <span>Verified • End-to-end Encrypted</span>
                </div>
              </div>
            </div>
          </div>

          <div className="jchatt-cr-header-actions">
            <button
              className="jchatt-cr-action-btn"
              aria-label="Voice Call"
              onClick={() => onAudioCall && onAudioCall(contact)}
              title="Encrypted Audio Call"
            >
              <Phone size={19} />
            </button>
            <button
              className="jchatt-cr-action-btn"
              aria-label="Video Call"
              onClick={() => onVideoCall && onVideoCall(contact)}
              title="Encrypted Video Call"
            >
              <Video size={19} />
            </button>
            <button
              className="jchatt-cr-action-btn"
              aria-label="Options"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <MoreVertical size={19} />
            </button>

            {menuOpen && (
              <div className="jchatt-dropdown-menu" style={{ top: 40, right: 0 }}>
                <button
                  className="jchatt-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onAudioCall && onAudioCall(contact);
                  }}
                >
                  <Phone size={15} />
                  <span>Audio Call</span>
                </button>
                <button
                  className="jchatt-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onVideoCall && onVideoCall(contact);
                  }}
                >
                  <Video size={15} />
                  <span>Video Call</span>
                </button>
                <div className="jchatt-dropdown-divider"></div>
                <button
                  className="jchatt-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    alert(`Safety Number with ${contact.name}:\n92841 02847 19284 71928 47192 84719\n(Verified Sovereign Enclave)`);
                  }}
                >
                  <Key size={15} />
                  <span>Verify Safety Number</span>
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* 3. Conversation Canvas & Feed */}
        <main className="jchatt-cr-canvas" ref={canvasRef}>
          {/* Prominent Cryptographic Security Badge Card */}
          <div className="jchatt-cr-security-card">
            <div className="jchatt-cr-security-icon-box">
              <Shield size={19} strokeWidth={2.4} />
            </div>
            <div className="jchatt-cr-security-content">
              <div className="jchatt-cr-security-top">
                <span className="jchatt-cr-security-title">Signal Protocol v4 Active</span>
                <span className="jchatt-cr-fingerprint-badge">F18C...93A2</span>
              </div>
              <p className="jchatt-cr-security-desc">
                Messages and calls are end-to-end encrypted. No one outside of this chat, not even Jchatt, can read or listen to them.
              </p>
            </div>
          </div>

          {/* Date Separator Pill */}
          <div className="jchatt-cr-date-separator">Today</div>

          {/* Messages Feed */}
          {messages.map((msg) => {
            if (msg.type === 'voice') {
              return (
                <div key={msg.id} className="jchatt-cr-msg-row incoming">
                  <div className="jchatt-cr-voice-card">
                    <button
                      className="jchatt-cr-play-btn"
                      onClick={toggleVoicePlayback}
                      aria-label={isPlayingVoice ? 'Pause' : 'Play'}
                    >
                      {isPlayingVoice ? <Pause size={18} /> : <Play size={18} />}
                    </button>
                    <div className="jchatt-cr-voice-body">
                      <div className="jchatt-cr-waveform">
                        {WAVEFORM_HEIGHTS.map((h, i) => (
                          <span
                            key={i}
                            className={`jchatt-cr-wave-bar ${
                              i < (isPlayingVoice ? Math.floor(voiceElapsed / 2.6) : 5) ? 'active' : ''
                            } ${isPlayingVoice ? 'playing' : ''}`}
                            style={{
                              height: `${h}px`,
                              animationDelay: `${i * 0.05}s`
                            }}
                          ></span>
                        ))}
                      </div>
                      <div className="jchatt-cr-voice-footer">
                        <span className="jchatt-cr-voice-duration">
                          {isPlayingVoice
                            ? `0:${String(voiceElapsed).padStart(2, '0')}`
                            : msg.duration}
                        </span>
                        <span className="jchatt-cr-msg-time">{msg.time}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            if (msg.type === 'attachment') {
              return (
                <div key={msg.id} className="jchatt-cr-msg-row outgoing">
                  <div className="jchatt-cr-media-card">
                    <p className="jchatt-cr-msg-text" style={{ color: '#ffffff', marginBottom: 2 }}>
                      {msg.caption}
                    </p>
                    <div
                      className="jchatt-cr-media-preview-box"
                      onClick={() => alert(`Downloading verified document:\n${msg.fileName} (SHA-256 Verified)`)}
                    >
                      <div className="jchatt-cr-media-doc-icon">
                        <FileText size={22} />
                      </div>
                      <div className="jchatt-cr-media-doc-info">
                        <p className="jchatt-cr-media-filename">{msg.fileName}</p>
                        <div className="jchatt-cr-media-tags">
                          <span className="jchatt-cr-media-size">{msg.fileSize}</span>
                          <span style={{ color: 'rgba(255,255,255,0.4)' }}>•</span>
                          <span className="jchatt-cr-media-sha">{msg.fileHash}</span>
                        </div>
                      </div>
                      <button className="jchatt-cr-media-dl-btn" aria-label="Download">
                        <Download size={18} />
                      </button>
                    </div>
                    <div className="jchatt-cr-msg-meta">
                      <span className="jchatt-cr-msg-time">{msg.time}</span>
                      <span className="jchatt-cr-read-receipt">
                        <CheckCheck size={15} />
                      </span>
                    </div>
                  </div>
                </div>
              );
            }

            // Standard Text
            return (
              <div
                key={msg.id}
                className={`jchatt-cr-msg-row ${
                  msg.sender === 'incoming' ? 'incoming' : 'outgoing'
                }`}
              >
                <div
                  className={
                    msg.sender === 'incoming'
                      ? 'jchatt-cr-bubble-incoming'
                      : 'jchatt-cr-bubble-outgoing'
                  }
                >
                  <p className="jchatt-cr-msg-text">{msg.text}</p>
                  <div className="jchatt-cr-msg-meta">
                    <span className="jchatt-cr-msg-time">{msg.time}</span>
                    {msg.sender === 'outgoing' && (
                      <span className="jchatt-cr-read-receipt">
                        {msg.status === 'read' ? (
                          <CheckCheck size={15} />
                        ) : (
                          <Check size={15} />
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing Presence Indicator */}
          {isTyping && (
            <div className="jchatt-cr-typing-wrap">
              <div className="jchatt-cr-typing-dots">
                <span className="jchatt-cr-dot"></span>
                <span className="jchatt-cr-dot"></span>
                <span className="jchatt-cr-dot"></span>
              </div>
              <span className="jchatt-cr-typing-label">
                {contact.name.split(' ')[0]} is typing...
              </span>
            </div>
          )}
        </main>

        {/* 4. Floating Composer & Input Bar */}
        <footer className="jchatt-cr-composer">
          {/* Quick Emoji Drawer */}
          {showEmojiPicker && (
            <div className="jchatt-cr-emoji-drawer">
              {['❤️', '🔥', '👍', '🛡️', '🔐', '🚀', '💯', '👏'].map((emoji) => (
                <button
                  key={emoji}
                  className="jchatt-cr-emoji-btn"
                  onClick={() => handleSelectEmoji(emoji)}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          {/* Quick Attachment Menu */}
          {showAttachMenu && (
            <div className="jchatt-cr-emoji-drawer" style={{ justifyContent: 'space-around' }}>
              <button
                className="jchatt-cr-emoji-btn"
                onClick={() => handleAttachMock('doc')}
                title="Send Encrypted Document"
              >
                <FileCode size={22} color="#77d8b9" />
              </button>
              <button
                className="jchatt-cr-emoji-btn"
                onClick={() => handleAttachMock('image')}
                title="Send Sovereign Image"
              >
                <ImageIcon size={22} color="#b4c5ff" />
              </button>
              <button
                className="jchatt-cr-emoji-btn"
                onClick={() => {
                  setShowAttachMenu(false);
                  alert('Generating disposable one-time session key for out-of-band audit...');
                }}
                title="Send One-Time Key"
              >
                <Key size={22} color="#facc15" />
              </button>
            </div>
          )}

          <form className="jchatt-cr-composer-row" onSubmit={handleSendMessage}>
            {/* Emoji Button */}
            <button
              type="button"
              className="jchatt-cr-composer-btn"
              onClick={() => {
                setShowEmojiPicker((prev) => !prev);
                setShowAttachMenu(false);
              }}
              aria-label="Emoji Picker"
            >
              <Smile size={22} />
            </button>

            {/* Attachment Button */}
            <button
              type="button"
              className="jchatt-cr-composer-btn"
              onClick={() => {
                setShowAttachMenu((prev) => !prev);
                setShowEmojiPicker(false);
              }}
              aria-label="Attach File"
            >
              <Paperclip size={22} />
            </button>

            {/* Input Pill */}
            <div className="jchatt-cr-input-pill">
              <input
                type="text"
                className="jchatt-cr-input-field"
                placeholder="Type encrypted message..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <span className="jchatt-cr-lock-tag" title="Signal Protocol Protected">
                <Lock size={16} />
              </span>
            </div>

            {/* Voice Memo Button */}
            <button
              type="button"
              className={`jchatt-cr-composer-btn ${isRecording ? 'recording' : ''}`}
              onClick={() => setIsRecording((prev) => !prev)}
              aria-label="Voice Memo"
              title={isRecording ? 'Recording encrypted voice memo...' : 'Hold for voice note'}
            >
              <Mic size={20} />
            </button>

            {/* Dynamic Vibrant Emerald Send Button */}
            <button
              type="submit"
              className="jchatt-cr-send-btn"
              aria-label="Send Message"
            >
              <Send size={18} strokeWidth={2.4} />
            </button>
          </form>

          {/* iOS Home Indicator Bar */}
          <div className="jchatt-cr-home-bar"></div>
        </footer>
      </div>
    </div>
  );
}
