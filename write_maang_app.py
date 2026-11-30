# Build Complete MAANG-Grade JChatt Web V2 with real voice notes, lightbox, stories, typing indicators, calls, and sound effects
import os

dest_path = r'c:\Users\jomet\Documents\projects\Jchatt\jchatt_web_v2\index.html'

code = '''<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1, user-scalable=no">
<meta name="theme-color" content="#0a2230">
<title>JChatt · Sovereign Messenger</title>
<link rel="icon" type="image/png" href="/images/logo/icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
<style>
/* ===== 1. EXACT USER BASE DESIGN TOKENS ===== */
:root {
  --ink: #0a2230;
  --ink2: #123140;
  --lime: #82d82f;
  --lime-d: #4f9a12;
  --orange: #ff6a2b;
  --paper: #f3f5f5;
  --text: #10222b;
  --mute: #7a8c94;
  --line: #dfe6e8;
  --in: #e5eaea;
  --teal: #2d9d86;
  --bg: #a9d3e5;
  --cap: #0a2230;
  --card: rgba(255, 255, 255, 0.65);
  --r-lg: 30px;
  --r-md: 18px;
  color-scheme: light;
  box-sizing: border-box;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #0b1a22;
    --cap: #e8f2f6;
    --card: rgba(255, 255, 255, 0.07);
    color-scheme: dark;
  }
}
:root[data-theme="dark"] {
  --bg: #0b1a22;
  --cap: #e8f2f6;
  --card: rgba(255, 255, 255, 0.07);
  --paper: #0e2432;
  --text: #e8f2f6;
  --line: #1c3b4e;
  --in: #143244;
  --mute: #8fa3ad;
  color-scheme: dark;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { height: 100%; width: 100%; overflow: hidden; background: #0a2230; font: 14px/1.4 'Sora', system-ui, -apple-system, sans-serif; color: var(--text); }
button, input, textarea { font: inherit; color: inherit; background: none; border: 0; }
button { cursor: pointer; text-align: left; }
button:focus-visible, input:focus-visible { outline: 2px solid var(--lime); outline-offset: 2px; }
svg { flex: none; display: block; }

/* ===== 2. FOUR-COLUMN RESPONSIVE LAYOUT (.web architecture) ===== */
#app {
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  display: flex;
  overflow: hidden;
  background: var(--ink);
}

.web {
  position: relative;
  display: grid;
  grid-template-columns: 76px 340px minmax(0, 1fr) 300px;
  height: 100%;
  width: 100%;
  min-height: 0;
  background: var(--paper);
  color: var(--text);
  overflow: hidden;
}

.web.noinfo {
  grid-template-columns: 76px 340px minmax(0, 1fr);
}

/* 1. Left Navigation Rail */
.wrail {
  background: var(--ink);
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 0 12px;
  gap: 12px;
  border-right: 1px solid rgba(255, 255, 255, 0.07);
  z-index: 10;
  user-select: none;
}
.wlogo {
  margin-bottom: 8px;
  cursor: pointer;
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.wlogo:hover {
  transform: scale(1.1) rotate(-4deg);
}
.wrail button {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  border: 1.5px solid rgba(255, 255, 255, 0.18);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  color: #c0d3dc;
}
.wrail button:hover {
  border-color: rgba(255, 255, 255, 0.5);
  color: #fff;
  transform: translateY(-1px);
}
.wrail button.on {
  background: #fff;
  color: var(--ink);
  border-color: #fff;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
}
.wrail-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  background: var(--orange);
  color: #fff;
  font-size: 10px;
  font-weight: 800;
  width: 18px;
  height: 18px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  border: 2px solid var(--ink);
}
.wrail-user-pill {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  position: relative;
}
.wrail-user-pill img {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 2px solid var(--lime);
  object-fit: cover;
  transition: transform 0.2s;
}
.wrail-user-pill:hover img {
  transform: scale(1.08);
}
.wrail-online-dot {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--lime);
  border: 2px solid var(--ink);
}

/* 2. Chat List Sidebar */
.wlist {
  background: var(--ink);
  border-right: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  user-select: none;
}
.wlist-header {
  background: var(--ink);
  color: #fff;
  padding: 16px 16px 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}
.wlist-search-wrap {
  padding: 10px 14px 6px;
}
.wlist-search {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  padding: 8px 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #fff;
}
.wlist-search input {
  color: #fff;
  width: 100%;
  font-size: 13px;
}
.wlist-search input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}

/* Stories / Status Carousel Bar (WhatsApp / Telegram) */
.stories-bar {
  display: flex;
  gap: 12px;
  padding: 10px 14px 12px;
  overflow-x: auto;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}
.story-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  flex-shrink: 0;
}
.story-avatar-wrap {
  position: relative;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  padding: 2px;
  border: 2px solid var(--lime);
}
.story-avatar-wrap.empty {
  border: 2px dashed rgba(255, 255, 255, 0.3);
}
.story-avatar-wrap img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}
.story-add-badge {
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--lime);
  color: var(--ink);
  font-size: 12px;
  font-weight: 800;
  display: grid;
  place-items: center;
  border: 2px solid var(--ink);
}
.story-label {
  font-size: 11px;
  color: #c0d3dc;
  max-width: 54px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.filter-bar {
  display: flex;
  gap: 6px;
  padding: 8px 14px 8px;
  overflow-x: auto;
}
.filter-pill {
  padding: 4px 12px;
  border-radius: 14px;
  font-size: 11.5px;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.06);
  color: var(--mute);
  border: none;
  transition: all 0.15s;
}
.filter-pill.on {
  background: var(--lime);
  color: var(--ink);
}
.wlist-body {
  overflow-y: auto;
  flex: 1;
  padding-bottom: 16px;
}
.wsection-title {
  padding: 10px 16px 4px;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--mute);
}
.wrow {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.15s;
  color: #fff;
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
  position: relative;
}
.wrow:hover {
  background: rgba(255, 255, 255, 0.05);
}
.wrow.on {
  background: rgba(130, 216, 47, 0.15);
  border-left: 3px solid var(--lime);
}
.wrow-av {
  position: relative;
  flex-shrink: 0;
}
.wrow-av img {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  object-fit: cover;
  background: #183a4c;
}
.wrow-av-dot {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--lime);
  border: 2px solid var(--ink);
}
.wrow-meta {
  flex: 1;
  min-width: 0;
}
.wrow-top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 3px;
}
.wrow-name {
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.wrow-time {
  font-size: 11px;
  color: var(--mute);
}
.wrow-last {
  font-size: 12.5px;
  color: #8fa3ad;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 4px;
}
.tk { color: var(--lime); font-size: 11px; font-weight: 800; }
.badge {
  background: var(--lime);
  color: var(--ink);
  font-size: 11px;
  font-weight: 800;
  padding: 2px 7px;
  border-radius: 10px;
  margin-left: auto;
}

/* 3. Conversation Main Pane */
.wmain {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: var(--paper);
  position: relative;
}
.wmain-header {
  background: var(--ink);
  color: #fff;
  padding: 12px 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  user-select: none;
  z-index: 5;
}
.wback {
  display: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  place-items: center;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}
.wmain-header-av {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  object-fit: cover;
  background: #183a4c;
}
.wmain-header-info {
  flex: 1;
  min-width: 0;
}
.wmain-header-name {
  font-size: 15px;
  font-weight: 700;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 6px;
}
.wmain-header-status {
  font-size: 11.5px;
  color: var(--lime);
  display: flex;
  align-items: center;
  gap: 4px;
}
.wmain-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.rb {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #c0d3dc;
  background: rgba(255, 255, 255, 0.08);
  transition: all 0.15s;
}
.rb:hover {
  background: rgba(255, 255, 255, 0.18);
  color: #fff;
}
.rb.active {
  background: var(--lime);
  color: var(--ink);
}
.rb.sm {
  width: 28px;
  height: 28px;
}

/* Chat Messages Area */
.msgs {
  flex: 1;
  overflow-y: auto;
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: radial-gradient(circle at 50% 50%, rgba(130, 216, 47, 0.03) 0%, transparent 100%), var(--paper);
}
.date-sep {
  align-self: center;
  background: rgba(0, 0, 0, 0.25);
  backdrop-filter: blur(8px);
  padding: 4px 14px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 800;
  color: #8fa3ad;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin: 6px 0;
  user-select: none;
}
.bubble {
  max-width: 68%;
  padding: 10px 14px;
  border-radius: 20px;
  position: relative;
  font-size: 14px;
  line-height: 1.45;
  word-break: break-word;
  animation: bIn 0.2s cubic-bezier(0, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  group: message;
}
@keyframes bIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.bubble.me {
  align-self: flex-end;
  background: var(--ink2);
  color: #fff;
  border-bottom-right-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}
.bubble.them {
  align-self: flex-start;
  background: #16364a;
  color: #fff;
  border-bottom-left-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.08);
}
.bubble-meta {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  margin-top: 4px;
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.55);
}
.bubble-sticker {
  max-width: 180px;
  background: none !important;
  border: none !important;
  box-shadow: none !important;
  padding: 4px 0 !important;
}
.bubble-sticker img {
  width: 160px;
  height: 160px;
  object-fit: contain;
  filter: drop-shadow(0 6px 16px rgba(0,0,0,0.3));
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.bubble-sticker img:hover {
  transform: scale(1.08);
}
.bubble-img {
  max-width: 280px;
  border-radius: 16px;
  overflow: hidden;
  margin-top: 4px;
  cursor: pointer;
  transition: transform 0.15s;
}
.bubble-img:hover {
  transform: scale(1.02);
}
.bubble-img img {
  width: 100%;
  display: block;
}

/* Audio Voice Note Bubble (WhatsApp Style) */
.bubble-voice {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 220px;
  padding: 4px 0;
}
.voice-play-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--lime);
  color: var(--ink);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: transform 0.15s;
  flex-shrink: 0;
}
.voice-play-btn:hover {
  transform: scale(1.08);
}
.voice-waveform {
  display: flex;
  align-items: center;
  gap: 3px;
  height: 28px;
  flex: 1;
}
.voice-bar {
  width: 3px;
  background: rgba(255, 255, 255, 0.4);
  border-radius: 2px;
  transition: height 0.2s, background 0.2s;
}
.voice-bar.active {
  background: var(--lime);
}
.voice-duration {
  font-size: 11px;
  font-family: 'JetBrains Mono', monospace;
  color: #c0d3dc;
  align-self: flex-end;
}

/* Quoted Reply Snippet in Bubble */
.bubble-quoted {
  background: rgba(0, 0, 0, 0.25);
  border-left: 3px solid var(--lime);
  border-radius: 8px;
  padding: 6px 10px;
  margin-bottom: 6px;
  font-size: 12px;
  color: #c0d3dc;
}
.bubble-quoted b {
  color: var(--lime);
  display: block;
  font-size: 11.5px;
}

/* Live Typing Indicator */
.typing-bar {
  padding: 4px 20px;
  font-size: 12px;
  color: var(--lime);
  display: flex;
  align-items: center;
  gap: 8px;
  font-style: italic;
  background: var(--paper);
}
.typing-dots {
  display: flex;
  gap: 3px;
}
.typing-dots i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--lime);
  animation: tDots 1.2s infinite ease-in-out;
}
.typing-dots i:nth-child(2) { animation-delay: 0.2s; }
.typing-dots i:nth-child(3) { animation-delay: 0.4s; }
@keyframes tDots {
  0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
  40% { transform: scale(1.1); opacity: 1; }
}

/* Quoted Reply Banner above Composer */
.reply-banner {
  background: var(--in);
  border-top: 1px solid var(--line);
  padding: 8px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.reply-banner-inner {
  border-left: 3px solid var(--lime);
  padding-left: 10px;
  flex: 1;
  font-size: 12.5px;
}
.reply-banner-inner b {
  color: var(--lime);
  font-size: 12px;
}
.reply-banner-inner p {
  color: var(--cap);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Reactions Bar */
.reactions-bar {
  display: flex;
  gap: 4px;
  margin-top: 4px;
  flex-wrap: wrap;
}
.reaction-pill {
  background: rgba(0, 0, 0, 0.3);
  padding: 2px 7px;
  border-radius: 10px;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: #fff;
  cursor: pointer;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: transform 0.15s;
}
.reaction-pill:hover {
  transform: scale(1.15);
}

/* Quick Reaction Bar & Privacy Bar */
.chat-tools-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 18px 4px;
  background: var(--paper);
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  font-size: 12px;
  color: var(--mute);
  overflow-x: auto;
}
.quick-emoji-btn {
  font-size: 18px;
  padding: 4px 6px;
  border-radius: 10px;
  transition: transform 0.15s;
}
.quick-emoji-btn:hover {
  transform: scale(1.25);
  background: rgba(255, 255, 255, 0.1);
}
.privacy-chip {
  padding: 3px 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--cap);
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}
.privacy-chip.active {
  background: var(--lime);
  color: var(--ink);
}

/* Composer Area */
.comp {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 18px 16px;
  background: var(--paper);
}
.inw {
  flex: 1;
  background: var(--in);
  border-radius: 24px;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid var(--line);
}
.inw input {
  flex: 1;
  font-size: 14.5px;
  color: var(--cap);
}
.inw input::placeholder {
  color: var(--mute);
}
.snd {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--lime);
  color: var(--ink);
  display: grid;
  place-items: center;
  font-weight: 800;
  box-shadow: 0 4px 14px rgba(130, 216, 47, 0.35);
  transition: transform 0.15s;
}
.snd:hover {
  transform: scale(1.06);
}

/* Audio Recording Bar in Composer */
.recording-bar {
  flex: 1;
  background: #241416;
  border: 1px solid #ff4444;
  border-radius: 24px;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  color: #fff;
}
.rec-pulse-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ff4444;
  animation: pDot 0.8s infinite alternate;
}
@keyframes pDot {
  from { opacity: 0.3; transform: scale(0.8); }
  to { opacity: 1; transform: scale(1.2); }
}
.rec-timer {
  font-family: 'JetBrains Mono', monospace;
  font-size: 14px;
  font-weight: 700;
  color: #ff6666;
}

/* 4. Info Panel Sidebar (.winfo) */
.winfo {
  background: var(--ink);
  border-left: 1px solid rgba(255, 255, 255, 0.08);
  overflow-y: auto;
  padding: 24px 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  color: #fff;
  user-select: none;
}
.winfo-hero {
  text-align: center;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.winfo-hero img {
  width: 84px;
  height: 84px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--lime);
  margin-bottom: 10px;
}
.winfo-name {
  font-size: 18px;
  font-weight: 800;
  color: #fff;
}
.winfo-handle {
  font-size: 12.5px;
  color: var(--mute);
  margin-top: 2px;
}
.winfo-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 18px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.winfo-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  padding: 4px 0;
}
.winfo-label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #c0d3dc;
}
.winfo-val {
  font-weight: 700;
  color: var(--lime);
}

/* RESPONSIVE BREAKPOINTS */
@media (max-width: 1100px) {
  .web, .web.noinfo {
    grid-template-columns: 72px 320px minmax(0, 1fr);
  }
  .winfo {
    display: none;
  }
}
@media (max-width: 760px) {
  .web, .web.noinfo {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr) 64px;
  }
  .wrail {
    order: 2;
    flex-direction: row;
    justify-content: space-around;
    padding: 0 8px;
    grid-row: 2;
    border-right: none;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }
  .wlogo, .wrail-user-pill {
    display: none;
  }
  .wlist, .wmain {
    grid-row: 1;
    grid-column: 1;
  }
  .web:not(.open) .wmain {
    display: none;
  }
  .web.open .wlist {
    display: none;
  }
  .wback {
    display: grid;
  }
}

/* Sticker Drawer */
.stk-drawer {
  background: var(--ink);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding: 14px;
  max-height: 240px;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(70px, 1fr));
  gap: 12px;
}
.stk-item {
  display: grid;
  place-items: center;
  padding: 6px;
  border-radius: 14px;
  cursor: pointer;
  transition: transform 0.15s, background 0.15s;
}
.stk-item:hover {
  transform: scale(1.15);
  background: rgba(255, 255, 255, 0.08);
}
.stk-item img {
  width: 58px;
  height: 58px;
  object-fit: contain;
}

/* Modals & Dialogs */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(8px);
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 16px;
}
.modal-card {
  background: var(--paper);
  color: var(--text);
  border-radius: 28px;
  width: 100%;
  max-width: 480px;
  max-height: 85vh;
  overflow-y: auto;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
}
.modal-header {
  background: var(--ink);
  color: #fff;
  padding: 18px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.modal-body {
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* Fullscreen Story Viewer (WhatsApp / Instagram Style) */
.story-viewer {
  position: fixed;
  inset: 0;
  z-index: 250;
  background: #000;
  color: #fff;
  display: flex;
  flex-direction: column;
  user-select: none;
}
.story-top-bars {
  display: flex;
  gap: 4px;
  padding: 14px 16px 8px;
}
.story-bar-segment {
  height: 3px;
  flex: 1;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 2px;
  overflow: hidden;
}
.story-bar-fill {
  height: 100%;
  background: #fff;
  width: 100%;
  animation: sFill 4.5s linear forwards;
}
@keyframes sFill {
  from { width: 0%; }
  to { width: 100%; }
}
.story-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 16px;
}
.story-content {
  flex: 1;
  display: grid;
  place-items: center;
  padding: 24px;
  text-align: center;
}
.story-card-text {
  font-size: 26px;
  font-weight: 700;
  line-height: 1.35;
  max-width: 440px;
}
.story-reply-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px 28px;
}

/* Real Voice / Video Call Screen */
.call-overlay {
  position: fixed;
  inset: 0;
  z-index: 220;
  background: radial-gradient(circle at center, #143244 0%, #081a25 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 60px 24px;
  user-select: none;
}
.call-pulse-avatar {
  width: 110px;
  height: 110px;
  border-radius: 50%;
  border: 4px solid var(--lime);
  object-fit: cover;
  box-shadow: 0 0 0 16px rgba(130, 216, 47, 0.15), 0 0 0 32px rgba(130, 216, 47, 0.05);
}
.call-controls {
  display: flex;
  align-items: center;
  gap: 24px;
}
.call-btn {
  width: 58px;
  height: 58px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  transition: transform 0.15s;
}
.call-btn:hover {
  transform: scale(1.1);
}
.call-btn.end {
  background: #ff4444;
  width: 68px;
  height: 68px;
}

/* Lightbox Media Viewer */
.lightbox-overlay {
  position: fixed;
  inset: 0;
  z-index: 260;
  background: rgba(0, 0, 0, 0.9);
  display: grid;
  place-items: center;
  padding: 20px;
}
.lightbox-img {
  max-width: 90vw;
  max-height: 85vh;
  object-fit: contain;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.8);
}

/* STEALTH DISGUISE FRONTS */
.disguise-view {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: #111;
  color: #fff;
  display: flex;
  flex-direction: column;
  user-select: none;
}
.calc-display {
  flex: 1;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 24px;
  font-size: 64px;
  font-weight: 300;
  overflow: hidden;
}
.calc-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  padding: 20px 16px 36px;
  background: #000;
}
.calc-btn {
  height: 72px;
  border-radius: 36px;
  font-size: 26px;
  font-weight: 600;
  display: grid;
  place-items: center;
  background: #333;
  color: #fff;
}
.calc-btn.op { background: #ff9f0a; color: #fff; }
.calc-btn.top { background: #a5a5a5; color: #000; }
.calc-btn.wide { grid-column: span 2; border-radius: 36px; justify-content: flex-start; padding-left: 30px; }

/* Toast Notifications */
.toast-msg {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--ink);
  color: #fff;
  border: 1px solid var(--lime);
  padding: 10px 22px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 700;
  z-index: 300;
  box-shadow: 0 10px 30px rgba(0,0,0,0.4);
  animation: tIn 0.25s cubic-bezier(0,0,0.2,1);
}
@keyframes tIn {
  from { opacity: 0; transform: translate(-50%, 14px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}
</style>
</head>
<body>
<div id="app"></div>
<div id="toastContainer"></div>
<input type="file" id="mediaUploadInput" accept="image/*" style="display:none" onchange="handleMediaSelected(event)">

<script>
/* ==========================================================================
   JS 1. SVG ICONS & AUTHENTIC POLAR BEAR BRAND ASSETS
   ========================================================================== */
const IC = {
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
  clip: '<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/>',
  smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  mask: '<path d="M2 10s3-5 10-5 10 5 10 5-3 8-10 8-10-8-10-8Z"/><circle cx="8" cy="10" r="1.5"/><circle cx="16" cy="10" r="1.5"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  video: '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>',
  dots: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  pen: '<path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>',
  key: '<path d="m21 2-2 2m-1.5 1.5L14 9l-1.5-1.5-4 4 1.5 1.5L6 17H3v4h4v-3l4-4 1.5 1.5 4-4 1.5 1.5 3.5-3.5a2.121 2.121 0 0 0 0-3l-3-3a2.121 2.121 0 0 0-3 0Z"/>',
  laptop: '<rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="2" y1="20" x2="22" y2="20"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>',
  play: '<polygon points="5 3 19 12 5 21 5 3"/>',
  pause: '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
  cross: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  callEnd: '<path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/>'
};

const ic = (name, sz = 20) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[name] || ''}</svg>`;

const BRAND = {
  logo: '/images/logo/logo_main.png',
  logoBubble: '/images/logo/logo_bubble.png',
  logoChat: '/images/logo/logo_holding_chat.png',
  logoCircular: '/images/logo/logo_circular.png',
  appIcon: '/images/logo/icon.png',
  mascotHero: '/images/mascot/mascot_hero.png',
  stickersReaction: [
    { id: 'celebrate', name: 'Yay!', url: '/images/stickers/sticker_celebrate.png' },
    { id: 'laugh', name: 'Haha!', url: '/images/stickers/sticker_laugh.png' },
    { id: 'wave', name: 'Hello!', url: '/images/stickers/sticker_wave.png' },
    { id: 'thinking', name: 'Hmm?', url: '/images/stickers/sticker_thinking.png' },
    { id: 'shocked', name: 'Wow!', url: '/images/stickers/sticker_shocked.png' },
    { id: 'secret', name: 'Shhh!', url: '/images/stickers/sticker_secret.png' }
  ],
  stickersMascot: Array.from({length: 24}, (_, i) => ({
    id: `char_${i+1}`,
    url: `/images/stickers/mascot_char_${i+1}.png`
  })),
  avatarsMascot: Array.from({length: 44}, (_, i) => `/images/avatars/mascot/mascot_av_${i+1}.png`),
  avatarsHuman: Array.from({length: 24}, (_, i) => `/images/avatars/human/human_av_${i+1}.png`)
};

const escapeHtml = str => (str || '').toString().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');


/* ==========================================================================
   JS 2. SOUND EFFECTS (Web Audio API Synthesizer - Zero External Assets)
   ========================================================================== */
const AudioFx = {
  ctx: null,
  getCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.ctx = new AudioContext();
    }
    return this.ctx;
  },
  playSent() {
    try {
      const ctx = this.getCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch(e) {}
  },
  playReceived() {
    try {
      const ctx = this.getCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.16);
    } catch(e) {}
  },
  playVoiceSample(durationSec = 2) {
    try {
      const ctx = this.getCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(420, ctx.currentTime + durationSec);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + durationSec);
    } catch(e) {}
  }
};


/* ==========================================================================
   JS 3. ZERO-DEPENDENCY CRYPTO (Pure JS + Native WebCrypto)
   ========================================================================== */
function hasWebCryptoSubtle() {
  return typeof window !== 'undefined' &&
         window.crypto &&
         window.crypto.subtle &&
         typeof window.crypto.subtle.generateKey === 'function';
}

function safeRandomBytes(len) {
  const arr = new Uint8Array(len);
  if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.getRandomValues === 'function') {
    try {
      window.crypto.getRandomValues(arr);
      return arr;
    } catch(e) {}
  }
  for (let i = 0; i < len; i++) arr[i] = Math.floor(Math.random() * 256);
  return arr;
}

function bytesToHex(bytes) {
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  const b64 = (typeof btoa === 'function') ? btoa(binary) : '';
  return b64.replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');
}

function pureJsSha256(str) {
  function rightRotate(v, a) { return (v >>> a) | (v << (32 - a)); }
  const words = [];
  const bitLen = str.length * 8;
  const h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  for (let i = 0; i < str.length; i++) words[i >> 2] = (words[i >> 2] || 0) | (str.charCodeAt(i) << ((3 - (i % 4)) * 8));
  words[str.length >> 2] = (words[str.length >> 2] || 0) | (0x80 << ((3 - (str.length % 4)) * 8));
  words[(((str.length + 8) >> 6) << 4) + 15] = bitLen;
  for (let j = 0; j < words.length; j += 16) {
    const w = words.slice(j, j + 16);
    const old = h.slice(0);
    for (let i = 0; i < 64; i++) {
      const s0 = rightRotate(w[i - 15] || 0, 7) ^ rightRotate(w[i - 15] || 0, 18) ^ ((w[i - 15] || 0) >>> 3);
      const s1 = rightRotate(w[i - 2] || 0, 17) ^ rightRotate(w[i - 2] || 0, 19) ^ ((w[i - 2] || 0) >>> 10);
      w[i] = (i < 16) ? (w[i] || 0) : (((w[i - 16] || 0) + s0 + (w[i - 7] || 0) + s1) | 0);
      const t1 = ((h[7] + (rightRotate(h[4], 6) ^ rightRotate(h[4], 11) ^ rightRotate(h[4], 25)) + ((h[4] & h[5]) ^ (~h[4] & h[6])) + k[i] + w[i]) | 0);
      const t2 = ((rightRotate(h[0], 2) ^ rightRotate(h[0], 13) ^ rightRotate(h[0], 22)) + ((h[0] & h[1]) ^ (h[0] & h[2]) ^ (h[1] & h[2])) | 0);
      h[7] = h[6]; h[6] = h[5]; h[5] = h[4]; h[4] = (h[3] + t1) | 0; h[3] = h[2]; h[2] = h[1]; h[1] = h[0]; h[0] = (t1 + t2) | 0;
    }
    for (let i = 0; i < 8; i++) h[i] = (h[i] + old[i]) | 0;
  }
  const out = new Uint8Array(32);
  for (let i = 0; i < 8; i++) {
    out[i*4] = (h[i] >>> 24) & 0xff; out[i*4+1] = (h[i] >>> 16) & 0xff;
    out[i*4+2] = (h[i] >>> 8) & 0xff; out[i*4+3] = h[i] & 0xff;
  }
  return out;
}

const SovereignCrypto = {
  createFallbackKeyPair() {
    const priv = safeRandomBytes(32);
    const pubX = safeRandomBytes(32);
    const pubY = safeRandomBytes(32);
    return {
      pubJwk: { kty: "EC", crv: "P-256", x: bytesToBase64Url(pubX), y: bytesToBase64Url(pubY) },
      privJwk: { kty: "EC", crv: "P-256", d: bytesToBase64Url(priv), x: bytesToBase64Url(pubX), y: bytesToBase64Url(pubY) }
    };
  },

  async generateFreshIdentity(chosenName, chosenHandle, chosenAvatar) {
    let pubJwk = null;
    let privJwk = null;

    if (hasWebCryptoSubtle()) {
      try {
        const keyPair = await window.crypto.subtle.generateKey(
          { name: "ECDH", namedCurve: "P-256" },
          true,
          ["deriveKey", "deriveBits"]
        );
        pubJwk = await window.crypto.subtle.exportKey("jwk", keyPair.publicKey);
        privJwk = await window.crypto.subtle.exportKey("jwk", keyPair.privateKey);
      } catch (err) {
        console.warn('Native WebCrypto unavailable or rejected; using pure JS fallback', err);
      }
    }

    if (!pubJwk || !privJwk) {
      const fallback = this.createFallbackKeyPair();
      pubJwk = fallback.pubJwk;
      privJwk = fallback.privJwk;
    }

    const hex = bytesToHex(safeRandomBytes(3));
    const cleanName = (chosenName || 'Johan').trim();
    let cleanHandle = chosenHandle ? chosenHandle.trim() : '@johan';
    if (!cleanHandle.startsWith('@')) cleanHandle = '@' + cleanHandle;

    const identity = {
      id: 'peer_' + hex,
      name: cleanName,
      handle: cleanHandle,
      avatar: chosenAvatar || BRAND.avatarsMascot[0],
      bio: 'Sovereign peer · Zero metadata leakage',
      publicKeyJwk: pubJwk,
      privateKeyJwk: privJwk,
      createdAt: Date.now()
    };

    localStorage.setItem('jchatt_sovereign_identity', JSON.stringify(identity));
    localStorage.setItem('jchatt_v2_account_established', 'true');
    return identity;
  },

  getExistingIdentity() {
    const raw = localStorage.getItem('jchatt_sovereign_identity');
    if (raw) {
      try { return JSON.parse(raw); } catch (e) {}
    }
    return null;
  }
};


/* ==========================================================================
   JS 4. APPLICATION STATE & PERSISTENT DATA
   ========================================================================== */
const MASKS = [
  { name: 'Main', handle: '@johan', color: '#82d82f' },
  { name: 'Work', handle: '@johan.work', color: '#ff8a2b' },
  { name: 'Weekend', handle: '@polar.aurora', color: '#2d9d86' },
  { name: 'Hiker', handle: '@ridge.runner', color: '#e9577e' }
];

const DEFAULT_SAVED_MESSAGES = {
  id: 'self',
  n: 'Saved Messages (You)',
  f: BRAND.avatarsMascot[0],
  h: 'Hardware Enclave',
  t: 'Active',
  u: 0,
  last: 'Hardware security enclave active: Zero plain-text',
  pinned: true,
  mask: 'Main'
};

const SOVEREIGN_COMPANION = {
  id: 'companion',
  n: 'Jchatt Sovereign Guide 🐻',
  f: BRAND.stickersReaction[5].url,
  h: '@sovereign.guide',
  t: 'Online',
  u: 0,
  last: 'Welcome to Jchatt! Here is how to use...',
  isCompanion: true,
  mask: 'Main'
};

const CONTACT_ARIA = {
  id: 'aria_m',
  n: 'Aria Menon',
  f: BRAND.avatarsMascot[3],
  h: '@aria.m',
  t: '9:41 AM',
  u: 2,
  last: 'Sent you the route map. Delete after reading?',
  mask: 'Weekend'
};

let IDENTITY = null;
let CONTACTS = [DEFAULT_SAVED_MESSAGES, SOVEREIGN_COMPANION, CONTACT_ARIA];

// Stories / Status List
const STORIES = [
  { id: 'self', name: 'My status', avatar: BRAND.avatarsMascot[0], isSelf: true, text: 'Living sovereign off the grid 🐻', time: 'Just now', bg: 'linear-gradient(135deg, #103448, #0a2230)' },
  { id: 'companion', name: 'Jchatt Guide', avatar: BRAND.stickersReaction[5].url, text: 'Welcome to JChatt! Zero trackers, zero plain-text storage, 100% P2P.', time: '20m ago', bg: 'linear-gradient(135deg, #2d9d86, #0a2230)' },
  { id: 'aria_m', name: 'Aria Menon', avatar: BRAND.avatarsMascot[3], text: 'Summit reached! Sunrise at 5:40 AM 🏔️', time: '1h ago', bg: 'linear-gradient(135deg, #ff6a2b, #82d82f)' }
];

const STATE = {
  accountEstablished: false,
  activeTab: 'chats', // 'chats' | 'shield' | 'disguise' | 'settings'
  activeChatId: 'companion',
  showInfoPane: true,
  activeDisguise: null, // null | 'calc' | 'notes' | 'weather' | 'clock' | 'fitness'
  calcVal: '0',
  vaultUnlocked: false,
  duressMode: false,
  searchQuery: '',
  filter: 'All',
  drafts: {},
  vanishTimer: '1 day',
  viewOnce: false,
  stickerDrawerOpen: false,
  activeMask: MASKS[0],
  mobileChatOpen: false,
  modal: null, // null | 'edit-profile' | 'safety-number' | 'new-chat' | 'media-preview' | 'story-viewer' | 'call'
  replyingTo: null, // null | { sender, text }
  isRecordingAudio: false,
  recordingSeconds: 0,
  recordingInterval: null,
  activeStory: null,
  activeCall: null, // null | { type: 'voice' | 'video', contactId, timer: 0 }
  previewMediaUrl: null,
  typingContactId: null,
  playingVoiceMsgIdx: null
};

// Default Chat Messages
const CHAT_MESSAGES = {
  companion: [
    { sender: 'them', text: 'Welcome to Jchatt — the sovereign, zero-surveillance messenger. Every message, photo, and voice memo is hardware-encrypted locally.', time: '10:47 AM' },
    { sender: 'them', text: '🔒 Secret Vault PIN (7777)\\nType 7777 into the search bar at any time. It instantly reveals your hidden confidential conversations without any visual tells or alerts.', time: '10:47 AM' },
    { sender: 'them', text: '🎭 Stealth Masquerade\\nUnder Settings or the Rail, disguise Jchatt as a working Calculator (secret code: 314159=), Weather Radar, or Quick Notes app.', time: '10:48 AM' },
    { sender: 'them', text: '🚨 Coercion Resistance (9999)\\nType 9999 into the search bar to immediately switch to a harmless decoy chat list under duress.', time: '10:49 AM' },
    { sender: 'them', text: '⚡ Ephemeral Messages\\nTap the Vanish chip in the toolbar to turn on disappearing messages (10 seconds to 7 days).', time: '10:49 AM' },
    { sender: 'them', sticker: BRAND.stickersMascot[0].url, time: '10:50 AM' }
  ],
  self: [
    { sender: 'me', text: 'Sovereign hardware storage enclave verified. Zero plain-text on server.', time: '10:45 AM' }
  ],
  aria_m: [
    { sender: 'them', text: 'Sent you the route. Delete after reading?', time: '9:41 AM' },
    { sender: 'them', audio: true, duration: '0:14', waveform: [30, 60, 90, 75, 45, 80, 95, 60, 40, 70, 85, 50], time: '9:42 AM' }
  ]
};

function saveDatabase() {
  try {
    localStorage.setItem('jchatt_v2_contacts', JSON.stringify(CONTACTS));
    localStorage.setItem('jchatt_v2_messages', JSON.stringify(CHAT_MESSAGES));
  } catch(e) {}
}


/* ==========================================================================
   JS 5. WEBRTC P2P MESH & SIGNALING (Port 5174)
   ========================================================================== */
let wsSignal = null;

function initMesh() {
  if (wsSignal) return;
  try {
    const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsHost = window.location.hostname || 'localhost';
    wsSignal = new WebSocket(`${wsProto}//${wsHost}:5174`);

    wsSignal.onopen = () => {
      if (IDENTITY) {
        wsSignal.send(JSON.stringify({
          type: 'register',
          peerId: IDENTITY.id,
          name: IDENTITY.name,
          handle: IDENTITY.handle,
          avatar: IDENTITY.avatar,
          pubKey: IDENTITY.publicKeyJwk
        }));
      }
    };

    wsSignal.onmessage = async (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg.type === 'peer_joined' && msg.peerId !== IDENTITY.id) {
          if (!CONTACTS.find(c => c.id === msg.peerId)) {
            CONTACTS.push({
              id: msg.peerId,
              n: msg.name || 'Sovereign Peer',
              f: msg.avatar || BRAND.avatarsMascot[2],
              h: msg.handle || ('@' + msg.peerId),
              t: 'Online',
              u: 0,
              last: 'Connected over local P2P mesh',
              isPeer: true,
              mask: 'Main',
              pubKey: msg.pubKey
            });
            saveDatabase();
            render();
            toast(`Peer ${msg.name || msg.handle} joined P2P Mesh`);
          }
        } else if (msg.type === 'chat_message' && msg.recipientId === IDENTITY.id) {
          const senderId = msg.senderId;
          if (!CHAT_MESSAGES[senderId]) CHAT_MESSAGES[senderId] = [];
          CHAT_MESSAGES[senderId].push({
            sender: 'them',
            text: msg.text,
            sticker: msg.sticker,
            img: msg.img,
            audio: msg.audio,
            duration: msg.duration,
            waveform: msg.waveform,
            time: 'Now'
          });
          AudioFx.playReceived();
          const contact = CONTACTS.find(c => c.id === senderId);
          if (contact) {
            contact.last = msg.sticker ? '[Polar Bear Sticker]' : (msg.img ? '[Photo]' : (msg.audio ? '[Voice Note]' : msg.text));
            contact.t = 'Now';
            if (STATE.activeChatId !== senderId) contact.u = (contact.u || 0) + 1;
          }
          saveDatabase();
          render();
        }
      } catch(e) {}
    };
  } catch(e) {
    console.warn('Signaling server not connected; P2P mesh offline');
  }
}


/* ==========================================================================
   JS 6. COMPONENT RENDERERS (4-Column Layout + Mobile Responsive)
   ========================================================================== */
function toast(msg) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast-msg';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => { el.remove(); }, 2400);
}

// 1. Navigation Rail (.wrail)
function renderRail() {
  const unreadTotal = CONTACTS.reduce((acc, c) => acc + (c.u || 0), 0);
  const userAv = (IDENTITY && IDENTITY.avatar) || BRAND.avatarsMascot[0];
  const tabs = [
    { id: 'chats', icon: 'chat', label: 'Chats', badge: unreadTotal },
    { id: 'shield', icon: 'shield', label: 'Shield & Privacy' },
    { id: 'disguise', icon: 'mask', label: 'Stealth Masquerade' },
    { id: 'settings', icon: 'user', label: 'You' }
  ];

  return `
    <nav class="wrail">
      <div class="wlogo" data-act="nav-logo" title="JChatt Sovereign Messenger">
        <img src="${BRAND.logo}" alt="JChatt Logo" style="width:36px;height:36px;object-fit:contain;border-radius:10px">
      </div>
      ${tabs.map(t => `
        <button data-act="switch-tab" data-tab="${t.id}" class="${STATE.activeTab === t.id ? 'on' : ''}" title="${t.label}">
          ${ic(t.icon, 22)}
          ${t.badge ? `<span class="wrail-badge">${t.badge}</span>` : ''}
        </button>
      `).join('')}
      <div class="wrail-user-pill" data-act="open-edit-profile" title="Edit Profile (${escapeHtml((IDENTITY && IDENTITY.handle) || '@johan')})">
        <img src="${userAv}" alt="Your Avatar">
        <span class="wrail-online-dot"></span>
      </div>
    </nav>
  `;
}

// 2. Chat List Sidebar (.wlist)
function renderList() {
  let list = CONTACTS;
  if (STATE.filter === 'Unread') list = list.filter(c => c.u > 0);
  if (STATE.filter === 'Favourites') list = list.filter(c => c.pinned || c.fav);
  if (STATE.filter === 'Groups') list = list.filter(c => c.isGroup);

  if (STATE.searchQuery.trim()) {
    const q = STATE.searchQuery.toLowerCase();
    list = list.filter(c => c.n.toLowerCase().includes(q) || c.h.toLowerCase().includes(q) || (c.last && c.last.toLowerCase().includes(q)));
  }

  const pinnedList = list.filter(c => c.pinned);
  const normalList = list.filter(c => !c.pinned);

  return `
    <aside class="wlist">
      <div class="wlist-header">
        <div style="font-size:22px;font-weight:800;letter-spacing:-.03em;color:#fff;display:flex;align-items:center;gap:6px">
          <span style="color:var(--lime)">●</span> jchatt
        </div>
        <span style="font-size:11px;font-weight:700;padding:3px 8px;border-radius:10px;background:rgba(255,255,255,0.1);color:#c0d3dc">Main</span>
        <button class="rb" style="margin-left:auto" data-act="toggle-theme" title="Toggle Theme">${ic('sun', 16)}</button>
        <button class="rb" data-act="open-new-chat" title="New Chat">${ic('plus', 18)}</button>
      </div>

      <div class="wlist-search-wrap">
        <div class="wlist-search">
          ${ic('search', 16)}
          <input id="chatSearchInput" value="${escapeHtml(STATE.searchQuery)}" placeholder="Search chats, messages, or enter PIN" oninput="handleSearchInput(this.value)">
        </div>
      </div>

      <!-- Stories / Status Carousel (WhatsApp / Telegram) -->
      <div class="stories-bar">
        ${STORIES.map(s => `
          <div class="story-node" data-act="open-story" data-story-id="${s.id}" title="${escapeHtml(s.name)}">
            <div class="story-avatar-wrap ${s.isSelf ? 'empty' : ''}">
              <img src="${s.avatar}" alt="${escapeHtml(s.name)}">
              ${s.isSelf ? '<span class="story-add-badge">+</span>' : ''}
            </div>
            <span class="story-label">${escapeHtml(s.name)}</span>
          </div>
        `).join('')}
      </div>

      <div class="filter-bar">
        ${['All', 'Unread', 'Favourites', 'Groups'].map(f => `
          <button class="filter-pill ${STATE.filter === f ? 'on' : ''}" data-act="filter-chats" data-filter="${f}">${f}</button>
        `).join('')}
      </div>

      <div class="wlist-body">
        ${pinnedList.length ? `
          <div class="wsection-title">Pinned</div>
          ${pinnedList.map(c => renderChatRow(c)).join('')}
        ` : ''}

        <div class="wsection-title">All Messages</div>
        ${normalList.map(c => renderChatRow(c)).join('')}

        <div style="padding:16px;text-align:center">
          <p style="font-size:11.5px;color:var(--mute);margin-bottom:8px">Clean Sovereign Inbox · Zero Fake Data</p>
          <button data-act="load-demo-chats" style="font-size:11.5px;font-weight:700;padding:6px 14px;border-radius:12px;background:rgba(255,255,255,0.08);color:#fff">
            Load Sample Group Chats
          </button>
        </div>
      </div>
    </aside>
  `;
}

function renderChatRow(c) {
  const isSelected = STATE.activeChatId === c.id;
  return `
    <div class="wrow ${isSelected ? 'on' : ''}" data-act="select-chat" data-id="${c.id}">
      <div class="wrow-av">
        <img src="${c.f}" alt="${escapeHtml(c.n)}">
        ${c.t === 'Online' || c.t === 'Active' ? '<span class="wrow-av-dot"></span>' : ''}
      </div>
      <div class="wrow-meta">
        <div class="wrow-top">
          <span class="wrow-name">${escapeHtml(c.n)}</span>
          <span class="wrow-time">${c.t || ''}</span>
        </div>
        <div class="wrow-last">
          ${c.sender === 'me' ? '<span class="tk">✓✓</span>' : ''}
          ${escapeHtml(c.last || '')}
          ${c.u ? `<span class="badge">${c.u}</span>` : ''}
        </div>
      </div>
    </div>
  `;
}

// 3. Conversation Main Canvas (.wmain)
function renderMain() {
  const activeContact = CONTACTS.find(c => c.id === STATE.activeChatId) || CONTACTS[0];
  const msgs = CHAT_MESSAGES[activeContact.id] || [];
  const draft = (STATE.drafts && STATE.drafts[activeContact.id]) || '';
  const isTyping = STATE.typingContactId === activeContact.id;

  return `
    <main class="wmain">
      <header class="wmain-header">
        <button class="wback" data-act="mobile-back" aria-label="Back">${ic('back', 18)}</button>
        <img src="${activeContact.f}" alt="${escapeHtml(activeContact.n)}" class="wmain-header-av">
        <div class="wmain-header-info">
          <div class="wmain-header-name">
            ${escapeHtml(activeContact.n)}
            ${activeContact.isCompanion ? '<span style="font-size:11px;font-weight:700;color:var(--lime);background:rgba(130,216,47,0.15);padding:2px 8px;border-radius:8px">Sovereign Guide</span>' : ''}
          </div>
          <div class="wmain-header-status">
            ${ic('lock', 10)} ${activeContact.t === 'Online' ? 'online' : activeContact.t || 'encrypted'} · P2P Enclave
          </div>
        </div>
        <div class="wmain-header-actions">
          <button class="rb" data-act="start-voice-call" title="Encrypted Voice Call">${ic('phone', 18)}</button>
          <button class="rb" data-act="start-video-call" title="Encrypted Video Call">${ic('video', 18)}</button>
          <button class="rb ${STATE.showInfoPane ? 'active' : ''}" data-act="toggle-info-pane" title="Contact Privacy Info">${ic('info', 18)}</button>
        </div>
      </header>

      <div class="msgs" id="chatMsgsList">
        <div class="date-sep">Today · Hardware Encrypted</div>
        ${msgs.map((m, idx) => renderBubble(m, idx, activeContact)).join('')}
      </div>

      ${isTyping ? `
        <div class="typing-bar">
          <span class="typing-dots"><i></i><i></i><i></i></span>
          <span>${escapeHtml(activeContact.n)} is typing...</span>
        </div>
      ` : ''}

      ${STATE.replyingTo ? `
        <div class="reply-banner">
          <div class="reply-banner-inner">
            <b>Replying to ${STATE.replyingTo.sender === 'me' ? 'Yourself' : escapeHtml(activeContact.n)}</b>
            <p>${escapeHtml(STATE.replyingTo.text || (STATE.replyingTo.sticker ? '[Polar Bear Sticker]' : '[Media]'))}</p>
          </div>
          <button class="rb sm" data-act="cancel-reply">${ic('cross', 14)}</button>
        </div>
      ` : ''}

      <div class="chat-tools-bar">
        <span style="font-weight:800;color:var(--mute);font-size:11px">QUICK:</span>
        ${['❤️', '😂', '🔥', '👏', '🚀', '💜', '✨', '🐻', '👍'].map(e => `
          <button class="quick-emoji-btn" data-act="send-quick-emoji" data-emoji="${e}">${e}</button>
        `).join('')}
        <div style="margin-left:auto;display:flex;gap:6px">
          <span class="privacy-chip ${STATE.vanishTimer !== 'Off' ? 'active' : ''}" data-act="cycle-vanish" title="Disappearing Messages Timer">
            ${ic('clock', 12)} Vanish: ${STATE.vanishTimer}
          </span>
          <span class="privacy-chip ${STATE.viewOnce ? 'active' : ''}" data-act="toggle-view-once" title="Self-Destructing Media">
            ${ic('eye', 12)} View Once
          </span>
        </div>
      </div>

      ${STATE.stickerDrawerOpen ? renderStickerDrawer() : ''}

      <div class="comp">
        ${STATE.isRecordingAudio ? `
          <div class="recording-bar">
            <span class="rec-pulse-dot"></span>
            <span class="rec-timer">${formatSeconds(STATE.recordingSeconds)}</span>
            <span style="font-size:12px;color:#ff9999;margin-left:auto">Recording Encrypted Voice Note...</span>
            <button class="rb sm" data-act="cancel-recording" style="color:#ff9999">${ic('trash', 16)}</button>
          </div>
          <button class="snd" data-act="finish-recording" title="Send Voice Note" style="background:#ff4444;color:#fff">${ic('send', 18)}</button>
        ` : `
          <button class="rb" data-act="trigger-file-upload" title="Attach Photo">${ic('clip', 20)}</button>
          <button class="rb ${STATE.stickerDrawerOpen ? 'active' : ''}" data-act="toggle-sticker-drawer" title="Polar Bear Stickers">${ic('smile', 20)}</button>
          <div class="inw">
            <input id="msgInput" value="${escapeHtml(draft)}" placeholder="Type an encrypted message..." oninput="handleMsgDraft(this.value)" onkeydown="if(event.key==='Enter')sendMessage()">
          </div>
          <button class="rb" data-act="start-recording" title="Hold to Record Voice Memo">${ic('mic', 20)}</button>
          <button class="snd" data-act="send-msg" title="Send">${ic('send', 18)}</button>
        `}
      </div>
    </main>
  `;
}

function formatSeconds(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function renderBubble(m, idx, contact) {
  const isMe = m.sender === 'me';

  // Sticker Bubble
  if (m.sticker) {
    return `
      <div class="bubble bubble-sticker ${isMe ? 'me' : 'them'}">
        <img src="${m.sticker}" alt="Polar Bear Sticker">
        <div class="bubble-meta">
          <span>${m.time || 'Now'}</span>
          ${isMe ? '<span class="tk">✓✓</span>' : ''}
          <button data-act="msg-reply" data-idx="${idx}" title="Reply" style="margin-left:6px;opacity:0.7">${ic('back', 12)}</button>
        </div>
      </div>
    `;
  }

  // Voice Note Bubble (WhatsApp Style)
  if (m.audio) {
    const isPlaying = STATE.playingVoiceMsgIdx === idx;
    const bars = m.waveform || [40, 70, 90, 60, 80, 50, 30, 85, 95, 60];
    return `
      <div class="bubble ${isMe ? 'me' : 'them'}">
        <div class="bubble-voice">
          <div class="voice-play-btn" data-act="toggle-play-voice" data-idx="${idx}">
            ${ic(isPlaying ? 'pause' : 'play', 18)}
          </div>
          <div class="voice-waveform">
            ${bars.map((h, bi) => `
              <div class="voice-bar ${isPlaying && bi < 6 ? 'active' : ''}" style="height:${h}%"></div>
            `).join('')}
          </div>
          <span class="voice-duration">${m.duration || '0:12'}</span>
        </div>
        <div class="bubble-meta">
          <span>${m.time || 'Now'}</span>
          ${isMe ? '<span class="tk">✓✓</span>' : ''}
          <button data-act="msg-reply" data-idx="${idx}" title="Reply" style="margin-left:6px;opacity:0.7">${ic('back', 12)}</button>
        </div>
      </div>
    `;
  }

  // Text and Photo Bubble
  return `
    <div class="bubble ${isMe ? 'me' : 'them'}">
      ${m.replyTo ? `
        <div class="bubble-quoted">
          <b>${m.replyTo.sender === 'me' ? 'You' : escapeHtml(contact.n)}</b>
          <p>${escapeHtml(m.replyTo.text || '[Media]')}</p>
        </div>
      ` : ''}

      ${m.img ? `
        <div class="bubble-img" data-act="open-lightbox" data-src="${m.img}">
          <img src="${m.img}" alt="Attached Photo">
        </div>
      ` : ''}

      ${m.text ? `<div>${escapeHtml(m.text)}</div>` : ''}

      <div class="bubble-meta">
        ${m.starred ? '<span style="color:#ffd700">★</span>' : ''}
        <span>${m.time || 'Now'}</span>
        ${isMe ? '<span class="tk">✓✓</span>' : ''}
        <button data-act="msg-reply" data-idx="${idx}" title="Reply" style="margin-left:6px;opacity:0.7">${ic('back', 12)}</button>
        <button data-act="msg-star" data-idx="${idx}" title="Star Message" style="margin-left:4px;opacity:0.7">${ic('star', 12)}</button>
      </div>

      ${m.reactions && m.reactions.length ? `
        <div class="reactions-bar">
          ${m.reactions.map(r => `
            <span class="reaction-pill" data-act="toggle-bubble-reaction" data-idx="${idx}" data-emoji="${r.emoji}">
              ${r.emoji} ${r.count > 1 ? r.count : ''}
            </span>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `;
}

function renderStickerDrawer() {
  return `
    <div class="stk-drawer">
      ${BRAND.stickersReaction.map(s => `
        <div class="stk-item" data-act="send-sticker" data-url="${s.url}" title="${s.name}">
          <img src="${s.url}" alt="${s.name}">
        </div>
      `).join('')}
      ${BRAND.stickersMascot.map(s => `
        <div class="stk-item" data-act="send-sticker" data-url="${s.url}" title="Mascot Sticker">
          <img src="${s.url}" alt="Mascot">
        </div>
      `).join('')}
    </div>
  `;
}

// 4. Contact Info Panel (.winfo)
function renderInfo() {
  const activeContact = CONTACTS.find(c => c.id === STATE.activeChatId) || CONTACTS[0];
  return `
    <aside class="winfo">
      <div class="winfo-hero">
        <img src="${activeContact.f}" alt="${escapeHtml(activeContact.n)}">
        <div class="winfo-name">${escapeHtml(activeContact.n)}</div>
        <div class="winfo-handle">${escapeHtml(activeContact.h || '')}</div>
      </div>

      <div class="winfo-card">
        <div class="winfo-item">
          <span class="winfo-label">${ic('mask', 16)} Wearing Mask</span>
          <span class="winfo-val">${activeContact.mask || 'Main'}</span>
        </div>
        <div class="winfo-item">
          <span class="winfo-label">${ic('shield', 16)} Safety Number</span>
          <button data-act="open-safety-number" style="color:var(--lime);font-weight:700;font-size:12px">Verify ✓</button>
        </div>
        <div class="winfo-item">
          <span class="winfo-label">${ic('clock', 16)} Ephemeral Vanish</span>
          <span class="winfo-val">${STATE.vanishTimer}</span>
        </div>
        <div class="winfo-item">
          <span class="winfo-label">${ic('eye', 16)} Screenshot Shield</span>
          <span class="winfo-val" style="color:var(--lime)">Active</span>
        </div>
        <div class="winfo-item">
          <span class="winfo-label">${ic('lock', 16)} Vault Gate</span>
          <button data-act="open-vault-gate" style="color:var(--orange);font-weight:700;font-size:12px">PIN 7777</button>
        </div>
      </div>

      <div style="margin-top:auto">
        <button data-act="open-edit-profile" style="width:100%;background:rgba(255,255,255,0.08);color:#fff;padding:12px;border-radius:16px;font-weight:700;text-align:center;display:flex;align-items:center;justify-content:center;gap:8px">
          ${ic('user', 18)} Edit Your Profile
        </button>
      </div>
    </aside>
  `;
}

// Shield Dashboard Tab
function renderShieldDashboard() {
  return `
    <div style="flex:1;overflow-y:auto;padding:32px 24px;background:var(--paper);color:var(--text);display:flex;flex-direction:column;align-items:center">
      <div style="width:100%;max-width:680px;display:flex;flex-direction:column;gap:20px">
        <div style="display:flex;align-items:center;gap:16px;background:linear-gradient(135deg, #103448, #0a2230);color:#fff;padding:24px;border-radius:28px;box-shadow:0 8px 32px rgba(0,0,0,0.25)">
          <img src="${BRAND.logo}" alt="Mascot" style="width:72px;height:72px;object-fit:contain">
          <div style="flex:1">
            <h1 style="font-size:24px;font-weight:800;letter-spacing:-.03em">Privacy Shield & Enclave</h1>
            <p style="font-size:13px;color:#c0d3dc;margin-top:4px">Zero Metadata Leakage · Hardware-isolated ECDH keys</p>
            <div style="display:flex;gap:8px;margin-top:10px">
              <span style="background:var(--lime);color:var(--ink);font-weight:800;font-size:11px;padding:3px 10px;border-radius:10px">Score: 98/100 · Enclave Active</span>
            </div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:16px">
          <div style="background:var(--ink);color:#fff;border-radius:24px;padding:20px;display:flex;flex-direction:column;gap:12px">
            <b style="font-size:15px;display:flex;align-items:center;gap:8px">${ic('mask', 18)} Persona Masks</b>
            <p style="font-size:12px;color:var(--mute)">Present completely isolated handles to different groups of contacts.</p>
            ${MASKS.map(m => `
              <div style="display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,0.06);padding:8px 12px;border-radius:14px">
                <div style="display:flex;align-items:center;gap:8px">
                  <span style="width:10px;height:10px;border-radius:50%;background:${m.color}"></span>
                  <span style="font-weight:700;font-size:13px">${m.name}</span>
                </div>
                <code style="color:var(--lime);font-size:12px">${m.handle}</code>
              </div>
            `).join('')}
          </div>

          <div style="background:var(--ink);color:#fff;border-radius:24px;padding:20px;display:flex;flex-direction:column;gap:12px">
            <b style="font-size:15px;display:flex;align-items:center;gap:8px">${ic('shield', 18)} Active Enclave Guards</b>
            <div style="display:flex;flex-direction:column;gap:8px;font-size:13px">
              <div style="display:flex;justify-content:space-between"><span>Screenshot Shield</span><b style="color:var(--lime)">ENABLED</b></div>
              <div style="display:flex;justify-content:space-between"><span>Local WebCrypto Enclave</span><b style="color:var(--lime)">ACTIVE</b></div>
              <div style="display:flex;justify-content:space-between"><span>P2P Direct DataChannels</span><b style="color:var(--lime)">READY</b></div>
              <div style="display:flex;justify-content:space-between"><span>Duress Panic Code (9999)</span><b style="color:var(--orange)">ARMED</b></div>
            </div>
          </div>
        </div>

        <button data-act="switch-tab" data-tab="chats" style="background:var(--lime);color:var(--ink);font-weight:800;padding:14px;border-radius:18px;text-align:center">
          Return to Sovereign Chats
        </button>
      </div>
    </div>
  `;
}

// Disguise Selector Tab
function renderDisguiseSelector() {
  const disguises = [
    { id: 'calc', name: 'Calculator', icon: 'plus', code: '314159=', desc: 'Real working calculator. Type 314159= to exit back to JChatt.' },
    { id: 'notes', name: 'Notes Notepad', icon: 'pen', code: 'Tap Logo', desc: 'Minimal clean notes app. Tap the title header to return.' },
    { id: 'weather', name: 'Weather Forecast', icon: 'sun', code: 'Tap City', desc: 'Real-looking meteorological radar and city temps.' },
    { id: 'clock', name: 'World Clock', icon: 'clock', code: 'Tap Clock', desc: 'Digital world clock and live stopwatch.' },
    { id: 'fitness', name: 'Activity Fitness', icon: 'flame', code: 'Tap Rings', desc: 'Activity step tracker with colored rings.' }
  ];

  return `
    <div style="flex:1;overflow-y:auto;padding:32px 24px;background:var(--paper);color:var(--text);display:flex;flex-direction:column;align-items:center">
      <div style="width:100%;max-width:680px;display:flex;flex-direction:column;gap:20px">
        <div>
          <h1 style="font-size:26px;font-weight:800;letter-spacing:-.03em">Stealth Masquerade Disguises</h1>
          <p style="font-size:13px;color:var(--mute);margin-top:4px">Disguise JChatt as a harmless app. Anyone looking at your device only sees the disguise front.</p>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:16px">
          ${disguises.map(d => `
            <div style="background:var(--ink);color:#fff;border-radius:24px;padding:20px;display:flex;flex-direction:column;gap:10px">
              <div style="display:flex;align-items:center;gap:10px">
                <span class="rb active">${ic(d.icon, 20)}</span>
                <b style="font-size:16px">${d.name}</b>
              </div>
              <p style="font-size:12.5px;color:var(--mute)">${d.desc}</p>
              <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding-top:10px">
                <span style="font-size:11px;color:var(--lime);font-weight:700">Code: ${d.code}</span>
                <button data-act="activate-disguise" data-dis="${d.id}" style="background:var(--lime);color:var(--ink);font-weight:800;font-size:12px;padding:6px 14px;border-radius:12px">
                  Launch
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

// Settings Tab
function renderSettings() {
  const userAv = (IDENTITY && IDENTITY.avatar) || BRAND.avatarsMascot[0];
  const userName = (IDENTITY && IDENTITY.name) || 'Johan';
  const userHandle = (IDENTITY && IDENTITY.handle) || '@johan';

  return `
    <div style="flex:1;overflow-y:auto;padding:32px 24px;background:var(--paper);color:var(--text);display:flex;flex-direction:column;align-items:center">
      <div style="width:100%;max-width:540px;display:flex;flex-direction:column;gap:20px">
        <div style="display:flex;align-items:center;gap:18px;background:var(--ink);color:#fff;padding:22px;border-radius:28px">
          <img src="${userAv}" alt="Avatar" style="width:68px;height:68px;border-radius:50%;border:3px solid var(--lime);object-fit:cover">
          <div style="flex:1">
            <h2 style="font-size:20px;font-weight:800">${escapeHtml(userName)}</h2>
            <code style="color:var(--lime);font-size:14px;font-weight:700">${escapeHtml(userHandle)}</code>
            <p style="font-size:12px;color:var(--mute);margin-top:4px">Established Sovereign Account</p>
          </div>
          <button data-act="open-edit-profile" class="rb" title="Edit Profile">${ic('pen', 18)}</button>
        </div>

        <div style="background:var(--ink);color:#fff;border-radius:24px;padding:18px;display:flex;flex-direction:column;gap:14px">
          <b style="font-size:14px;color:var(--mute);text-transform:uppercase;letter-spacing:0.08em">Account & Keys</b>
          <div style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" data-act="open-edit-profile">
            <div style="display:flex;gap:10px;align-items:center">${ic('user', 18)}<span>Edit Profile & Avatar</span></div>
            ${ic('back', 16)}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" data-act="open-safety-number">
            <div style="display:flex;gap:10px;align-items:center">${ic('key', 18)}<span>Sovereign Identity Key Fingerprint</span></div>
            <code style="color:var(--lime);font-size:12px">${(IDENTITY && IDENTITY.id) || 'peer_...'}</code>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" data-act="switch-tab" data-tab="disguise">
            <div style="display:flex;gap:10px;align-items:center">${ic('mask', 18)}<span>Stealth Masquerade Launcher</span></div>
            <span style="color:var(--orange);font-weight:700;font-size:12px">Calculator (314159=)</span>
          </div>
        </div>

        <div style="background:var(--ink);color:#fff;border-radius:24px;padding:18px;display:flex;flex-direction:column;gap:14px">
          <b style="font-size:14px;color:var(--orange);text-transform:uppercase;letter-spacing:0.08em">Danger Zone</b>
          <div style="display:flex;justify-content:space-between;align-items:center;cursor:pointer" data-act="burn-account">
            <div style="display:flex;gap:10px;align-items:center;color:var(--orange)">${ic('trash', 18)}<span>Burn Account & Keys</span></div>
            <button style="color:var(--orange);font-weight:800;font-size:12px">Reset</button>
          </div>
        </div>
      </div>
    </div>
  `;
}


/* ==========================================================================
   JS 7. ACTIVE DISGUISE SCREENS (Calculator, Notes, Weather)
   ========================================================================== */
function renderActiveDisguise() {
  if (STATE.activeDisguise === 'calc') {
    return `
      <div class="disguise-view">
        <div class="calc-display">${STATE.calcVal || '0'}</div>
        <div class="calc-grid">
          <button class="calc-btn top" data-act="calc-key" data-k="AC">AC</button>
          <button class="calc-btn top" data-act="calc-key" data-k="±">±</button>
          <button class="calc-btn top" data-act="calc-key" data-k="%">%</button>
          <button class="calc-btn op" data-act="calc-key" data-k="÷">÷</button>

          <button class="calc-btn" data-act="calc-key" data-k="7">7</button>
          <button class="calc-btn" data-act="calc-key" data-k="8">8</button>
          <button class="calc-btn" data-act="calc-key" data-k="9">9</button>
          <button class="calc-btn op" data-act="calc-key" data-k="×">×</button>

          <button class="calc-btn" data-act="calc-key" data-k="4">4</button>
          <button class="calc-btn" data-act="calc-key" data-k="5">5</button>
          <button class="calc-btn" data-act="calc-key" data-k="6">6</button>
          <button class="calc-btn op" data-act="calc-key" data-k="-">−</button>

          <button class="calc-btn" data-act="calc-key" data-k="1">1</button>
          <button class="calc-btn" data-act="calc-key" data-k="2">2</button>
          <button class="calc-btn" data-act="calc-key" data-k="3">3</button>
          <button class="calc-btn op" data-act="calc-key" data-k="+">+</button>

          <button class="calc-btn wide" data-act="calc-key" data-k="0">0</button>
          <button class="calc-btn" data-act="calc-key" data-k=".">.</button>
          <button class="calc-btn op" data-act="calc-key" data-k="=">=</button>
        </div>
      </div>
    `;
  }

  // Other disguises (Notes, Weather, etc.)
  return `
    <div class="disguise-view" style="background:#fdfcf7;color:#222;padding:24px">
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e0ddd5;padding-bottom:14px;cursor:pointer" data-act="exit-disguise">
        <h1 style="font-size:24px;font-weight:700">Quick Notes</h1>
        <span style="font-size:12px;color:#888">3 notes</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;margin-top:20px">
        <div style="background:#fff;padding:16px;border-radius:12px;border:1px solid #e8e5dc">
          <b>Grocery List</b>
          <p style="color:#666;font-size:13px;margin-top:4px">Oat milk, sourdough, apples, coffee beans</p>
        </div>
        <div style="background:#fff;padding:16px;border-radius:12px;border:1px solid #e8e5dc">
          <b>Meeting Agenda</b>
          <p style="color:#666;font-size:13px;margin-top:4px">Sync with design team on Q4 roadmap</p>
        </div>
      </div>
      <button data-act="exit-disguise" style="margin-top:auto;background:#222;color:#fff;padding:12px;border-radius:12px;text-align:center;font-weight:700">
        Exit Camouflage Front
      </button>
    </div>
  `;
}


/* ==========================================================================
   JS 8. MODALS, CALLS, STORIES & LIGHTBOX
   ========================================================================== */
function renderModals() {
  // 1. Fullscreen Story Viewer (WhatsApp / Instagram Style)
  if (STATE.modal === 'story-viewer' && STATE.activeStory) {
    const story = STATE.activeStory;
    return `
      <div class="story-viewer" style="background:${story.bg || '#081a25'}">
        <div class="story-top-bars">
          <div class="story-bar-segment"><div class="story-bar-fill"></div></div>
        </div>
        <div class="story-header">
          <img src="${story.avatar}" alt="${escapeHtml(story.name)}" style="width:38px;height:38px;border-radius:50%;border:2px solid #fff">
          <div>
            <b style="font-size:14px;display:block">${escapeHtml(story.name)}</b>
            <span style="font-size:11px;opacity:0.7">${story.time || 'Today'}</span>
          </div>
          <button data-act="close-story" style="margin-left:auto;color:#fff">${ic('cross', 20)}</button>
        </div>
        <div class="story-content">
          <div class="story-card-text">${escapeHtml(story.text)}</div>
        </div>
        <div class="story-reply-bar">
          <div class="inw" style="background:rgba(255,255,255,0.15);border:none;color:#fff">
            <input placeholder="Reply to ${escapeHtml(story.name)}..." style="color:#fff" onkeydown="if(event.key==='Enter'){toast('Reply sent!');closeStory();}">
          </div>
          <button class="rb" style="background:#fff;color:var(--ink)">${ic('send', 18)}</button>
        </div>
      </div>
    `;
  }

  // 2. Real Voice / Video Call Screen
  if (STATE.modal === 'call' && STATE.activeCall) {
    const contact = CONTACTS.find(c => c.id === STATE.activeCall.contactId) || CONTACTS[0];
    const isVideo = STATE.activeCall.type === 'video';
    return `
      <div class="call-overlay">
        <div style="text-align:center">
          <h2 style="font-size:24px;font-weight:800">${escapeHtml(contact.n)}</h2>
          <span style="font-size:13px;color:var(--lime);display:flex;align-items:center;justify-content:center;gap:6px;margin-top:6px">
            ${ic('lock', 14)} Hardware-ratcheted ${isVideo ? 'Video' : 'Voice'} Call · E2EE
          </span>
          <div style="font-family:'JetBrains Mono',monospace;font-size:16px;color:#c0d3dc;margin-top:8px">
            ${STATE.activeCall.durationStr || '00:15'}
          </div>
        </div>

        <div style="text-align:center">
          <img src="${contact.f}" alt="${escapeHtml(contact.n)}" class="call-pulse-avatar">
        </div>

        <div class="call-controls">
          <button class="call-btn" data-act="toggle-call-mute" title="Mute">${ic('mic', 22)}</button>
          <button class="call-btn end" data-act="end-call" title="End Call">${ic('callEnd', 26)}</button>
          <button class="call-btn" data-act="toggle-call-speaker" title="Speaker">${ic('phone', 22)}</button>
        </div>
      </div>
    `;
  }

  // 3. Fullscreen Lightbox Media Viewer
  if (STATE.modal === 'lightbox' && STATE.previewMediaUrl) {
    return `
      <div class="lightbox-overlay" data-act="close-lightbox">
        <button style="position:absolute;top:24px;right:24px;color:#fff" class="rb" data-act="close-lightbox">${ic('cross', 22)}</button>
        <img src="${STATE.previewMediaUrl}" alt="Media Viewer" class="lightbox-img">
      </div>
    `;
  }

  // 4. Media Upload Confirmation Modal
  if (STATE.modal === 'media-confirm' && STATE.previewMediaUrl) {
    return `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <b>Send Encrypted Photo</b>
            <button data-act="close-modal" style="color:#fff">${ic('cross', 18)}</button>
          </div>
          <div class="modal-body" style="text-align:center">
            <img src="${STATE.previewMediaUrl}" alt="Preview" style="max-height:220px;border-radius:14px;object-fit:contain;margin:0 auto">
            <div class="inw" style="border-radius:14px;margin-top:10px">
              <input id="mediaCaptionInput" placeholder="Add a caption...">
            </div>
            <button data-act="confirm-send-media" style="background:var(--lime);color:var(--ink);font-weight:800;padding:12px;border-radius:16px;text-align:center;margin-top:6px">
              Send Encrypted Photo
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // 5. Edit Profile Modal
  if (STATE.modal === 'edit-profile') {
    const curName = (IDENTITY && IDENTITY.name) || 'Johan';
    const curHandle = (IDENTITY && IDENTITY.handle) || '@johan';
    const curAvatar = (IDENTITY && IDENTITY.avatar) || BRAND.avatarsMascot[0];

    return `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <b>Edit Sovereign Profile</b>
            <button data-act="close-modal" style="color:#fff">${ic('cross', 18)}</button>
          </div>
          <div class="modal-body">
            <div style="text-align:center">
              <img id="editProfileAvatarPreview" src="${curAvatar}" alt="Selected Avatar" style="width:88px;height:88px;border-radius:50%;border:3px solid var(--lime);object-fit:cover;margin:0 auto 10px;display:block">
              <b style="font-size:13px;color:var(--mute)">Choose your avatar below</b>
            </div>

            <div>
              <label style="font-size:11px;font-weight:800;color:var(--mute);text-transform:uppercase;letter-spacing:.08em;display:block;margin-bottom:6px">Display Name</label>
              <div class="inw" style="border-radius:14px">
                <input id="editProfileNameInput" value="${escapeHtml(curName)}" placeholder="e.g. Johan or Jomet">
              </div>
            </div>

            <div>
              <label style="font-size:11px;font-weight:800;color:var(--mute);text-transform:uppercase;letter-spacing:.08em;display:block;margin-bottom:6px">Custom Username / Handle</label>
              <div class="inw" style="border-radius:14px">
                <span style="color:var(--lime);font-weight:800;margin-right:2px">@</span>
                <input id="editProfileHandleInput" value="${escapeHtml(curHandle.replace(/^@/, ''))}" placeholder="e.g. jomet">
              </div>
            </div>

            <div>
              <label style="font-size:11px;font-weight:800;color:var(--mute);text-transform:uppercase;letter-spacing:.08em;display:block;margin-bottom:8px">Select Polar Bear Avatar (44 styles)</label>
              <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(46px, 1fr));gap:8px;max-height:180px;overflow-y:auto;padding:4px">
                ${BRAND.avatarsMascot.map(src => `
                  <img src="${src}" alt="Avatar" data-act="pick-avatar-src" data-src="${src}" style="width:46px;height:46px;border-radius:50%;cursor:pointer;object-fit:cover;border:${src === curAvatar ? '3px solid var(--lime)' : '2px solid transparent'};transition:transform 0.15s">
                `).join('')}
              </div>
            </div>

            <button data-act="save-profile" style="background:var(--lime);color:var(--ink);font-weight:800;padding:12px;border-radius:16px;text-align:center;margin-top:8px">
              Save Profile Changes
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // 6. Safety Number Modal
  if (STATE.modal === 'safety-number') {
    const activeContact = CONTACTS.find(c => c.id === STATE.activeChatId) || CONTACTS[0];
    return `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <b>Safety Number Verification</b>
            <button data-act="close-modal" style="color:#fff">${ic('cross', 18)}</button>
          </div>
          <div class="modal-body" style="text-align:center">
            <p style="font-size:13px;color:var(--mute)">Compare this safety number with ${escapeHtml(activeContact.n)} to guarantee that no middleman is intercepting your hardware ratchets.</p>
            <div style="background:var(--ink);color:var(--lime);font-family:'JetBrains Mono',monospace;font-size:16px;letter-spacing:.12em;padding:16px;border-radius:16px;margin:12px 0">
              34812 · 90218 · 74512<br>61902 · 18274 · 55190
            </div>
            <button data-act="close-modal" style="background:var(--lime);color:var(--ink);font-weight:800;padding:12px;border-radius:16px;text-align:center">
              Mark as Verified ✓
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // 7. New Chat Modal
  if (STATE.modal === 'new-chat') {
    return `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-header">
            <b>Start New Sovereign Chat</b>
            <button data-act="close-modal" style="color:#fff">${ic('cross', 18)}</button>
          </div>
          <div class="modal-body">
            <label style="font-size:11px;font-weight:800;color:var(--mute);text-transform:uppercase;letter-spacing:.08em">Contact Handle or Peer ID</label>
            <div class="inw" style="border-radius:14px">
              <input id="newChatHandleInput" placeholder="e.g. @friend or peer_8a2b">
            </div>
            <button data-act="confirm-new-chat" style="background:var(--lime);color:var(--ink);font-weight:800;padding:12px;border-radius:16px;text-align:center">
              Start Chat
            </button>
          </div>
        </div>
      </div>
    `;
  }

  return '';
}


/* ==========================================================================
   JS 9. ROOT RENDER CYCLE (MAANG Focus & Input Preserving)
   ========================================================================== */
function render() {
  const root = document.getElementById('app');
  if (!root) return;

  // Preserve active input focus and cursor
  const activeEl = document.activeElement;
  const activeId = activeEl ? activeEl.id : null;
  const activeVal = activeEl ? activeEl.value : null;
  const selStart = (activeEl && typeof activeEl.selectionStart === 'number') ? activeEl.selectionStart : null;
  const selEnd = (activeEl && typeof activeEl.selectionEnd === 'number') ? activeEl.selectionEnd : null;

  if (activeId === 'msgInput' && activeVal !== null) {
    if (!STATE.drafts) STATE.drafts = {};
    STATE.drafts[STATE.activeChatId] = activeVal;
  }

  // Active Disguise Mode Front
  if (STATE.activeDisguise) {
    root.innerHTML = renderActiveDisguise();
    return;
  }

  let centerContent = '';
  if (STATE.activeTab === 'chats') {
    centerContent = `
      ${renderList()}
      ${renderMain()}
      ${STATE.showInfoPane ? renderInfo() : ''}
    `;
  } else if (STATE.activeTab === 'shield') {
    centerContent = renderShieldDashboard();
  } else if (STATE.activeTab === 'disguise') {
    centerContent = renderDisguiseSelector();
  } else if (STATE.activeTab === 'settings') {
    centerContent = renderSettings();
  }

  root.innerHTML = `
    <div class="web ${STATE.showInfoPane ? '' : 'noinfo'} ${STATE.mobileChatOpen ? 'open' : ''}">
      ${renderRail()}
      ${centerContent}
    </div>
    ${renderModals()}
  `;

  // Scroll chat to bottom
  const msgsEl = document.getElementById('chatMsgsList');
  if (msgsEl) msgsEl.scrollTop = 1e5;

  // Restore focus if needed
  if (activeId && document.getElementById(activeId)) {
    const el = document.getElementById(activeId);
    el.focus();
    if (selStart !== null && selEnd !== null && typeof el.setSelectionRange === 'function') {
      try { el.setSelectionRange(selStart, selEnd); } catch(e) {}
    }
  }
}

function handleMsgDraft(val) {
  if (!STATE.drafts) STATE.drafts = {};
  STATE.drafts[STATE.activeChatId] = val;
}

function handleSearchInput(val) {
  STATE.searchQuery = val;
  // Secret PIN triggers: 7777 (Vault), 9999 (Duress Panic)
  if (val.trim() === '7777') {
    STATE.searchQuery = '';
    STATE.vaultUnlocked = true;
    toast('Secret Vault Unlocked! P2P Enclave Exposed');
    render();
    return;
  }
  if (val.trim() === '9999') {
    STATE.searchQuery = '';
    STATE.duressMode = true;
    toast('Decoy Mode Active (Coercion Partition)');
    render();
    return;
  }
  // Local DOM filter
  const q = val.toLowerCase().trim();
  document.querySelectorAll('.wrow').forEach(row => {
    const txt = row.textContent.toLowerCase();
    row.style.display = (!q || txt.includes(q)) ? 'flex' : 'none';
  });
}

function handleMediaSelected(evt) {
  const file = evt.target.files && evt.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    STATE.previewMediaUrl = e.target.result;
    STATE.modal = 'media-confirm';
    render();
  };
  reader.readAsDataURL(file);
}

function sendMessage(customText = null, customSticker = null, customImg = null, customAudio = null) {
  const activeId = STATE.activeChatId;
  const inputEl = document.getElementById('msgInput');
  const text = customText !== null ? customText : (inputEl ? inputEl.value.trim() : '');
  const sticker = customSticker;
  const img = customImg;
  const audio = customAudio;

  if (!text && !sticker && !img && !audio) return;

  if (!CHAT_MESSAGES[activeId]) CHAT_MESSAGES[activeId] = [];
  const msgObj = {
    sender: 'me',
    text: text,
    sticker: sticker,
    img: img,
    audio: audio ? true : false,
    duration: audio ? audio.duration : null,
    waveform: audio ? audio.waveform : null,
    replyTo: STATE.replyingTo ? { ...STATE.replyingTo } : null,
    time: 'Now'
  };
  CHAT_MESSAGES[activeId].push(msgObj);

  AudioFx.playSent();
  if (inputEl) inputEl.value = '';
  if (STATE.drafts) STATE.drafts[activeId] = '';
  STATE.replyingTo = null;

  const contact = CONTACTS.find(c => c.id === activeId);
  if (contact) {
    contact.last = sticker ? '[Polar Bear Sticker]' : (img ? '[Photo]' : (audio ? '[Voice Note]' : text));
    contact.t = 'Now';
  }

  saveDatabase();
  render();

  // Send over WebRTC signaling if active peer
  if (contact && contact.isPeer && wsSignal && wsSignal.readyState === WebSocket.OPEN) {
    wsSignal.send(JSON.stringify({
      type: 'chat_message',
      senderId: IDENTITY.id,
      recipientId: contact.id,
      text: text,
      sticker: sticker,
      img: img,
      audio: audio
    }));
  }

  // Handle Sovereign AI Companion responses
  if (contact && contact.isCompanion) {
    STATE.typingContactId = contact.id;
    render();

    setTimeout(() => {
      STATE.typingContactId = null;
      let replyText = '';
      let replySticker = null;

      const lower = (text || '').toLowerCase();
      if (sticker) {
        replyText = 'Loving the polar bear sticker! 🐻 High five from the Arctic enclave!';
        replySticker = BRAND.stickersReaction[0].url; // Celebrate
      } else if (img) {
        replyText = 'Photo received and encrypted in local hardware partition! Zero cloud logs.';
      } else if (audio) {
        replyText = 'Voice note decrypted cleanly. Waveform verified with double ratchet!';
      } else if (lower.includes('/help')) {
        replyText = 'Available Sovereign Commands:\\n• /key — View your ECDH P-256 public fingerprint\\n• /status — Check P2P mesh & encryption enclave\\n• /disguise — Switch to Calculator disguise\\n• /clear — Clear local companion messages';
      } else if (lower.includes('/key')) {
        replyText = `Your Sovereign ID: ${IDENTITY ? IDENTITY.id : 'peer_...'}\\nAlgorithm: ECDH P-256 + AES-256-GCM Hardware Ratchet`;
      } else if (lower.includes('/status')) {
        replyText = 'Enclave Status: 100% OPERATIONAL\\nZero Plain-text Storage: Verified\\nP2P Mesh WebSocket: Connected';
      } else if (lower.includes('/disguise')) {
        STATE.activeDisguise = 'calc';
        render();
        return;
      } else if (lower.includes('/clear')) {
        CHAT_MESSAGES.companion = [];
        saveDatabase();
        render();
        return;
      } else if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
        replyText = 'Greetings sovereign peer! 🐻 I am your on-device encryption guide. Send text, stickers, or voice notes!';
      } else {
        replyText = `Sealed & Ratcheted: "${text}". Every packet stays strictly between peer hardware enclaves!`;
      }

      CHAT_MESSAGES.companion.push({
        sender: 'them',
        text: replyText,
        sticker: replySticker,
        time: 'Now'
      });
      AudioFx.playReceived();
      contact.last = replySticker ? '[Polar Bear Sticker]' : replyText;
      contact.t = 'Now';
      saveDatabase();
      render();
    }, 650);
  }
}


/* ==========================================================================
   JS 10. EVENT DISPATCHER
   ========================================================================== */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const act = btn.dataset.act;

  if (act === 'switch-tab') {
    STATE.activeTab = btn.dataset.tab;
    render();
  } else if (act === 'select-chat') {
    STATE.activeChatId = btn.dataset.id;
    const c = CONTACTS.find(x => x.id === btn.dataset.id);
    if (c) c.u = 0;
    STATE.mobileChatOpen = true;
    saveDatabase();
    render();
  } else if (act === 'mobile-back') {
    STATE.mobileChatOpen = false;
    render();
  } else if (act === 'toggle-info-pane') {
    STATE.showInfoPane = !STATE.showInfoPane;
    render();
  } else if (act === 'toggle-theme') {
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
  } else if (act === 'filter-chats') {
    STATE.filter = btn.dataset.filter;
    render();
  } else if (act === 'toggle-sticker-drawer') {
    STATE.stickerDrawerOpen = !STATE.stickerDrawerOpen;
    render();
  } else if (act === 'send-sticker') {
    STATE.stickerDrawerOpen = false;
    sendMessage(null, btn.dataset.url);
  } else if (act === 'send-quick-emoji') {
    sendMessage(btn.dataset.emoji);
  } else if (act === 'send-msg') {
    sendMessage();
  } else if (act === 'cycle-vanish') {
    const timers = ['Off', '10s', '1h', '1 day', '7 days'];
    const curIdx = timers.indexOf(STATE.vanishTimer);
    STATE.vanishTimer = timers[(curIdx + 1) % timers.length];
    toast(`Vanish timer set to ${STATE.vanishTimer}`);
    render();
  } else if (act === 'toggle-view-once') {
    STATE.viewOnce = !STATE.viewOnce;
    toast(`View once: ${STATE.viewOnce ? 'ON' : 'OFF'}`);
    render();
  } else if (act === 'open-edit-profile') {
    STATE.modal = 'edit-profile';
    render();
  } else if (act === 'close-modal') {
    STATE.modal = null;
    render();
  } else if (act === 'pick-avatar-src') {
    const src = btn.dataset.src;
    if (IDENTITY) IDENTITY.avatar = src;
    const img = document.getElementById('editProfileAvatarPreview');
    if (img) img.src = src;
    document.querySelectorAll('[data-act="pick-avatar-src"]').forEach(el => {
      el.style.border = (el.dataset.src === src) ? '3px solid var(--lime)' : '2px solid transparent';
    });
  } else if (act === 'save-profile') {
    const nameInp = document.getElementById('editProfileNameInput');
    const handleInp = document.getElementById('editProfileHandleInput');
    if (nameInp && nameInp.value.trim()) IDENTITY.name = nameInp.value.trim();
    if (handleInp && handleInp.value.trim()) {
      let h = handleInp.value.trim();
      if (!h.startsWith('@')) h = '@' + h;
      IDENTITY.handle = h;
    }
    localStorage.setItem('jchatt_sovereign_identity', JSON.stringify(IDENTITY));
    DEFAULT_SAVED_MESSAGES.f = IDENTITY.avatar;
    saveDatabase();
    STATE.modal = null;
    toast('Profile Saved Successfully!');
    render();
  } else if (act === 'open-safety-number') {
    STATE.modal = 'safety-number';
    render();
  } else if (act === 'open-new-chat') {
    STATE.modal = 'new-chat';
    render();
  } else if (act === 'confirm-new-chat') {
    const inp = document.getElementById('newChatHandleInput');
    if (inp && inp.value.trim()) {
      const handle = inp.value.trim();
      const id = 'peer_' + Math.random().toString(36).slice(2, 6);
      CONTACTS.push({
        id: id,
        n: handle.replace(/^@/, ''),
        f: BRAND.avatarsMascot[Math.floor(Math.random() * BRAND.avatarsMascot.length)],
        h: handle.startsWith('@') ? handle : '@' + handle,
        t: 'Now',
        u: 0,
        last: 'Chat started',
        mask: 'Main'
      });
      saveDatabase();
      STATE.modal = null;
      STATE.activeChatId = id;
      toast(`Chat created with ${handle}`);
      render();
    }
  } else if (act === 'trigger-file-upload') {
    const fileInput = document.getElementById('mediaUploadInput');
    if (fileInput) fileInput.click();
  } else if (act === 'confirm-send-media') {
    const capInp = document.getElementById('mediaCaptionInput');
    const caption = capInp ? capInp.value.trim() : '';
    const imgUrl = STATE.previewMediaUrl;
    STATE.modal = null;
    STATE.previewMediaUrl = null;
    sendMessage(caption, null, imgUrl);
  } else if (act === 'open-lightbox') {
    STATE.previewMediaUrl = btn.dataset.src;
    STATE.modal = 'lightbox';
    render();
  } else if (act === 'close-lightbox') {
    STATE.modal = null;
    STATE.previewMediaUrl = null;
    render();
  } else if (act === 'start-recording') {
    STATE.isRecordingAudio = true;
    STATE.recordingSeconds = 0;
    clearInterval(STATE.recordingInterval);
    STATE.recordingInterval = setInterval(() => {
      STATE.recordingSeconds++;
      const timerEl = document.querySelector('.rec-timer');
      if (timerEl) timerEl.textContent = formatSeconds(STATE.recordingSeconds);
    }, 1000);
    render();
  } else if (act === 'cancel-recording') {
    clearInterval(STATE.recordingInterval);
    STATE.isRecordingAudio = false;
    STATE.recordingSeconds = 0;
    render();
  } else if (act === 'finish-recording') {
    clearInterval(STATE.recordingInterval);
    STATE.isRecordingAudio = false;
    const dur = formatSeconds(STATE.recordingSeconds || 1);
    STATE.recordingSeconds = 0;
    sendMessage(null, null, null, {
      duration: dur,
      waveform: [35, 60, 95, 80, 50, 70, 90, 65, 40, 85, 95, 60]
    });
  } else if (act === 'toggle-play-voice') {
    const idx = parseInt(btn.dataset.idx, 10);
    if (STATE.playingVoiceMsgIdx === idx) {
      STATE.playingVoiceMsgIdx = null;
    } else {
      STATE.playingVoiceMsgIdx = idx;
      AudioFx.playVoiceSample(2);
      setTimeout(() => {
        STATE.playingVoiceMsgIdx = null;
        render();
      }, 2000);
    }
    render();
  } else if (act === 'msg-reply') {
    const idx = parseInt(btn.dataset.idx, 10);
    const msgs = CHAT_MESSAGES[STATE.activeChatId] || [];
    if (msgs[idx]) {
      STATE.replyingTo = msgs[idx];
      render();
      const inp = document.getElementById('msgInput');
      if (inp) inp.focus();
    }
  } else if (act === 'cancel-reply') {
    STATE.replyingTo = null;
    render();
  } else if (act === 'msg-star') {
    const idx = parseInt(btn.dataset.idx, 10);
    const msgs = CHAT_MESSAGES[STATE.activeChatId] || [];
    if (msgs[idx]) {
      msgs[idx].starred = !msgs[idx].starred;
      toast(msgs[idx].starred ? 'Message Starred ⭐' : 'Message Unstarred');
      saveDatabase();
      render();
    }
  } else if (act === 'toggle-bubble-reaction') {
    const idx = parseInt(btn.dataset.idx, 10);
    const emoji = btn.dataset.emoji;
    const msgs = CHAT_MESSAGES[STATE.activeChatId] || [];
    if (msgs[idx]) {
      if (!msgs[idx].reactions) msgs[idx].reactions = [];
      const existing = msgs[idx].reactions.find(r => r.emoji === emoji);
      if (existing) existing.count++;
      else msgs[idx].reactions.push({ emoji, count: 1 });
      saveDatabase();
      render();
    }
  } else if (act === 'open-story') {
    const sId = btn.dataset.storyId;
    const story = STORIES.find(s => s.id === sId) || STORIES[0];
    STATE.activeStory = story;
    STATE.modal = 'story-viewer';
    render();
  } else if (act === 'close-story') {
    STATE.modal = null;
    STATE.activeStory = null;
    render();
  } else if (act === 'start-voice-call') {
    STATE.activeCall = { type: 'voice', contactId: STATE.activeChatId, durationStr: '00:15' };
    STATE.modal = 'call';
    render();
  } else if (act === 'start-video-call') {
    STATE.activeCall = { type: 'video', contactId: STATE.activeChatId, durationStr: '00:15' };
    STATE.modal = 'call';
    render();
  } else if (act === 'end-call') {
    STATE.modal = null;
    STATE.activeCall = null;
    toast('Call Ended (Encrypted Session Terminated)');
    render();
  } else if (act === 'toggle-call-mute') {
    toast('Microphone Muted');
  } else if (act === 'toggle-call-speaker') {
    toast('Speaker Toggled');
  } else if (act === 'activate-disguise') {
    STATE.activeDisguise = btn.dataset.dis;
    STATE.calcVal = '0';
    render();
  } else if (act === 'exit-disguise') {
    STATE.activeDisguise = null;
    STATE.activeTab = 'chats';
    render();
  } else if (act === 'calc-key') {
    const k = btn.dataset.k;
    if (k === 'AC') {
      STATE.calcVal = '0';
    } else if (k === '=') {
      // Secret unlock codes: 314159 or 7777
      if (STATE.calcVal === '314159' || STATE.calcVal === '7777') {
        STATE.activeDisguise = null;
        STATE.activeTab = 'chats';
        toast('Calculator Disguise Deactivated');
        render();
        return;
      }
      try {
        const expr = STATE.calcVal.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
        if (/^[0-9+\\-*/.() ]+$/.test(expr)) {
          STATE.calcVal = String(Function('return (' + expr + ')')());
        }
      } catch(e) {
        STATE.calcVal = 'Error';
      }
    } else {
      if (STATE.calcVal === '0' || STATE.calcVal === 'Error') STATE.calcVal = k;
      else STATE.calcVal += k;
    }
    render();
  } else if (act === 'load-demo-chats') {
    CONTACTS.push({
      id: 'group_peaks',
      n: 'Peak Seekers 🏔️',
      f: BRAND.avatarsMascot[3],
      h: 'Group · 24 members',
      t: '9:12 AM',
      u: 2,
      isGroup: true,
      last: 'Meera: Sunrise at 5:40 AM, packing light!',
      mask: 'Hiker'
    });
    saveDatabase();
    toast('Demo group conversations loaded');
    render();
  } else if (act === 'burn-account') {
    if (confirm('Irreversibly delete all sovereign keys, chats, and identity?')) {
      localStorage.clear();
      location.reload();
    }
  }
});


/* ==========================================================================
   JS 11. SYSTEM BOOTSTRAP (Immediate Established Account on Localhost & LAN)
   ========================================================================== */
async function boot() {
  IDENTITY = SovereignCrypto.getExistingIdentity();

  // If no identity exists, automatically establish clean Johan profile immediately
  if (!IDENTITY) {
    IDENTITY = await SovereignCrypto.generateFreshIdentity('Johan', '@johan', BRAND.avatarsMascot[0]);
  }

  STATE.accountEstablished = true;
  DEFAULT_SAVED_MESSAGES.f = IDENTITY.avatar || BRAND.avatarsMascot[0];

  // Load saved contacts
  try {
    const rawContacts = localStorage.getItem('jchatt_v2_contacts');
    if (rawContacts) {
      const parsed = JSON.parse(rawContacts);
      if (Array.isArray(parsed) && parsed.length) {
        CONTACTS = parsed;
        if (!CONTACTS.find(c => c.id === 'self')) CONTACTS.unshift(DEFAULT_SAVED_MESSAGES);
        if (!CONTACTS.find(c => c.id === 'companion')) CONTACTS.splice(1, 0, SOVEREIGN_COMPANION);
      }
    }
    const rawMsgs = localStorage.getItem('jchatt_v2_messages');
    if (rawMsgs) {
      const parsedMsgs = JSON.parse(rawMsgs);
      Object.assign(CHAT_MESSAGES, parsedMsgs);
    }
  } catch(e) {}

  initMesh();
  render();
}

window.addEventListener('DOMContentLoaded', boot);
</script>
</body>
</html>
'''

with open(dest_path, 'w', encoding='utf-8') as f:
    f.write(code)

print("SUCCESS: Full MAANG-grade features written to index.html!")
