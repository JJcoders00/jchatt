import React, { useState, useEffect } from 'react';
import {
  Shield,
  Lock,
  Unlock,
  Plus,
  Search,
  User,
  Key,
  Flame,
  Calculator,
  EyeOff,
  Video,
  Phone,
  Clock,
  CheckCheck,
  Check,
  MoreVertical,
  Activity,
  MessageCircle,
  Bell,
  Sparkles,
  Settings,
  X,
  Share2,
  Copy,
  LogOut,
  KeyRound,
  FileText,
  CloudSun,
  MessageSquare,
  Users,
  Battery
} from 'lucide-react';
import { sovereignDB } from '../../utils/sovereignDatabase';
import { ultraVault, DECOY_CHATS } from '../../utils/ultraVault';
import { sovereignAuth } from '../../utils/sovereignAuth';
import {
  CHAMELEON_PROFILES,
  createChameleonNotification,
  APP_IDENTITIES,
  setAppMetamorphosis
} from '../../utils/privacyEngine';
import AddContactModal from './AddContactModal';
import SanctuaryBottomNav from './SanctuaryBottomNav';
import './SanctuarySidebar.css';

// Predefined Status / Stories matching user mockups
export const DUMMY_STORIES = [
  {
    id: 'story_1',
    author: 'Awogbemi Daniel',
    time: '2m ago',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    text: 'Who else feels like a wizard when designing? I mean, the process is exhilarating.\n\nDesigning is fun though, I enjoy the process.',
    bgGradient: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #7c3aed 100%)'
  },
  {
    id: 'story_2',
    author: 'Sarah Rollins',
    time: '15m ago',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    text: 'Chasing sunsets and mountain tops 🌄',
    photoUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
    bgGradient: 'linear-gradient(135deg, #831843 0%, #db2777 50%, #7c3aed 100%)'
  },
  {
    id: 'story_3',
    author: 'Davies',
    time: '1h ago',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    text: 'Spider-Man No Way Home 4K IMAX Screening tonight 🍿',
    photoUrl: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?w=800&auto=format&fit=crop&q=80',
    bgGradient: 'linear-gradient(135deg, #7f1d1d 0%, #b91c1c 50%, #4338ca 100%)'
  },
  {
    id: 'story_4',
    author: 'Peak Seekers',
    time: '3h ago',
    avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150&auto=format&fit=crop&q=80',
    text: 'Weekend group hike meetup at Eagle Crest! 🧗 RSVP in chat.',
    bgGradient: 'linear-gradient(135deg, #065f46 0%, #059669 50%, #3b82f6 100%)'
  }
];

export const DUMMY_CALLS = [
  {
    id: 'call_1',
    name: 'Davies',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    type: 'video',
    direction: 'incoming',
    time: 'Today, 9:30 AM',
    duration: '14m 20s'
  },
  {
    id: 'call_2',
    name: 'Sarah Rollins',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    type: 'voice',
    direction: 'outgoing',
    time: 'Yesterday, 4:15 PM',
    duration: '3m 45s'
  },
  {
    id: 'call_3',
    name: 'Jenny Wilson',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    type: 'video',
    direction: 'missed',
    time: 'Yesterday, 11:20 AM',
    duration: 'Missed'
  }
];

