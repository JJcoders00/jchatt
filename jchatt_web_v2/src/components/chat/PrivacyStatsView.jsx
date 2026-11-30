import React, { useState } from 'react';
import { 
  Flame, 
  ShieldCheck, 
  Check, 
  Lock, 
  Smartphone, 
  Eye, 
  Radio, 
  Keyboard, 
  FileText, 
  ChevronRight,
  Zap,
  Cpu
} from 'lucide-react';
import JayMascot from './JayMascot';

export default function PrivacyStatsView({
  contacts = [],
  onSelectChat,
  onLaunchDisguise,
  onOpenMasks,
  onOpenVault,
  onOpenDuress
}) {
  const [shields, setShields] = useState({
    screenshotShield: true,
    hideIpInCalls: true,
    incognitoKeyboard: true,
    readReceiptsOff: true,
    linkPreviewsOff: true
  });

  const [missionDone, setMissionDone] = useState(false);

  const toggleShield = (key) => {
    setShields((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try { localStorage.setItem('jchatt_privacy_shields', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const days = [
    { day: 'M', checked: true },
    { day: 'T', checked: true },
    { day: 'W', checked: true },
    { day: 'T', checked: true },
    { day: 'F', checked: true },
    { day: 'S', checked: false },
    { day: 'S', checked: false }
  ];

  return (
    <div style={{
      width: '100%',
      height: '100%',
      overflowY: 'auto',
      backgroundColor: '#d3e8e5',
      color: '#0a2230',
      fontFamily: "'Sora', sans-serif",
      padding: '24px 32px 60px'
    }}>
      <div style={{ maxWidth: '680px', margin: '0 auto' }}>
        {/* Top Header */}
        <header style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px'
        }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 800, letterSpacing: '-0.03em' }}>
              Privacy Center
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#2d7a6b', fontWeight: 600 }}>
              Privacy score 92 of 100 · Level 4 Sovereign
            </p>
          </div>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            backgroundColor: '#ffffff',
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 4px 12px rgba(10,34,48,0.08)'
          }}>
            <ShieldCheck size={26} color="#2d9d86" />
          </div>
        </header>

        {/* 12 Day Streak Card */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(10px)',
          borderRadius: '24px',
          padding: '20px 24px',
          marginBottom: '16px',
          boxShadow: '0 8px 24px rgba(40,100,100,0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '50%',
              backgroundColor: '#ffe3d3',
              display: 'grid',
              placeItems: 'center'
            }}>
              <Flame size={30} color="#ff6a2b" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '-0.02em' }}>12 day streak</div>
              <div style={{ fontSize: '13px', color: '#7a8c94' }}>Your shields stayed active with zero DNS leaks</div>
            </div>
            <JayMascot size={52} />
          </div>

          {/* Days Row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
            {days.map((d, i) => (
              <div key={i} style={{ textAlign: 'center', flex: 1 }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#7a8c94', display: 'block', marginBottom: '6px' }}>
                  {d.day}
                </span>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  margin: '0 auto',
                  backgroundColor: d.checked ? '#82d82f' : '#e5eaea',
                  color: '#0a2230',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 800
                }}>
                  {d.checked ? <Check size={16} strokeWidth={3} /> : null}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Missions Card */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.85)',
          borderRadius: '24px',
          padding: '20px 24px',
          marginBottom: '16px',
          boxShadow: '0 8px 24px rgba(40,100,100,0.1)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <b style={{ fontSize: '16px' }}>Daily Missions</b>
            <span style={{
              backgroundColor: '#82d82f',
              color: '#0a2230',
              fontWeight: 800,
              fontSize: '11px',
              padding: '2px 8px',
              borderRadius: '8px'
            }}>
              +20 XP
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
            <span>Verify 3 contact safety numbers</span>
            <span style={{ fontWeight: 700 }}>{missionDone ? '3 / 3' : '1 / 3'}</span>
          </div>
          <div style={{
            height: '8px',
            borderRadius: '4px',
            backgroundColor: '#e5eaea',
            overflow: 'hidden',
            marginBottom: '12px'
          }}>
            <div style={{
              width: missionDone ? '100%' : '33%',
              height: '100%',
              backgroundColor: '#82d82f',
              borderRadius: '4px',
              transition: 'width 0.3s ease'
            }} />
          </div>
          {!missionDone && (
            <button
              onClick={() => setMissionDone(true)}
              style={{
                padding: '6px 14px',
                borderRadius: '12px',
                backgroundColor: '#0a2230',
                color: '#ffffff',
                border: 'none',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Complete Mission
            </button>
          )}
        </div>

        {/* Core Pillars Hub */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.85)',
          borderRadius: '24px',
          padding: '10px 18px',
          marginBottom: '16px',
          boxShadow: '0 8px 24px rgba(40,100,100,0.1)'
        }}>
          <div 
            onClick={onOpenMasks}
            style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 0', borderBottom: '1px solid #f0f2f5', cursor: 'pointer' }}
          >
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#0a2230', color: '#82d82f', display: 'grid', placeItems: 'center' }}>
              🎭
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '14px' }}>Masks</div>
              <div style={{ fontSize: '12px', color: '#7a8c94' }}>4 separate identities active</div>
            </div>
            <ChevronRight size={18} color="#7a8c94" />
          </div>

          <div 
            onClick={onOpenVault}
            style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 0', borderBottom: '1px solid #f0f2f5', cursor: 'pointer' }}
          >
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#0a2230', color: '#82d82f', display: 'grid', placeItems: 'center' }}>
              <Lock size={18} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '14px' }}>Secret Vault</div>
              <div style={{ fontSize: '12px', color: '#7a8c94' }}>PIN 7777 · confidential chats</div>
            </div>
            <ChevronRight size={18} color="#7a8c94" />
          </div>

          <div 
            onClick={onOpenDuress}
            style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 0', cursor: 'pointer' }}
          >
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#ffe3d3', color: '#ff6a2b', display: 'grid', placeItems: 'center' }}>
              <ShieldCheck size={18} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '14px' }}>Duress PIN</div>
              <div style={{ fontSize: '12px', color: '#ff6a2b' }}>PIN 8888/9999 · Decoy app armed</div>
            </div>
            <ChevronRight size={18} color="#7a8c94" />
          </div>
        </div>

        {/* Live Security Shield Toggles */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.85)',
          borderRadius: '24px',
          padding: '10px 18px',
          boxShadow: '0 8px 24px rgba(40,100,100,0.1)'
        }}>
          {[
            { key: 'screenshotShield', label: 'Screenshot shield', desc: 'Prevent screen recording & snapshots' },
            { key: 'hideIpInCalls', label: 'Hide my IP in calls', desc: 'Relay voice and video calls through peer mesh' },
            { key: 'incognitoKeyboard', label: 'Incognito keyboard', desc: 'Block system keyboard from learning keystrokes' },
            { key: 'readReceiptsOff', label: 'Read receipts off', desc: 'Never broadcast read ticks to recipients' },
            { key: 'linkPreviewsOff', label: 'Link previews off', desc: 'Prevent background web requests and IP leak' }
          ].map((item, idx, arr) => (
            <div
              key={item.key}
              onClick={() => toggleShield(item.key)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: idx < arr.length - 1 ? '1px solid #f0f2f5' : 'none',
                cursor: 'pointer'
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '14px' }}>{item.label}</div>
                <div style={{ fontSize: '12px', color: '#7a8c94' }}>{item.desc}</div>
              </div>
              <div style={{
                width: '44px',
                height: '26px',
                borderRadius: '13px',
                backgroundColor: shields[item.key] ? '#3fc26b' : '#c4d0d2',
                position: 'relative',
                transition: 'background-color 0.2s',
                flexShrink: 0
              }}>
                <div style={{
                  position: 'absolute',
                  top: '3px',
                  left: shields[item.key] ? '21px' : '3px',
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  backgroundColor: '#ffffff',
                  transition: 'left 0.2s',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
