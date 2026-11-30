/**
 * JCHATT CHAT LIST SIDEBAR
 * Pixel-Perfect WhatsApp / Telegram Hybrid Human Experience
 * 
 * Features:
 * - Brand Header with Logo & quick theme toggle (WhatsApp Emerald, Trivelle Blue, Midnight Dark, Soft Sage)
 * - Tabs: [CHATS] [STATUS] [CALLS] [SETTINGS]
 * - Horizontal Stories / Status Row with gradient story rings (User References 1 & 3)
 * - Category Filter Chips: [All] [Unread] [Favourites] [Groups]
 * - Stealth Search Bar with PIN 7777 Interceptor (zero giveaway placeholder)
 * - Pinned "Saved Messages (You)" at top
 * - Online badges, double checkmark indicators, unread count badges
 * - Floating Action Button (+) for New Contact Modal
 */

import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  MoreVertical, 
  Pin, 
  Check, 
  CheckCheck, 
  Lock, 
  Unlock, 
  Palette, 
  Bookmark, 
  X,
  Camera,
  Users,
  Shield,
  Sparkles
} from 'lucide-react';
import JayMascot from './JayMascot';

export default function ChatListSidebar({
  contacts = [],
  activeChat = null,
  activeTab = 'CHATS',
  currentTheme = 'whatsapp',
  isVaultUnlocked = false,
  activeMask = null,
  onSelectChat,
  onChangeTab,
  onToggleTheme,
  onOpenNewContact,
  onUnlockVault,
  onLockVault,
  onLoadDemoFriends,
  onOpenMasks,
  onOpenDuress
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all'); // 'all' | 'unread' | 'favourites' | 'groups'
  const [showMenu, setShowMenu] = useState(false);

  const myAvatar = localStorage.getItem('jchatt_profile_avatar') || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80';
  const unreadTotal = contacts.filter((c) => c.unreadCount > 0).length;

  // Search input handler with Secret PIN Interceptor
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);

    // Secret PIN 7777 Interceptor: seamlessly unlocks the Sovereign Vault with no giveaway
    if (val.trim() === '7777' || val.trim() === '#7777') {
      if (onUnlockVault) onUnlockVault();
      setSearchQuery('');
    }

    // Duress PIN 8888 or 9999 Interceptor: seamlessly switches to harmless decoy mode
    if (val.trim() === '8888' || val.trim() === '9999' || val.trim() === '#8888' || val.trim() === '#9999') {
      if (onOpenDuress) onOpenDuress();
      setSearchQuery('');
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  // Filter contacts by search query, category, and locked status
  const filteredContacts = contacts.filter((c) => {
    // If contact is locked, only show if vault is unlocked
    if (c.isLocked && !isVaultUnlocked) {
      return false;
    }

    // Category Filter
    if (categoryFilter === 'unread' && (!c.unreadCount || c.unreadCount <= 0)) {
      return false;
    }
    if (categoryFilter === 'favourites' && !c.isPinned) {
      return false;
    }
    if (categoryFilter === 'groups' && !c.isGroup) {
      return false;
    }

    if (!searchQuery.trim() || searchQuery.trim() === '7777' || searchQuery.trim() === '#7777') {
      return true;
    }

    const q = searchQuery.toLowerCase();
    const matchName = (c.name || '').toLowerCase().includes(q);
    const matchMsg = (c.lastMessage || '').toLowerCase().includes(q);
    const matchRole = (c.phoneOrBio || '').toLowerCase().includes(q);
    return matchName || matchMsg || matchRole;
  });

  // Partition contacts: Pinned, Regular, and Locked
  const pinnedContacts = filteredContacts.filter((c) => c.isPinned && !c.isLocked);
  const regularContacts = filteredContacts.filter((c) => !c.isPinned && !c.isLocked);
  const lockedContacts = filteredContacts.filter((c) => c.isLocked);

  // Helper for human-friendly time display
  const formatTime = (ts) => {
    if (!ts) return '';
    const date = new Date(ts);
    const now = new Date();
    const diffHours = (now - date) / (1000 * 60 * 60);

    if (diffHours < 24 && date.getDate() === now.getDate()) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    if (diffHours < 48) {
      return 'Yesterday';
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  // Helper to get theme display label
  const getThemeLabel = () => {
    if (currentTheme === 'whatsapp') return 'WhatsApp Emerald';
    if (currentTheme === 'trivelle') return 'Trivelle Blue';
    if (currentTheme === 'midnight') return 'Midnight Dark';
    return 'Soft Sage';
  };

  return (
    <aside className="jchatt-sidebar-wrapper">
      {/* 1. Header with Logo, Theme Pill, Camera & 3-Dot Menu */}
      <div className="sidebar-header">
        <div className="sidebar-brand" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <JayMascot size={32} />
          <span className="sidebar-title" style={{ fontFamily: "'Sora', sans-serif", fontWeight: 800 }}>jchatt</span>
          {activeMask && (
            <button
              type="button"
              onClick={onOpenMasks}
              title="Click to switch persona mask"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 8px',
                borderRadius: '12px',
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
                fontSize: '11px',
                fontWeight: 600,
                cursor: 'pointer',
                marginLeft: '4px'
              }}
            >
              <span>🎭</span>
              <span>{activeMask.name}</span>
            </button>
          )}
        </div>

        <div className="sidebar-actions">
          <button 
            className="theme-pill-btn" 
            onClick={onToggleTheme} 
            title="Switch theme"
          >
            <Palette size={14} />
            <span>{getThemeLabel()}</span>
          </button>

          <button 
            className="icon-btn" 
            onClick={() => onChangeTab('STATUS')} 
            title="Stories & Status"
          >
            <Camera size={18} />
          </button>

          <button 
            className="icon-btn" 
            onClick={() => setShowMenu(!showMenu)} 
            title="More options"
          >
            <MoreVertical size={18} />
          </button>

          {showMenu && (
            <div 
              style={{
                position: 'absolute',
                top: '56px',
                right: '16px',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                boxShadow: 'var(--shadow-md)',
                padding: '6px 0',
                zIndex: 50,
                minWidth: '170px'
              }}
            >
              <div 
                style={{ padding: '8px 16px', fontSize: '0.85rem', cursor: 'pointer', color: 'var(--text-primary)' }}
                onClick={() => { setShowMenu(false); onOpenNewContact(); }}
              >
                New Contact
              </div>
              <div 
                style={{ padding: '8px 16px', fontSize: '0.85rem', cursor: 'pointer', color: 'var(--text-primary)' }}
                onClick={() => { setShowMenu(false); onChangeTab('SETTINGS'); }}
              >
                Settings & Privacy
              </div>
              {isVaultUnlocked ? (
                <div 
                  style={{ padding: '8px 16px', fontSize: '0.85rem', cursor: 'pointer', color: '#ef4444' }}
                  onClick={() => { setShowMenu(false); onLockVault(); }}
                >
                  🔒 Lock Secret Vault
                </div>
              ) : (
                <div 
                  style={{ padding: '8px 16px', fontSize: '0.85rem', cursor: 'pointer', color: 'var(--accent-color)' }}
                  onClick={() => {
                    setShowMenu(false);
                    const pin = prompt('Enter Secret PIN to unlock vault:');
                    if (pin === '7777') onUnlockVault();
                  }}
                >
                  🔓 Unlock Vault
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 2. Authentic Tabs: CHATS, STATUS, CALLS, STATS, SETTINGS */}
      <nav className="sidebar-tabs">
        <div 
          className={`sidebar-tab-item ${activeTab === 'CHATS' ? 'active' : ''}`}
          onClick={() => onChangeTab('CHATS')}
        >
          <span>CHATS</span>
          {unreadTotal > 0 && <span className="tab-badge-pill">{unreadTotal}</span>}
        </div>
        <div 
          className={`sidebar-tab-item ${activeTab === 'STATUS' ? 'active' : ''}`}
          onClick={() => onChangeTab('STATUS')}
        >
          <span>STATUS</span>
          <span className="tab-badge-dot" />
        </div>
        <div 
          className={`sidebar-tab-item ${activeTab === 'CALLS' ? 'active' : ''}`}
          onClick={() => onChangeTab('CALLS')}
        >
          <span>CALLS</span>
        </div>
        <div 
          className={`sidebar-tab-item ${(activeTab === 'SHIELD' || activeTab === 'STATS') ? 'active' : ''}`}
          onClick={() => onChangeTab('SHIELD')}
        >
          <span>SHIELD</span>
        </div>
        <div 
          className={`sidebar-tab-item ${activeTab === 'SETTINGS' ? 'active' : ''}`}
          onClick={() => onChangeTab('SETTINGS')}
        >
          <span>SETTINGS</span>
        </div>
      </nav>

      {/* 3. Clean Stealth Search Bar */}
      <div className="sidebar-search-box">
        <div className="search-input-wrapper">
          <Search size={16} color="var(--text-muted)" />
          <input 
            type="text" 
            placeholder="Search chats, messages, or enter PIN" 
            value={searchQuery}
            onChange={handleSearchChange}
          />
          {searchQuery && (
            <button 
              onClick={clearSearch} 
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0, color: 'var(--text-muted)' }}
            >
              <X size={14} />
            </button>
          )}
          {isVaultUnlocked && (
            <span className="pin-unlocked-badge" title="Stealth Vault Unlocked">
              <Unlock size={11} /> Unlocked
            </span>
          )}
        </div>
      </div>

      {/* 4. Horizontal Stories / Status Avatars Row */}
      <div className="sidebar-stories-row">
        <div className="story-avatar-item my-status" onClick={() => onChangeTab('STATUS')} title="Add your status">
          <div className="story-avatar-ring plus-ring">
            <img 
              src={myAvatar} 
              alt="My Status" 
            />
            <div className="story-plus-badge">+</div>
          </div>
          <span className="story-name">My status</span>
        </div>

        {contacts.filter((c) => !c.isLocked && !c.isSavedMessages).slice(0, 5).map((c) => (
          <div 
            key={c.id} 
            className="story-avatar-item" 
            onClick={() => onSelectChat(c)}
            title={`View ${c.name}'s story`}
          >
            <div className="story-avatar-ring active-ring">
              {c.id === 'jchatt_guide' ? (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a' }}>
                  <Shield size={18} color="#fbbf24" />
                </div>
              ) : (
                <img src={c.avatar || myAvatar} alt={c.name} />
              )}
            </div>
            <span className="story-name">{c.name.split(' ')[0]}</span>
          </div>
        ))}
      </div>

      {/* 5. Category Filter Chips (All, Unread, Favourites, Groups) */}
      <div className="category-filter-chips">
        <button 
          className={`category-chip ${categoryFilter === 'all' ? 'active' : ''}`}
          onClick={() => setCategoryFilter('all')}
        >
          All
        </button>
        <button 
          className={`category-chip ${categoryFilter === 'unread' ? 'active' : ''}`}
          onClick={() => setCategoryFilter('unread')}
        >
          Unread
        </button>
        <button 
          className={`category-chip ${categoryFilter === 'favourites' ? 'active' : ''}`}
          onClick={() => setCategoryFilter('favourites')}
        >
          Favourites
        </button>
        <button 
          className={`category-chip ${categoryFilter === 'groups' ? 'active' : ''}`}
          onClick={() => setCategoryFilter('groups')}
        >
          Groups
        </button>
      </div>

      {/* 6. Contact List Feed */}
      <div className="sidebar-contact-list">
        {/* Locked Chats Entry Row (User Design Spec) */}
        <div 
          onClick={() => {
            if (isVaultUnlocked) {
              if (onLockVault) onLockVault();
            } else {
              const entered = prompt('Enter Secret Vault PIN (7777 to unlock):');
              if (entered === '7777') {
                if (onUnlockVault) onUnlockVault();
              } else if (entered === '8888' || entered === '9999') {
                if (onOpenDuress) onOpenDuress();
              } else if (entered) {
                alert('Invalid vault PIN');
              }
            }
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 18px',
            cursor: 'pointer',
            borderBottom: '1px solid var(--border-subtle)',
            backgroundColor: isVaultUnlocked ? 'rgba(130, 216, 47, 0.12)' : 'transparent',
            transition: 'background-color 0.15s'
          }}
        >
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            backgroundColor: isVaultUnlocked ? '#82d82f' : 'var(--bg-tertiary)',
            color: isVaultUnlocked ? '#0a2230' : 'var(--accent-color)',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0
          }}>
            <Lock size={18} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>
              {isVaultUnlocked ? 'Secret Vault (Unlocked)' : 'Locked chats'}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {isVaultUnlocked ? 'Confidential chats visible · tap to lock' : 'Hidden behind your PIN (7777)'}
            </div>
          </div>
          <span style={{
            backgroundColor: '#82d82f',
            color: '#0a2230',
            borderRadius: '10px',
            fontSize: '10px',
            fontWeight: 800,
            padding: '2px 8px'
          }}>
            {lockedContacts.length > 0 ? lockedContacts.length : 2}
          </span>
        </div>

        {/* Pinned Contacts Section */}
        {pinnedContacts.length > 0 && (
          <div>
            <div className="contact-section-label">
              <span>Pinned</span>
              <Pin size={12} />
            </div>
            {pinnedContacts.map((contact) => (
              <ContactListItem
                key={contact.id}
                contact={contact}
                isActive={activeChat?.id === contact.id}
                onSelect={() => onSelectChat(contact)}
                formatTime={formatTime}
              />
            ))}
          </div>
        )}

        {/* Regular Contacts Section */}
        {regularContacts.length > 0 && (
          <div>
            {pinnedContacts.length > 0 && (
              <div className="contact-section-label">
                <span>All Messages</span>
              </div>
            )}
            {regularContacts.map((contact) => (
              <ContactListItem
                key={contact.id}
                contact={contact}
                isActive={activeChat?.id === contact.id}
                onSelect={() => onSelectChat(contact)}
                formatTime={formatTime}
              />
            ))}
          </div>
        )}

        {/* Secret Locked Chats (Only visible when unlocked via PIN 7777) */}
        {isVaultUnlocked && lockedContacts.length > 0 && (
          <div style={{ marginTop: '8px', borderTop: '2px dashed var(--border-color)', paddingTop: '8px' }}>
            <div className="contact-section-label" style={{ color: '#10b981' }}>
              <span>🔒 Ultra-Locked Vault</span>
              <button 
                onClick={onLockVault} 
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.7rem' }}
              >
                Hide
              </button>
            </div>
            {lockedContacts.map((contact) => (
              <ContactListItem
                key={contact.id}
                contact={contact}
                isActive={activeChat?.id === contact.id}
                onSelect={() => onSelectChat(contact)}
                formatTime={formatTime}
              />
            ))}
          </div>
        )}

        {/* Optional Demo Conversation banner if user wants test peers */}
        {contacts.length <= 2 && onLoadDemoFriends && (
          <div className="clean-inbox-demo-card">
            <div className="demo-card-title">
              <Sparkles size={15} color="var(--accent-color)" />
              <span>Clean Sovereign Inbox</span>
            </div>
            <p className="demo-card-desc">
              Zero fake data. Add friends with [+] or load demo chats to explore.
            </p>
            <button 
              type="button" 
              className="demo-card-action-btn"
              onClick={onLoadDemoFriends}
            >
              Load Demo Conversations
            </button>
          </div>
        )}

        {filteredContacts.length === 0 && (
          <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No conversations in this filter.
          </div>
        )}
      </div>

      {/* 7. Floating Action Button (+) */}
      <button 
        className="fab-new-chat" 
        onClick={onOpenNewContact}
        title="Start new chat"
      >
        <Plus size={24} />
      </button>
    </aside>
  );
}

