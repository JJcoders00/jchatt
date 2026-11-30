import React from 'react';
import { MessageSquare, Radio, Phone, Users, User } from 'lucide-react';
import './SanctuaryBottomNav.css';

export default function SanctuaryBottomNav({ activeTab = 'chats', onChangeTab }) {
  const tabs = [
    { id: 'chats', label: 'Chats', icon: MessageSquare, badge: 3 },
    { id: 'stories', label: 'Stories', icon: Radio, dot: true },
    { id: 'calls', label: 'Calls', icon: Phone, badge: 1 },
    { id: 'communities', label: 'Communities', icon: Users },
    { id: 'me', label: 'Me', icon: User }
  ];

  return (
    <nav className="sanctuary-bottom-nav" role="navigation" aria-label="Main Navigation">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            className={`bottom-tab-btn ${isActive ? 'tab-btn-active' : ''}`}
            onClick={() => onChangeTab && onChangeTab(tab.id)}
            aria-label={tab.label}
            title={tab.label}
          >
            <div className="tab-icon-wrapper">
              <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
              {tab.badge && <span className="tab-badge-count">{tab.badge}</span>}
              {tab.dot && <span className="tab-badge-dot"></span>}
            </div>
            <span className="tab-label-text">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
