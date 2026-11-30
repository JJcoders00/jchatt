/**
 * JCHATT ACTIVE CHAT CANVAS
 * Pixel-Perfect WhatsApp / Telegram Hybrid Human Experience
 * 
 * Features:
 * - Wallpaper Doodle Background (WhatsApp Doodle Classic / Trivelle)
 * - Authentic WhatsApp Bubble Tails (sent right-point, received left-point)
 * - Voice Note Player with Play/Pause, 24-bar interactive scrubber, and Speed Toggle (1x, 1.5x, 2x)
 * - Rich Photo Card Attachments with metadata overlay and Lightbox Preview
 * - Quick Hover Emoji Reaction Bar & Floating Reaction Badges
 * - Header with live typing animation, online badge, audio/video call shortcuts, and lock toggle
 * - Clean Input Dock with Paperclip image picker, Emoji tray, and Real Voice Recorder
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Phone, 
  Video, 
  Lock, 
  Unlock, 
  MoreVertical, 
  Paperclip, 
  Smile, 
  Mic, 
  Send, 
  Play, 
  Pause, 
  Check, 
  Trash2, 
  Copy, 
  X, 
  Volume2,
  Bookmark,
  Plus,
  Info,
  Camera,
  Image,
  FileText,
  Clock,
  Shield,
  Sparkles,
  Eye
} from 'lucide-react';
import { voiceRecorder } from '../../utils/voiceRecorder';
import ChatInfoModal from './ChatInfoModal';

const POPULAR_REACTIONS = ['❤️', '😂', '👍', '🔥', '😮', '🙏'];
const EMOJI_TRAY_LIST = ['😀', '😂', '😍', '🔥', '👍', '🙏', '🎉', '🚀', '❤️', '😎', '🙌', '✨', '☕', '💯', '👏', '⚡'];

export default function ActiveChatCanvas({
  activeChat,
  messages = [],
  isTyping = false,
  currentMaskName = 'Main',
  onOpenMasks,
  onSendMessage,
  onAddReaction,
  onDeleteMessage,
  onToggleLockChat,
  onStartCall,
  onBack
}) {
  const [inputText, setInputText] = useState('');
  const [showEmojiTray, setShowEmojiTray] = useState(false);
  const [activePhotoPreview, setActivePhotoPreview] = useState(null);
  const [hoveredMessageId, setHoveredMessageId] = useState(null);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [ephemeralTimer, setEphemeralTimer] = useState('off');
  const [showCameraSnap, setShowCameraSnap] = useState(false);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState('0:00');
  const [liveWaveformBars, setLiveWaveformBars] = useState([8, 12, 16, 10, 14]);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const docInputRef = useRef(null);
  const videoSnapRef = useRef(null);
  const canvasSnapRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Voice recording subscription
  useEffect(() => {
    const unsubscribe = voiceRecorder.subscribe((event, data) => {
      if (event === 'timer') {
        setRecordDuration(data.formatted || '0:00');
      } else if (event === 'waveform') {
        setLiveWaveformBars(data.bars.slice(-16));
      }
    });

    return () => {
      unsubscribe();
      if (voiceRecorder.state === 'recording') {
        voiceRecorder.cancelRecording();
      }
    };
  }, []);

  // Handle Send text message
  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim(), {
      ephemeralTimer: ephemeralTimer !== 'off' ? ephemeralTimer : null
    });
    setInputText('');
    setShowEmojiTray(false);
    setShowAttachmentMenu(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Image upload
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (dataUrl) {
        onSendMessage('', {
          mediaUrl: dataUrl,
          mediaType: 'image',
          ephemeralTimer: ephemeralTimer !== 'off' ? ephemeralTimer : null
        });
        setShowAttachmentMenu(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Document upload
  const handleDocUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    onSendMessage(`📄 ${file.name} (${(file.size / 1024).toFixed(1)} KB)`, {
      type: 'document',
      fileName: file.name,
      fileSize: file.size,
      ephemeralTimer: ephemeralTimer !== 'off' ? ephemeralTimer : null
    });
    setShowAttachmentMenu(false);
    e.target.value = '';
  };

  // Live Camera Snapshot
  const startCameraSnap = async () => {
    setShowCameraSnap(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } });
      if (videoSnapRef.current) {
        videoSnapRef.current.srcObject = stream;
        videoSnapRef.current.play();
      }
    } catch {
      alert('Could not open camera. Please use Photo upload instead.');
      setShowCameraSnap(false);
    }
  };

  const captureCameraSnap = () => {
    if (videoSnapRef.current && canvasSnapRef.current) {
      const video = videoSnapRef.current;
      const canvas = canvasSnapRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      onSendMessage('', {
        mediaUrl: dataUrl,
        mediaType: 'image',
        ephemeralTimer: ephemeralTimer !== 'off' ? ephemeralTimer : null
      });
      stopCameraSnap();
    }
  };

  const stopCameraSnap = () => {
    if (videoSnapRef.current && videoSnapRef.current.srcObject) {
      const stream = videoSnapRef.current.srcObject;
      stream.getTracks().forEach(t => t.stop());
    }
    setShowCameraSnap(false);
  };

  // Start voice recording
  const handleStartVoiceRecord = async () => {
    setIsRecording(true);
    setRecordDuration('0:00');
    await voiceRecorder.startRecording();
  };

  // Stop & send voice recording
  const handleStopAndSendVoiceRecord = async () => {
    const result = await voiceRecorder.stopRecording();
    setIsRecording(false);
    if (result && result.url) {
      onSendMessage('', {
        isAudio: true,
        audioUrl: result.url,
        audioDuration: result.duration || '0:15',
        waveform: result.waveform || [8, 14, 20, 24, 16, 22, 18, 12, 16, 24, 18, 10, 6]
      });
    }
  };

  // Cancel voice recording
  const handleCancelVoiceRecord = () => {
    voiceRecorder.cancelRecording();
    setIsRecording(false);
  };

  // Copy message text
  const handleCopy = (text) => {
    navigator.clipboard?.writeText(text);
  };

  if (!activeChat) {
    return (
      <main className="jchatt-canvas-wrapper">
        <div className="jchatt-empty-canvas">
          <div className="jchatt-empty-icon">
            <Send size={38} />
          </div>
          <h3>Select a conversation</h3>
          <p>
            Choose a contact from the sidebar or tap the + button to start a private conversation.
          </p>
        </div>
      </main>
    );
  }

  const isOnline = Boolean(activeChat.isOnline || activeChat.online);

  return (
    <main className="jchatt-canvas-wrapper">
      {/* 1. Header */}
      <header className="chat-header">
        <div className="chat-header-left" onClick={() => setIsInfoModalOpen(true)} style={{ cursor: 'pointer' }}>
          <button 
            className="mobile-back-btn" 
            onClick={(e) => { e.stopPropagation(); onBack(); }} 
            title="Back to conversations"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="chat-header-avatar-wrap">
            {activeChat.isSavedMessages ? (
              <div className="chat-header-avatar saved-avatar-header">
                <Bookmark size={18} />
              </div>
            ) : (activeChat.isOfficial || activeChat.id === 'jchatt_guide') ? (
              <div className="chat-header-avatar official-guide-avatar">
                <Shield size={18} color="#fbbf24" />
              </div>
            ) : !activeChat.avatar ? (
              <div className="chat-header-avatar saved-avatar-header">
                <Bookmark size={18} />
              </div>
            ) : (
              <img 
                src={activeChat.avatar} 
                alt={activeChat.name} 
                className="chat-header-avatar"
              />
            )}
            {isOnline && !activeChat.isLocked && !activeChat.isSavedMessages && (
              <div className="online-badge" />
            )}
          </div>

          <div className="chat-header-details">
            <div className="chat-header-name">
              <span>{activeChat.name}</span>
              {(activeChat.isOfficial || activeChat.id === 'jchatt_guide') && (
                <span className="verified-guide-badge">✓ Sovereign Guide</span>
              )}
            </div>
            <div className={`chat-header-status ${!isOnline ? 'offline' : ''}`}>
              {isTyping ? (
                <span className="typing-text-indicator">
                  <span>typing</span>
                  <span className="typing-dots">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </span>
                </span>
              ) : (
                activeChat.lastSeen || (isOnline ? 'online' : 'offline')
              )}
            </div>
          </div>
        </div>

        <div className="chat-header-right">
          <button 
            className="icon-btn" 
            onClick={() => onStartCall(activeChat, false)} 
            title="Start voice call"
          >
            <Phone size={18} />
          </button>

          <button 
            className="icon-btn" 
            onClick={() => onStartCall(activeChat, true)} 
            title="Start video call"
          >
            <Video size={19} />
          </button>

          <button 
            className="icon-btn" 
            onClick={() => setIsInfoModalOpen(true)} 
            title="Chat Info & Sovereign Enclave"
          >
            <Info size={19} />
          </button>

          <button 
            className="icon-btn" 
            onClick={() => onToggleLockChat(activeChat.id)} 
            title={activeChat.isLocked ? "Chat is locked" : "Lock this chat"}
          >
            {activeChat.isLocked ? (
              <Lock size={18} color="#10b981" />
            ) : (
              <Unlock size={18} />
            )}
          </button>
        </div>
      </header>

      {/* 2. Message Feed Scroll with WhatsApp Doodle Wallpaper */}
      <div className="chat-messages-scroll chat-canvas-doodle">
        {/* Date separator pill */}
        <div className="date-separator-pill">Today</div>

        {messages.map((msg) => (
          <MessageBubbleItem
            key={msg.id}
            msg={msg}
            activeChat={activeChat}
            isHovered={hoveredMessageId === msg.id}
            onMouseEnter={() => setHoveredMessageId(msg.id)}
            onMouseLeave={() => setHoveredMessageId(null)}
            onAddReaction={(emoji) => onAddReaction(msg.id, emoji)}
            onDelete={() => onDeleteMessage(msg.id)}
            onCopy={() => handleCopy(msg.text)}
            onPreviewPhoto={(url) => setActivePhotoPreview(url)}
          />
        ))}

        {/* Live typing indicator bubble in feed */}
        {isTyping && (
          <div className="message-bubble-row received">
            <div className="bubble-container">
              <div className="bubble-content typing-bubble">
                <span className="typing-name">{activeChat.name} is typing</span>
                <span className="typing-dots">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 3. Bottom Input Bar with Trivelle Quick Emoji Drawer & Apple [+] Menu */}
      <div className="chat-input-area">
        {/* Disappearing Messages Active Indicator */}
        {ephemeralTimer !== 'off' && (
          <div className="ephemeral-dock-indicator">
            <span className="dock-indicator-text">
              ⏱️ Disappearing messages active ({ephemeralTimer})
            </span>
            <button 
              type="button" 
              className="dock-indicator-dismiss" 
              onClick={() => setEphemeralTimer('off')}
            >
              Turn off
            </button>
          </div>
        )}

        {/* Floating Quick Emoji Drawer (Trivelle Reference 3) */}
        <div className="trivelle-quick-emoji-drawer">
          {['😍', '😂', '🔥', '👏', '🚀', '❤️', '✨', '☕', '👍', '🙏'].map((emoji) => (
            <button 
              key={emoji} 
              className="quick-emoji-pill-btn" 
              onClick={() => onSendMessage(emoji, { ephemeralTimer: ephemeralTimer !== 'off' ? ephemeralTimer : null })}
              title={`Quick send ${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Privacy Superpowers Pills Bar (User Design Spec) */}
        <div style={{
          display: 'flex',
          gap: '8px',
          padding: '6px 14px',
          backgroundColor: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border-subtle)',
          alignItems: 'center',
          overflowX: 'auto'
        }}>
          <button
            type="button"
            onClick={() => {
              const timers = ['off', '30s', '5m', '1h', '24h', 'burn'];
              const nextIdx = (timers.indexOf(ephemeralTimer) + 1) % timers.length;
              setEphemeralTimer(timers[nextIdx]);
            }}
            style={{
              padding: '4px 10px',
              borderRadius: '14px',
              backgroundColor: ephemeralTimer !== 'off' ? '#0a2230' : 'var(--bg-tertiary)',
              color: ephemeralTimer !== 'off' ? '#82d82f' : 'var(--text-secondary)',
              border: 'none',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              whiteSpace: 'nowrap'
            }}
          >
            <Clock size={12} />
            <span>Vanish: {ephemeralTimer === 'off' ? 'Off' : ephemeralTimer === 'burn' ? 'Burn after reading' : ephemeralTimer}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEphemeralTimer(ephemeralTimer === 'view_once' ? 'off' : 'view_once');
            }}
            style={{
              padding: '4px 10px',
              borderRadius: '14px',
              backgroundColor: ephemeralTimer === 'view_once' ? '#0a2230' : 'var(--bg-tertiary)',
              color: ephemeralTimer === 'view_once' ? '#ff6a2b' : 'var(--text-secondary)',
              border: 'none',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              whiteSpace: 'nowrap'
            }}
          >
            <Eye size={12} />
            <span>View once</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenMasks && onOpenMasks()}
            style={{
              padding: '4px 10px',
              borderRadius: '14px',
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-secondary)',
              border: 'none',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              marginLeft: 'auto',
              whiteSpace: 'nowrap'
            }}
          >
            <span>🎭</span>
            <span>Mask: {currentMaskName || 'Main'}</span>
          </button>
        </div>

        {/* Hidden File & Document Pickers */}
        <input 
          type="file" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          accept="image/*"
          onChange={handleImageUpload}
        />
        <input 
          type="file" 
          ref={docInputRef} 
          style={{ display: 'none' }} 
          accept=".pdf,.doc,.docx,.txt,.zip,.json,.csv"
          onChange={handleDocUpload}
        />

        {/* Live Camera Snapshot Modal inside Chat */}
        {showCameraSnap && (
          <div className="camera-snapshot-overlay">
            <div className="camera-snapshot-card">
              <h4>Take Photo</h4>
              <div className="camera-viewfinder">
                <video ref={videoSnapRef} playsInline autoPlay muted />
                <canvas ref={canvasSnapRef} style={{ display: 'none' }} />
              </div>
              <div className="camera-controls">
                <button type="button" className="onboarding-secondary-btn" onClick={stopCameraSnap}>Cancel</button>
                <button type="button" className="onboarding-primary-btn" onClick={captureCameraSnap}>Snap & Send</button>
              </div>
            </div>
          </div>
        )}

        {/* Apple-Style [+] Attachment Menu Popover */}
        {showAttachmentMenu && (
          <div className="apple-attachment-menu">
            <div className="attachment-menu-header">
              <span>Share & Superpowers</span>
              <button 
                type="button" 
                className="close-attachment-btn"
                onClick={() => setShowAttachmentMenu(false)}
              >
                <X size={15} />
              </button>
            </div>

            <div className="attachment-options-grid">
              <button 
                type="button" 
                className="attachment-option-item"
                onClick={() => {
                  setShowAttachmentMenu(false);
                  startCameraSnap();
                }}
              >
                <div className="attachment-icon-circle blue">
                  <Camera size={20} />
                </div>
                <span>Camera</span>
              </button>

              <button 
                type="button" 
                className="attachment-option-item"
                onClick={() => {
                  setShowAttachmentMenu(false);
                  fileInputRef.current?.click();
                }}
              >
                <div className="attachment-icon-circle emerald">
                  <Image size={20} />
                </div>
                <span>Photos</span>
              </button>

              <button 
                type="button" 
                className="attachment-option-item"
                onClick={() => {
                  setShowAttachmentMenu(false);
                  docInputRef.current?.click();
                }}
              >
                <div className="attachment-icon-circle purple">
                  <FileText size={20} />
                </div>
                <span>Documents</span>
              </button>

              <button 
                type="button" 
                className={`attachment-option-item ${ephemeralTimer !== 'off' ? 'timer-active' : ''}`}
                onClick={() => {
                  const nextTimer = ephemeralTimer === 'off' ? '10s' : ephemeralTimer === '10s' ? '1m' : ephemeralTimer === '1m' ? '1h' : ephemeralTimer === '1h' ? '24h' : 'off';
                  setEphemeralTimer(nextTimer);
                }}
              >
                <div className="attachment-icon-circle orange">
                  <Clock size={20} />
                </div>
                <span>{ephemeralTimer === 'off' ? 'Timer Off' : `Timer ${ephemeralTimer}`}</span>
              </button>
            </div>

            {/* Quick Ephemeral Micro Pills */}
            <div className="attachment-timer-pills">
              <span className="timer-label">Ephemeral:</span>
              {['off', '10s', '30s', '1m', '1h', '24h', '7d'].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`timer-micro-pill ${ephemeralTimer === t ? 'active' : ''}`}
                  onClick={() => setEphemeralTimer(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Emoji Tray Popup */}
        {showEmojiTray && (
          <div className="emoji-tray-popup">
            {EMOJI_TRAY_LIST.map((emoji) => (
              <button 
                key={emoji} 
                className="emoji-tray-btn"
                onClick={() => {
                  setInputText((prev) => prev + emoji);
                  setShowEmojiTray(false);
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {isRecording ? (
          /* Live Voice Recording UI Overlay */
          <div className="recording-bar-overlay">
            <div className="recording-indicator">
              <div className="pulsing-record-dot" />
              <span className="recording-timer">{recordDuration}</span>
              <div className="recording-live-bars">
                {liveWaveformBars.map((height, i) => (
                  <div 
                    key={i} 
                    className="recording-bar-tick" 
                    style={{ height: `${height}px` }} 
                  />
                ))}
              </div>
            </div>

            <div className="recording-actions">
              <button className="btn-cancel-rec" onClick={handleCancelVoiceRecord}>
                Cancel
              </button>
              <button 
                className="chat-send-btn" 
                onClick={handleStopAndSendVoiceRecord}
                title="Send voice note"
              >
                <Check size={18} />
              </button>
            </div>
          </div>
        ) : (
          /* Clean Input Bar with Apple [+] attachment menu */
          <>
            <div className="chat-input-controls">
              <button 
                type="button"
                className={`icon-btn ${showAttachmentMenu ? 'active-accent' : ''}`}
                onClick={() => {
                  setShowAttachmentMenu(!showAttachmentMenu);
                  setShowEmojiTray(false);
                }}
                title="Add attachment or ephemeral timer"
              >
                <Plus size={20} />
              </button>

              <button 
                type="button"
                className="icon-btn" 
                onClick={() => {
                  setShowEmojiTray(!showEmojiTray);
                  setShowAttachmentMenu(false);
                }}
                title="Emoji"
              >
                <Smile size={20} />
              </button>
            </div>

            <input 
              type="text" 
              className="chat-text-input" 
              placeholder="Type a message"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
            />

            {inputText.trim().length > 0 ? (
              <button 
                className="chat-send-btn" 
                onClick={handleSend}
                title="Send message"
              >
                <Send size={18} />
              </button>
            ) : (
              <button 
                className="chat-send-btn" 
                onClick={handleStartVoiceRecord}
                title="Record voice note"
              >
                <Mic size={18} />
              </button>
            )}
          </>
        )}
      </div>

      {/* Lightbox Photo Preview */}
      {activePhotoPreview && (
        <div 
          className="modal-backdrop" 
          onClick={() => setActivePhotoPreview(null)}
          style={{ zIndex: 120, cursor: 'zoom-out' }}
        >
          <div style={{ maxWidth: '90vw', maxHeight: '90vh', position: 'relative' }}>
            <img 
              src={activePhotoPreview} 
              alt="Preview" 
              style={{ maxWidth: '100%', maxHeight: '85vh', borderRadius: '16px', objectFit: 'contain' }}
            />
            <button 
              onClick={() => setActivePhotoPreview(null)} 
              style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                background: 'rgba(0,0,0,0.6)',
                border: 'none',
                borderRadius: '50%',
                color: '#fff',
                width: '36px',
                height: '36px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}
      {/* 4. Apple-Grade Chat Info Modal */}
      <ChatInfoModal
        isOpen={isInfoModalOpen}
        contact={activeChat}
        messages={messages}
        ephemeralTimer={ephemeralTimer}
        onChangeEphemeralTimer={(timer) => setEphemeralTimer(timer)}
        onToggleLockChat={onToggleLockChat}
        onStartCall={onStartCall}
        onClearChat={async (chatId) => {
          for (const m of messages) {
            await onDeleteMessage(m.id);
          }
        }}
        onClose={() => setIsInfoModalOpen(false)}
      />
    </main>
  );
}

// Single Message Bubble Item Component with WhatsApp Tails & Media
function MessageBubbleItem({
  msg,
  activeChat,
  isHovered,
  onMouseEnter,
  onMouseLeave,
  onAddReaction,
  onDelete,
  onCopy,
  onPreviewPhoto
}) {
  const isSent = Boolean(msg.fromMe);

  const formatMsgTime = (ts) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Normalize reactions to array of { emoji, count }
  const reactionsList = Array.isArray(msg.reactions)
    ? msg.reactions
    : typeof msg.reactions === 'object' && msg.reactions !== null
      ? Object.entries(msg.reactions).map(([emoji, count]) => ({ emoji, count }))
      : [];

  const isVoice = msg.type === 'voice' || msg.isAudio;
  const isPhoto = msg.type === 'image' || Boolean(msg.mediaUrl);

  return (
    <div 
      className={`message-bubble-row ${isSent ? 'sent' : 'received'}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="bubble-container">
        {/* Context Action Bar on Hover */}
        {isHovered && (
          <div className="bubble-hover-actions">
            {POPULAR_REACTIONS.map((emoji) => (
              <button 
                key={emoji} 
                className="bubble-action-btn"
                onClick={() => onAddReaction(emoji)}
                title={`React ${emoji}`}
              >
                {emoji}
              </button>
            ))}
            {msg.text && (
              <button className="bubble-action-btn" onClick={onCopy} title="Copy text">
                <Copy size={13} />
              </button>
            )}
            <button className="bubble-action-btn" onClick={onDelete} title="Delete message">
              <Trash2 size={13} color="#ef4444" />
            </button>
          </div>
        )}

        <div className={`bubble-content ${isPhoto ? 'has-photo' : ''}`}>
          {/* Group Sender Name */}
          {!isSent && activeChat.isGroup && msg.senderName && (
            <div className="bubble-sender-name">{msg.senderName}</div>
          )}

          {/* Photo Card */}
          {isPhoto && (
            <div className="bubble-photo-card" onClick={() => onPreviewPhoto(msg.mediaUrl)}>
              <img src={msg.mediaUrl} alt="Attached photo" className="bubble-photo-img" loading="lazy" />
              <div className="photo-time-badge">
                <span>{formatMsgTime(msg.timestamp)}</span>
                {isSent && <span className="checkmarks read">✓✓</span>}
              </div>
            </div>
          )}

          {/* Voice Note Player */}
          {isVoice && (
            <VoiceNotePlayer 
              audioUrl={msg.audioUrl || msg.voiceBlob} 
              duration={msg.duration || msg.audioDuration || '0:18'} 
              waveform={msg.waveform} 
              isSent={isSent}
            />
          )}

          {/* Text content */}
          {msg.text && !isVoice && (
            <div className="bubble-text">{msg.text}</div>
          )}

          {/* Metadata timestamp & checkmarks (for text & voice) */}
          {!isPhoto && (
            <div className="bubble-meta">
              {msg.ephemeralTimer && (
                <span className="bubble-ephemeral-tag" title={`Self-destruct timer: ${msg.ephemeralTimer}`}>
                  ⏱️ {msg.ephemeralTimer}
                </span>
              )}
              <span className="bubble-time">{formatMsgTime(msg.timestamp)}</span>
              {isSent && (
                <span className={`checkmarks ${msg.status === 'read' ? 'read' : 'sent'}`}>
                  {msg.status === 'read' ? '✓✓' : msg.status === 'delivered' ? '✓✓' : '✓'}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Reaction Pills attached to bubble bottom */}
        {reactionsList.length > 0 && (
          <div className="bubble-reactions-row">
            {reactionsList.map((r, i) => (
              <button 
                key={i} 
                className="reaction-pill"
                onClick={() => onAddReaction(r.emoji)}
                title={`Reacted with ${r.emoji}`}
              >
                <span>{r.emoji}</span>
                {r.count > 1 && <span>{r.count}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// WhatsApp-Grade Voice Note Player with Play/Pause, Waveform Scrubber, & Speed Toggle
function VoiceNotePlayer({ audioUrl, duration = '0:18', waveform = [], isSent = false }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1); // 1x, 1.5x, 2x
  const [progressPercent, setProgressPercent] = useState(0);
  const audioRef = useRef(null);

  const defaultWaveform = waveform && waveform.length > 0
    ? waveform
    : [6, 12, 18, 24, 16, 20, 26, 22, 14, 18, 24, 28, 20, 16, 12, 18, 22, 18, 14, 8, 12, 16, 10, 6];

  const togglePlay = () => {
    if (!audioRef.current && audioUrl) {
      audioRef.current = new Audio(audioUrl);
      audioRef.current.playbackRate = playbackSpeed;
      audioRef.current.ontimeupdate = () => {
        if (audioRef.current.duration) {
          setProgressPercent(audioRef.current.currentTime / audioRef.current.duration);
        }
      };
      audioRef.current.onended = () => {
        setIsPlaying(false);
        setProgressPercent(0);
      };
    }

    if (!audioRef.current) {
      // Simulated playback toggle if no physical audio URL
      setIsPlaying(!isPlaying);
      return;
    }

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handleToggleSpeed = () => {
    const nextSpeed = playbackSpeed === 1 ? 1.5 : playbackSpeed === 1.5 ? 2 : 1;
    setPlaybackSpeed(nextSpeed);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextSpeed;
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const activeBarsCount = Math.floor(progressPercent * defaultWaveform.length);

  return (
    <div className={`voice-note-player ${isSent ? 'is-sent' : 'is-recv'}`}>
      <button 
        className="voice-play-btn" 
        onClick={togglePlay} 
        title={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: '2px' }} />}
      </button>

      <div className="voice-waveform-container" title="Audio waveform">
        {defaultWaveform.map((barHeight, idx) => (
          <div 
            key={idx}
            className={`waveform-bar ${idx <= activeBarsCount ? 'active' : ''}`}
            style={{ height: `${barHeight}px` }}
            onClick={() => setProgressPercent(idx / defaultWaveform.length)}
          />
        ))}
      </div>

      <div className="voice-controls-right">
        <span className="voice-duration">{duration}</span>
        <button 
          className="voice-speed-pill" 
          onClick={handleToggleSpeed}
          title="Change playback speed"
        >
          {playbackSpeed}x
        </button>
      </div>
    </div>
  );
}