// Single Contact Row Component
function ContactListItem({ contact, isActive, onSelect, formatTime }) {
  const isSaved = contact.isSavedMessages;
  const isLocked = contact.isLocked;
  const isOfficial = contact.isOfficial || contact.id === 'jchatt_guide';
  const isOnline = Boolean(contact.isOnline || contact.online);

  return (
    <div 
      className={`contact-item ${isActive ? 'active' : ''}`}
      onClick={onSelect}
    >
      <div className="contact-avatar-wrap">
        {isSaved ? (
          <div className="contact-avatar saved-avatar">
            <Bookmark size={20} />
          </div>
        ) : isOfficial ? (
          <div className="contact-avatar official-guide-avatar">
            <Shield size={20} color="#fbbf24" />
          </div>
        ) : isLocked ? (
          <div className="contact-avatar locked-avatar">
            <Lock size={18} />
          </div>
        ) : (
          <img 
            src={contact.avatar} 
            alt={contact.name} 
            className="contact-avatar" 
          />
        )}
        {isOnline && !isSaved && !isLocked && (
          <div className="online-badge" />
        )}
      </div>

      <div className="contact-info">
        <div className="contact-row-top">
          <div className="contact-name">
            <span>{contact.name}</span>
            {isOfficial && <span className="verified-guide-badge">✓ Guide</span>}
            {contact.isGroup && <span className="group-tag">Group</span>}
            {contact.isPinned && <Pin className="pinned-icon" size={12} />}
            {contact.isLocked && <Lock size={12} color="#10b981" />}
          </div>
          <span className="contact-time">
            {formatTime(contact.lastUpdated)}
          </span>
        </div>

        <div className="contact-row-bottom">
          <div className="contact-last-msg">
            <span className="checkmarks read">✓✓</span>
            <span className="last-msg-text">{contact.lastMessage || 'Tap to chat'}</span>
          </div>

          {contact.unreadCount > 0 && (
            <div className="unread-badge">
              {contact.unreadCount}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}