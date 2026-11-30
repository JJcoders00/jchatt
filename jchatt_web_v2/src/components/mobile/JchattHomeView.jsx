import React, { useState, useMemo } from 'react';
import {
  Shield,
  Search,
  Camera,
  MoreVertical,
  Plus,
  Check,
  CheckCheck,
  Lock,
  Unlock,
  Mic,
  Clock,
  Key,
  Flame,
  MessageSquare,
  Radio,
  Phone,
  User,
  X,
  ExternalLink,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import './JchattHomeView.css';

// Default mock conversations aligned with Stitch Midnight Cipher spec
export const MOCK_CHATS = [
  {
    id: 'alex_rivera',
    name: 'Alex Rivera',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCLFCCJScU9aRedSJe_qXOhNzrjGxHXBcIpe8vAKFiOEo2yMEw2MG8aXIO2ocnEMgl9uGJdyNINaVSzcZLTscXnhnDFT3s_gk6vbZhJ7FDrepF8laiQun6ZLEgHbovNlYMAyhrNR9D9ZsggPDZ6Vtnf-ogcTs_1Q9l8jsYd1HkoV2H7C0LXw95mXCLwSnJeBuXM983kIDOe2frtonQ_YPPxL_fA7WBqcE9eZPOqxB4BqyZBFNbBeXubWRbtrjRfMIv70nSYhTwchKTO',
    role: 'Security Researcher',
    isOnline: true,
    isVerified: true,
    isPinned: true,
    lastMessage: 'Verified the cryptographic keys. Zero leaks detected...',
    timestamp: '10:17 AM',
    unreadCount: 2,
    hasAttachment: false,
    status: 'read'
  },
  {
    id: 'sarah_rollins',
    name: 'Sarah Rollins',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAVOvUYZKfUxl3gOasXTNJBQUXwoADjia9x4pufglxvLSvzgMqKLCzETznQmUI3mqxiFEIR-KKDoyUPH3wV0AfdT43xqDXMcD-bkkVZ5npBDOTXEdLTvu8doVo3kM71pUoaVBsTMgpPAUeQFsYqbBX3hdZnH4n4GEZTnTWTkhuf_d5kWy9Lv6jrRP8Zoeq67I7jSD0A0oTmWQ3e3DZKlY54cJbrNeDrXg2ljzmAK58YCDy_sdtfxToj02uLcd8t3yXUJYfvBoYeeFmL',
    role: 'Investigative Journalist',
    isOnline: true,
    isVerified: true,
    isVoiceNote: true,
    voiceDuration: '0:34',
    lastMessage: 'Sent an encrypted audio file (0:34)',
    timestamp: '9:42 AM',
    unreadCount: 0,
    status: 'read'
  },
  {
    id: 'peak_seekers',
    name: 'Peak Seekers',
    avatar: null,
    avatarIcon: 'terrain',
    tag: '#recon',
    role: 'Off-grid Expedition',
    isGroup: true,
    isOnline: true,
    lastAuthor: 'Elena',
    lastMessage: 'Ready for the off-grid route deployment?',
    timestamp: 'Yesterday',
    unreadCount: 5,
    status: 'received'
  },
  {
    id: 'elena_rostova',
    name: 'Elena Rostova',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBcuMagCQMwI6ig98OqY5hcWZTw34wpdhQn94JE6_tLjF3Fi7Jy21ATh0pd8b5qy_wL2LdYAKH_5L-vhQPU41WItKTPx0mKU-ItCsTY6KjRYmdwPltFtx9XE8J3GcOlv-pWwWrSxJ_k9xnkmNt2fI_6DYyOT7sWJeM5UW1k9qn35A3Lf7zutCDS-BTx4sDL9PNHxrIHa8TwknGXjzLQjo-u7DGhi35RZiRZ8aWuex0bU38EEQjpJieho4T6AC4weNEqs2AWotlguVrF',
    role: 'Cryptography Researcher',
    isOnline: false,
    isLockIcon: true,
    lastMessage: 'Key rotation completed successfully 🔐',
    timestamp: 'Oct 12',
    unreadCount: 0,
    status: 'sent'
  },
  {
    id: 'dr_aris_thorne',
    name: 'Dr. Aris Thorne',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDLgo1NbNEiBfagJ7n68G_aZ6gLb96fR2GB-FshF7OPAlFViCvVU4MaRGrLstku12BKdxPQLI374s8cIWrpNKaZo7FcGgm5cLbCazFzzXD6zsT6pUJTQyHHiwy2f4SeOIQ3jyRP7tl2b1KyNSO7jmZeYzUAsKR5fB32kjG99bNTjtxq0ew98Ia49iZxhhA1r3t_4yLjek49hohPz555hQjOCcdp5jSiyObrLdCUrJ5BbZTmvv1I4TpFv6y6OvvFJ-ZD5D5G1YG_POkD',
    role: 'Clinical Researcher',
    isOnline: true,
    lastMessage: 'Biometric authentication patch approved.',
    timestamp: 'Oct 10',
    unreadCount: 0,
    status: 'delivered'
  },
  {
    id: 'marcus_vance',
    name: 'Marcus Vance',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCrrsPiZGvsx8KdeZ6FLKsb9pbOvUirPOM3DMFifHlQN0mCIo2QU-n7rFXlRniGEEWsnG52V8-ZIJNXNNdC0DgFtJYTBvqKiJ2OuLSjsQy9iRstKGcLK0hJ0bA2Rl-09m515XDusyeUyXBWQVmYuzZVxjByOEMzIgA7mEogLLeZwI88InQimoQjkay94fflU6Zt5Qj7Wj4e8hPk6Tbq-e_0uWUSABd6miQzOaGa8Y3-kWhLpeQPnG7-1J4M2Lb-zxShq5X1JDTmzdnf',
    role: 'Network Security Specialist',
    isOnline: false,
    hasBurnTimer: true,
    lastMessage: 'Self-destruct timer set to 24 hours',
    timestamp: 'Oct 8',
    unreadCount: 0,
    status: 'delivered'
  }
];

export const MOCK_STORIES = [
  {
    id: 'story_my_status',
    author: 'My Status',
    isUser: true,
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAxCNwqsEZnAWzuxHaxqrlQjGFCQNcwaBhVnjX6mdHmf8IQvjX4UImw6uH2M5ay9KsSEN8OM_wjhER9ymy2yRgnLgCS8jiH-U9P2wU8-p46gMfugsA-fY1R8BhMMmnS-HjB7rV-WfABUwputVcqThiiT71ZschxekKSBGKaZX0uDaNxhc7-q_IagMEW4D-L07AXoR98vb-wv3_75DwnMSPl2YPJBWiaP1YgpJas47gH0n9Mla8lKMUtV9qbLRHyWttLnZx3pcqnTQ0O',
    ring: 'user',
    items: [
      {
        id: 's_0',
        photoUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=80',
        caption: 'Zero telemetry sanctuary active 🛡️',
        time: 'Just now'
      }
    ]
  },
  {
    id: 'story_alex',
    author: 'Alex Rivera',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCaR2uERg8jjcZqGFI8o3QA0kJlIvzlJ1Klq3fd9liS8NhnHnSUcpZPBQ7V77vZ4-OyCrUYVcE60x-X7ZoiuKGaWkifHdDihj1PYEDbFsrp6ayfkRIoJ3zkTJ-9zvIx6cZ3-6CenWp5uNkEH-gbQIEfFefFZZpG5c3s34N-jklhcMkf_I2f-bSZ3yq4eEsy5VVv4EOnxvi2v4ayrLNmNcp7Hn2fy0Vy2Stlm8D3mF42xikwbBdd5zM7V5rx-tttrFMwqPkN7F-qILAN',
    ring: 'emerald',
    hasUnread: true,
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
  {
    id: 'story_sarah',
    author: 'Sarah Rollins',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCkxuelRazalhygfV62uJHJmzkbtTLJqrIPwQ3cZFcP8oxQO8jANwMbdjLSnADCu5JJdyvJjDHk1CO8WJ9yRjCANFrhlrv6UodYbsoVoEYxt7oS-G6Qm_NU7mYggMy3LaPZ69JiJ_LKPcGn3tmukxcvfhfmmuthq8jpNScpvKQhSz_3lHdhgk1s8f2BzQk-DIZMumcty5BEd548DGkuM4z_-wwWPGdVWgSj0OWESuf2rdS8QhM0TVPkeKVhXPBsWNfWuSJkrs4Cv5lC',
    ring: 'indigo',
    hasUnread: true,
    items: [
      {
        id: 's_3',
        photoUrl: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=800&auto=format&fit=crop&q=80',
        caption: 'Source protection is a sacred duty. Offline hardware wallets loaded.',
        time: '25m ago'
      }
    ]
  },
  {
    id: 'story_peak',
    author: 'Peak Seekers',
    avatar: null,
    avatarIcon: 'terrain',
    ring: 'mountain',
    hasUnread: true,
    items: [
      {
        id: 's_4',
        photoUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=80',
        caption: 'Camp 3 established at 4,200m. Radio silence intact.',
        time: '1h ago'
      }
    ]
  },
  {
    id: 'story_elena',
    author: 'Elena Rostova',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDGOIBj72pr6cRTgdTtLby-8D57gaAzlo4eNbqRe4iNsmwJ1S_7g-FmcnBxoMFwIrNZRRMCLESCe7xzc61AvCxxqvaPClfUpRuRxloZkrX2GAYi9tspl78iLDvbRzTXRrO5-9CLfCK2OHIQCgzAfPRfytnrS1i7eAed-XLz8-udFzXHamvLYNyOi0mJqZcrm4z5vXXaZhLLKKwPL_Cy_da5uN-oRqYD2NAGlbLGNI7Dbcjsoa5u-OAwGZJCUpwi-hT3v9NoO5QTz_tU',
    ring: 'mystic',
    hasUnread: true,
    items: [
      {
        id: 's_5',
        photoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
        caption: 'Mathematical certainty is the only real privacy.',
        time: '3h ago'
      }
    ]
  },
  {
    id: 'story_marcus',
    author: 'Marcus Vance',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDLqkfbmy8macVsoNWOhE3q9Wi-KVT9VR-ZGBTfp7iRdYYMFCqG8iyB9JPCwUXpGZEZJUbG3qrNooEREHdM-X_bdUflZxTQiyx2njUp609WIrslWNTpXjsXvzqXpJfzp3nffcjk3g2Qj2ffow0jxXFrsdaJ0vq7gILf__7IdIcbFSJ_f69vWB9wS-dDmKzl8Q46I8-37wnm-xs2jeUipzNfvszd2QzM5xlQfD7aseYnOJ1W5Z-DymGzNBWXdfnEY_OmXsMr7DPO0iqI',
    ring: 'slate',
    hasUnread: false,
    items: [
      {
        id: 's_6',
        photoUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&auto=format&fit=crop&q=80',
        caption: 'Hardware level packet inspection complete.',
        time: '5h ago'
      }
    ]
  }
];

export const ULTRA_LOCKED_CHATS = [
  {
    id: 'ultra_cassian',
    name: 'Cassian — Phantom Enclave',
    avatar: null,
    avatarIcon: 'shield',
    role: 'Black Ops • RAM Only',
    isUltraLocked: true,
    isOnline: true,
    lastMessage: 'Ghost channel active. RAM only. Zero disk footprint 🕶️',
    timestamp: 'Now',
    unreadCount: 1,
    status: 'read'
  },
  {
    id: 'ultra_shadow_09',
    name: 'Shadow Cell 09',
    avatar: null,
    avatarIcon: 'key',
    role: 'Zero-Knowledge Group',
    isUltraLocked: true,
    isOnline: true,
    lastMessage: 'Quantum ratchets synced across ephemeral nodes.',
    timestamp: 'Just now',
    unreadCount: 3,
    status: 'delivered'
  }
];

export default function JchattHomeView({
  onSelectChat,
  onSelectStory,
  onOpenDisguise,
  onNewChat,
  onOpenCallsTab,
  onOpenSettingsTab
}) {
  const [activeTab, setActiveTab] = useState('chats'); // 'chats' | 'stories' | 'calls' | 'vault'
  const [activeNavTab, setActiveNavTab] = useState('chats'); // 'chats' | 'stories' | 'calls' | 'settings'
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isUltraUnlocked, setIsUltraUnlocked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Check secret PIN '7777' or search query
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim() === '7777' || val.toLowerCase().includes('#7777')) {
      setIsUltraUnlocked(true);
      if (window.navigator?.vibrate) {
        window.navigator.vibrate([30, 50, 80]);
      }
    }
  };

  // Filtered active chats
  const filteredChats = useMemo(() => {
    if (!searchQuery.trim() || searchQuery === '7777') {
      return MOCK_CHATS;
    }
    const q = searchQuery.toLowerCase();
    return MOCK_CHATS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.lastMessage.toLowerCase().includes(q) ||
        (c.role && c.role.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const handleTabClick = (tabKey) => {
    setActiveTab(tabKey);
    if (tabKey === 'vault') {
      setIsUltraUnlocked(true);
    }
  };

  const handleNavClick = (tabKey) => {
    setActiveNavTab(tabKey);
    if (tabKey === 'stories') {
      onSelectStory && onSelectStory(MOCK_STORIES[1]);
    } else if (tabKey === 'calls') {
      onOpenCallsTab ? onOpenCallsTab() : handleTabClick('calls');
    } else if (tabKey === 'settings') {
      onOpenSettingsTab && onOpenSettingsTab();
    }
  };

  return (
    <div className="jchatt-mobile-shell-bg">
      {/* Ambient Glow Atmosphere */}
      <div className="jchatt-ambient-glow">
        <div className="jchatt-glow-blob-1"></div>
        <div className="jchatt-glow-blob-2"></div>
      </div>

      {/* Centered Mobile Frame (430px max on desktop, 100% on phone) */}
      <div className="jchatt-mobile-viewport">
        {/* 1. iOS Status Bar */}
        <header className="jchatt-status-bar">
          <span className="jchatt-status-time">9:41</span>
          <div className="jchatt-status-icons">
            {/* Cellular Signal Bars */}
            <div className="jchatt-cellular-bars">
              <span className="jchatt-bar jchatt-bar-1"></span>
              <span className="jchatt-bar jchatt-bar-2"></span>
              <span className="jchatt-bar jchatt-bar-3"></span>
              <span className="jchatt-bar jchatt-bar-4"></span>
            </div>

            {/* Wi-Fi Icon SVG */}
            <svg width="15" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.55a11 11 0 0 1 14.08 0" />
              <path d="M1.42 9a16 16 0 0 1 21.16 0" />
              <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
              <line x1="12" y1="20" x2="12.01" y2="20" strokeWidth="3" />
            </svg>

            {/* Battery Pill */}
            <div className="jchatt-battery-pill">
              <div className="jchatt-battery-body">
                <div className="jchatt-battery-fill"></div>
              </div>
              <div className="jchatt-battery-cap"></div>
            </div>
          </div>
        </header>

        {/* 2. Top App Bar */}
        <nav className="jchatt-top-app-bar">
          <div className="jchatt-brand-lockup">
            <h1 className="jchatt-brand-title">Jchatt</h1>
            <div className="jchatt-e2ee-badge" title="End-to-End Encrypted">
              <Shield size={12} strokeWidth={2.8} />
              <span className="jchatt-e2ee-badge-text">E2EE</span>
            </div>
          </div>

          <div className="jchatt-top-actions">
            {/* Camera / Story Trigger */}
            <button
              className="jchatt-icon-btn"
              aria-label="Camera"
              onClick={() => onSelectStory && onSelectStory(MOCK_STORIES[0])}
              title="Camera & Story"
            >
              <Camera size={20} />
            </button>

            {/* Search Toggle */}
            <button
              className={`jchatt-icon-btn ${searchOpen ? 'active' : ''}`}
              aria-label="Search"
              onClick={() => setSearchOpen((prev) => !prev)}
              title="Search or PIN 7777"
            >
              <Search size={20} />
            </button>

            {/* Options Menu */}
            <button
              className="jchatt-icon-btn"
              aria-label="Options"
              onClick={() => setMenuOpen((prev) => !prev)}
              title="More options"
            >
              <MoreVertical size={20} />
            </button>

            {/* Options Dropdown */}
            {menuOpen && (
              <div className="jchatt-dropdown-menu">
                <button
                  className="jchatt-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onNewChat && onNewChat();
                  }}
                >
                  <MessageSquare size={16} />
                  <span>New Encrypted Chat</span>
                </button>
                <button
                  className="jchatt-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    setIsUltraUnlocked((prev) => !prev);
                  }}
                >
                  <Lock size={16} />
                  <span>{isUltraUnlocked ? 'Lock Sovereign Vault' : 'Unlock Vault (#7777)'}</span>
                </button>
                <button
                  className="jchatt-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenDisguise && onOpenDisguise();
                  }}
                >
                  <Sparkles size={16} />
                  <span>iOS Calculator Disguise</span>
                </button>
                <div className="jchatt-dropdown-divider"></div>
                <button
                  className="jchatt-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSettingsTab && onOpenSettingsTab();
                  }}
                >
                  <User size={16} />
                  <span>Security & Sovereignty</span>
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Real Search Bar (revealed or toggled) */}
        {(searchOpen || isUltraUnlocked) && (
          <div className="jchatt-search-container">
            <div className="jchatt-search-bar">
              <Search size={16} color="var(--jchatt-primary)" />
              <input
                type="text"
                className="jchatt-search-input"
                placeholder="Search chats, contacts or enter secret PIN..."
                value={searchQuery}
                onChange={handleSearchChange}
                autoFocus={searchOpen}
              />
              {searchQuery ? (
                <button
                  className="jchatt-icon-btn"
                  style={{ width: 24, height: 24 }}
                  onClick={() => setSearchQuery('')}
                >
                  <X size={14} />
                </button>
              ) : (
                <span className="jchatt-search-pin-tag">PIN 7777</span>
              )}
            </div>
          </div>
        )}

        {/* Ultra-Locked Sanctuary Unlocked Banner */}
        {isUltraUnlocked && (
          <div className="jchatt-ultra-unlocked-banner">
            <div className="jchatt-ultra-banner-left">
              <div className="jchatt-ultra-banner-icon">
                <Unlock size={18} />
              </div>
              <div>
                <div className="jchatt-ultra-banner-title">
                  ULTRA-LOCKED SANCTUARY UNLOCKED
                </div>
                <div className="jchatt-ultra-banner-sub">
                  RAM ONLY • ZERO DISK ARTIFACTS
                </div>
              </div>
            </div>
            <button
              className="jchatt-icon-btn"
              onClick={() => setIsUltraUnlocked(false)}
              title="Lock Vault"
            >
              <Lock size={16} />
            </button>
          </div>
        )}

        {/* 3. Horizontal Stories Carousel */}
        <section className="jchatt-stories-section">
          <div className="jchatt-stories-track">
            {MOCK_STORIES.map((story) => (
              <button
                key={story.id}
                className="jchatt-story-item"
                onClick={() => onSelectStory && onSelectStory(story)}
              >
                <div
                  className={`jchatt-story-avatar-wrap ${
                    story.isUser
                      ? 'jchatt-story-ring-slate'
                      : story.ring === 'emerald'
                      ? 'jchatt-story-ring-emerald'
                      : story.ring === 'indigo'
                      ? 'jchatt-story-ring-indigo'
                      : story.ring === 'mountain'
                      ? 'jchatt-story-ring-mountain'
                      : story.ring === 'mystic'
                      ? 'jchatt-story-ring-mystic'
                      : 'jchatt-story-ring-slate'
                  }`}
                >
                  <div className="jchatt-story-avatar-inner">
                    {story.avatar ? (
                      <img
                        src={story.avatar}
                        alt={story.author}
                        className="jchatt-story-img"
                      />
                    ) : (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: '#1d1f27',
                          color: '#77d8b9'
                        }}
                      >
                        <Radio size={20} />
                      </div>
                    )}
                  </div>
                  {story.isUser && (
                    <span className="jchatt-story-plus-badge">
                      <Plus size={11} strokeWidth={3} />
                    </span>
                  )}
                </div>
                <span
                  className={`jchatt-story-label ${
                    story.hasUnread ? 'active' : ''
                  }`}
                >
                  {story.author}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* 4. Filter Navigation Chips */}
        <nav className="jchatt-filter-nav" aria-label="Conversation filters">
          <button
            className={`jchatt-filter-chip ${activeTab === 'chats' ? 'active' : ''}`}
            onClick={() => handleTabClick('chats')}
          >
            <span>Chats</span>
            <span className="jchatt-count-badge">4</span>
          </button>
          <button
            className={`jchatt-filter-chip ${activeTab === 'stories' ? 'active' : ''}`}
            onClick={() => handleTabClick('stories')}
          >
            <span>Stories</span>
          </button>
          <button
            className={`jchatt-filter-chip ${activeTab === 'calls' ? 'active' : ''}`}
            onClick={() => handleTabClick('calls')}
          >
            <span>Calls</span>
          </button>
          <button
            className={`jchatt-filter-chip ${activeTab === 'vault' ? 'active' : ''}`}
            onClick={() => handleTabClick('vault')}
          >
            <Lock size={12} />
            <span>Vault</span>
          </button>
        </nav>

        {/* 5. Cryptographic Ratchet Banner */}
        <div className="jchatt-ratchet-banner">
          <div className="jchatt-ratchet-left">
            <span className="jchatt-pulse-dot"></span>
            <span className="jchatt-ratchet-text">
              RATCHET ID: <span className="jchatt-ratchet-key">9FA2··8B1C</span>
            </span>
          </div>
          <div className="jchatt-ratchet-right">
            <Shield size={12} strokeWidth={2.6} />
            <span>Zero-Knowledge Node</span>
          </div>
        </div>

        {/* 6. Active Chat List */}
        <main className="jchatt-chat-list">
          {/* Ultra-Locked Chats (Shown when unlocked) */}
          {isUltraUnlocked &&
            ULTRA_LOCKED_CHATS.map((chat) => (
              <article
                key={chat.id}
                className="jchatt-chat-item ultra-locked"
                onClick={() => onSelectChat && onSelectChat(chat)}
              >
                <div className="jchatt-avatar-container">
                  <div className="jchatt-avatar-icon-wrap" style={{ background: '#0d8267' }}>
                    <Lock size={20} color="#ffffff" />
                  </div>
                  {chat.isOnline && <span className="jchatt-online-dot"></span>}
                </div>
                <div className="jchatt-chat-details">
                  <div className="jchatt-chat-top-row">
                    <div className="jchatt-chat-name-row">
                      <span className="jchatt-chat-name" style={{ color: '#77d8b9' }}>
                        {chat.name}
                      </span>
                    </div>
                    <span className="jchatt-chat-time unread">{chat.timestamp}</span>
                  </div>
                  <div className="jchatt-chat-bottom-row">
                    <div className="jchatt-chat-snippet-wrap">
                      <p className="jchatt-chat-snippet unread">
                        {chat.lastMessage}
                      </p>
                    </div>
                    <span className="jchatt-unread-pill">{chat.unreadCount}</span>
                  </div>
                </div>
              </article>
            ))}

          {/* Standard Chats List */}
          {filteredChats.map((chat) => (
            <article
              key={chat.id}
              className="jchatt-chat-item"
              onClick={() => onSelectChat && onSelectChat(chat)}
            >
              <div className="jchatt-avatar-container">
                {chat.avatar ? (
                  <img
                    src={chat.avatar}
                    alt={chat.name}
                    className="jchatt-chat-avatar"
                  />
                ) : (
                  <div className="jchatt-avatar-icon-wrap">
                    <Radio size={22} />
                  </div>
                )}
                {chat.isOnline && <span className="jchatt-online-dot"></span>}
              </div>

              <div className="jchatt-chat-details">
                <div className="jchatt-chat-top-row">
                  <div className="jchatt-chat-name-row">
                    <span className="jchatt-chat-name">{chat.name}</span>
                    {chat.isVerified && (
                      <span className="jchatt-verified-badge" title="Verified Sovereign Node">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                        </svg>
                      </span>
                    )}
                    {chat.tag && <span className="jchatt-tag-hash">{chat.tag}</span>}
                    {chat.isLockIcon && (
                      <Lock size={12} color="var(--jchatt-outline)" />
                    )}
                  </div>
                  <span
                    className={`jchatt-chat-time ${
                      chat.unreadCount > 0 ? 'unread' : ''
                    }`}
                  >
                    {chat.timestamp}
                  </span>
                </div>

                <div className="jchatt-chat-bottom-row">
                  <div className="jchatt-chat-snippet-wrap">
                    {chat.isVoiceNote && (
                      <Mic size={15} color="#b4c5ff" style={{ marginRight: 2 }} />
                    )}
                    {chat.hasBurnTimer && (
                      <Clock size={14} color="#4edea3" style={{ marginRight: 2 }} />
                    )}
                    <p
                      className={`jchatt-chat-snippet ${
                        chat.unreadCount > 0 ? 'unread' : ''
                      }`}
                    >
                      {chat.lastAuthor && (
                        <span className="jchatt-chat-snippet-author">
                          {chat.lastAuthor}:{' '}
                        </span>
                      )}
                      {chat.lastMessage}
                    </p>
                  </div>

                  {/* Read status or unread pill */}
                  {chat.unreadCount > 0 ? (
                    <span className="jchatt-unread-pill">{chat.unreadCount}</span>
                  ) : chat.status === 'read' ? (
                    <CheckCheck size={16} color="var(--jchatt-blue-read)" />
                  ) : chat.status === 'delivered' ? (
                    <CheckCheck size={16} color="var(--jchatt-outline)" />
                  ) : (
                    <Check size={16} color="var(--jchatt-outline)" />
                  )}
                </div>
              </div>
            </article>
          ))}
        </main>

        {/* Floating Action Button (FAB) for New Chat */}
        <button
          className="jchatt-fab-btn"
          aria-label="New Encrypted Chat"
          onClick={() => onNewChat && onNewChat()}
          title="New Encrypted Chat"
        >
          <MessageSquare size={24} />
        </button>

        {/* 7. Frosted Bottom Navigation Bar */}
        <nav className="jchatt-bottom-nav">
          <button
            className={`jchatt-nav-tab ${activeNavTab === 'chats' ? 'active' : ''}`}
            onClick={() => handleNavClick('chats')}
          >
            <div className="jchatt-nav-icon-wrap">
              <MessageSquare size={20} />
            </div>
            <span className="jchatt-nav-label">Chats</span>
          </button>

          <button
            className={`jchatt-nav-tab ${activeNavTab === 'stories' ? 'active' : ''}`}
            onClick={() => handleNavClick('stories')}
          >
            <div className="jchatt-nav-icon-wrap">
              <Radio size={20} />
            </div>
            <span className="jchatt-nav-label">Stories</span>
          </button>

          <button
            className={`jchatt-nav-tab ${activeNavTab === 'calls' ? 'active' : ''}`}
            onClick={() => handleNavClick('calls')}
          >
            <div className="jchatt-nav-icon-wrap">
              <Phone size={20} />
            </div>
            <span className="jchatt-nav-label">Calls</span>
          </button>

          <button
            className={`jchatt-nav-tab ${activeNavTab === 'settings' ? 'active' : ''}`}
            onClick={() => handleNavClick('settings')}
          >
            <div className="jchatt-nav-icon-wrap">
              <User size={20} />
            </div>
            <span className="jchatt-nav-label">Me</span>
          </button>

          {/* iOS Home Indicator Bar */}
          <div className="jchatt-home-indicator"></div>
        </nav>
      </div>
    </div>
  );
}
