import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  PhoneOff,
  Shield,
  Lock,
  RefreshCw
} from 'lucide-react';
import './JchattCallModal.css';

export default function JchattCallModal({
  contact = {
    name: 'Alex Rivera',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCLFCCJScU9aRedSJe_qXOhNzrjGxHXBcIpe8vAKFiOEo2yMEw2MG8aXIO2ocnEMgl9uGJdyNINaVSzcZLTscXnhnDFT3s_gk6vbZhJ7FDrepF8laiQun6ZLEgHbovNlYMAyhrNR9D9ZsggPDZ6Vtnf-ogcTs_1Q9l8jsYd1HkoV2H7C0LXw95mXCLwSnJeBuXM983kIDOe2frtonQ_YPPxL_fA7WBqcE9eZPOqxB4BqyZBFNbBeXubWRbtrjRfMIv70nSYhTwchKTO'
  },
  isVideo = false,
  onClose
}) {
  const [duration, setDuration] = useState(0);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoActive, setIsVideoActive] = useState(isVideo);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [cameraFacing, setCameraFacing] = useState('user'); // 'user' | 'environment'
  const [hasCameraStream, setHasCameraStream] = useState(false);

  const localVideoRef = useRef(null);
  const streamRef = useRef(null);

  // Call timer
  useEffect(() => {
    const timer = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format seconds to mm:ss
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Connect local camera stream
  useEffect(() => {
    let localStream = null;

    const startMedia = async () => {
      try {
        if (navigator?.mediaDevices?.getUserMedia) {
          localStream = await navigator.mediaDevices.getUserMedia({
            video: isVideoActive ? { facingMode: cameraFacing } : false,
            audio: true
          });
          streamRef.current = localStream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = localStream;
          }
          setHasCameraStream(true);
        }
      } catch (err) {
        console.warn('Live camera feed not granted or unavailable, falling back to simulated stream:', err);
        setHasCameraStream(false);
      }
    };

    if (isVideoActive) {
      startMedia();
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [isVideoActive, cameraFacing]);

  const handleEndCall = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    if (window.navigator?.vibrate) {
      window.navigator.vibrate(50);
    }
    onClose && onClose();
  };

  const toggleMic = () => {
    setIsMicMuted((prev) => !prev);
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = isMicMuted;
      });
    }
  };

  const toggleVideo = () => {
    setIsVideoActive((prev) => !prev);
  };

  const flipCamera = () => {
    setCameraFacing((prev) => (prev === 'user' ? 'environment' : 'user'));
  };

  return (
    <div className="jchatt-call-backdrop" onClick={handleEndCall}>
      <div className="jchatt-call-viewport" onClick={(e) => e.stopPropagation()}>
        {/* If video call is active and camera granted */}
        {isVideoActive && (
          <>
            {hasCameraStream ? (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="jchatt-call-video-layer"
              />
            ) : (
              /* High-tech simulated holographic video feed */
              <div
                className="jchatt-call-video-layer"
                style={{
                  background: 'linear-gradient(135deg, #090c13 0%, #16242a 50%, #0c1820 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <img
                  src={contact.avatar}
                  alt={contact.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: 'brightness(0.7) contrast(1.1)'
                  }}
                />
              </div>
            )}
            <div className="jchatt-call-video-overlay"></div>

            {/* Local Pip Stream */}
            <div className="jchatt-call-pip-stream">
              {hasCameraStream ? (
                <video
                  ref={(el) => {
                    if (el && streamRef.current) el.srcObject = streamRef.current;
                  }}
                  autoPlay
                  playsInline
                  muted
                  className="jchatt-call-pip-video"
                />
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#10131a',
                    color: '#77d8b9',
                    fontSize: 11
                  }}
                >
                  <span>You (Live)</span>
                </div>
              )}
            </div>
          </>
        )}

        {/* Audio Radar Background when Video is off */}
        {!isVideoActive && (
          <div className="jchatt-call-audio-bg">
            <div className="jchatt-call-radar-ring ring-1"></div>
            <div className="jchatt-call-radar-ring ring-2"></div>
            <div className="jchatt-call-radar-ring ring-3"></div>
          </div>
        )}

        {/* Top Bar with E2EE Badge and Duration */}
        <div className="jchatt-call-top-bar">
          <div className="jchatt-call-e2ee-badge">
            <Lock size={12} strokeWidth={2.8} />
            <span>Signal Protocol E2EE Active</span>
          </div>
          <h2 className="jchatt-call-caller-name">{contact.name}</h2>
          <span className="jchatt-call-status-label">{formatTime(duration)}</span>
        </div>

        {/* Center Avatar (when video is off) */}
        {!isVideoActive && (
          <div className="jchatt-call-center-info">
            <div className="jchatt-call-avatar-outer">
              <div className="jchatt-call-avatar-inner">
                <img
                  src={contact.avatar}
                  alt={contact.name}
                  className="jchatt-call-avatar-img"
                />
              </div>
            </div>
          </div>
        )}

        {/* Bottom Floating Control Dock */}
        <div className="jchatt-call-controls-dock">
          <div className="jchatt-call-buttons-row">
            {/* Speaker Toggle */}
            <button
              className={`jchatt-call-dock-btn ${!isSpeakerOn ? 'active-off' : ''}`}
              onClick={() => setIsSpeakerOn((prev) => !prev)}
              aria-label="Speaker"
              title="Toggle Speaker"
            >
              {isSpeakerOn ? <Volume2 size={22} /> : <VolumeX size={22} />}
            </button>

            {/* Video Toggle */}
            <button
              className={`jchatt-call-dock-btn ${!isVideoActive ? 'active-off' : ''}`}
              onClick={toggleVideo}
              aria-label="Video"
              title="Toggle Camera"
            >
              {isVideoActive ? <Video size={22} /> : <VideoOff size={22} />}
            </button>

            {/* Camera Flip (if video on) */}
            {isVideoActive && (
              <button
                className="jchatt-call-dock-btn"
                onClick={flipCamera}
                aria-label="Flip Camera"
                title="Flip Camera"
              >
                <RefreshCw size={20} />
              </button>
            )}

            {/* Mic Mute Toggle */}
            <button
              className={`jchatt-call-dock-btn ${isMicMuted ? 'active-off' : ''}`}
              onClick={toggleMic}
              aria-label="Microphone"
              title="Toggle Microphone"
            >
              {isMicMuted ? <MicOff size={22} /> : <Mic size={22} />}
            </button>

            {/* End Call Button */}
            <button
              className="jchatt-call-dock-btn end-call-btn"
              onClick={handleEndCall}
              aria-label="End Call"
              title="End Call"
            >
              <PhoneOff size={26} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
