/**
 * JCHATT MASTER APPLICATION CONTROLLER
 * Production-Grade Human-Centric Messaging Architecture
 * 
 * Features:
 * - Real Account Creation & Onboarding Modal (Apple-Style)
 * - Clean Sovereign Inbox on Launch (Saved Messages + Jchatt Sovereign Guide ONLY)
 * - Optional Demo Conversation Loader (Davies & Sarah)
 * - Responsive 2-column split (desktop) and fluid 1-column with bottom nav (mobile)
 * - 4 Real Human Themes: WhatsApp Emerald, Trivelle Blue, Midnight Dark, Soft Sage
 * - Integrated with src/utils/chatDatabase.js
 * - Zero forced dummy chats, zero spooky badges, 100% human feel
 */

import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Camera, 
  Phone, 
  Settings, 
  Shield 
} from 'lucide-react';
import ChatListSidebar from './ChatListSidebar';
import ActiveChatCanvas from './ActiveChatCanvas';
import NewContactModal from './NewContactModal';
import OnboardingModal from './OnboardingModal';
import StatusStoriesView from './StatusStoriesView';
import CallsView from './CallsView';
import SettingsPrivacyView from './SettingsPrivacyView';
import CalculatorDisguiseView from './CalculatorDisguiseView';
import WeatherDisguiseView from './WeatherDisguiseView';
import QuickNotesDisguiseView from './QuickNotesDisguiseView';
import PrivacyStatsView from './PrivacyStatsView';
import DuressDecoyView from './DuressDecoyView';
import MasksModal from './MasksModal';
import { chatDatabase } from '../../utils/chatDatabase';
import './JchattMaster.css';

