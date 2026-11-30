import React, { useState, useEffect } from 'react';
import { X, Send, Radio } from 'lucide-react';
import './JchattStoryViewerModal.css';

export default function JchattStoryViewerModal({
  story = {
    author: 'Alex Rivera',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCLFCCJScU9aRedSJe_qXOhNzrjGxHXBcIpe8vAKFiOEo2yMEw2MG8aXIO2ocnEMgl9uGJdyNINaVSzcZLTscXnhnDFT3s_gk6vbZhJ7FDrepF8laiQun6ZLEgHbovNlYMAyhrNR9D9ZsggPDZ6Vtnf-ogcTs_1Q9l8jsYd1HkoV2H7C0LXw95mXCLwSnJeBuXM983kIDOe2frtonQ_YPPxL_fA7WBqcE9eZPOqxB4BqyZBFNbBeXubWRbtrjRfMIv70nSYhTwchKTO',
    items: [
      {
        id: 's_1',
        photoUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
        caption: 'Post-Quantum key exchange successfully verified on production nodes.',
        time: '12m ago'
      },
      {
        id: 's_2',
        photoUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80',
        caption: 'Zero packet interception possible with Signal Protocol v4.',
        time: '8m ago'
      }
    ]
  },
  onClose,
  onReply
}) {
  const items = story?.items && story.items.length > 0 ? story.items : [
    {
      id: 'default_1',
      photoUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=80',
      caption: 'Zero telemetry sovereign sanctuary active 🛡️',
      time: 'Just now'
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replyText, setReplyText] = useState('');

  const currentItem = items[currentIndex] || items[0];

  // Auto-advancing story timer
  useEffect(() => {
    if (isPaused) return;

    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (currentIndex < items.length - 1) {
            setCurrentIndex((i) => i + 1);
            return 0;
          } else {
            clearInterval(interval);
            onClose && onClose();
            return 100;
          }
        }
        return prev + 2;
      });
    }, 80);

    return () => clearInterval(interval);
  }, [currentIndex, isPaused, items.length, onClose]);

  const handleNext = () => {
    if (currentIndex < items.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setProgress(0);
    } else {
      onClose && onClose();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setProgress(0);
    } else {
      setProgress(0);
    }
  };

  const handleSendReply = (e) => {
    e && e.preventDefault();
    if (!replyText.trim()) return;
    onReply && onReply(story, replyText.trim());
    setReplyText('');
    onClose && onClose();
  };

  const handleQuickReaction = (emoji) => {
    onReply && onReply(story, emoji);
    onClose && onClose();
  };

  return (
    <div className="jchatt-story-modal-backdrop" onClick={onClose}>
      <div
        className="jchatt-story-modal-viewport"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={() => setIsPaused(true)}
        onMouseUp={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        {/* Background Photo */}
        <img
          src={currentItem.photoUrl}
          alt={story.author}
          className="jchatt-story-media-layer"
        />
        <div className="jchatt-story-scrim"></div>

        {/* Top Progress Bars & Author Header */}
        <div className="jchatt-story-top-container">
          <div className="jchatt-story-progress-segments">
            {items.map((it, idx) => (
              <div key={it.id || idx} className="jchatt-story-seg-track">
                <div
                  className="jchatt-story-seg-fill"
                  style={{
                    width:
                      idx === currentIndex
                        ? `${progress}%`
                        : idx < currentIndex
                        ? '100%'
                        : '0%'
                  }}
                ></div>
              </div>
            ))}
          </div>

          <div className="jchatt-story-author-header">
            <div className="jchatt-story-author-left">
              {story.avatar ? (
                <img
                  src={story.avatar}
                  alt={story.author}
                  className="jchatt-story-author-avatar"
                />
              ) : (
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    background: '#1d1f27',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#77d8b9'
                  }}
                >
                  <Radio size={18} />
                </div>
              )}
              <div className="jchatt-story-author-meta">
                <span className="jchatt-story-author-name">{story.author}</span>
                <span className="jchatt-story-timestamp">{currentItem.time}</span>
              </div>
            </div>

            <button
              className="jchatt-story-close-btn"
              onClick={onClose}
              aria-label="Close Story"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Interactive Tap Zones */}
        <div
          className="jchatt-story-tap-zone-left"
          onClick={handlePrev}
          title="Previous"
        ></div>
        <div
          className="jchatt-story-tap-zone-right"
          onClick={handleNext}
          title="Next"
        ></div>

        {/* Caption Overlay */}
        {currentItem.caption && (
          <div className="jchatt-story-caption-box">
            <p className="jchatt-story-caption-text">{currentItem.caption}</p>
          </div>
        )}

        {/* Bottom Reactions & Reply Input */}
        <div className="jchatt-story-bottom-bar">
          <div className="jchatt-story-quick-reactions">
            {['❤️', '🔥', '😂', '😮', '😢', '🙏'].map((emoji) => (
              <button
                key={emoji}
                className="jchatt-story-reaction-btn"
                onClick={() => handleQuickReaction(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>

          <form className="jchatt-story-reply-form" onSubmit={handleSendReply}>
            <input
              type="text"
              className="jchatt-story-reply-input"
              placeholder={`Reply to ${story.author}...`}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
            <button
              type="submit"
              className="jchatt-story-reply-send-btn"
              aria-label="Send Reply"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
