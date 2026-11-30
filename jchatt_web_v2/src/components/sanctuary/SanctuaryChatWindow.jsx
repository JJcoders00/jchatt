import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Shield,
  ShieldCheck,
  Flame,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Phone,
  Video,
  Smile,
  Paperclip,
  Mic,
  MoreVertical,
  CheckCheck,
  Check,
  Image as ImageIcon,
  Sparkles,
  X,
  ChevronLeft,
  Trash2,
  StopCircle
} from 'lucide-react';
import { sovereignDB } from '../../utils/sovereignDatabase';
import { ultraVault } from '../../utils/ultraVault';
import { voiceRecorder } from '../../utils/voiceRecorder';
import { BurnBadge, InvisibleInk } from '../privacy/BurnBadge';
import SafetyNumberModal from './SafetyNumberModal';
import AudioWaveformPlayer from './AudioWaveformPlayer';
import './SanctuaryChatWindow.css';

const QUICK_EMOJIS = ['❤️', '🔥', '😂', '😮', '😢', '👍', '🙏'];

export default function SanctuaryChatWindow({
  currentUser,
  activeChat,
  setActiveChat,
  onToggleCamo,
  onOpenUltraModal,
  onOpenRoomCall,
  vaultState,
  onBackToList
}) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [burnDuration, setBurnDuration] = useState(0); // 0 = off, seconds
  const [invisibleInkActive, setInvisibleInkActive] = useState(false);
  const [showBurnMenu, setShowBurnMenu] = useState(false);
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [wallpaperMode, setWallpaperMode] = useState('spiderman');
  const [hoveredMsgId, setHoveredMsgId] = useState(null);
  const [isPeerTyping, setIsPeerTyping] = useState(false);

  // Real Voice Recording state
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingTime, setRecordingTime] = useState('0:00');
  const [recordingBars, setRecordingBars] = useState([]);

  const messagesEndRef = useRef(null);
  const chatScrollContainerRef = useRef(null);
  const fileInputRef = useRef(null);

  // Play subtle synthetic audio feedback
  const playChime = (type = 'sent') => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'sent') {
        osc.frequency.setValueAtTime(587.33, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.08);
      } else {
        osc.frequency.setValueAtTime(659.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.12);
      }
    } catch (e) {}
  };

  const loadMessages = async () => {
    if (!activeChat) return;
    const list = await sovereignDB.getMessages(activeChat.id);
    setMessages(list);
    scrollToBottom();
  };

  // Load messages & setup subscriptions
  useEffect(() => {
    if (!activeChat) return;

    setBurnDuration(ultraVault.getBurnTimer(activeChat.id));

    if (activeChat.isDecoy) {
      setMessages(activeChat.messages || []);
      return;
    }

    loadMessages();

    // Subscribe to realtime sovereign database events & mesh channel
    const unsubscribeDB = sovereignDB.subscribe((event, data) => {
      if (
        (event === 'message_sent' && data?.chatId === activeChat.id) ||
        (event === 'incoming_message' && data?.chatId === activeChat.id) ||
        (event === 'message_received' && data?.chatId === activeChat.id) ||
        (event === 'new_message' && data?.chatId === activeChat.id) ||
        (event === 'messages_swept' && data?.chatId === activeChat.id) ||
        (event === 'message_deleted' && data?.chatId === activeChat.id)
      ) {
        loadMessages();
        if (event === 'incoming_message' || event === 'message_received') {
          playChime('received');
        }
      } else if (event === 'typing_state' && data?.chatId === activeChat.id) {
        setIsPeerTyping(!!data.isTyping);
      } else if (event === 'message_reaction' && data?.chatId === activeChat.id) {
        setMessages((prev) =>
          prev.map((m) => (m.id === data.messageId ? { ...m, reactions: data.reactions } : m))
        );
      }
    });

    // Subscribe to real voice recorder ticks and waveform bars
    const unsubscribeRecorder = voiceRecorder.subscribe((event, data) => {
      if (event === 'timer') {
        setRecordingTime(data.formatted);
      } else if (event === 'waveform') {
        setRecordingBars(data.bars);
      } else if (event === 'stop' || event === 'cancel') {
        setIsRecordingVoice(false);
      }
    });

    return () => {
      unsubscribeDB();
      unsubscribeRecorder();
    };
  }, [activeChat?.id]);

  const scrollToBottom = () => {
    setTimeout(() => {
      if (chatScrollContainerRef.current) {
        chatScrollContainerRef.current.scrollTop = chatScrollContainerRef.current.scrollHeight;
      }
    }, 60);
  };

  const handleSend = async (e) => {
    e && e.preventDefault();
    if (!inputText.trim() || !activeChat) return;

    const textToSend = inputText.trim();
    setInputText('');
    playChime('sent');

    try {
      const sentMsg = await sovereignDB.sendMessage(activeChat.id, textToSend, {
        burnDuration,
        invisibleInk: invisibleInkActive
      });

      setMessages((prev) => {
        if (prev.some((m) => m.id === sentMsg.id)) return prev;
        return [...prev, sentMsg];
      });
      scrollToBottom();
    } catch (err) {
      console.error('Failed to send sovereign message:', err);
    }
  };

  // Real Message Reaction Handler
  const handleAddReaction = async (msgId, emoji) => {
    try {
      const updatedReactions = await sovereignDB.addReaction(
        msgId,
        emoji,
        currentUser?.uid || 'user'
      );
      if (updatedReactions) {
        setMessages((prev) =>
          prev.map((msg) => (msg.id === msgId ? { ...msg, reactions: updatedReactions } : msg))
        );
      }
    } catch (err) {
      console.warn('Reaction error:', err);
    }
  };

  // Real Message Deletion Handler
  const handleDeleteMessage = async (msgId) => {
    try {
      await sovereignDB.deleteMessage(msgId, activeChat.id);
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
    } catch (err) {
      console.warn('Failed to delete message:', err);
    }
  };

  // Real Media Attachment Handler
  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeChat) return;
    e.target.value = '';

    try {
      const isImg = file.type.startsWith('image/');
      const isVid = file.type.startsWith('video/');
      const mediaType = isImg ? 'image' : isVid ? 'video' : 'document';

      const sentMsg = await sovereignDB.sendMediaMessage(activeChat.id, {
        file,
        mediaType,
        fileName: file.name,
        fileSize: file.size,
        caption: isImg ? 'Photo attachment' : file.name
      });

      setMessages((prev) => [...prev, sentMsg]);
      playChime('sent');
      scrollToBottom();
    } catch (err) {
      console.error('Failed to attach media:', err);
    }
  };

  // Real Voice Note Recording Start
  const handleStartVoiceRecording = async () => {
    setIsRecordingVoice(true);
    setRecordingTime('0:00');
    setRecordingBars([]);
    await voiceRecorder.startRecording();
  };

  // Real Voice Note Recording Stop & Send
  const handleStopAndSendVoice = async () => {
    try {
      const result = await voiceRecorder.stopRecording();
      setIsRecordingVoice(false);
      if (result && activeChat) {
        const sentMsg = await sovereignDB.sendVoiceNote(activeChat.id, {
          audioBlob: result.blob,
          duration: result.duration,
          waveform: result.waveform
        });
        setMessages((prev) => [...prev, sentMsg]);
        playChime('sent');
        scrollToBottom();
      }
    } catch (err) {
      console.error('Voice note error:', err);
      setIsRecordingVoice(false);
    }
  };

  // Real Voice Note Cancel
  const handleCancelVoice = () => {
    voiceRecorder.cancelRecording();
    setIsRecordingVoice(false);
  };

  if (!activeChat) {
    return (
      <div className="empty-chat-state">
        <div className="empty-graphic-lockup">
          <div className="empty-icon-shield">
            <Shield size={44} color="#6366f1" />
          </div>
          <h2 className="empty-title">Jchatt Sovereign Sanctuary</h2>
          <p className="empty-desc">
            Select a conversation to start messaging with post-quantum end-to-end encryption.
          </p>
        </div>
      </div>
    );
  }

  return (
    <main
      className={`sanctuary-chat-window ${wallpaperMode === 'spiderman' ? 'wallpaper-spiderman' : ''}`}
    >
      {/* Hidden File Picker Input for Real Attachments */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        onChange={handleFileSelect}
        accept="image/*,video/*,application/pdf,text/*"
      />

      {/* 60-Digit Safety Number Modal */}
      <SafetyNumberModal
        isOpen={showSafetyModal}
        onClose={() => setShowSafetyModal(false)}
        contact={activeChat}
      />

      {/* TOP CHAT HEADER BAR */}
      <header className="chat-top-header">
        <div className="chat-header-left">
          {onBackToList && (
            <button className="chat-back-mobile-btn" onClick={onBackToList}>
              <ChevronLeft size={22} />
            </button>
          )}

          <div className="chat-header-avatar-wrap">
            {activeChat.avatar?.startsWith('http') ? (
              <img src={activeChat.avatar} alt={activeChat.name} className="chat-header-avatar" />
            ) : (
              <div className="chat-header-avatar-fallback">
                <span>{activeChat.avatar || activeChat.name[0]}</span>
              </div>
            )}
            <span className="online-indicator-pill"></span>
          </div>

          <div className="chat-header-user-info">
            <div className="header-name-shield">
              <h3 className="chat-header-name">{activeChat.name}</h3>
              {activeChat.isUltraLocked && <Lock size={13} className="header-lock-badge" />}
            </div>
            <span className="chat-header-status-text">
              {isPeerTyping ? (
                <span className="typing-pulse-text">● typing...</span>
              ) : (
                activeChat.lastSeen || 'Active now • End-to-End Encrypted'
              )}
            </span>
          </div>
        </div>

        {/* Right Header Actions */}
        <div className="chat-header-actions">
          <button
            className="chat-action-btn"
            onClick={onOpenRoomCall}
            title="Start Room Video Call"
          >
            <Video size={19} color="#6366f1" />
          </button>

          <button
            className="chat-action-btn"
            onClick={onOpenRoomCall}
            title="Start Voice Call"
          >
            <Phone size={19} color="#6366f1" />
          </button>

          <button
            className="chat-action-btn"
            onClick={() => setShowSafetyModal(true)}
            title="Verify 60-Digit Safety Numbers"
          >
            <ShieldCheck size={19} color="#10b981" />
          </button>

          <button
            className={`chat-action-btn ${burnDuration > 0 ? 'active-burn-btn' : ''}`}
            onClick={() => setShowBurnMenu((prev) => !prev)}
            title="Ephemeral Burn Timer"
          >
            <Flame size={19} color={burnDuration > 0 ? '#ef4444' : '#64748b'} />
          </button>

          <button
            className="chat-action-btn"
            onClick={() =>
              setWallpaperMode((prev) => (prev === 'spiderman' ? 'clean' : 'spiderman'))
            }
            title="Toggle Spider-Man / Clean Wallpaper"
          >
            <ImageIcon size={19} color="#6366f1" />
          </button>
        </div>

        {/* Burn Duration Dropdown Menu */}
        {showBurnMenu && (
          <div className="burn-dropdown-menu">
            <span className="burn-menu-title">Self-Destruct Burn Timer</span>
            {[
              { label: 'Off', val: 0 },
              { label: '10 Seconds', val: 10 },
              { label: '1 Minute', val: 60 },
              { label: '1 Hour', val: 3600 },
              { label: '24 Hours', val: 86400 }
            ].map((option) => (
              <button
                key={option.val}
                className={`burn-menu-item ${burnDuration === option.val ? 'item-active' : ''}`}
                onClick={() => {
                  setBurnDuration(option.val);
                  ultraVault.setBurnTimer(activeChat.id, option.val);
                  setShowBurnMenu(false);
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* CHAT MESSAGES SCROLL CONTAINER */}
      <div className="chat-messages-scroll-area scrollable-y" ref={chatScrollContainerRef}>
        {/* Encryption Assurance Pill */}
        <div className="encryption-notice-pill">
          <Shield size={12} color="#6366f1" />
          <span>Messages are protected with Sovereign AES-256-GCM. Real-time multi-tab mesh active.</span>
        </div>

        {messages.map((msg) => {
          const isMe = msg.fromMe || msg.senderId === currentUser?.uid;
          const isHovered = hoveredMsgId === msg.id;

          return (
            <div
              key={msg.id}
              className={`chat-message-row ${isMe ? 'message-row-sent' : 'message-row-received'}`}
              onMouseEnter={() => setHoveredMsgId(msg.id)}
              onMouseLeave={() => setHoveredMsgId(null)}
            >
              {/* Message Bubble Container */}
              <div className={`chat-speech-bubble ${isMe ? 'bubble-sent' : 'bubble-received'}`}>
                {/* Author Name in Groups */}
                {!isMe && activeChat.isGroup && msg.senderName && (
                  <span className="bubble-group-sender">{msg.senderName}</span>
                )}

                {/* Media Image Card */}
                {msg.mediaUrl && (msg.mediaType === 'image' || !msg.isAudio) && (
                  <div className="bubble-media-wrapper">
                    <img src={msg.mediaUrl} alt="Attached" className="bubble-media-img" />
                  </div>
                )}

                {/* Voice Note Audio Waveform */}
                {msg.isAudio && (
                  <AudioWaveformPlayer
                    duration={msg.audioDuration || '2:19'}
                    isSent={isMe}
                    audioUrl={msg.mediaUrl}
                    bars={msg.waveform}
                  />
                )}

                {/* Text Content with Optional Invisible Ink */}
                {msg.text && (
                  <div className="bubble-text-content">
                    {msg.invisibleInk ? (
                      <InvisibleInk text={msg.text} />
                    ) : (
                      <p className="bubble-text">{msg.text}</p>
                    )}
                  </div>
                )}

                {/* Meta Row: Timestamp, Burn Badge, Status Check */}
                <div className="bubble-meta-row">
                  {msg.expiresAt && <BurnBadge expiresAt={msg.expiresAt} />}
                  <span className="bubble-timestamp">
                    {msg.timestamp
                      ? new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                      : '9:41 AM'}
                  </span>
                  {isMe && (
                    <span className="bubble-check-icon">
                      <CheckCheck size={14} color="#38bdf8" />
                    </span>
                  )}
                </div>

                {/* Reaction Badges Attached to Bubble */}
                {msg.reactions && msg.reactions.length > 0 && (
                  <div className="bubble-reactions-badge-bar">
                    {msg.reactions.map((r, idx) => (
                      <span
                        key={idx}
                        className="bubble-reaction-pill"
                        onClick={() => handleAddReaction(msg.id, r.emoji)}
                        title={`Reacted ${r.count} times`}
                      >
                        {r.emoji} {r.count > 1 ? r.count : ''}
                      </span>
                    ))}
                  </div>
                )}

                {/* Hover Quick Reaction & Action Selector */}
                {isHovered && (
                  <div className={`quick-reaction-hover-bar ${isMe ? 'bar-left' : 'bar-right'}`}>
                    {QUICK_EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        className="quick-hover-emoji-btn"
                        onClick={() => handleAddReaction(msg.id, emoji)}
                      >
                        {emoji}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="quick-hover-emoji-btn delete-hover-btn"
                      onClick={() => handleDeleteMessage(msg.id)}
                      title="Delete message"
                    >
                      <Trash2 size={13} color="#ef4444" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* BOTTOM MESSAGE INPUT BAR & REAL VOICE RECORDER DOCK */}
      <footer className="chat-bottom-dock">
        {burnDuration > 0 && (
          <div className="active-burn-indicator-strip">
            <Flame size={14} color="#ef4444" />
            <span>Ephemeral Burn Timer Active: {burnDuration}s</span>
            <button className="clear-burn-btn" onClick={() => setBurnDuration(0)}>
              Cancel
            </button>
          </div>
        )}

        {isRecordingVoice ? (
          /* Live Voice Recording Dock */
          <div className="voice-recording-dock-active">
            <div className="recording-indicator-pulse">
              <span className="rec-dot"></span>
              <span className="rec-timer-text">{recordingTime}</span>
            </div>

            <div className="recording-waveform-bars">
              {recordingBars.length > 0
                ? recordingBars.map((h, i) => (
                    <span
                      key={i}
                      className="live-rec-bar"
                      style={{ height: `${h}px` }}
                    ></span>
                  ))
                : [12, 18, 14, 22, 16, 20, 8, 14, 24, 18, 10, 16].map((h, i) => (
                    <span
                      key={i}
                      className="live-rec-bar rec-bar-pulse"
                      style={{ height: `${h}px` }}
                    ></span>
                  ))}
            </div>

            <div className="recording-actions-dock">
              <button
                type="button"
                className="rec-action-btn rec-cancel-btn"
                onClick={handleCancelVoice}
                title="Cancel Voice Note"
              >
                <Trash2 size={18} color="#ef4444" />
              </button>
              <button
                type="button"
                className="rec-action-btn rec-send-btn"
                onClick={handleStopAndSendVoice}
                title="Send Voice Note"
              >
                <Send size={18} color="#ffffff" />
              </button>
            </div>
          </div>
        ) : (
          /* Standard Input Form */
          <form className="chat-input-pill-wrapper" onSubmit={handleSend}>
            <button
              type="button"
              className="input-tool-btn"
              onClick={() => setInvisibleInkActive((prev) => !prev)}
              title={invisibleInkActive ? 'Invisible Ink ON' : 'Invisible Ink (Scratch to read)'}
            >
              {invisibleInkActive ? (
                <Sparkles size={20} color="#a855f7" />
              ) : (
                <Smile size={20} color="#64748b" />
              )}
            </button>

            <button
              type="button"
              className="input-tool-btn"
              title="Attach Photo or Document"
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip size={20} color="#64748b" />
            </button>

            <input
              type="text"
              className="message-text-input"
              placeholder={
                invisibleInkActive
                  ? 'Type in Invisible Ink (Scratch to reveal)...'
                  : 'Type a message...'
              }
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />

            {inputText.trim() ? (
              <button type="submit" className="send-message-btn" title="Send Encrypted Message">
                <Send size={18} color="#ffffff" />
              </button>
            ) : (
              <button
                type="button"
                className="mic-voice-btn"
                title="Record Voice Note"
                onClick={handleStartVoiceRecording}
              >
                <Mic size={20} color="#6366f1" />
              </button>
            )}
          </form>
        )}
      </footer>
    </main>
  );
}