export default function SanctuarySidebar({
  currentUser,
  activeChat,
  setActiveChat,
  onOpenUltraModal,
  onToggleDisguise,
  onToggleNotesDisguise,
  onToggleCamo,
  onOpenStory,
  onOpenRoomCall,
  vaultState,
  userSettings,
  setUserSettings,
  activeMainTab = 'chats',
  setActiveMainTab
}) {
  const [chats, setChats] = useState([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('CHATS'); // 'CHATS' | 'STATUS' | 'CALLS' | 'TRACKER'
  const [filterChip, setFilterChip] = useState('All'); // 'All' | 'Unread' | 'Favorites' | 'Groups' | 'Communities' | 'Archived'
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [keyCopied, setKeyCopied] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [chameleonMode, setChameleonMode] = useState(
    localStorage.getItem('jchatt_chameleon_mode') || 'time'
  );
  const [activeAppIdentity, setActiveAppIdentity] = useState(
    localStorage.getItem('jchatt_active_identity') || 'jchatt'
  );
  const [bloomActive, setBloomActive] = useState(false);

  // Load conversations from local encrypted DB
  const loadChats = async () => {
    const list = await sovereignDB.getChats();
    setChats(list);
    const davies = list.find((c) => c.id === 'chat_davies') || list[0];
    if (!activeChat || !list.some((c) => c.id === activeChat.id)) {
      if (davies) setActiveChat(davies);
    }
  };

  useEffect(() => {
    loadChats();

    const unsubscribe = sovereignDB.subscribe((event) => {
      if (event === 'chats_updated' || event === 'initialized' || event === 'vault_unlocked') {
        loadChats();
      }
    });

    return () => unsubscribe();
  }, [currentUser?.uid]);

  const handleCopyMyKey = () => {
    if (currentUser?.publicIdentityKey) {
      navigator.clipboard.writeText(currentUser.publicIdentityKey);
      setKeyCopied(true);
      setTimeout(() => setKeyCopied(false), 2000);
    }
  };

  const handleSignOut = async () => {
    await sovereignAuth.signOut();
    window.location.reload();
  };

  // INVISIBLE LOCKED CHATS: Intercept secret codes in the search box ('7777', '#7777', '1234')
  const handleSearchChange = async (e) => {
    const val = e.target.value;
    setSearch(val);

    // Call sovereignDB.search to check secret PIN ('7777', '#7777', etc.)
    const searchRes = await sovereignDB.search(val);
    if (searchRes.isSecretPin && searchRes.unlocked) {
      setSearch(''); // clear search input immediately
      setBloomActive(true); // trigger phosphor bloom visual pulse
      setTimeout(() => setBloomActive(false), 1400);
      loadChats();
    }
  };

  const handleSelectAppIdentity = (id) => {
    setActiveAppIdentity(id);
    setAppMetamorphosis(id);
    if (id === 'calculator' && onToggleDisguise) {
      setShowSettingsModal(false);
      onToggleDisguise();
    } else if (id === 'notes' && onToggleNotesDisguise) {
      setShowSettingsModal(false);
      onToggleNotesDisguise();
    }
  };

  const handleSelectChameleonMode = (mode) => {
    setChameleonMode(mode);
    localStorage.setItem('jchatt_chameleon_mode', mode);
  };

  // Filter conversations
  const displayedChats = (vaultState?.isDecoyActive ? DECOY_CHATS : chats).filter((chat) => {
    if (vaultState?.isDecoyActive) return true;
    // INVISIBLE: Hide Ultra Locked chats when vault is not unlocked
    if (!vaultState?.isUnlocked && (ultraVault.isChatLocked(chat.id) || chat.isUltraLocked)) {
      return false;
    }
    // Filter chips
    if (filterChip === 'Unread' && (!chat.unreadCount || chat.unreadCount === 0)) return false;
    if (filterChip === 'Groups' && !chat.isGroup) return false;
    if (filterChip === 'Favorites' && chat.id !== 'chat_davies') return false;
    if (filterChip === 'Communities' && !chat.isGroup) return false;
    if (filterChip === 'Archived' && !chat.isArchived) return false;

    if (search.trim()) {
      return (
        chat.name.toLowerCase().includes(search.toLowerCase()) ||
        (chat.lastMessage && chat.lastMessage.toLowerCase().includes(search.toLowerCase()))
      );
    }
    return true;
  });

  const previewNotification = createChameleonNotification(chameleonMode);

  return (
    <aside className="sanctuary-sidebar">
      {/* Add Contact Modal */}
      <AddContactModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onContactAdded={(contact) => {
          setActiveChat(contact);
        }}
      />

      {/* Settings & Privacy Controls Modal */}
      {showSettingsModal && (
        <div className="sidebar-modal-backdrop" onClick={() => setShowSettingsModal(false)}>
          <div className="sidebar-modal-card scrollable-y" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <div className="modal-title-lockup">
                <Settings size={20} color="#6366f1" />
                <h3>Sovereign Sanctuary Settings</h3>
              </div>
              <button className="modal-close-btn" onClick={() => setShowSettingsModal(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="modal-body-content">
              {/* Profile Card */}
              <div className="profile-identity-card">
                <div className="profile-avatar-circle">
                  <span>{currentUser?.displayName?.[0]?.toUpperCase() || 'A'}</span>
                </div>
                <div className="profile-info-text">
                  <h4>{currentUser?.displayName || 'Annette'}</h4>
                  <span className="profile-sovereign-tag">Sovereign Citizen • E2EE Enclave</span>
                </div>
              </div>

              {/* Dynamic App Metamorphosis */}
              <div className="setting-section-group">
                <span className="section-group-label">Dynamic App Metamorphosis</span>
                <p className="section-group-desc">
                  Mutates window title, favicon, and screen to fool forensic and physical inspection.
                </p>
                <div className="metamorphosis-grid">
                  {Object.values(APP_IDENTITIES).map((identity) => (
                    <button
                      key={identity.id}
                      className={`identity-select-btn ${activeAppIdentity === identity.id ? 'identity-active' : ''}`}
                      onClick={() => handleSelectAppIdentity(identity.id)}
                    >
                      <span className="identity-btn-name">{identity.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Chameleon Notifications */}
              <div className="setting-section-group">
                <span className="section-group-label">Chameleon Stenographic Notifications</span>
                <p className="section-group-desc">
                  Disguises lock-screen push notifications as benign system or logistics events.
                </p>
                <div className="chameleon-options-list">
                  {Object.values(CHAMELEON_PROFILES).map((prof) => (
                    <label key={prof.id} className="chameleon-radio-row">
                      <input
                        type="radio"
                        name="chameleonMode"
                        value={prof.id}
                        checked={chameleonMode === prof.id}
                        onChange={() => handleSelectChameleonMode(prof.id)}
                      />
                      <span className="chameleon-radio-label">
                        <span className="prof-icon">{prof.icon}</span>
                        <span>{prof.name}</span>
                      </span>
                    </label>
                  ))}
                </div>

                {/* Live Lock-Screen Preview */}
                {previewNotification && (
                  <div className="chameleon-preview-box">
                    <span className="preview-tag">Lock-Screen Preview</span>
                    <div className="preview-notification-card">
                      <span className="preview-notif-title">{previewNotification.title}</span>
                      <span className="preview-notif-body">{previewNotification.body}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Scrambled PIN Pad Trigger */}
              <div className="setting-action-block">
                <span className="block-label">Anti-Shoulder-Surfing Keypad</span>
                <button
                  className="action-btn pin-keypad-action"
                  onClick={() => {
                    setShowSettingsModal(false);
                    onOpenUltraModal();
                  }}
                >
                  <KeyRound size={16} />
                  <span>Open Scrambled PIN Enclave</span>
                </button>
              </div>

              {/* Public Key Display */}
              <div className="setting-action-block">
                <span className="block-label">Your Sovereign Identity Key</span>
                <div className="key-display-pill" onClick={handleCopyMyKey}>
                  <code>
                    {currentUser?.publicIdentityKey
                      ? currentUser.publicIdentityKey.slice(0, 30) + '...'
                      : 'SOV-LOCAL-ED25519-AES'}
                  </code>
                  <button className="copy-btn-inner">{keyCopied ? 'Copied ✓' : 'Copy'}</button>
                </div>
              </div>

              {/* Observation Shield Toggle */}
              <div className="setting-toggle-row">
                <div className="toggle-info">
                  <span className="toggle-title">Observation Shield</span>
                  <span className="toggle-desc">Instant 40px backdrop blur when window loses focus</span>
                </div>
                <input
                  type="checkbox"
                  className="switch-checkbox"
                  checked={userSettings?.observationShield}
                  onChange={(e) =>
                    setUserSettings((prev) => ({ ...prev, observationShield: e.target.checked }))
                  }
                />
              </div>

              {/* Emergency Camouflage & Sign Out */}
              <div className="settings-footer-actions">
                <button
                  className="action-btn camo-action"
                  onClick={() => {
                    setShowSettingsModal(false);
                    onToggleCamo && onToggleCamo();
                  }}
                >
                  <EyeOff size={16} />
                  <span>Trigger Camouflage Screen (Esc)</span>
                </button>

                <button className="action-btn logout-action" onClick={handleSignOut}>
                  <LogOut size={16} />
                  <span>Clear Volatile Session & Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOP CURVED ROYAL GRADIENT HEADER (Reference Image 3) */}
      <header className="sanctuary-top-curved-header">
        <div className="header-top-row">
          <div className="brand-logo-group">
            <h1 className="brand-app-title">Jchatt</h1>
            <div className="brand-verified-pill" title="End-to-End Encrypted Sovereign Sanctuary">
              <Shield size={13} color="#ffffff" />
            </div>
          </div>

          <div className="header-action-icons">
            <button
              className="header-icon-btn"
              onClick={onToggleDisguise}
              title="Calculator Disguise (or code 314159=)"
            >
              <Calculator size={18} color="#ffffff" />
            </button>

            <button
              className="header-icon-btn"
              onClick={onToggleNotesDisguise}
              title="Personal Notes Disguise"
            >
              <FileText size={18} color="#ffffff" />
            </button>

            <button
              className="header-icon-btn"
              onClick={onToggleCamo}
              title="Instant Camouflage Mode (Esc)"
            >
              <EyeOff size={18} color="#ffffff" />
            </button>

            <button
              className="header-icon-btn"
              onClick={() => setShowSettingsModal(true)}
              title="Settings & Privacy Enclave"
            >
              <MoreVertical size={18} color="#ffffff" />
            </button>
          </div>
        </div>

        {/* Tab Navigation (CHATS, STATUS, CALLS, TRACKER) */}
        <nav className="header-tab-bar">
          <button
            className={`header-tab-btn ${activeTab === 'CHATS' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('CHATS')}
          >
            <span>CHATS</span>
            {chats.some((c) => c.unreadCount > 0) && (
              <span className="tab-badge-bubble">
                {chats.reduce((acc, c) => acc + (c.unreadCount || 0), 0)}
              </span>
            )}
          </button>

          <button
            className={`header-tab-btn ${activeTab === 'STATUS' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('STATUS')}
          >
            <span>STATUS</span>
            <span className="tab-indicator-dot"></span>
          </button>

          <button
            className={`header-tab-btn ${activeTab === 'CALLS' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('CALLS')}
          >
            <span>CALLS</span>
            <span className="tab-badge-bubble">1</span>
          </button>

          <button
            className={`header-tab-btn ${activeTab === 'TRACKER' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('TRACKER')}
          >
            <span>STATS</span>
          </button>
        </nav>
      </header>

      {/* TAB CONTENT: CHATS */}
      {activeTab === 'CHATS' && (
        <div className="tab-content-container scrollable-y">
          {/* Status Stories Carousel (Row of circles with gradient rings) */}
          <div className="stories-carousel-strip">
            <div className="story-circle-item my-status-item">
              <div className="story-ring my-ring">
                <div className="story-my-avatar">
                  <span>+</span>
                </div>
              </div>
              <span className="story-username">My status</span>
            </div>

            {DUMMY_STORIES.map((story) => (
              <div
                key={story.id}
                className="story-circle-item"
                onClick={() => onOpenStory && onOpenStory(story)}
              >
                <div className="story-ring">
                  <img src={story.avatar} alt={story.author} className="story-thumb-img" />
                </div>
                <span className="story-username">{story.author.split(' ')[0]}</span>
              </div>
            ))}
          </div>

          {/* INVISIBLE LOCKED CHATS: Clean Search Bar is the Secret Lock! */}
          <div className="search-bar-wrap">
            <div className={`search-input-box ${bloomActive ? 'phosphor-bloom-active' : ''}`}>
              <Search size={16} color={bloomActive ? '#8b5cf6' : '#94a3b8'} />
              <input
                type="text"
                className="search-input-field"
                placeholder="Search chats or messages..."
                value={search}
                onChange={handleSearchChange}
                spellCheck="false"
                autoComplete="off"
              />
              {search && (
                <button className="clear-search-btn" onClick={() => setSearch('')}>
                  <X size={14} color="#94a3b8" />
                </button>
              )}
            </div>
          </div>

          {/* Filter Chips (Screen 3: All, Unread, Favorites, Groups, Communities, Archived) */}
          <div className="sidebar-filter-chips-row">
            {['All', 'Unread', 'Favorites', 'Groups', 'Communities', 'Archived'].map((chip) => (
              <button
                key={chip}
                className={`filter-chip-pill ${filterChip === chip ? 'chip-active' : ''}`}
                onClick={() => setFilterChip(chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Subtle Enclave Active Indicator (Only visible after secret code #1234/#7777 is entered) */}
          {vaultState?.isUnlocked && (
            <div className="vault-active-chip-bar">
              <div className="chip-left">
                <Unlock size={13} color="#10b981" />
                <span>
                  Sovereign Enclave Active ({vaultState.cloakRemainingSeconds || 45}s)
                </span>
              </div>
              <button
                className="chip-cloak-btn"
                onClick={() => ultraVault.lock()}
                title="Relock Enclave"
              >
                Cloak
              </button>
            </div>
          )}

          {/* Chat Conversations List */}
          <div className="chat-conversations-list">
            {displayedChats.map((chat) => {
              const isSelected = activeChat?.id === chat.id;
              const auraColor = chat.id === 'chat_davies' ? '#FF8A75' : chat.id === 'chat_peak_seekers' ? '#FFD87A' : '#7FB5A8';
              return (
                <div
                  key={chat.id}
                  className={`chat-item-card ${isSelected ? 'chat-card-active' : ''}`}
                  style={{
                    backgroundColor: isSelected ? 'var(--palette-hover)' : 'rgba(127, 181, 168, 0.03)'
                  }}
                  onClick={() => setActiveChat(chat)}
                >
                  <div className="chat-avatar-wrapper">
                    <div className="avatar-mood-aura" style={{ '--aura-color-1': auraColor }}>
                      {chat.avatar?.startsWith('http') ? (
                        <img src={chat.avatar} alt={chat.name} className="chat-avatar-img" />
                      ) : (
                        <div className="chat-avatar-fallback">
                          <span>{chat.avatar || chat.name[0]}</span>
                        </div>
                      )}
                    </div>
                    {chat.lastSeen?.toLowerCase().includes('online') ||
                    chat.lastSeen?.toLowerCase().includes('active') ? (
                      <span className="online-status-dot"></span>
                    ) : null}
                  </div>

                  <div className="chat-item-content">
                    <div className="chat-name-row">
                      <div className="chat-name-streak-wrap">
                        <h4 className="chat-contact-name">{chat.name}</h4>
                        {chat.id === 'chat_davies' && (
                          <span className="streak-badge-pill" title="100-Day Chat Streak!">
                            <span className="streak-flame-icon">🔥</span> 100
                          </span>
                        )}
                        {chat.id === 'chat_peak_seekers' && (
                          <span className="streak-badge-pill" title="65-Day Room Streak!">
                            <span className="streak-flame-icon">🔥</span> 65
                          </span>
                        )}
                      </div>
                      <span className="chat-timestamp-badge">
                        {chat.lastUpdated
                          ? new Date(chat.lastUpdated).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                          : '9:41 AM'}
                      </span>
                    </div>

                    <div className="chat-preview-row">
                      <p className="chat-last-message-snippet">
                        {chat.isUltraLocked && <Lock size={12} className="inline-lock-icon" />}
                        {chat.lastMessage || 'End-to-end encrypted session'}
                      </p>
                      {chat.unreadCount > 0 && (
                        <span className="unread-counter-pill">{chat.unreadCount}</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* FAB Button */}
          <button
            className="fab-add-btn"
            onClick={() => setShowAddModal(true)}
            title="Start New Sovereign Chat"
          >
            <Plus size={24} color="#ffffff" />
          </button>

          {/* Bottom 5-Tab Bar (Screen 3: Chats, Stories, Calls, Communities, Me) */}
          <nav className="sanctuary-bottom-5tab-bar">
            <button
              className={`bottom-tab-btn ${activeMainTab === 'chats' ? 'tab-active' : ''}`}
              onClick={() => setActiveMainTab && setActiveMainTab('chats')}
            >
              <MessageSquare size={18} />
              <span>Chats</span>
            </button>
            <button
              className={`bottom-tab-btn ${activeMainTab === 'stories' ? 'tab-active' : ''}`}
              onClick={() => setActiveMainTab && setActiveMainTab('stories')}
            >
              <Sparkles size={18} />
              <span>Stories</span>
            </button>
            <button
              className={`bottom-tab-btn ${activeMainTab === 'calls' ? 'tab-active' : ''}`}
              onClick={() => setActiveMainTab && setActiveMainTab('calls')}
            >
              <Phone size={18} />
              <span>Calls</span>
            </button>
            <button
              className={`bottom-tab-btn ${activeMainTab === 'communities' ? 'tab-active' : ''}`}
              onClick={() => setActiveMainTab && setActiveMainTab('communities')}
            >
              <Users size={18} />
              <span>Communities</span>
            </button>
            <button
              className={`bottom-tab-btn ${activeMainTab === 'me' ? 'tab-active' : ''}`}
              onClick={() => setActiveMainTab && setActiveMainTab('me')}
            >
              <User size={18} />
              <span>Me</span>
            </button>
          </nav>
        </div>
      )}

      {/* TAB CONTENT: STATUS */}
      {activeTab === 'STATUS' && (
        <div className="tab-content-container scrollable-y p-3">
          <div className="status-section-block">
            {/* My Status Card */}
            <div className="status-item-card my-status-card">
              <div className="status-avatar-wrap my-avatar-wrap">
                <span className="plus-my-status">+</span>
              </div>
              <div className="status-info-text">
                <h4 className="status-owner-name">My status</h4>
                <p className="status-subtext">Tap to add status update</p>
              </div>
            </div>

            <div className="status-heading-row">
              <span>RECENT UPDATES</span>
            </div>

            {/* Friends Status Cards */}
            {DUMMY_STORIES.map((story) => (
              <div
                key={story.id}
                className="status-item-card"
                onClick={() => onOpenStory && onOpenStory(story)}
              >
                <div className="status-avatar-wrap ring-gradient">
                  <img src={story.avatar} alt={story.author} className="status-avatar-img" />
                </div>
                <div className="status-info-text">
                  <h4 className="status-owner-name">{story.author}</h4>
                  <p className="status-subtext">{story.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: CALLS */}
      {activeTab === 'CALLS' && (
        <div className="tab-content-container scrollable-y p-3">
          <div className="room-call-banner" onClick={onOpenRoomCall}>
            <div className="room-call-left">
              <div className="room-call-icon-wrap">
                <Video size={20} color="#ffffff" />
              </div>
              <div className="room-call-text">
                <h4 className="room-banner-title">Peak Seekers Live Room</h4>
                <p className="room-banner-desc">6 People Active • Tap to join video call</p>
              </div>
            </div>
            <button className="room-join-btn">Join</button>
          </div>

          <div className="status-heading-row mt-4">
            <span>RECENT CALLS</span>
          </div>

          <div className="calls-list-wrap">
            {DUMMY_CALLS.map((call) => (
              <div key={call.id} className="call-log-card">
                <img src={call.avatar} alt={call.name} className="call-avatar-img" />
                <div className="call-log-info">
                  <h4 className="call-contact-name">{call.name}</h4>
                  <p className="call-log-meta">
                    {call.direction === 'incoming' && (
                      <span className="call-type-incoming">↙ Incoming • {call.duration}</span>
                    )}
                    {call.direction === 'outgoing' && (
                      <span className="call-type-outgoing">↗ Outgoing • {call.duration}</span>
                    )}
                    {call.direction === 'missed' && (
                      <span className="call-type-missed">✕ Missed</span>
                    )}
                  </p>
                </div>
                <button
                  className="call-action-btn"
                  onClick={() => onOpenRoomCall && onOpenRoomCall()}
                >
                  {call.type === 'video' ? (
                    <Video size={18} color="#6366f1" />
                  ) : (
                    <Phone size={18} color="#6366f1" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: TRACKER / STATS (Reference Image 2) */}
      {activeTab === 'TRACKER' && (
        <div className="tab-content-container scrollable-y p-4">
          <div className="tracker-top-greeting">
            <div className="greeting-text-block">
              <h3>Hi, Annette!</h3>
              <p>You have 2 unread messages</p>
            </div>
            <div className="notification-toggle-pill">
              <input
                type="checkbox"
                id="notifToggle"
                checked={notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
              />
              <label htmlFor="notifToggle" className="toggle-switch-label"></label>
            </div>
          </div>

          {/* Today's Statistics Card */}
          <div className="tracker-stat-card">
            <h4 className="stat-card-title">Today's statistic</h4>
            <div className="stat-row">
              <div className="stat-item">
                <Clock size={16} color="#6366f1" />
                <span className="stat-label">Time spent</span>
                <span className="stat-value">00:12</span>
              </div>
              <div className="stat-item">
                <CheckCheck size={16} color="#10b981" />
                <span className="stat-label">Messages sent</span>
                <span className="stat-value">24</span>
              </div>
            </div>
          </div>

          {/* Security & Cryptography Health */}
          <div className="tracker-security-card">
            <div className="sec-header">
              <Shield size={18} color="#6366f1" />
              <h4>Zero-Knowledge Health</h4>
            </div>
            <div className="sec-item-row">
              <span>Client Encryption</span>
              <strong>AES-256-GCM</strong>
            </div>
            <div className="sec-item-row">
              <span>Metadata Leaked</span>
              <strong className="text-emerald">0.00%</strong>
            </div>
            <div className="sec-item-row">
              <span>Active Disguise Mode</span>
              <strong style={{ textTransform: 'capitalize' }}>{activeAppIdentity}</strong>
            </div>
          </div>

          {/* Connected Sovereign Channels */}
          <div className="connected-apps-dock">
            <span className="apps-dock-title">Supported Sovereign Relays</span>
            <div className="apps-icons-row">
              <span className="app-dock-icon whatsapp-color" title="WhatsApp Bridge">💬</span>
              <span className="app-dock-icon telegram-color" title="Telegram Protocol">✈️</span>
              <span className="app-dock-icon messenger-color" title="Signal E2EE">⚡</span>
              <span className="app-dock-icon matrix-color" title="Mesh Relay">🌐</span>
            </div>
          </div>
        </div>
      )}

      {/* 5-Tab Legendary Bottom Navigation Bar (Part 4, Screen 1) */}
      <SanctuaryBottomNav activeTab={activeMainTab || 'chats'} onChangeTab={setActiveMainTab} />
    </aside>
  );
}
