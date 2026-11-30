import React, { useState, useEffect, useRef } from 'react';
import { Video, VideoOff, Mic, MicOff, Headphones, PhoneOff, X, Users, MessageSquare } from 'lucide-react';
import { cameraCallEngine } from '../../utils/cameraCallEngine';
import './VideoRoomModal.css';

const PARTICIPANTS = [
  { id: 1, name: 'Davies', img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80', isMuted: false, isSpeaking: true },
  { id: 2, name: 'Sarah Rollins', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80', isMuted: false, isSpeaking: false },
  { id: 3, name: 'Alex - Vanguard', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80', isMuted: true, isSpeaking: false },
  { id: 4, name: 'Jenny Wilson', img: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&auto=format&fit=crop&q=80', isMuted: false, isSpeaking: false },
  { id: 5, name: 'Malcolm', img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80', isMuted: false, isSpeaking: false }
];

export default function VideoRoomModal({ roomTitle = 'Room Chat', onClose }) {
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [callDuration, setCallDuration] = useState('00:00');
  const localVideoRef = useRef(null);

  useEffect(() => {
    // Start live camera engine and attach to local video element
    if (localVideoRef.current) {
      cameraCallEngine.startCall({
        videoElement: localVideoRef.current,
        participantName: 'You (Annette)'
      });
    }

    const unsubscribe = cameraCallEngine.subscribe((event, data) => {
      if (event === 'timer') {
        setCallDuration(data.formatted);
      } else if (event === 'mic_toggled') {
        setIsMicOn(!data.isMuted);
      } else if (event === 'video_toggled') {
        setIsVideoOn(!data.isMuted);
      }
    });

    return () => {
      unsubscribe();
      cameraCallEngine.endCall();
    };
  }, []);

  const handleToggleMic = () => {
    const isMuted = cameraCallEngine.toggleMic();
    setIsMicOn(!isMuted);
  };

  const handleToggleVideo = () => {
    const isMuted = cameraCallEngine.toggleVideo();
    setIsVideoOn(!isMuted);
  };

  const handleEndCall = () => {
    cameraCallEngine.endCall();
    onClose && onClose();
  };

  return (
    <div className="video-room-backdrop" onClick={handleEndCall}>
      <div className="video-room-container" onClick={(e) => e.stopPropagation()}>
        {/* Top Room Header */}
        <div className="room-header-bar">
          <button className="room-back-btn" onClick={handleEndCall}>
            <X size={20} color="#ffffff" />
          </button>
          <div className="room-title-block">
            <h3 className="room-title-text">{roomTitle}</h3>
            <span className="room-subtitle">{callDuration} • 6 People Active • Sovereign E2EE</span>
          </div>
          <div className="room-badge-indicator">
            <Users size={14} color="#6366f1" />
            <span>6</span>
          </div>
        </div>

        {/* 6-Grid Video Tiles */}
        <div className="room-video-grid">
          {PARTICIPANTS.map((participant) => (
            <div
              key={participant.id}
              className={`video-tile ${participant.isSpeaking ? 'speaking-border' : ''}`}
            >
              <img src={participant.img} alt={participant.name} className="tile-video-stream" />
              <div className="tile-overlay-info">
                <span className="tile-name">{participant.name}</span>
                <div className="tile-indicators">
                  {participant.isMuted ? (
                    <MicOff size={13} color="#ef4444" />
                  ) : (
                    <Mic size={13} color="#10b981" />
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* User's REAL Live Camera Stream Tile */}
          <div className="video-tile you-tile">
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="tile-video-stream live-camera-stream"
              style={{ objectFit: 'cover', width: '100%', height: '100%' }}
            />
            <div className="tile-overlay-info">
              <span className="tile-name">You (Live Camera)</span>
              <div className="tile-indicators">
                {!isMicOn ? (
                  <MicOff size={13} color="#ef4444" />
                ) : (
                  <Mic size={13} color="#10b981" />
                )}
                {!isVideoOn && <VideoOff size={13} color="#ef4444" style={{ marginLeft: 4 }} />}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Floating Control Dock */}
        <div className="room-controls-dock">
          <button
            className={`control-pill-btn ${!isVideoOn ? 'btn-disabled' : ''}`}
            onClick={handleToggleVideo}
            title={isVideoOn ? "Turn Camera Off" : "Turn Camera On"}
          >
            {isVideoOn ? <Video size={20} /> : <VideoOff size={20} color="#ef4444" />}
          </button>

          <button
            className={`control-pill-btn ${!isAudioOn ? 'btn-disabled' : ''}`}
            onClick={() => setIsAudioOn((prev) => !prev)}
            title="Toggle Headphone Audio"
          >
            <Headphones size={20} />
          </button>

          <button
            className={`control-pill-btn ${!isMicOn ? 'btn-disabled' : ''}`}
            onClick={handleToggleMic}
            title={isMicOn ? "Mute Microphone" : "Unmute Microphone"}
          >
            {isMicOn ? <Mic size={20} /> : <MicOff size={20} color="#ef4444" />}
          </button>

          <button className="control-pill-btn btn-end-call" onClick={handleEndCall} title="End Call">
            <PhoneOff size={22} color="#ffffff" />
          </button>
        </div>
      </div>
    </div>
  );
}
