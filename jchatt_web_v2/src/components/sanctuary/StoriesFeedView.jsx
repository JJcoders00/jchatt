import React, { useState } from 'react';
import { Plus, Camera, Eye, Heart, Sparkles, X } from 'lucide-react';
import SanctuaryBottomNav from './SanctuaryBottomNav';
import './StoriesFeedView.css';

const MOCK_STORIES_FEED = [
  {
    id: 'story_mine',
    isUser: true,
    author: 'Your Story',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    time: 'Tap to add',
    bg: 'linear-gradient(135deg, rgba(127, 181, 168, 0.4), rgba(255, 138, 117, 0.4))',
    unseenCount: 0
  },
  {
    id: 'story_davies',
    author: 'Davies',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    time: '15m ago',
    thumb: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?w=600&auto=format&fit=crop&q=80',
    caption: 'Spider-Man No Way Home 4K IMAX Screening tonight 🍿',
    unseenCount: 3,
    aura: '#FF8A75'
  },
  {
    id: 'story_sarah',
    author: 'Sarah Rollins',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    time: '45m ago',
    thumb: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',
    caption: 'Chasing sunsets and mountain tops 🌄',
    unseenCount: 2,
    aura: '#7FB5A8'
  },
  {
    id: 'story_peak',
    author: 'Peak Seekers',
    avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150&auto=format&fit=crop&q=80',
    time: '2h ago',
    thumb: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&auto=format&fit=crop&q=80',
    caption: 'Weekend hike meetup at Eagle Crest! 🧗 RSVP in chat.',
    unseenCount: 4,
    aura: '#FFD87A'
  },
  {
    id: 'story_jenny',
    author: 'Jenny Wilson',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    time: '4h ago',
    thumb: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80',
    caption: 'Quantum cryptographic workshop notes completed! ⚡',
    unseenCount: 1,
    aura: '#8B5CF6'
  },
  {
    id: 'story_oluwatobi',
    author: 'Oluwatobi Sam',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    time: '6h ago',
    thumb: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80',
    caption: 'Designing is fun though, I enjoy the process 🎨',
    unseenCount: 2,
    aura: '#6EE7B7'
  }
];

export default function StoriesFeedView({ onOpenStory, onCreateStory, onChangeTab }) {
  const [activeFilter, setActiveFilter] = useState('All');

  return (
    <div className="stories-feed-root">
      {/* Top Header */}
      <div className="stories-header-row">
        <div className="stories-title-group">
          <h2 className="stories-title-text">Stories & Moments</h2>
          <span className="stories-subtitle">Ephemerally encrypted • 24h burn cycle</span>
        </div>
        <button className="stories-create-btn" onClick={onCreateStory} title="Post a New Story">
          <Camera size={16} />
          <span>Post Story</span>
        </button>
      </div>

      {/* Filter Chips */}
      <div className="stories-filter-chips">
        {['All', 'Friends', 'Close Circles', 'Communities'].map((chip) => (
          <button
            key={chip}
            className={`story-chip-pill ${activeFilter === chip ? 'chip-active' : ''}`}
            onClick={() => setActiveFilter(chip)}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* 2-Column Responsive Story Card Grid (Screen 5) */}
      <div className="stories-grid-container">
        {MOCK_STORIES_FEED.map((item) => {
          if (item.isUser) {
            return (
              <div key={item.id} className="story-grid-card card-user-create" onClick={onCreateStory}>
                <div className="create-plus-ring">
                  <Plus size={24} color="#ffffff" />
                </div>
                <div className="card-user-info">
                  <span className="card-author-name">{item.author}</span>
                  <span className="card-time-text">{item.time}</span>
                </div>
              </div>
            );
          }

          return (
            <div
              key={item.id}
              className="story-grid-card"
              style={{
                backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.85) 100%), url(${item.thumb})`
              }}
              onClick={() => onOpenStory(item)}
            >
              {/* Progress Count Bars at Top */}
              <div className="card-progress-bars">
                {Array.from({ length: item.unseenCount }).map((_, idx) => (
                  <div key={idx} className="card-mini-bar"></div>
                ))}
              </div>

              {/* Author Avatar with Mood Aura */}
              <div className="card-top-author">
                <div className="avatar-mood-aura" style={{ '--aura-color-1': item.aura || '#7FB5A8' }}>
                  <img src={item.avatar} alt={item.author} className="story-card-avatar" />
                </div>
                <div className="card-author-details">
                  <span className="card-author-name">{item.author}</span>
                  <span className="card-time-text">{item.time}</span>
                </div>
              </div>

              {/* Caption Overlay */}
              <p className="card-caption-text">{item.caption}</p>
            </div>
          );
        })}
      </div>

      <SanctuaryBottomNav activeTab="stories" onChangeTab={onChangeTab} />
    </div>
  );
}
