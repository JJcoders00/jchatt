import React, { useState } from 'react';
import { Hash, Volume2, Shield, Users, Plus, Lock, Send, Bell } from 'lucide-react';
import SanctuaryBottomNav from './SanctuaryBottomNav';
import './CommunitiesView.css';

const COMMUNITIES = [
  {
    id: 'comm_peak',
    name: 'Peak Seekers',
    icon: '🧗',
    members: '32.1k',
    channels: [
      { id: 'c1', name: 'announcements', type: 'text', unread: 2 },
      { id: 'c2', name: 'general', type: 'text', unread: 0 },
      { id: 'c3', name: 'design-critique', type: 'text', unread: 5 },
      { id: 'c4', name: 'Sovereign Audio Lounge', type: 'voice', unread: 0 }
    ]
  },
  {
    id: 'comm_jj',
    name: 'JJ Coders Enclave',
    icon: '⚡',
    members: '14.8k',
    channels: [
      { id: 'c5', name: 'zero-trust-rnd', type: 'text', unread: 0 },
      { id: 'c6', name: 'crypto-benchmarks', type: 'text', unread: 1 },
      { id: 'c7', name: 'Quantum Core Voice', type: 'voice', unread: 0 }
    ]
  },
  {
    id: 'comm_sanctuary',
    name: 'Private Life Sanctuary',
    icon: '🛡️',
    members: '8.4k',
    channels: [
      { id: 'c8', name: 'safety-tips', type: 'text', unread: 0 },
      { id: 'c9', name: 'disguise-ideas', type: 'text', unread: 0 }
    ]
  }
];

export default function CommunitiesView({ onChangeTab }) {
  const [activeCommId, setActiveCommId] = useState('comm_peak');
  const [activeChannelId, setActiveChannelId] = useState('c2');
  const [commMsg, setCommMsg] = useState('');
  const [commMessages, setCommMessages] = useState([
    {
      id: 'm1',
      author: 'Sarah Rollins',
      role: 'UI/UX Lead',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
      time: '11:15 AM',
      text: 'Who else feels like a wizard when designing? I mean, the process is exhilarating!'
    },
    {
      id: 'm2',
      author: 'Davies',
      role: 'Product Designer',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
      time: '11:18 AM',
      text: 'Designing is fun though, I enjoy the process 🎨 Spider-Man edit looks crazy! Check this out 👇'
    },
    {
      id: 'm3',
      author: 'Liam',
      role: 'Founding Member',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
      time: '11:24 AM',
      text: 'I like it! Let\'s make in another style with the signature sage teal palette.'
    }
  ]);

  const activeComm = COMMUNITIES.find((c) => c.id === activeCommId) || COMMUNITIES[0];
  const activeChannel = activeComm.channels.find((ch) => ch.id === activeChannelId) || activeComm.channels[0];

  const handleSend = (e) => {
    e.preventDefault();
    if (!commMsg.trim()) return;
    setCommMessages((prev) => [
      ...prev,
      {
        id: 'm_' + Date.now(),
        author: 'You (Annette)',
        role: 'Sovereign Citizen',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100',
        time: 'Just now',
        text: commMsg.trim()
      }
    ]);
    setCommMsg('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', overflow: 'hidden' }}>
      <div className="communities-view-root">
        {/* 1. Left Vertical Server Rail */}
      <aside className="server-rail">
        {COMMUNITIES.map((comm) => (
          <button
            key={comm.id}
            className={`server-rail-icon-btn ${activeCommId === comm.id ? 'rail-active' : ''}`}
            onClick={() => {
              setActiveCommId(comm.id);
              setActiveChannelId(comm.channels[0].id);
            }}
            title={comm.name}
          >
            <span>{comm.icon}</span>
          </button>
        ))}
        <button className="server-rail-icon-btn add-server-btn" title="Create or Join Sovereign Community">
          <Plus size={18} />
        </button>
      </aside>

      {/* 2. Channel List Sidebar */}
      <aside className="channel-sidebar">
        <div className="comm-header-tile">
          <h3 className="comm-title-name">{activeComm.name}</h3>
          <span className="comm-members-tag">
            <Users size={12} /> {activeComm.members} members
          </span>
        </div>

        <div className="channels-section">
          <span className="channels-category-label">CHANNELS</span>
          <div className="channels-tree-list">
            {activeComm.channels.map((ch) => (
              <button
                key={ch.id}
                className={`channel-item-btn ${activeChannelId === ch.id ? 'ch-active' : ''}`}
                onClick={() => setActiveChannelId(ch.id)}
              >
                <div className="ch-left-lockup">
                  {ch.type === 'voice' ? <Volume2 size={15} /> : <Hash size={15} />}
                  <span>{ch.name}</span>
                </div>
                {ch.unread > 0 && <span className="ch-unread-badge">{ch.unread}</span>}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* 3. Main Channel Message Feed */}
      <main className="channel-main-feed">
        <header className="channel-feed-header">
          <div className="feed-title-left">
            <Hash size={18} color="var(--palette-primary)" />
            <h4>{activeChannel.name}</h4>
          </div>
          <div className="feed-title-right">
            <div className="e2ee-tag-pill">
              <Shield size={12} />
              <span>Community E2EE</span>
            </div>
          </div>
        </header>

        {/* Message Stream */}
        <div className="channel-messages-scroll">
          {commMessages.map((msg) => (
            <div key={msg.id} className="comm-message-row">
              <img src={msg.avatar} alt={msg.author} className="comm-msg-avatar" />
              <div className="comm-msg-content">
                <div className="comm-msg-meta">
                  <span className="comm-author">{msg.author}</span>
                  <span className="comm-role-badge">{msg.role}</span>
                  <span className="comm-time">{msg.time}</span>
                </div>
                <p className="comm-text">{msg.text}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Channel Input Field */}
        <form className="channel-input-dock" onSubmit={handleSend}>
          <input
            type="text"
            className="channel-text-input"
            placeholder={`Message #${activeChannel.name}...`}
            value={commMsg}
            onChange={(e) => setCommMsg(e.target.value)}
          />
          <button type="submit" className="channel-send-btn" disabled={!commMsg.trim()}>
            <Send size={15} />
          </button>
        </form>
      </main>
      </div>

      <SanctuaryBottomNav activeTab="communities" onChangeTab={onChangeTab} />
    </div>
  );
}