export default function JchattMasterApp() {
  const [contacts, setContacts] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [activeTab, setActiveTab] = useState('CHATS'); // 'CHATS' | 'STATUS' | 'CALLS' | 'SHIELD' | 'SETTINGS'
  const [currentTheme, setCurrentTheme] = useState('whatsapp'); // 'whatsapp' | 'trivelle' | 'midnight' | 'sage' | 'jchatt'
  const [isVaultUnlocked, setIsVaultUnlocked] = useState(false);
  const [disguiseMode, setDisguiseMode] = useState(null); // null | 'calculator' | 'weather' | 'notes'
  const [isDuressMode, setIsDuressMode] = useState(false);
  const [isMasksOpen, setIsMasksOpen] = useState(false);
  const [activeMask, setActiveMask] = useState(() => {
    try {
      const stored = localStorage.getItem('jchatt_active_mask');
      return stored ? JSON.parse(stored) : { id: 'mask_main', name: 'Main', handle: '@jx7k-92mq' };
    } catch {
      return { id: 'mask_main', name: 'Main', handle: '@jx7k-92mq' };
    }
  });
  const [isNewContactOpen, setIsNewContactOpen] = useState(false);
  const [activeCallSession, setActiveCallSession] = useState(null);
  const [isTyping, setIsTyping] = useState(false);

  // Onboarding modal check
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return !localStorage.getItem('jchatt_account_created');
  });

  // Load Initial Contacts & Theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('jchatt_theme') || 'whatsapp';
    setCurrentTheme(savedTheme);

    const initData = async () => {
      await chatDatabase.init();
      let contactList = await chatDatabase.getContacts();

      // Ensure clean sovereign baseline on initial launch
      if (!contactList || contactList.length === 0) {
        contactList = await chatDatabase.seedCleanInbox();
      }

      setContacts(contactList);

      // Default active chat on desktop: Sovereign Guide or first contact
      if (window.innerWidth > 768 && contactList && contactList.length > 0) {
        const defaultChat = contactList.find((c) => c.id === 'jchatt_guide') || contactList[0];
        setActiveChat(defaultChat);
      }
    };

    initData();

    // Subscribe to Database updates
    const unsubscribe = chatDatabase.subscribe((event, data) => {
      if (event === 'contacts_updated') {
        setContacts(data);
      } else if (event === 'messages_updated') {
        if (activeChat && data.chatId === activeChat.id) {
          setMessages(data.messages);
        }
      } else if (event === 'typing_state') {
        if (activeChat && data.chatId === activeChat.id) {
          setIsTyping(data.isTyping);
        }
      } else if (event === 'vault_unlock_changed') {
        setIsVaultUnlocked(data.unlocked);
      }
    });

    return () => unsubscribe();
  }, [activeChat?.id]);

  // Load Messages whenever activeChat changes
  useEffect(() => {
    if (!activeChat) {
      setMessages([]);
      return;
    }

    const loadChatMsgs = async () => {
      const msgs = await chatDatabase.getMessages(activeChat.id);
      setMessages(msgs);
    };

    loadChatMsgs();
  }, [activeChat?.id]);

  // Handle Tab Switch
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab !== 'CHATS' && window.innerWidth <= 768) {
      setActiveChat(null);
    }
  };

  // Cycle Theme: WhatsApp Emerald -> Trivelle Blue -> Midnight Dark -> Soft Sage
  const handleToggleTheme = () => {
    const cycle = {
      whatsapp: 'trivelle',
      trivelle: 'midnight',
      midnight: 'sage',
      sage: 'whatsapp'
    };
    const next = cycle[currentTheme] || 'whatsapp';
    setCurrentTheme(next);
    localStorage.setItem('jchatt_theme', next);
  };

  const handleSelectThemeDirect = (theme) => {
    setCurrentTheme(theme);
    localStorage.setItem('jchatt_theme', theme);
  };

  // Send Message
  const handleSendMessage = async (text, options = {}) => {
    if (!activeChat) return;
    const sentMsg = await chatDatabase.sendMessage(activeChat.id, text, options);
    if (sentMsg) {
      setMessages((prev) => [...prev, sentMsg]);
    }
  };

  // Add Emoji Reaction
  const handleAddReaction = async (messageId, emoji) => {
    if (!activeChat) return;
    await chatDatabase.addReaction(activeChat.id, messageId, emoji, 'user');
    const freshMsgs = await chatDatabase.getMessages(activeChat.id);
    setMessages(freshMsgs);
  };

  // Delete Message
  const handleDeleteMessage = async (messageId) => {
    if (!activeChat) return;
    await chatDatabase.deleteMessage(activeChat.id, messageId);
    const freshMsgs = await chatDatabase.getMessages(activeChat.id);
    setMessages(freshMsgs);
  };

  // Toggle Chat Lock status
  const handleToggleLockChat = async (chatId) => {
    await chatDatabase.toggleLockChat(chatId);
    const updatedContacts = await chatDatabase.getContacts();
    setContacts(updatedContacts);
    if (activeChat && activeChat.id === chatId) {
      const updatedActive = await chatDatabase.getChat(chatId);
      if (updatedActive) setActiveChat(updatedActive);
    }
  };

  // Start Call Session
  const handleStartCall = (contact, isVideo = false) => {
    setActiveCallSession({
      contact: contact || activeChat,
      isVideo
    });
  };

  // Add New Contact
  const handleAddContact = async (data) => {
    const newContact = await chatDatabase.addContact(data);
    setActiveChat(newContact);
    setActiveTab('CHATS');
  };

  // Load Demo Friends on explicit demand
  const handleLoadDemoFriends = async () => {
    const demoContacts = await chatDatabase.seedDemoFriends();
    setContacts(demoContacts);
    const davies = demoContacts.find((c) => c.id === 'chat_davies') || demoContacts[1] || demoContacts[0];
    setActiveChat(davies);
    setActiveTab('CHATS');
  };

  // Reset to Clean Sovereign Inbox
  const handleResetToClean = async () => {
    if (window.confirm('Reset inbox to pure sovereign state (Saved Messages & Sovereign Guide only)?')) {
      const cleanContacts = await chatDatabase.seedCleanInbox();
      setContacts(cleanContacts);
      setActiveChat(cleanContacts[1] || cleanContacts[0]);
      setIsVaultUnlocked(false);
    }
  };

  // Onboarding Completed
  const handleOnboardingComplete = async () => {
    setShowOnboarding(false);
    const freshContacts = await chatDatabase.getContacts();
    setContacts(freshContacts);
    if (freshContacts && freshContacts.length > 0) {
      const defaultChat = freshContacts.find((c) => c.id === 'jchatt_guide') || freshContacts[0];
      if (window.innerWidth > 768) {
        setActiveChat(defaultChat);
      }
    }
  };

  // Disguise Screen (Stealth Masquerade Modes)
  if (isDuressMode) {
    return (
      <DuressDecoyView 
        onExitDecoy={() => setIsDuressMode(false)} 
      />
    );
  }

  if (disguiseMode === 'calculator') {
    return (
      <CalculatorDisguiseView 
        onUnlock={() => setDisguiseMode(null)} 
        unlockCode="1234"
      />
    );
  }
  if (disguiseMode === 'weather') {
    return (
      <WeatherDisguiseView 
        onUnlock={() => setDisguiseMode(null)} 
      />
    );
  }
  if (disguiseMode === 'notes') {
    return (
      <QuickNotesDisguiseView 
        onUnlock={() => setDisguiseMode(null)} 
      />
    );
  }

  const unreadCount = contacts.filter((c) => c.unreadCount > 0).length;

  return (
    <div className={`jchatt-master-root theme-${currentTheme} ${activeChat ? 'mobile-chat-open' : ''}`}>
      {/* 1. Left Sidebar (Contacts, Tabs, Search) */}
      <ChatListSidebar
        contacts={contacts}
        activeChat={activeChat}
        activeTab={activeTab}
        currentTheme={currentTheme}
        isVaultUnlocked={isVaultUnlocked}
        activeMask={activeMask}
        onSelectChat={(contact) => {
          setActiveChat(contact);
          setActiveTab('CHATS');
        }}
        onChangeTab={handleTabChange}
        onToggleTheme={handleToggleTheme}
        onOpenNewContact={() => setIsNewContactOpen(true)}
        onUnlockVault={() => setIsVaultUnlocked(true)}
        onLockVault={() => setIsVaultUnlocked(false)}
        onLoadDemoFriends={handleLoadDemoFriends}
        onOpenMasks={() => setIsMasksOpen(true)}
        onOpenDuress={() => setIsDuressMode(true)}
      />

      {/* 2. Main Right Area / Tab Canvas */}
      {activeTab === 'CHATS' && (
        <ActiveChatCanvas
          activeChat={activeChat}
          messages={messages}
          isTyping={isTyping}
          currentMaskName={activeMask?.name}
          onOpenMasks={() => setIsMasksOpen(true)}
          onSendMessage={handleSendMessage}
          onAddReaction={handleAddReaction}
          onDeleteMessage={handleDeleteMessage}
          onToggleLockChat={handleToggleLockChat}
          onStartCall={handleStartCall}
          onBack={() => setActiveChat(null)}
        />
      )}

      {activeTab === 'STATUS' && (
        <main className="jchatt-canvas-wrapper">
          <StatusStoriesView 
            onReplyToContact={(chatId, replyText) => {
              const target = contacts.find((c) => c.id === chatId);
              if (target) {
                setActiveChat(target);
                setActiveTab('CHATS');
                chatDatabase.sendMessage(chatId, replyText);
              }
            }}
          />
        </main>
      )}

      {activeTab === 'CALLS' && (
        <main className="jchatt-canvas-wrapper">
          <CallsView
            activeCallSession={activeCallSession}
            onEndCallSession={() => setActiveCallSession(null)}
            onStartCallDirect={(contact, isVideo) => handleStartCall(contact, isVideo)}
          />
        </main>
      )}

      {(activeTab === 'STATS' || activeTab === 'SHIELD') && (
        <main className="jchatt-canvas-wrapper">
          <PrivacyStatsView
            contacts={contacts}
            onSelectChat={(c) => {
              setActiveChat(c);
              setActiveTab('CHATS');
            }}
            onLaunchDisguise={(mode) => setDisguiseMode(mode || 'calculator')}
            onOpenMasks={() => setIsMasksOpen(true)}
            onOpenVault={() => setIsVaultUnlocked(true)}
            onOpenDuress={() => setIsDuressMode(true)}
          />
        </main>
      )}

      {activeTab === 'SETTINGS' && (
        <main className="jchatt-canvas-wrapper">
          <SettingsPrivacyView
            currentTheme={currentTheme}
            onChangeTheme={handleSelectThemeDirect}
            onLaunchDisguise={(mode) => setDisguiseMode(mode || 'calculator')}
            onResetData={handleLoadDemoFriends}
            onReopenOnboarding={() => setShowOnboarding(true)}
          />
        </main>
      )}

      {/* 3. Global Active Call Overlay (Accessible from any screen if a call is ongoing) */}
      {activeCallSession && activeTab !== 'CALLS' && (
        <CallsView
          activeCallSession={activeCallSession}
          onEndCallSession={() => setActiveCallSession(null)}
          onStartCallDirect={(contact, isVideo) => handleStartCall(contact, isVideo)}
        />
      )}

      {/* 4. Mobile Bottom Navigation Bar (Apple / WhatsApp Standard) */}
      {!activeChat && (
        <nav className="apple-mobile-bottom-nav">
          <button 
            type="button" 
            className={`mobile-tab-btn ${activeTab === 'CHATS' ? 'active' : ''}`}
            onClick={() => handleTabChange('CHATS')}
          >
            <div className="tab-icon-wrapper">
              <MessageSquare size={22} strokeWidth={activeTab === 'CHATS' ? 2.5 : 1.8} />
              {unreadCount > 0 && <span className="tab-badge-bubble">{unreadCount}</span>}
            </div>
            <span>Chats</span>
          </button>

          <button 
            type="button" 
            className={`mobile-tab-btn ${activeTab === 'STATUS' ? 'active' : ''}`}
            onClick={() => handleTabChange('STATUS')}
          >
            <div className="tab-icon-wrapper">
              <Camera size={22} strokeWidth={activeTab === 'STATUS' ? 2.5 : 1.8} />
            </div>
            <span>Updates</span>
          </button>

          <button 
            type="button" 
            className={`mobile-tab-btn ${activeTab === 'CALLS' ? 'active' : ''}`}
            onClick={() => handleTabChange('CALLS')}
          >
            <div className="tab-icon-wrapper">
              <Phone size={22} strokeWidth={activeTab === 'CALLS' ? 2.5 : 1.8} />
            </div>
            <span>Calls</span>
          </button>

          <button 
            type="button" 
            className={`mobile-tab-btn ${(activeTab === 'SHIELD' || activeTab === 'STATS') ? 'active' : ''}`}
            onClick={() => handleTabChange('SHIELD')}
          >
            <div className="tab-icon-wrapper">
              <Shield size={22} strokeWidth={(activeTab === 'SHIELD' || activeTab === 'STATS') ? 2.5 : 1.8} />
            </div>
            <span>Shield</span>
          </button>

          <button 
            type="button" 
            className={`mobile-tab-btn ${activeTab === 'SETTINGS' ? 'active' : ''}`}
            onClick={() => handleTabChange('SETTINGS')}
          >
            <div className="tab-icon-wrapper">
              <Settings size={22} strokeWidth={activeTab === 'SETTINGS' ? 2.5 : 1.8} />
            </div>
            <span>Settings</span>
          </button>
        </nav>
      )}

      {/* 5. New Contact Modal */}
      <NewContactModal
        isOpen={isNewContactOpen}
        onClose={() => setIsNewContactOpen(false)}
        onAddContact={handleAddContact}
        onLoadDemoFriends={handleLoadDemoFriends}
      />

      {/* 6. Masks Management Modal */}
      <MasksModal
        isOpen={isMasksOpen}
        onClose={() => setIsMasksOpen(false)}
        activeMaskId={activeMask?.id}
        onSelectMask={(m) => {
          setActiveMask(m);
          try { localStorage.setItem('jchatt_active_mask', JSON.stringify(m)); } catch {}
          setIsMasksOpen(false);
        }}
      />

      {/* 7. Apple-Grade Sovereign Onboarding Modal */}
      <OnboardingModal
        isOpen={showOnboarding}
        onComplete={handleOnboardingComplete}
      />
    </div>
  );
}
