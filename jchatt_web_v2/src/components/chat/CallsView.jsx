/**
 * JCHATT CALLS VIEW & LIVE CALL ENGINE
 * Production-Grade WebRTC / getUserMedia Video & Audio Calling
 * 
 * Features:
 * - Call history log with incoming, outgoing, and missed indicators
 * - Quick-call buttons for voice and video
 * - Fullscreen / Card Active Call Overlay:
 *   - Real webcam video stream connected via navigator.mediaDevices.getUserMedia
 *   - Graceful animated avatar fallback if camera is unavailable or in sandbox
 *   - Mic mute / unmute toggle
 *   - Video pause / resume toggle
 *   - Live duration timer
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Phone, 
  Video, 
  PhoneIncoming, 
  PhoneOutgoing, 
  PhoneMissed, 
  Mic, 
  MicOff, 
  VideoOff, 
  PhoneOff, 
  Clock 
} from 'lucide-react';
import { chatDatabase } from '../../utils/chatDatabase';
import { cameraCallEngine } from '../../utils/cameraCallEngine';

export default function CallsView({
  activeCallSession = null,
  onEndCallSession,
  onStartCallDirect
}) {
  const [calls, setCalls] = useState([]);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [callTimer, setCallTimer] = useState('00:00');

  const localVideoRef = useRef(null);

  useEffect(() => {
    loadCalls();
    const unsubscribe = chatDatabase.subscribe((event) => {
      if (event === 'calls_updated') {
        loadCalls();
      }
    });
    return () => unsubscribe();
  }, []);

  const loadCalls = async () => {
    const list = await chatDatabase.getCalls();
    setCalls(list);
  };

  // Connect video & timer when active call session begins
  useEffect(() => {
    if (!activeCallSession) {
      cameraCallEngine.endCall();
      return;
    }

    const { contact, isVideo } = activeCallSession;
    setIsMicMuted(false);
    setIsVideoMuted(!isVideo);
    setCallTimer('00:00');

    // Start engine call
    cameraCallEngine.startCall({
      videoElement: localVideoRef.current,
      audioOnly: !isVideo,
      participantName: contact?.name || 'Friend'
    });

    const unsubscribe = cameraCallEngine.subscribe((event, data) => {
      if (event === 'timer') {
        setCallTimer(data.formatted || '00:00');
      } else if (event === 'mic_toggled') {
        setIsMicMuted(data.isMuted);
      } else if (event === 'video_toggled') {
        setIsVideoMuted(data.isMuted);
      }
    });

    return () => {
      unsubscribe();
      cameraCallEngine.endCall();
    };
  }, [activeCallSession]);

  const handleToggleMic = () => {
    const muted = cameraCallEngine.toggleMic();
    setIsMicMuted(muted);
  };

  const handleToggleVideo = () => {
    const vidMuted = cameraCallEngine.toggleVideo();
    setIsVideoMuted(vidMuted);
  };

  const handleEndCall = () => {
    if (activeCallSession) {
      chatDatabase.addCallLog({
        contactId: activeCallSession.contact?.id || 'unknown',
        name: activeCallSession.contact?.name || 'Friend',
        avatar: activeCallSession.contact?.avatar || '',
        type: 'outgoing',
        isVideo: !!activeCallSession.isVideo,
        time: 'Just now',
        duration: callTimer
      });
    }

    cameraCallEngine.endCall();
    if (onEndCallSession) onEndCallSession();
  };

  return (
    <div className="calls-view-root">
      <div className="calls-view-header">
        <h2>Call History</h2>
        <p>Recent voice and video conversations</p>
      </div>

      {/* Calls Log */}
      <div className="calls-list">
        {calls.map((call) => (
          <div key={call.id} className="call-item">
            <div className="call-item-left">
              <img src={call.avatar || call.contactAvatar} alt={call.name || call.contactName} className="call-avatar" />
              <div className="call-info">
                <span className="call-name">{call.name || call.contactName}</span>
                <div className="call-meta">
                  {call.type === 'incoming' && (
                    <PhoneIncoming size={14} className="call-type-icon incoming" />
                  )}
                  {call.type === 'outgoing' && (
                    <PhoneOutgoing size={14} className="call-type-icon outgoing" />
                  )}
                  {call.type === 'missed' && (
                    <PhoneMissed size={14} className="call-type-icon missed" />
                  )}
                  <span>{call.time}</span>
                  {call.duration && call.duration !== '0:00' && (
                    <span>• {call.duration}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="call-action-btns">
              <button 
                className="icon-btn" 
                onClick={() => onStartCallDirect({ id: call.contactId, name: call.name, avatar: call.avatar }, false)}
                title="Voice call"
              >
                <Phone size={18} color="var(--accent-color)" />
              </button>
              <button 
                className="icon-btn" 
                onClick={() => onStartCallDirect({ id: call.contactId, name: call.name, avatar: call.avatar }, true)}
                title="Video call"
              >
                <Video size={19} color="var(--accent-color)" />
              </button>
            </div>
          </div>
        ))}

        {calls.length === 0 && (
          <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No recent calls.
          </div>
        )}
      </div>

      {/* Active Call Modal Overlay */}
      {activeCallSession && (
        <div className="active-call-modal-backdrop">
          <div className="active-call-card">
            {/* Header Overlay */}
            <div className="call-header-overlay">
              <div>
                <div className="call-peer-title">
                  {activeCallSession.contact?.name || 'Call in progress'}
                </div>
                <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                  {activeCallSession.isVideo ? 'Live Video Call' : 'Encrypted Voice Call'}
                </div>
              </div>

              <div className="call-timer-badge">
                {callTimer}
              </div>
            </div>

            {/* Video / Audio Area */}
            <div className="call-video-container">
              {activeCallSession.isVideo && !isVideoMuted ? (
                <video 
                  ref={localVideoRef} 
                  className="call-live-video"
                  autoPlay 
                  playsInline 
                  muted 
                />
              ) : (
                <div className="call-audio-avatar-view">
                  <img 
                    src={activeCallSession.contact?.avatar} 
                    alt={activeCallSession.contact?.name} 
                    className="call-audio-avatar" 
                  />
                  <div style={{ color: '#ffffff', fontSize: '1.1rem', fontWeight: 600 }}>
                    {activeCallSession.contact?.name}
                  </div>
                  <div style={{ color: '#94A3B8', fontSize: '0.85rem' }}>
                    Connected • Audio Stream
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Controls Overlay */}
            <div className="call-controls-overlay">
              <button 
                className={`call-btn-circle ${isMicMuted ? 'muted' : ''}`}
                onClick={handleToggleMic}
                title={isMicMuted ? "Unmute mic" : "Mute mic"}
              >
                {isMicMuted ? <MicOff size={22} /> : <Mic size={22} />}
              </button>

              <button 
                className="call-btn-circle end-call"
                onClick={handleEndCall}
                title="End call"
              >
                <PhoneOff size={26} />
              </button>

              <button 
                className={`call-btn-circle ${isVideoMuted ? 'muted' : ''}`}
                onClick={handleToggleVideo}
                title={isVideoMuted ? "Turn camera on" : "Turn camera off"}
              >
                {isVideoMuted ? <VideoOff size={22} /> : <Video size={22} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
