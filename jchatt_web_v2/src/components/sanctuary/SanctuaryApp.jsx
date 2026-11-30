import React, { useState, useEffect } from 'react';
import SanctuarySidebar from './SanctuarySidebar';
import SanctuaryChatWindow from './SanctuaryChatWindow';
import StoryViewerModal from './StoryViewerModal';
import VideoRoomModal from './VideoRoomModal';
import PaletteSwitcher from './PaletteSwitcher';
import StoriesFeedView from './StoriesFeedView';
import CallsView from './CallsView';
import CommunitiesView from './CommunitiesView';
import MeProfileView from './MeProfileView';
import WalletView from './WalletView';
import AIAssistantModal from './AIAssistantModal';
import MagicFeaturesModal from './MagicFeaturesModal';
import CalculatorDisguise from '../privacy/CalculatorDisguise';
import NotesDisguise from '../privacy/NotesDisguise';
import CamouflageOverlay from '../privacy/CamouflageOverlay';
import ObservationShield from '../privacy/ObservationShield';
import UltraLockModal from '../privacy/UltraLockModal';
import { sovereignAuth } from '../../utils/sovereignAuth';
import { sovereignDB } from '../../utils/sovereignDatabase';
import { ultraVault } from '../../utils/ultraVault';
import Login from '../Login';
import './SanctuaryApp.css';

/**
 * JCHATT v2 SOVEREIGN SANCTUARY MASTER APPLICATION
 * ZERO FIREBASE • 100% PRIVATE • JJ CODERS (jjcoders.com)
 */
