import React, { useState } from 'react';
import { Phone, Video, PhoneIncoming, PhoneOutgoing, PhoneMissed, Users, Radio, Plus } from 'lucide-react';
import SanctuaryBottomNav from './SanctuaryBottomNav';
import './CallsView.css';

const MOCK_CALLS_LOG = [
  {
    id: 'call_1',
    name: 'Davies',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    type: 'incoming',
    media: 'video',
    time: 'Today, 11:20 AM',
    duration: '18m 42s',
    aura: '#FF8A75'
  },
  {
    id: 'call_2',
    name: 'Sarah Rollins',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    type: 'outgoing',
    media: 'voice',
    time: 'Yesterday, 4:15 PM',
    duration: '4m 12s',
    aura: '#7FB5A8'
  },
  {
    id: 'call_3',
    name: 'Alex - Vanguard',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    type: 'missed',
    media: 'video',
    time: 'Nov 4, 9:30 PM',
    duration: '0s',
    aura: '#FFD87A'
  },
  {
    id: 'call_4',
    name: 'Jenny Wilson',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    type: 'incoming',
    media: 'voice',
    time: 'Nov 2, 2:40 PM',
    duration: '32m 05s',
    aura: '#8B5CF6'
  }
];

export default function CallsView({ onStartCall, onJoinAudioRoom, onChangeTab }) {
  const [filter, setFilter] = useState('All');

  const filteredCalls = MOCK_CALLS_LOG.filter((c) => {
    if (filter === 'Missed') return c.type === 'missed';
    if (filter === 'Incoming') return c.type === 'incoming';
    if (filter === 'Outgoing') return c.type === 'outgoing';
    return true;
  });

  return (
    <div className="calls-view-root">
      {/* Header */}
      <div className="calls-header-row">
        <div className="calls-title-stack">
          <h2 className="calls-main-title">Encrypted Calls</h2>
          <span className="calls-sub-title">Peer-to-peer WebRTC • Zero relay recording</span>
        </div>
        <button className="start-call-pill-btn" onClick={() => onStartCall('Davies')} title="Start New Encrypted Call">
          <Plus size={16} />
          <span>New Call</span>
        </button>
      </div>

      {/* Prominent Live Audio Room Card (Screen 6) */}
      <div className="live-audio-room-card" onClick={onJoinAudioRoom}>
        <div className="room-card-header">
          <div className="live-pulse-indicator">
            <span className="live-pulse-dot"></span>
            <span className="live-pulse-label">LIVE AUDIO ROOM</span>
          </div>
          <div className="room-participant-count">
            <Users size={14} />
            <span>32.1k listening • 6 speaking</span>
          </div>
        </div>

        <h3 className="room-card-name">Peak Seekers: Sovereign Security & Design</h3>
        <p className="room-card-desc">Discussing quantum encryption, chameleon stenography and micro-interactions.</p>

        <div className="room-card-footer">
          <div className="speaker-avatar-overlap">
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100" alt="Speaker" />
            <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100" alt="Speaker" />
            <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100" alt="Speaker" />
          </div>
          <button className="join-room-active-btn" onClick={(e) => { e.stopPropagation(); onJoinAudioRoom(); }}>
            <Radio size={15} />
            <span>Join Room</span>
          </button>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="calls-filter-chips">
        {['All', 'Missed', 'Incoming', 'Outgoing', 'Audio Rooms'].map((chip) => (
          <button
            key={chip}
            className={`call-chip-btn ${filter === chip ? 'chip-active' : ''}`}
            onClick={() => setFilter(chip)}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Call History List */}
      <div className="calls-history-list">
        {filteredCalls.map((call) => (
          <div key={call.id} className="call-history-row" onClick={() => onStartCall(call.name)}>
            <div className="avatar-mood-aura" style={{ '--aura-color-1': call.aura }}>
              <img src={call.avatar} alt={call.name} className="call-avatar-img" />
            </div>

            <div className="call-info-middle">
              <span className="call-contact-name">{call.name}</span>
              <div className="call-meta-line">
                {call.type === 'missed' && <PhoneMissed size={13} color="#ef4444" />}
                {call.type === 'incoming' && <PhoneIncoming size={13} color="#10b981" />}
                {call.type === 'outgoing' && <PhoneOutgoing size={13} color="#3b82f6" />}
                <span className={`call-type-label ${call.type === 'missed' ? 'missed-label' : ''}`}>
                  {call.time} • {call.duration}
                </span>
              </div>
            </div>

            <button className="call-action-circle-btn" onClick={(e) => { e.stopPropagation(); onStartCall(call.name); }}>
              {call.media === 'video' ? <Video size={16} /> : <Phone size={16} />}
            </button>
          </div>
        ))}
      </div>

      <SanctuaryBottomNav activeTab="calls" onChangeTab={onChangeTab} />
    </div>
  );
}
