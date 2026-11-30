import React, { useState } from 'react';
import { Shield, ArrowLeft, Send, CheckCheck, Lock } from 'lucide-react';

const DECOY_CHATS = [
  {
    id: 'decoy_mom',
    name: 'Mom',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80',
    time: '10:02 AM',
    lastMessage: 'Dinner on Sunday?',
    messages: [
      { id: 'm1', from: 'mom', text: 'Hey sweetheart! Are you free this weekend?', time: '9:45 AM' },
      { id: 'm2', from: 'me', text: 'Hey Mom! Yes, I should be free on Sunday.', time: '9:50 AM' },
      { id: 'm3', from: 'mom', text: 'Dinner on Sunday? Grandma is visiting and making your favorite!', time: '10:02 AM' }
    ]
  },
  {
    id: 'decoy_gym',
    name: 'Gym Buddies',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    time: 'Mon',
    lastMessage: 'Leg day tomorrow at 6 AM sharp',
    messages: [
      { id: 'g1', from: 'them', text: 'Who is hitting the gym tomorrow morning?', time: '8:30 PM' },
      { id: 'g2', from: 'them', text: 'Leg day tomorrow at 6 AM sharp. No skipping!', time: '8:35 PM' }
    ]
  },
  {
    id: 'decoy_pizza',
    name: 'Pizza Place',
    avatar: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=120&auto=format&fit=crop&q=80',
    time: 'Sun',
    lastMessage: 'Your order #4821 is ready for pickup',
    messages: [
      { id: 'p1', from: 'them', text: 'Order #4821 received: 1x Large Margherita with fresh basil.', time: '7:15 PM' },
      { id: 'p2', from: 'them', text: 'Your order #4821 is ready for pickup!', time: '7:42 PM' }
    ]
  }
];

