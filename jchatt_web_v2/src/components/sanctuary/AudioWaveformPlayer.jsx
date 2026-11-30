import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause } from 'lucide-react';
import './AudioWaveformPlayer.css';

const DEFAULT_BARS = [4, 8, 14, 18, 12, 6, 16, 22, 19, 14, 10, 15, 20, 16, 12, 18, 22, 16, 8, 12, 18, 14, 8, 5];

export default function AudioWaveformPlayer({
  duration = '2:19',
  isSent = false,
  audioUrl = null,
  bars = null
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentProgress, setCurrentProgress] = useState(0);
  const audioRef = useRef(null);
  const activeBars = Array.isArray(bars) && bars.length > 0 ? bars : DEFAULT_BARS;

  useEffect(() => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.ontimeupdate = () => {
        if (audio.duration) {
          setCurrentProgress((audio.currentTime / audio.duration) * 100);
        }
      };

      audio.onended = () => {
        setIsPlaying(false);
        setCurrentProgress(0);
      };

      return () => {
        audio.pause();
        audioRef.current = null;
      };
    } else {
      let timer;
      if (isPlaying) {
        timer = setInterval(() => {
          setCurrentProgress((prev) => {
            if (prev >= 100) {
              setIsPlaying(false);
              return 0;
            }
            return prev + 3;
          });
        }, 150);
      }
      return () => clearInterval(timer);
    }
  }, [audioUrl, isPlaying]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch((err) => {
          console.warn('Audio playback error:', err);
          // Fallback timer play if autoplay policy or format issue
          setIsPlaying(true);
        });
      }
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  return (
    <div className={`audio-waveform-pill ${isSent ? 'sent-audio' : 'received-audio'}`}>
      <button className="audio-play-toggle" onClick={togglePlay} title={isPlaying ? "Pause" : "Play"}>
        {isPlaying ? <Pause size={14} /> : <Play size={14} className="play-icon-offset" />}
      </button>

      {/* Waveform Bars */}
      <div className="waveform-bars-track">
        {activeBars.map((height, idx) => {
          const barPct = (idx / activeBars.length) * 100;
          const isFilled = currentProgress >= barPct;
          return (
            <div
              key={idx}
              className={`waveform-bar ${isFilled ? 'bar-filled' : ''} ${isPlaying ? 'bar-animating' : ''}`}
              style={{
                height: `${Math.max(4, Math.min(26, height))}px`,
                animationDelay: `${(idx % 5) * 0.1}s`
              }}
            ></div>
          );
        })}
      </div>

      <span className="audio-time-label">{duration}</span>
    </div>
  );
}
