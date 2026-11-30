/**
 * JCHATT STATUS & STORIES VIEW
 * Instagram & WhatsApp Style Stories Feed & Fullscreen Viewer
 * 
 * Features:
 * - "My Status" creator (text or photo upload)
 * - Friends status cards with vibrant gradient rings
 * - Fullscreen Story Viewer with multi-slide progress bars
 * - Quick reply bar that sends a direct chat message
 */

import React, { useState, useEffect } from 'react';
import { Plus, X, Send, Eye, Camera, Clock } from 'lucide-react';
import { chatDatabase } from '../../utils/chatDatabase';

export default function StatusStoriesView({ onReplyToContact }) {
  const [stories, setStories] = useState([]);
  const [activeStory, setActiveStory] = useState(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [slideProgress, setSlideProgress] = useState(0);
  const [replyText, setReplyText] = useState('');
  const [showNewStatusModal, setShowNewStatusModal] = useState(false);
  const [newStatusText, setNewStatusText] = useState('');

  useEffect(() => {
    loadStories();
    const unsubscribe = chatDatabase.subscribe((event) => {
      if (event === 'stories_updated') {
        loadStories();
      }
    });
    return () => unsubscribe();
  }, []);

  const loadStories = async () => {
    const list = await chatDatabase.getStories();
    setStories(list);
  };

  // Story Timer Progress Bar (5 seconds per slide)
  useEffect(() => {
    if (!activeStory) return;

    setSlideProgress(0);
    const interval = 50; // update every 50ms
    const totalDuration = 5000;
    const step = (interval / totalDuration) * 100;

    const timer = setInterval(() => {
      setSlideProgress((prev) => {
        if (prev >= 100) {
          // Advance to next slide or next story
          const currentSlides = activeStory.slides || [];
          if (activeSlideIdx < currentSlides.length - 1) {
            setActiveSlideIdx((curr) => curr + 1);
            return 0;
          } else {
            // Close or next story
            closeViewer();
            return 100;
          }
        }
        return prev + step;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [activeStory, activeSlideIdx]);

  const openStory = (story) => {
    setActiveStory(story);
    setActiveSlideIdx(0);
    setSlideProgress(0);
  };

  const closeViewer = () => {
    setActiveStory(null);
    setActiveSlideIdx(0);
    setSlideProgress(0);
    setReplyText('');
  };

  const handleNextSlide = () => {
    if (!activeStory) return;
    const currentSlides = activeStory.slides || [];
    if (activeSlideIdx < currentSlides.length - 1) {
      setActiveSlideIdx((curr) => curr + 1);
      setSlideProgress(0);
    } else {
      closeViewer();
    }
  };

  const handlePrevSlide = () => {
    if (!activeStory) return;
    if (activeSlideIdx > 0) {
      setActiveSlideIdx((curr) => curr - 1);
      setSlideProgress(0);
    }
  };

  const handleSendReply = () => {
    if (!replyText.trim() || !activeStory) return;

    if (onReplyToContact) {
      onReplyToContact(activeStory.id.replace('story_', 'chat_'), `Replied to story: "${replyText.trim()}"`);
    } else {
      chatDatabase.sendMessage(
        activeStory.id.replace('story_', 'chat_'),
        `Replied to story: "${replyText.trim()}"`
      );
    }

    setReplyText('');
    closeViewer();
  };

  const handleAddStatus = async (e) => {
    e.preventDefault();
    if (!newStatusText.trim()) return;

    const newSlide = {
      id: 's_user_' + Date.now(),
      type: 'text',
      text: newStatusText.trim(),
      bg: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)',
      timestamp: Date.now()
    };

    await chatDatabase.addStory(newSlide);
    setNewStatusText('');
    setShowNewStatusModal(false);
  };

  const myStory = stories.find((s) => s.isUser);
  const contactStories = stories.filter((s) => !s.isUser);
  const currentSlide = activeStory?.slides?.[activeSlideIdx];

  return (
    <div className="stories-view-root">
      <div className="stories-view-header">
        <h2>Status & Updates</h2>
        <p>Recent stories from friends and updates</p>
      </div>

      {/* 1. My Status Card */}
      <div className="my-status-card" onClick={() => (myStory?.slides?.length ? openStory(myStory) : setShowNewStatusModal(true))}>
        <div className="my-status-avatar-wrap">
          <img 
            src={myStory?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80"} 
            alt="My Status" 
            className="my-status-avatar" 
          />
          <div 
            className="my-status-add-badge" 
            onClick={(e) => { e.stopPropagation(); setShowNewStatusModal(true); }}
            title="Add update"
          >
            +
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: '0.98rem', color: 'var(--text-primary)' }}>
            My Status
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {myStory?.slides?.length ? myStory.time : 'Tap to add story update'}
          </div>
        </div>
      </div>

      {/* 2. Contacts Status Grid */}
      <div style={{ marginBottom: '14px', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
        Recent Updates ({contactStories.length})
      </div>

      <div className="status-grid">
        {contactStories.map((story) => (
          <div 
            key={story.id} 
            className="contact-status-card"
            onClick={() => openStory(story)}
          >
            <div className={`status-ring-wrap ${story.viewed ? 'viewed' : ''}`}>
              <img 
                src={story.avatar} 
                alt={story.author} 
                className="status-card-avatar" 
              />
            </div>
            <div className="status-card-name">{story.author}</div>
            <div className="status-card-time">{story.time}</div>
          </div>
        ))}
      </div>

      {/* 3. New Status Modal */}
      {showNewStatusModal && (
        <div className="modal-backdrop" onClick={() => setShowNewStatusModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Create Status Update</h3>
              <button className="modal-close-btn" onClick={() => setShowNewStatusModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddStatus} className="modal-body">
              <div className="form-group">
                <label className="form-label">What's on your mind?</label>
                <textarea 
                  className="form-input" 
                  rows={4}
                  placeholder="Share a thought, project update, or greeting..."
                  value={newStatusText}
                  onChange={(e) => setNewStatusText(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="action-pill-btn secondary" onClick={() => setShowNewStatusModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="action-pill-btn">
                  Post Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Fullscreen Story Viewer Modal */}
      {activeStory && (
        <div className="story-viewer-modal-backdrop" onClick={closeViewer}>
          <div className="story-viewer-frame" onClick={(e) => e.stopPropagation()}>
            {/* Top Progress Bars */}
            <div className="story-progress-row">
              {activeStory.slides?.map((_, idx) => (
                <div key={idx} className="story-progress-bar">
                  <div 
                    className="story-progress-fill" 
                    style={{
                      width: idx < activeSlideIdx ? '100%' : idx === activeSlideIdx ? `${slideProgress}%` : '0%'
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Header with Author info & Close */}
            <div className="story-viewer-header">
              <div className="story-viewer-author">
                <img src={activeStory.avatar} alt={activeStory.author} className="story-author-avatar" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{activeStory.author}</div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>{activeStory.time}</div>
                </div>
              </div>

              <button className="story-close-btn" onClick={closeViewer}>
                <X size={20} />
              </button>
            </div>

            {/* Slide Content with tap left / right navigation */}
            <div className="story-viewer-slide-content">
              {/* Left tap area */}
              <div 
                style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: '30%', zIndex: 5, cursor: 'pointer' }}
                onClick={handlePrevSlide}
              />
              {/* Right tap area */}
              <div 
                style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '30%', zIndex: 5, cursor: 'pointer' }}
                onClick={handleNextSlide}
              />

              {currentSlide?.type === 'image' ? (
                <>
                  <img src={currentSlide.mediaUrl} alt="Status" className="story-slide-image" />
                  {currentSlide.caption && (
                    <div className="story-caption-overlay">{currentSlide.caption}</div>
                  )}
                </>
              ) : (
                <div 
                  className="story-slide-text-card"
                  style={{ background: currentSlide?.bg || 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)' }}
                >
                  {currentSlide?.text}
                </div>
              )}
            </div>

            {/* Bottom Quick Reply Bar (for contact stories) */}
            {!activeStory.isUser && (
              <div className="story-reply-bar">
                <input 
                  type="text" 
                  className="story-reply-input" 
                  placeholder={`Reply to ${activeStory.author}...`}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendReply()}
                />
                <button 
                  className="chat-send-btn" 
                  onClick={handleSendReply}
                  style={{ width: '38px', height: '38px' }}
                >
                  <Send size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