export default function DuressDecoyView({ onExitDecoy }) {
  const [selectedChat, setSelectedChat] = useState(null);
  const [inputText, setInputText] = useState('');
  const [chatMessages, setChatMessages] = useState(() => {
    return DECOY_CHATS.reduce((acc, c) => ({ ...acc, [c.id]: c.messages }), {});
  });

  const handleSend = () => {
    if (!inputText.trim() || !selectedChat) return;
    const newMsg = {
      id: 'msg_' + Date.now(),
      from: 'me',
      text: inputText.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages((prev) => ({
      ...prev,
      [selectedChat.id]: [...(prev[selectedChat.id] || []), newMsg]
    }));
    setInputText('');
  };

  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      backgroundColor: '#f3f5f5',
      color: '#10222b',
      fontFamily: "'Sora', -apple-system, BlinkMacSystemFont, sans-serif",
      position: 'relative'
    }}>
      {/* Decoy Left Sidebar */}
      <div style={{
        width: selectedChat && window.innerWidth <= 768 ? '0' : '380px',
        display: selectedChat && window.innerWidth <= 768 ? 'none' : 'flex',
        flexDirection: 'column',
        borderRight: '1px solid #dfe6e8',
        backgroundColor: '#ffffff',
        height: '100%'
      }}>
        {/* Decoy Header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid #dfe6e8',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#fafbfc'
        }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 800, letterSpacing: '-0.02em' }}>Messages</h1>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              backgroundColor: '#e2f4d0',
              color: '#3d6a14',
              borderRadius: '8px',
              padding: '2px 8px',
              fontSize: '10px',
              fontWeight: 700,
              marginTop: '4px'
            }}>
              <Shield size={10} />
              <span>DECOY MODE · Safe view</span>
            </div>
          </div>
          <button
            onClick={onExitDecoy}
            title="Return to real app"
            style={{
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid #dfe6e8',
              backgroundColor: '#ffffff',
              fontSize: '11px',
              cursor: 'pointer',
              color: '#7a8c94',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Lock size={12} />
            <span>Normal Mode</span>
          </button>
        </div>

        {/* Decoy Chat Rows */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {DECOY_CHATS.map((c) => {
            const isSelected = selectedChat?.id === c.id;
            return (
              <div
                key={c.id}
                onClick={() => setSelectedChat(c)}
                style={{
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'center',
                  padding: '12px 18px',
                  cursor: 'pointer',
                  borderBottom: '1px solid #f0f2f5',
                  backgroundColor: isSelected ? '#f5f6f6' : 'transparent',
                  transition: 'background-color 0.15s'
                }}
              >
                <img
                  src={c.avatar}
                  alt={c.name}
                  style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: '14px' }}>{c.name}</span>
                    <span style={{ fontSize: '11px', color: '#7a8c94' }}>{c.time}</span>
                  </div>
                  <p style={{
                    margin: '3px 0 0',
                    fontSize: '12px',
                    color: '#7a8c94',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {c.lastMessage}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Decoy Right Active Chat Canvas */}
      <div style={{
        flex: 1,
        display: !selectedChat && window.innerWidth <= 768 ? 'none' : 'flex',
        flexDirection: 'column',
        backgroundColor: '#f8fafc',
        height: '100%'
      }}>
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <div style={{
              padding: '12px 20px',
              borderBottom: '1px solid #dfe6e8',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backgroundColor: '#ffffff'
            }}>
              {window.innerWidth <= 768 && (
                <button
                  onClick={() => setSelectedChat(null)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  <ArrowLeft size={20} />
                </button>
              )}
              <img
                src={selectedChat.avatar}
                alt={selectedChat.name}
                style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: '15px' }}>{selectedChat.name}</div>
                <div style={{ fontSize: '11px', color: '#10b981' }}>online</div>
              </div>
            </div>

            {/* Chat Messages */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: '16px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              {(chatMessages[selectedChat.id] || []).map((m) => {
                const isMe = m.from === 'me';
                return (
                  <div
                    key={m.id}
                    style={{
                      display: 'flex',
                      justifyContent: isMe ? 'flex-end' : 'flex-start'
                    }}
                  >
                    <div style={{
                      maxWidth: '75%',
                      padding: '10px 14px',
                      borderRadius: '16px',
                      backgroundColor: isMe ? '#82d82f' : '#ffffff',
                      color: '#0a2230',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
                      fontSize: '13px',
                      lineHeight: '1.4'
                    }}>
                      <div>{m.text}</div>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '3px',
                        fontSize: '10px',
                        marginTop: '4px',
                        color: 'rgba(10,34,48,0.65)'
                      }}>
                        <span>{m.time}</span>
                        {isMe && <CheckCheck size={12} color="#0a2230" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Chat Input */}
            <div style={{
              padding: '12px 18px',
              backgroundColor: '#ffffff',
              borderTop: '1px solid #dfe6e8',
              display: 'flex',
              gap: '10px',
              alignItems: 'center'
            }}>
              <input
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type a message..."
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  borderRadius: '24px',
                  border: '1px solid #dfe6e8',
                  fontSize: '13px',
                  outline: 'none',
                  backgroundColor: '#f3f5f5'
                }}
              />
              <button
                onClick={handleSend}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: '#0a2230',
                  color: '#ffffff',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'grid',
                  placeItems: 'center'
                }}
              >
                <Send size={16} />
              </button>
            </div>
          </>
        ) : (
          <div style={{
            flex: 1,
            display: 'grid',
            placeItems: 'center',
            color: '#7a8c94',
            textAlign: 'center',
            padding: '40px'
          }}>
            <div>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: '#e5eaea',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 16px',
                color: '#0a2230'
              }}>
                <Shield size={32} />
              </div>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#10222b', margin: '0 0 6px' }}>Decoy Safe Mode</h2>
              <p style={{ fontSize: '13px', maxWidth: '300px', margin: 0 }}>
                Select a conversation. Real sovereign messages remain locked in the encrypted enclave.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
