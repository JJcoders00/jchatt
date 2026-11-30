import React, { useState } from 'react';
import JchattHomeView, { MOCK_CHATS, MOCK_STORIES } from './JchattHomeView';
import JchattChatRoom from './JchattChatRoom';
import JchattCallModal from './JchattCallModal';
import JchattStoryViewerModal from './JchattStoryViewerModal';
import JchattCalculatorDisguise from './JchattCalculatorDisguise';

export default function JchattMobileContainer({
  initialScreen = 'home',
  initialContact = MOCK_CHATS[0]
}) {
  const [activeScreen, setActiveScreen] = useState(initialScreen); // 'home' | 'chat'
  const [activeContact, setActiveContact] = useState(initialContact);
  const [activeStory, setActiveStory] = useState(null);
  const [isCallOpen, setIsCallOpen] = useState(false);
  const [isCallVideo, setIsCallVideo] = useState(false);
  const [isDisguised, setIsDisguised] = useState(false);

  const handleSelectChat = (chat) => {
    setActiveContact(chat);
    setActiveScreen('chat');
  };

  const handleSelectStory = (story) => {
    setActiveStory(story);
  };

  const handleStartCall = (contact, isVideo = false) => {
    setActiveContact(contact || activeContact);
    setIsCallVideo(isVideo);
    setIsCallOpen(true);
  };

  const handleStoryReply = (story, replyText) => {
    console.log(`[Jchatt Mobile] Story reply to ${story.author}: "${replyText}"`);
  };

  // Disguise View
  if (isDisguised) {
    return (
      <JchattCalculatorDisguise
        onUnlock={() => setIsDisguised(false)}
        secretPin="1234"
      />
    );
  }

  return (
    <div className="jchatt-mobile-master-root" style={{ width: '100%', minHeight: '100vh', background: '#080B11' }}>
      {/* 1. Main View Screen */}
      {activeScreen === 'home' ? (
        <JchattHomeView
          onSelectChat={handleSelectChat}
          onSelectStory={handleSelectStory}
          onOpenDisguise={() => setIsDisguised(true)}
          onNewChat={() => handleSelectChat(MOCK_CHATS[0])}
          onOpenCallsTab={() => handleStartCall(MOCK_CHATS[0], false)}
          onOpenSettingsTab={() => alert('Jchatt v2 Sovereign Sanctuary\nBuilt with Zero Surveillance\nJJ Coders')}
        />
      ) : (
        <JchattChatRoom
          contact={activeContact}
          onBack={() => setActiveScreen('home')}
          onAudioCall={() => handleStartCall(activeContact, false)}
          onVideoCall={() => handleStartCall(activeContact, true)}
        />
      )}

      {/* 2. Story Viewer Modal */}
      {activeStory && (
        <JchattStoryViewerModal
          story={activeStory}
          onClose={() => setActiveStory(null)}
          onReply={handleStoryReply}
        />
      )}

      {/* 3. Call Modal */}
      {isCallOpen && (
        <JchattCallModal
          contact={activeContact}
          isVideo={isCallVideo}
          onClose={() => setIsCallOpen(false)}
        />
      )}
    </div>
  );
}