export default function SanctuaryApp() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeChat, setActiveChat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPhoneMockupView, setIsPhoneMockupView] = useState(false);

  // Legendary Design System: Brand Palettes ('signature' | 'midnight' | 'daylight')
  const [currentPalette, setCurrentPalette] = useState(
    localStorage.getItem('jchatt_brand_palette') || 'signature'
  );

  // Main 5-Tab Navigation (Part Four, Screen 3)
  const [activeMainTab, setActiveMainTab] = useState('chats'); // 'chats' | 'stories' | 'calls' | 'communities' | 'me' | 'wallet'

  // Modals & Overlays
  const [activeStory, setActiveStory] = useState(null);
  const [isRoomCallOpen, setIsRoomCallOpen] = useState(false);
  const [isDisguised, setIsDisguised] = useState(false);
  const [isNotesDisguised, setIsNotesDisguised] = useState(false);
  const [isCamoActive, setIsCamoActive] = useState(false);
  const [showUltraModal, setShowUltraModal] = useState(false);
  const [pendingUltraChat, setPendingUltraChat] = useState(null);
  const [vaultState, setVaultState] = useState(ultraVault.getState());
  
  // Feature Modals
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [isMagicOpen, setIsMagicOpen] = useState(false);

  const [userSettings, setUserSettings] = useState({
    observationShield: true
  });

  // Apply Palette attribute to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-palette', currentPalette);
    localStorage.setItem('jchatt_brand_palette', currentPalette);
  }, [currentPalette]);

  // Restore active sovereign session on mount
  useEffect(() => {
    const initSession = async () => {
      const sovUser = await sovereignAuth.init();
      if (sovUser) {
        setCurrentUser(sovUser);
        await sovereignDB.init(sovUser);
        await ultraVault.init(sovUser.uid);
        const chats = await sovereignDB.getChats();
        const davies = chats.find((c) => c.id === 'chat_davies') || chats[0];
        if (davies) setActiveChat(davies);
      }
      setLoading(false);
    };

    initSession();

    const unsubAuth = sovereignAuth.subscribe((user) => {
      setCurrentUser(user);
      if (user) {
        sovereignDB.init(user).then(async () => {
          const chats = await sovereignDB.getChats();
          const davies = chats.find((c) => c.id === 'chat_davies') || chats[0];
          if (davies) setActiveChat(davies);
        });
        ultraVault.init(user.uid);
      }
    });

    const unsubVault = ultraVault.subscribe(setVaultState);

    return () => {
      unsubAuth();
      unsubVault();
    };
  }, []);

  // Global Emergency Hotkeys
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Escape key triggers instant Camouflage mode
      if (e.key === 'Escape') {
        setIsCamoActive((prev) => !prev);
      }
      // Ctrl+Shift+H flips into Fake Calculator Disguise
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'h') {
        setIsDisguised((prev) => !prev);
      }
      // Ctrl+Shift+N flips into Personal Notes Disguise
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'n') {
        setIsNotesDisguised((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleOpenUltraModal = (chat = null) => {
    setPendingUltraChat(chat);
    setShowUltraModal(true);
  };

  const handleUltraUnlockSuccess = (chat) => {
    if (chat) {
      setActiveChat(chat);
    }
  };

  const handleStoryReply = (story, replyContent) => {
    if (!currentUser) return;
    sovereignDB.sendMessage(
      activeChat?.id || 'chat_davies',
      `Replied to story (${story.author}): "${replyContent}"`
    );
  };

  if (loading) {
    return (
      <div className="sanctuary-boot-screen">
        <div className="boot-loader-core">
          <div className="boot-pulse-ring"></div>
          <div className="boot-logo-glyph">J</div>
        </div>
        <span className="boot-text">Initializing Sovereign Cryptographic Enclave...</span>
      </div>
    );
  }

  // Feature: Fake Calculator Disguise (Unlock code: 314159=)
  if (isDisguised) {
    return (
      <CalculatorDisguise
        onUnlock={() => setIsDisguised(false)}
        secretCode="314159"
      />
    );
  }

  // Feature: Personal Notes Disguise
  if (isNotesDisguised) {
    return <NotesDisguise onExit={() => setIsNotesDisguised(false)} />;
  }

  // If not logged in, render Sovereign Gate
  if (!currentUser) {
    return <Login onLoginSuccess={(user) => setCurrentUser(user)} />;
  }

  return (
    <div className={`sanctuary-master-wrapper ${isPhoneMockupView ? 'mockup-view-active' : ''}`}>
      {/* Top Legendary Navigation & Palette Switcher */}
      <PaletteSwitcher
        currentPalette={currentPalette}
        onSelectPalette={(palette) => setCurrentPalette(palette)}
        isPhoneMockup={isPhoneMockupView}
        onTogglePhoneMockup={() => setIsPhoneMockupView((prev) => !prev)}
        onOpenAI={() => setIsAIOpen(true)}
        onOpenWallet={() => setActiveMainTab('wallet')}
        onOpenMagic={() => setIsMagicOpen(true)}
      />

      {/* Observation Shield (Auto-blur on unfocus & Screenshot Interception) */}
      <ObservationShield enabled={userSettings.observationShield} />

      {/* Camouflage Screen Overlay (Esc toggle) */}
      <CamouflageOverlay
        isActive={isCamoActive}
        onExit={() => setIsCamoActive(false)}
      />

      {/* Scrambled PIN Keypad Modal (Master: 1234, Decoy: 0000, Panic: 9999) */}
      <UltraLockModal
        isOpen={showUltraModal}
        onClose={() => setShowUltraModal(false)}
        onSuccess={handleUltraUnlockSuccess}
        targetChat={pendingUltraChat}
      />

      {/* JJ AI Sovereign Assistant Modal (Screen 14) */}
      <AIAssistantModal isOpen={isAIOpen} onClose={() => setIsAIOpen(false)} />

      {/* Magic Features Hub Modal (Screen 19: Message Garden, Time Capsule, Universe) */}
      <MagicFeaturesModal isOpen={isMagicOpen} onClose={() => setIsMagicOpen(false)} />

      {/* Interactive Story Viewer Modal (Trivelle Style) */}
      {activeStory && (
        <StoryViewerModal
          story={activeStory}
          onClose={() => setActiveStory(null)}
          onReply={handleStoryReply}
        />
      )}

      {/* Interactive Video Call Room Modal (Reference Image 1) */}
      {isRoomCallOpen && (
        <VideoRoomModal
          roomTitle={activeChat?.name || 'Peak Seekers Room'}
          onClose={() => setIsRoomCallOpen(false)}
        />
      )}

      {/* Main Viewport Container (Desktop Enclave or Phone Mockup) */}
      <div className={isPhoneMockupView ? 'iphone-mockup-frame' : 'sanctuary-root-layout'}>
        {isPhoneMockupView && (
          <div className="iphone-dynamic-island">
            <div className="island-camera"></div>
            <div className="island-mic"></div>
          </div>
        )}

        {/* TAB 1: CHATS (Sidebar + Chat Window) */}
        {activeMainTab === 'chats' && (
          <>
            <SanctuarySidebar
              currentUser={currentUser}
              activeChat={activeChat}
              setActiveChat={setActiveChat}
              onOpenUltraModal={handleOpenUltraModal}
              onToggleDisguise={() => setIsDisguised(true)}
              onToggleNotesDisguise={() => setIsNotesDisguised(true)}
              onToggleCamo={() => setIsCamoActive((prev) => !prev)}
              onOpenStory={(story) => setActiveStory(story)}
              onOpenRoomCall={() => setIsRoomCallOpen(true)}
              vaultState={vaultState}
              userSettings={userSettings}
              setUserSettings={setUserSettings}
              activeMainTab={activeMainTab}
              setActiveMainTab={setActiveMainTab}
            />

            <SanctuaryChatWindow
              currentUser={currentUser}
              activeChat={activeChat}
              setActiveChat={setActiveChat}
              onToggleCamo={() => setIsCamoActive((prev) => !prev)}
              onOpenUltraModal={handleOpenUltraModal}
              onOpenRoomCall={() => setIsRoomCallOpen(true)}
              vaultState={vaultState}
              onBackToList={() => setActiveChat(null)}
            />
          </>
        )}

        {/* TAB 2: STORIES (Screen 5 Grid) */}
        {activeMainTab === 'stories' && (
          <StoriesFeedView
            onOpenStory={(story) => setActiveStory(story)}
            onCreateStory={() => alert('Opening sovereign camera to capture an encrypted moment...')}
            onChangeTab={setActiveMainTab}
          />
        )}

        {/* TAB 3: CALLS (Screen 6 History & Active Audio Room) */}
        {activeMainTab === 'calls' && (
          <CallsView
            onStartCall={() => setIsRoomCallOpen(true)}
            onJoinAudioRoom={() => setIsRoomCallOpen(true)}
            onChangeTab={setActiveMainTab}
          />
        )}

        {/* TAB 4: COMMUNITIES (Screens 9 & 10 Discord-style servers) */}
        {activeMainTab === 'communities' && (
          <CommunitiesView onChangeTab={setActiveMainTab} />
        )}

        {/* TAB 5: ME (Screens 11 & 12 Profile & Privacy Settings) */}
        {activeMainTab === 'me' && (
          <MeProfileView
            currentUser={currentUser}
            currentPalette={currentPalette}
            onSelectPalette={(p) => setCurrentPalette(p)}
            onToggleDisguise={() => setIsDisguised(true)}
            onToggleNotesDisguise={() => setIsNotesDisguised(true)}
            onToggleCamo={() => setIsCamoActive(true)}
            onOpenUltraModal={handleOpenUltraModal}
            onChangeTab={setActiveMainTab}
          />
        )}

        {/* SPECIAL: WALLET VIEW (Screen 13) */}
        {activeMainTab === 'wallet' && (
          <WalletView onChangeTab={setActiveMainTab} />
        )}
      </div>
    </div>
  );
}
