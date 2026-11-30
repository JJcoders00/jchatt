import React, { useState, useEffect } from 'react';
import { X, Heart, Smile, Send } from 'lucide-react';
import './StoryViewerModal.css';

export default function StoryViewerModal({ story, onClose, onReply }) {
  const [progress, setProgress] = useState(0);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    if (!story) return;

    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          onClose();
          return 100;
        }
        return prev + 2;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [story, onClose]);

  if (!story) return null;

  const handleSendReply = (e) => {
    e && e.preventDefault();
    if (!replyText.trim()) return;
    onReply && onReply(story, replyText.trim());
    setReplyText('');
    onClose();
  };

  const handleEmojiClick = (emoji) => {
    onReply && onReply(story, emoji);
    onClose();
  };

  return (
    <div className="story-viewer-backdrop" onClick={onClose}>
      <div className="story-viewer-card" onClick={(e) => e.stopPropagation()}>
        {/* Top Progress Segment */}
        <div className="story-progress-bar-container">
          <div className="story-progress-fill" style={{ width: `${progress}%` }}></div>
        </div>

        {/* User Info Bar */}
        <div className="story-header-bar">
          <div className="story-user-details">
            <img src={story.avatar} alt={story.author} className="story-avatar-img" />
            <div className="story-author-text">
              <span className="story-author-name">{story.author}</span>
              <span className="story-timestamp">{story.time}</span>
            </div>
          </div>
          <button className="story-close-btn" onClick={onClose}>
            <X size={20} color="#ffffff" />
          </button>
        </div>

        {/* Story Content Area */}
        <div className="story-content-body" style={{ background: story.bgGradient || 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #7c3aed 100%)' }}>
          {story.photoUrl ? (
            <div className="story-photo-wrapper">
              <img src={story.photoUrl} alt="Story" className="story-main-image" />
              {story.text && <p className="story-caption-overlay">{story.text}</p>}
            </div>
          ) : (
            <div className="story-text-container">
              <p className="story-quote-text">{story.text}</p>
            </div>
          )}
        </div>

        {/* Quick Emoji Reaction Row */}
        <div className="story-reactions-row">
          {['❤️', '🔥', '😂', '😮', '😢', '🙏'].map((emoji) => (
            <button
              key={emoji}
              className="story-reaction-btn"
              onClick={() => handleEmojiClick(emoji)}
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Reply Input Bar */}
        <form className="story-reply-form" onSubmit={handleSendReply}>
          <input
            type="text"
            className="story-reply-input"
            placeholder="Reply this status..."
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            autoFocus
          />
          <button type="submit" className="story-send-btn">
            <Send size={16} color="#ffffff" />
          </button>
        </form>
      </div>
    </div>
  );
}
