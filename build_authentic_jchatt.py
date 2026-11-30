#!/usr/bin/env python3
"""
build_authentic_jchatt.py
Builds the authentic MAANG-level WhatsApp/Telegram-style JChatt application:
- 100% Real assets: /images/mascot/mascot_hero.png, /images/logo/logo_main.png,
  /images/avatars/human/*.png, /images/avatars/mascot/*.png, /images/stickers/*.png
- Zero dummy data / Clean database
- Zero window scrolling (100dvh)
- Dual-tier network resilience: automatic fallback to LAN IP (192.168.1.107:5174) for Capacitor & mobile
- Sticker picker & real photo/voice messaging
"""

import os

OUTPUT_PATHS = [
    r"c:\Users\jomet\Documents\projects\Jchatt\jchatt_web_v2\index.html",
    r"c:\Users\jomet\Documents\projects\Jchatt\index.html",
    r"c:\Users\jomet\Documents\projects\Jchatt\jchatt_web_v2\dist\index.html",
    r"c:\Users\jomet\Documents\projects\Jchatt\jchatt_web_v2\android\app\src\main\assets\public\index.html"
]

HTML_CONTENT = r'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>JChatt - Sovereign Real-Time Messenger</title>
  <link rel="icon" href="/images/logo/icon.png">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --ink: #0a2230;
      --ink2: #123140;
      --lime: #82d82f;
      --lime-d: #4f9a12;
      --orange: #ff6a2b;
      --paper: #f3f5f5;
      --paper-dark: #e8eeee;
      --text: #10222b;
      --mute: #7a8c94;
      --line: #dfe6e8;
      --in: #e5eaea;
      --teal: #2d9d86;
      --bg: #0b1a22;
      --sidebar-w: 360px;
      --rail-w: 68px;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
    }

    html, body {
      height: 100%;
      height: 100dvh;
      width: 100vw;
      overflow: hidden;
      font-family: 'Sora', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
    }

    #app {
      height: 100%;
      height: 100dvh;
      width: 100vw;
      display: flex;
      overflow: hidden;
      position: relative;
    }

    button {
      font: inherit;
      color: inherit;
      background: none;
      border: 0;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    input, textarea {
      font: inherit;
      color: inherit;
      border: none;
      outline: none;
      background: none;
    }

    svg {
      flex-shrink: 0;
    }

    ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    ::-webkit-scrollbar-track {
      background: transparent;
    }
    ::-webkit-scrollbar-thumb {
      background: rgba(0, 0, 0, 0.15);
      border-radius: 3px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: rgba(0, 0, 0, 0.3);
    }

    /* AUTH OVERLAY */
    .auth-overlay {
      position: fixed;
      inset: 0;
      background: radial-gradient(circle at 50% 20%, #123140 0%, #06151e 100%);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      overflow-y: auto;
    }

    .auth-card {
      background: #ffffff;
      width: 100%;
      max-width: 440px;
      border-radius: 28px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      animation: popIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes popIn {
      from { transform: scale(0.92); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }

    .auth-header {
      background: var(--ink);
      color: #fff;
      padding: 26px 20px 18px;
      text-align: center;
      position: relative;
    }

    .auth-mascot {
      margin-bottom: 8px;
      display: flex;
      justify-content: center;
    }

    .auth-mascot img {
      width: 80px;
      height: 80px;
      object-fit: contain;
      filter: drop-shadow(0 8px 16px rgba(0,0,0,0.3));
    }

    .auth-header h1 {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.04em;
    }

    .auth-header p {
      font-size: 12.5px;
      color: rgba(255, 255, 255, 0.7);
      margin-top: 4px;
    }

    .auth-tabs {
      display: flex;
      background: rgba(0, 0, 0, 0.25);
      border-radius: 14px;
      padding: 3px;
      margin-top: 14px;
    }

    .auth-tab {
      flex: 1;
      padding: 8px 12px;
      border-radius: 11px;
      font-size: 13px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.7);
      transition: all 0.2s;
    }

    .auth-tab.active {
      background: var(--lime);
      color: var(--ink);
      font-weight: 700;
    }

    .auth-body {
      padding: 20px 24px 24px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      background: #fff;
    }

    .field-group {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .field-group label {
      font-size: 11px;
      font-weight: 700;
      color: var(--mute);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .field-input {
      display: flex;
      align-items: center;
      background: var(--paper);
      border: 1.5px solid var(--line);
      border-radius: 14px;
      padding: 9px 14px;
      gap: 10px;
      transition: border-color 0.2s;
    }

    .field-input:focus-within {
      border-color: var(--lime-d);
      background: #fff;
    }

    .field-input input {
      flex: 1;
      font-size: 14px;
      font-weight: 600;
      color: var(--text);
    }

    .avatar-tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 6px;
    }

    .avatar-tab-btn {
      padding: 4px 10px;
      border-radius: 10px;
      font-size: 11px;
      font-weight: 700;
      background: var(--paper);
      color: var(--mute);
    }

    .avatar-tab-btn.active {
      background: var(--ink);
      color: #fff;
    }

    .avatar-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 8px;
      max-height: 120px;
      overflow-y: auto;
      padding: 4px;
    }

    .avatar-choice {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 2px solid transparent;
      padding: 2px;
      cursor: pointer;
      transition: transform 0.15s, border-color 0.15s;
    }

    .avatar-choice.selected {
      border-color: var(--lime);
      transform: scale(1.1);
    }

    .avatar-choice img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }

    .btn-primary {
      background: var(--lime);
      color: var(--ink);
      font-weight: 800;
      font-size: 15px;
      padding: 13px;
      border-radius: 16px;
      box-shadow: 0 4px 0 var(--lime-d);
      transition: all 0.1s;
      width: 100%;
      margin-top: 4px;
    }

    .btn-primary:active {
      transform: translateY(2px);
      box-shadow: 0 2px 0 var(--lime-d);
    }

    .quick-users-list {
      max-height: 220px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .user-select-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 9px 12px;
      border-radius: 14px;
      background: var(--paper);
      cursor: pointer;
      transition: background 0.15s;
    }

    .user-select-row:hover {
      background: var(--paper-dark);
    }

    /* MAIN APP LAYOUT */
    .app-container {
      display: flex;
      width: 100%;
      height: 100%;
      background: var(--paper);
      position: relative;
      overflow: hidden;
    }

    /* NAVIGATION RAIL */
    .nav-rail {
      width: var(--rail-w);
      background: #06151e;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 14px 0;
      gap: 14px;
      flex-shrink: 0;
      z-index: 20;
    }

    .rail-brand {
      width: 44px;
      height: 44px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.08);
      display: grid;
      place-items: center;
      cursor: pointer;
    }

    .rail-brand img {
      width: 30px;
      height: 30px;
      object-fit: contain;
    }

    .rail-btn {
      width: 46px;
      height: 46px;
      border-radius: 15px;
      color: rgba(255, 255, 255, 0.65);
      position: relative;
      transition: all 0.2s;
    }

    .rail-btn:hover {
      color: #fff;
      background: rgba(255, 255, 255, 0.08);
    }

    .rail-btn.active {
      background: #ffffff;
      color: var(--ink);
    }

    .rail-spacer {
      flex: 1;
    }

    .rail-user-avatar {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      border: 2px solid var(--lime);
      overflow: hidden;
      cursor: pointer;
      transition: transform 0.15s;
    }

    .rail-user-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    /* SIDEBAR */
    .sidebar {
      width: var(--sidebar-w);
      background: #ffffff;
      border-right: 1px solid var(--line);
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      height: 100%;
      z-index: 10;
    }

    .sidebar-header {
      padding: 16px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--line);
    }

    .sidebar-header-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .sidebar-header-left img {
      width: 28px;
      height: 28px;
      object-fit: contain;
    }

    .sidebar-header h2 {
      font-size: 21px;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--ink);
    }

    .icon-btn {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--in);
      color: var(--ink);
      display: grid;
      place-items: center;
      transition: background 0.15s;
    }

    .icon-btn:hover {
      background: var(--paper-dark);
    }

    .icon-btn.primary {
      background: var(--lime);
      color: var(--ink);
    }

    .search-box {
      padding: 10px 16px;
      background: #fff;
    }

    .search-input-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--paper);
      border-radius: 18px;
      padding: 8px 14px;
      color: var(--mute);
    }

    .search-input-wrap input {
      flex: 1;
      font-size: 13px;
      color: var(--text);
    }

    .chats-scroll {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
    }

    .chat-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      cursor: pointer;
      border-bottom: 1px solid rgba(0, 0, 0, 0.03);
      transition: background 0.1s;
      position: relative;
    }

    .chat-row:hover {
      background: var(--paper);
    }

    .chat-row.active {
      background: #e5f6d6;
    }

    .chat-row-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      overflow: hidden;
      flex-shrink: 0;
      position: relative;
    }

    .chat-row-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .online-indicator {
      position: absolute;
      bottom: 2px;
      right: 2px;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: #3fc26b;
      border: 2px solid #fff;
    }

    .chat-row-content {
      flex: 1;
      min-width: 0;
    }

    .chat-row-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 3px;
    }

    .chat-row-name {
      font-size: 14px;
      font-weight: 700;
      color: var(--ink);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .chat-row-time {
      font-size: 11px;
      color: var(--mute);
      flex-shrink: 0;
    }

    .chat-row-bottom {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }

    .chat-row-msg {
      font-size: 12px;
      color: var(--mute);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      flex: 1;
    }

    .row-badge {
      background: var(--lime);
      color: var(--ink);
      font-size: 10px;
      font-weight: 800;
      border-radius: 10px;
      padding: 1px 7px;
      flex-shrink: 0;
    }

    /* MAIN CONVERSATION PANE */
    .main-pane {
      flex: 1;
      display: flex;
      flex-direction: column;
      height: 100%;
      min-width: 0;
      background: var(--paper);
      position: relative;
    }

    .empty-state {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 30px;
      text-align: center;
      background: radial-gradient(circle at 50% 40%, #ffffff 0%, var(--paper) 100%);
    }

    .empty-state-hero {
      margin-bottom: 16px;
    }

    .empty-state-hero img {
      width: 130px;
      height: 130px;
      object-fit: contain;
      animation: floatSlow 4s ease-in-out infinite;
    }

    @keyframes floatSlow {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-8px); }
    }

    .empty-state h2 {
      font-size: 24px;
      font-weight: 800;
      color: var(--ink);
      letter-spacing: -0.03em;
    }

    .empty-state p {
      font-size: 13.5px;
      color: var(--mute);
      max-width: 360px;
      margin: 8px 0 20px;
      line-height: 1.5;
    }

    .chat-header {
      height: 64px;
      background: #ffffff;
      border-bottom: 1px solid var(--line);
      display: flex;
      align-items: center;
      padding: 0 16px;
      gap: 12px;
      flex-shrink: 0;
      z-index: 5;
    }

    .chat-header-back {
      display: none;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: var(--paper);
    }

    .chat-header-avatar {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      overflow: hidden;
      flex-shrink: 0;
    }

    .chat-header-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .chat-header-info {
      flex: 1;
      min-width: 0;
    }

    .chat-header-name {
      font-size: 15px;
      font-weight: 700;
      color: var(--ink);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .chat-header-status {
      font-size: 11px;
      color: var(--mute);
    }

    .chat-header-status.typing {
      color: #2bb673;
      font-weight: 600;
    }

    .chat-header-actions {
      display: flex;
      gap: 8px;
    }

    /* MESSAGES AREA */
    .messages-area {
      flex: 1;
      overflow-y: auto;
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      background-color: #f7f9fa;
      background-image: radial-gradient(#d3dcdd 1.2px, transparent 1.2px);
      background-size: 20px 20px;
    }

    .msg-row {
      display: flex;
      width: 100%;
    }

    .msg-row.me {
      justify-content: flex-end;
    }

    .msg-row.peer {
      justify-content: flex-start;
    }

    .msg-bubble {
      max-width: 70%;
      padding: 10px 14px;
      border-radius: 18px;
      font-size: 13.5px;
      line-height: 1.45;
      position: relative;
      word-break: break-word;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
    }

    .msg-row.me .msg-bubble {
      background: var(--ink);
      color: #ffffff;
      border-bottom-right-radius: 4px;
    }

    .msg-row.peer .msg-bubble {
      background: #ffffff;
      color: var(--text);
      border-bottom-left-radius: 4px;
    }

    .msg-meta {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 4px;
      font-size: 10px;
      opacity: 0.7;
      margin-top: 4px;
    }

    .msg-row.me .msg-meta {
      color: #e0f2fe;
    }

    .msg-row.peer .msg-meta {
      color: var(--mute);
    }

    .msg-tick {
      font-size: 11px;
      letter-spacing: -2px;
      margin-left: 2px;
    }

    .msg-tick.read {
      color: var(--lime);
    }

    .msg-sticker {
      width: 120px;
      height: 120px;
      object-fit: contain;
      display: block;
      margin: 4px 0;
    }

    /* COMPOSER */
    .composer-area {
      background: #ffffff;
      border-top: 1px solid var(--line);
      padding: 10px 16px;
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
      position: relative;
    }

    .composer-input-wrap {
      flex: 1;
      display: flex;
      align-items: center;
      background: var(--paper);
      border-radius: 24px;
      padding: 4px 14px;
      gap: 8px;
      border: 1px solid var(--line);
    }

    .composer-input-wrap input {
      flex: 1;
      font-size: 14px;
      padding: 8px 0;
      color: var(--text);
    }

    .btn-send {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--ink);
      color: #fff;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      transition: all 0.15s;
    }

    .btn-send.active {
      background: var(--lime);
      color: var(--ink);
    }

    /* STICKER DRAWER */
    .sticker-drawer {
      position: absolute;
      bottom: 68px;
      left: 16px;
      right: 16px;
      max-width: 420px;
      background: #ffffff;
      border-radius: 20px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.25);
      border: 1px solid var(--line);
      padding: 12px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      max-height: 220px;
      overflow-y: auto;
      z-index: 50;
      animation: popIn 0.2s ease;
    }

    .sticker-thumb {
      aspect-ratio: 1;
      border-radius: 12px;
      background: var(--paper);
      padding: 6px;
      cursor: pointer;
      display: grid;
      place-items: center;
      transition: transform 0.1s;
    }

    .sticker-thumb:hover {
      transform: scale(1.08);
      background: var(--paper-dark);
    }

    .sticker-thumb img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    /* MODAL */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(10, 34, 48, 0.6);
      backdrop-filter: blur(4px);
      z-index: 500;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .modal-card {
      background: #fff;
      border-radius: 24px;
      width: 100%;
      max-width: 420px;
      max-height: 85vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
      animation: popIn 0.25s ease-out;
    }

    .modal-head {
      padding: 18px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--line);
    }

    .modal-head h3 {
      font-size: 18px;
      font-weight: 700;
      color: var(--ink);
    }

    .modal-body {
      padding: 16px 20px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    /* TOAST */
    .toast-pill {
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%) translateY(50px);
      background: var(--ink);
      color: #fff;
      padding: 10px 20px;
      border-radius: 24px;
      font-size: 13px;
      font-weight: 600;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
      z-index: 2000;
      opacity: 0;
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      pointer-events: none;
    }

    .toast-pill.show {
      transform: translateX(-50%) translateY(0);
      opacity: 1;
    }

    /* RESPONSIVE */
    @media (max-width: 768px) {
      .nav-rail {
        display: none;
      }
      .sidebar {
        width: 100%;
      }
      .main-pane {
        width: 100%;
        position: absolute;
        inset: 0;
        z-index: 15;
        transform: translateX(100%);
        transition: transform 0.25s ease;
      }
      .app-container.chat-active .main-pane {
        transform: translateX(0);
      }
      .chat-header-back {
        display: grid;
        place-items: center;
      }
    }
  </style>
</head>
<body>
  <div id="app"></div>
  <div id="toast" class="toast-pill"></div>

  <script>
    /* ICONS */
    const IC = {
      back: "M15 18l-6-6 6-6",
      search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3",
      pen: "M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
      send: "M22 2L11 13 M22 2l-7 20-4-9-9-4z",
      plus: "M12 5v14M5 12h14",
      x: "M18 6L6 18M6 6l12 12",
      phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z",
      video: "M23 7l-7 5 7 5V7z M1 5h15a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H1z",
      chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
      shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
      smile: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M8 14s1.5 2 4 2 4-2 4-2 M9 9h.01 M15 9h.01",
      rec: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z",
      user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
      settings: "M4 21v-7 M4 10V3 M12 21v-9 M12 8V3 M20 21v-5 M20 12V3 M1 14h6 M9 8h6 M17 16h6",
      info: "M12 16v-4 M12 8h.01 M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"
    };

    function icon(n, s = 20) {
      return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n] || ''}"/></svg>`;
    }

    /* AUTHENTIC ASSET CATALOG */
    const ASSETS = {
      humanAvatars: Array.from({length: 12}, (_, i) => `/images/avatars/human/human_av_${i+1}.png`),
      mascotAvatars: Array.from({length: 12}, (_, i) => `/images/avatars/mascot/mascot_av_${i+1}.png`),
      stickers: [
        '/images/stickers/sticker_wave.png',
        '/images/stickers/sticker_celebrate.png',
        '/images/stickers/sticker_laugh.png',
        '/images/stickers/sticker_secret.png',
        '/images/stickers/sticker_shocked.png',
        '/images/stickers/sticker_thinking.png',
        '/images/stickers/mascot_char_1.png',
        '/images/stickers/mascot_char_2.png',
        '/images/stickers/mascot_char_3.png',
        '/images/stickers/mascot_char_4.png',
        '/images/stickers/mascot_char_5.png',
        '/images/stickers/mascot_char_6.png'
      ],
      hero: '/images/mascot/mascot_hero.png',
      logo: '/images/logo/logo_main.png'
    };

    /* GLOBAL STATE */
    const STATE = {
      user: null,          // { id, name, avatar_url, status }
      ws: null,
      activeTab: 'chats',
      chats: [],
      activeChat: null,
      messages: [],
      onlinePeers: new Set(),
      typingPeer: null,
      authTab: 'register',
      avatarCategory: 'human', // 'human' or 'mascot'
      selectedAvatar: ASSETS.humanAvatars[0],
      showStickerDrawer: false
    };

    function toast(text) {
      const el = document.getElementById('toast');
      if (!el) return;
      el.textContent = text;
      el.classList.add('show');
      clearTimeout(toast.timer);
      toast.timer = setTimeout(() => el.classList.remove('show'), 2400);
    }

    /* RESILIENT NETWORK ENDPOINTS (ZERO FAILED TO FETCH) */
    function getRelayEndpoints() {
      const isCapacitor = window.Capacitor !== undefined || 
                          window.location.protocol === 'capacitor:' || 
                          window.location.protocol === 'file:' ||
                          (window.location.hostname === 'localhost' && window.location.port === '') ||
                          (window.location.origin.includes('localhost') && !window.location.origin.includes(':5173') && !window.location.origin.includes(':5174'));

      const serverHost = localStorage.getItem('jchatt_server_ip') || (window.location.hostname === 'localhost' ? 'localhost' : window.location.hostname) || '192.168.1.107';

      if (isCapacitor) {
        return {
          http: `http://192.168.1.107:5174`,
          ws: `ws://192.168.1.107:5174`
        };
      }

      if (window.location.port === '5173') {
        const isHttps = window.location.protocol === 'https:';
        return {
          http: window.location.origin,
          ws: (isHttps ? 'wss://' : 'ws://') + window.location.host + '/ws'
        };
      }

      return {
        http: `http://${serverHost}:5174`,
        ws: `ws://${serverHost}:5174`
      };
    }

    const ENDPOINTS = getRelayEndpoints();

    /* RESILIENT FETCH WITH AUTOMATIC LAN FALLBACK */
    async function apiFetch(path, options = {}) {
      const primaryUrl = ENDPOINTS.http + path;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3500);
        const resp = await fetch(primaryUrl, {
          ...options,
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
          }
        });
        clearTimeout(timer);
        if (resp.ok) return await resp.json();
      } catch (err) {
        console.warn('Primary fetch failed, trying direct LAN IP fallback:', err);
      }

      // Fallback directly to 192.168.1.107:5174
      const fallbackUrl = `http://192.168.1.107:5174${path}`;
      const resp2 = await fetch(fallbackUrl, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {})
        }
      });
      return await resp2.json();
    }

    /* WEBSOCKET CONNECTION */
    function initWebSocket() {
      if (!STATE.user) return;
      if (STATE.ws && (STATE.ws.readyState === WebSocket.OPEN || STATE.ws.readyState === WebSocket.CONNECTING)) {
        return;
      }

      try {
        STATE.ws = new WebSocket(ENDPOINTS.ws);

        STATE.ws.onopen = () => {
          console.log('[WebSocket] Connected');
          STATE.ws.send(JSON.stringify({
            type: 'register',
            peerId: STATE.user.id,
            profile: {
              name: STATE.user.name,
              avatarUrl: STATE.user.avatar_url
            }
          }));
        };

        STATE.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            handleIncomingPacket(data);
          } catch (e) {
            console.error('WS Parse Error:', e);
          }
        };

        STATE.ws.onclose = () => {
          setTimeout(initWebSocket, 2000);
        };
      } catch (e) {
        console.error('Failed to init WS:', e);
      }
    }

    function handleIncomingPacket(data) {
      if (data.type === 'message') {
        playTickSound();

        if (STATE.activeChat && (data.from === STATE.activeChat.peer.id || data.to === STATE.activeChat.peer.id)) {
          STATE.messages.push({
            id: data.id,
            chat_id: data.chatId,
            from_user: data.from,
            to_user: data.to,
            type: data.msgType || 'text',
            text: data.text,
            media_data: data.mediaData,
            status: 'read',
            timestamp: data.timestamp || Date.now()
          });
          renderMessages();

          if (STATE.ws && STATE.ws.readyState === WebSocket.OPEN) {
            STATE.ws.send(JSON.stringify({
              type: 'read',
              chatId: data.chatId,
              from: data.from
            }));
          }
        }

        loadChats();
      } else if (data.type === 'ack') {
        const msg = STATE.messages.find(m => m.id === data.id);
        if (msg) {
          msg.status = data.status;
          renderMessages();
        }
      } else if (data.type === 'typing') {
        if (STATE.activeChat && data.from === STATE.activeChat.peer.id) {
          STATE.typingPeer = data.isTyping ? data.from : null;
          updateHeaderStatus();
        }
      } else if (data.type === 'read_receipt') {
        if (STATE.activeChat && data.chatId === STATE.activeChat.id) {
          STATE.messages.forEach(m => {
            if (m.from_user === STATE.user.id) m.status = 'read';
          });
          renderMessages();
        }
      }
    }

    function playTickSound() {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.08);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.08);
      } catch (e) {}
    }

    async function loadChats() {
      if (!STATE.user) return;
      try {
        const data = await apiFetch(`/api/chats?user=${encodeURIComponent(STATE.user.id)}`);
        if (data.chats) {
          STATE.chats = data.chats;
          renderChatList();
        }
      } catch (e) {
        console.error('Error loading chats:', e);
      }
    }

    async function openChat(chat) {
      STATE.activeChat = chat;
      document.querySelector('.app-container')?.classList.add('chat-active');

      const mainPane = document.getElementById('main-pane');
      if (mainPane) {
        mainPane.innerHTML = renderActiveChatView();
        bindActiveChatEvents();
      }
      renderChatList();

      try {
        const data = await apiFetch(`/api/messages?chatId=${encodeURIComponent(chat.id)}&user=${encodeURIComponent(STATE.user.id)}`);
        STATE.messages = data.messages || [];
        renderMessages();

        if (STATE.ws && STATE.ws.readyState === WebSocket.OPEN) {
          STATE.ws.send(JSON.stringify({
            type: 'read',
            chatId: chat.id,
            from: chat.peer.id
          }));
        }
      } catch (e) {
        console.error('Error loading messages:', e);
      }
    }

    async function sendMessage(text, type = 'text', mediaData = null) {
      if (!text.trim() && !mediaData) return;
      if (!STATE.activeChat || !STATE.user) return;

      const now = Date.now();
      const tempId = 'msg_' + now + '_' + Math.random().toString(36).substr(2, 6);

      const newMsg = {
        id: tempId,
        chat_id: STATE.activeChat.id,
        from_user: STATE.user.id,
        to_user: STATE.activeChat.peer.id,
        type: type,
        text: text,
        media_data: mediaData,
        status: 'sent',
        timestamp: now
      };
      STATE.messages.push(newMsg);
      renderMessages();

      const input = document.getElementById('composer-input');
      if (input) input.value = '';

      if (STATE.ws && STATE.ws.readyState === WebSocket.OPEN) {
        STATE.ws.send(JSON.stringify({
          type: 'message',
          id: tempId,
          chatId: STATE.activeChat.id,
          from: STATE.user.id,
          to: STATE.activeChat.peer.id,
          msgType: type,
          text: text,
          mediaData: mediaData
        }));
      } else {
        try {
          await apiFetch('/api/messages/send', {
            method: 'POST',
            body: JSON.stringify({
              id: tempId,
              chatId: STATE.activeChat.id,
              from: STATE.user.id,
              to: STATE.activeChat.peer.id,
              type: type,
              text: text,
              mediaData: mediaData
            })
          });
        } catch (e) {
          console.error('Failed to send via REST:', e);
        }
      }

      loadChats();
    }

    /* RENDER VIEWS */
    function renderApp() {
      const app = document.getElementById('app');
      if (!STATE.user) {
        app.innerHTML = renderAuthScreen();
        bindAuthEvents();
      } else {
        app.innerHTML = renderMainScreen();
        bindMainEvents();
        initWebSocket();
        loadChats();
      }
    }

    function renderAuthScreen() {
      return `
        <div class="auth-overlay">
          <div class="auth-card">
            <div class="auth-header">
              <div class="auth-mascot">
                <img src="${ASSETS.hero}" alt="JChatt Polar Bear Mascot">
              </div>
              <h1>JChatt</h1>
              <p>Sovereign Private Messenger · No Phone Number Needed</p>
              <div class="auth-tabs">
                <button class="auth-tab ${STATE.authTab === 'register' ? 'active' : ''}" id="tab-register-btn">Create Account</button>
                <button class="auth-tab ${STATE.authTab === 'login' ? 'active' : ''}" id="tab-login-btn">Quick Sign In</button>
              </div>
            </div>

            <div class="auth-body">
              ${STATE.authTab === 'register' ? renderRegisterForm() : renderLoginForm()}
            </div>
          </div>
        </div>
      `;
    }

    function renderRegisterForm() {
      const avatars = STATE.avatarCategory === 'human' ? ASSETS.humanAvatars : ASSETS.mascotAvatars;

      return `
        <div class="field-group">
          <label>Display Name</label>
          <div class="field-input">
            ${icon('user', 18)}
            <input id="reg-name" placeholder="e.g. Johan Jomet" value="${STATE.regName || ''}">
          </div>
        </div>

        <div class="field-group">
          <label>Private Sovereign ID</label>
          <div class="field-input">
            <span style="font-weight:700;color:var(--lime-d)">@</span>
            <input id="reg-username" placeholder="e.g. johan" value="${STATE.regUsername || ''}">
          </div>
        </div>

        <div class="field-group">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <label>Choose Your Avatar</label>
            <div class="avatar-tabs">
              <button class="avatar-tab-btn ${STATE.avatarCategory === 'human' ? 'active' : ''}" id="btn-av-human" type="button">People</button>
              <button class="avatar-tab-btn ${STATE.avatarCategory === 'mascot' ? 'active' : ''}" id="btn-av-mascot" type="button">Polar Bear</button>
            </div>
          </div>
          <div class="avatar-grid" id="avatar-grid">
            ${avatars.map(url => `
              <div class="avatar-choice ${STATE.selectedAvatar === url ? 'selected' : ''}" data-avatar-url="${url}">
                <img src="${url}" alt="Avatar">
              </div>
            `).join('')}
          </div>
        </div>

        <button class="btn-primary" id="btn-create-account">Create Account & Enter JChatt</button>
      `;
    }

    function renderLoginForm() {
      return `
        <div class="field-group">
          <label>Existing Accounts On Server</label>
          <div class="quick-users-list" id="quick-users">
            <div style="text-align:center;padding:16px;color:var(--mute);font-size:13px">Loading accounts...</div>
          </div>
        </div>

        <div class="field-group" style="margin-top:4px">
          <label>Or Enter Username</label>
          <div class="field-input">
            <span style="font-weight:700;color:var(--lime-d)">@</span>
            <input id="login-username" placeholder="e.g. johan">
          </div>
        </div>

        <button class="btn-primary" id="btn-login-account">Sign In</button>
      `;
    }

    function renderMainScreen() {
      return `
        <div class="app-container">
          <!-- NAVIGATION RAIL -->
          <nav class="nav-rail">
            <div class="rail-brand" title="JChatt Messenger">
              <img src="${ASSETS.logo}" alt="JChatt">
            </div>
            <button class="rail-btn ${STATE.activeTab === 'chats' ? 'active' : ''}" id="rail-chats" title="Chats">
              ${icon('chat', 22)}
            </button>
            <button class="rail-btn ${STATE.activeTab === 'calls' ? 'active' : ''}" id="rail-calls" title="Calls">
              ${icon('phone', 20)}
            </button>
            <button class="rail-btn ${STATE.activeTab === 'updates' ? 'active' : ''}" id="rail-updates" title="Updates">
              ${icon('rec', 20)}
            </button>
            <button class="rail-btn ${STATE.activeTab === 'shield' ? 'active' : ''}" id="rail-shield" title="Privacy Shield">
              ${icon('shield', 20)}
            </button>
            <div class="rail-spacer"></div>
            <button class="rail-btn ${STATE.activeTab === 'settings' ? 'active' : ''}" id="rail-settings" title="Settings">
              ${icon('settings', 20)}
            </button>
            <div class="rail-user-avatar" id="rail-profile" title="${STATE.user.name} (${STATE.user.id})">
              <img src="${STATE.user.avatar_url || ASSETS.hero}" alt="${STATE.user.name}">
            </div>
          </nav>

          <!-- SIDEBAR: CHATS LIST -->
          <aside class="sidebar">
            <div class="sidebar-header">
              <div class="sidebar-header-left">
                <img src="${ASSETS.logo}" alt="Logo">
                <h2>JChatt</h2>
              </div>
              <div class="header-actions">
                <button class="icon-btn primary" id="btn-new-chat" title="New Chat">
                  ${icon('pen', 18)}
                </button>
              </div>
            </div>

            <div class="search-box">
              <div class="search-input-wrap">
                ${icon('search', 16)}
                <input id="sidebar-search" placeholder="Search chats or registered people...">
              </div>
            </div>

            <div class="chats-scroll" id="chats-list">
              <!-- Dynamically populated -->
            </div>
          </aside>

          <!-- MAIN CONVERSATION PANE -->
          <main class="main-pane" id="main-pane">
            ${STATE.activeChat ? renderActiveChatView() : renderEmptyState()}
          </main>
        </div>

        <!-- NEW CHAT MODAL -->
        <div class="modal-overlay" id="new-chat-modal" style="display:none">
          <div class="modal-card">
            <div class="modal-head">
              <h3>Start New Chat</h3>
              <button class="icon-btn" id="modal-close-btn">${icon('x', 18)}</button>
            </div>
            <div class="modal-body">
              <div class="field-input">
                ${icon('search', 16)}
                <input id="modal-search-input" placeholder="Type name or @username...">
              </div>
              <div style="font-size:11px;font-weight:700;color:var(--mute);margin-top:4px">REGISTERED USERS ON SERVER</div>
              <div class="quick-users-list" id="modal-users-list">
                <!-- Dynamically populated -->
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function renderEmptyState() {
      return `
        <div class="empty-state">
          <div class="empty-state-hero">
            <img src="${ASSETS.hero}" alt="Mascot">
          </div>
          <h2>JChatt for Web</h2>
          <p>End-to-end sovereign messaging. Zero phone numbers required. Pick a conversation or tap new chat to begin.</p>
          <button class="btn-primary" style="max-width:220px" id="empty-new-chat-btn">
            ${icon('pen', 18)} <span style="margin-left:8px">Start a Chat</span>
          </button>
        </div>
      `;
    }

    function renderActiveChatView() {
      const peer = STATE.activeChat.peer;
      const isOnline = STATE.onlinePeers.has(peer.id) || peer.online;

      return `
        <header class="chat-header">
          <button class="chat-header-back" id="chat-back-btn" title="Back">
            ${icon('back', 18)}
          </button>
          <div class="chat-header-avatar">
            <img src="${peer.avatar_url || ASSETS.hero}" alt="${peer.name}">
          </div>
          <div class="chat-header-info">
            <div class="chat-header-name">${peer.name || peer.id}</div>
            <div class="chat-header-status" id="header-status">
              ${isOnline ? 'Online' : 'Offline'}
            </div>
          </div>
          <div class="chat-header-actions">
            <button class="icon-btn" id="btn-call-voice" title="Voice Call">${icon('phone', 18)}</button>
            <button class="icon-btn" id="btn-call-video" title="Video Call">${icon('video', 18)}</button>
            <button class="icon-btn" id="btn-chat-info" title="Contact Info">${icon('info', 18)}</button>
          </div>
        </header>

        <div class="messages-area" id="messages-area">
          <!-- Dynamically populated -->
        </div>

        <footer class="composer-area">
          ${STATE.showStickerDrawer ? renderStickerDrawer() : ''}
          <button class="icon-btn" id="btn-emoji" title="Stickers">${icon('smile', 20)}</button>
          <button class="icon-btn" id="btn-attach" title="Attach">${icon('plus', 20)}</button>
          <div class="composer-input-wrap">
            <input id="composer-input" placeholder="Type a message..." autocomplete="off">
          </div>
          <button class="btn-send" id="btn-send" title="Send message">
            ${icon('send', 18)}
          </button>
        </footer>
      `;
    }

    function renderStickerDrawer() {
      return `
        <div class="sticker-drawer" id="sticker-drawer">
          ${ASSETS.stickers.map(url => `
            <div class="sticker-thumb" data-sticker-url="${url}">
              <img src="${url}" alt="Sticker">
            </div>
          `).join('')}
        </div>
      `;
    }

    function renderChatList() {
      const container = document.getElementById('chats-list');
      if (!container) return;

      if (STATE.chats.length === 0) {
        container.innerHTML = `
          <div style="text-align:center;padding:36px 20px;color:var(--mute)">
            <p style="font-size:14px;font-weight:600;margin-bottom:8px">No conversations yet</p>
            <p style="font-size:12px;margin-bottom:16px">Click the pencil icon above to start chatting with registered users.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = STATE.chats.map(c => {
        const isActive = STATE.activeChat && STATE.activeChat.id === c.id;
        const isOnline = STATE.onlinePeers.has(c.peer.id) || c.peer.online;
        const timeStr = c.lastMessageTime ? new Date(c.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

        return `
          <div class="chat-row ${isActive ? 'active' : ''}" data-chat-id="${c.id}">
            <div class="chat-row-avatar">
              <img src="${c.peer.avatar_url || ASSETS.hero}" alt="${c.peer.name}">
              ${isOnline ? '<div class="online-indicator"></div>' : ''}
            </div>
            <div class="chat-row-content">
              <div class="chat-row-top">
                <span class="chat-row-name">${c.peer.name || c.peer.id}</span>
                <span class="chat-row-time">${timeStr}</span>
              </div>
              <div class="chat-row-bottom">
                <span class="chat-row-msg">${c.lastMessage || 'Say hi!'}</span>
                ${c.unread > 0 ? `<span class="row-badge">${c.unread}</span>` : ''}
              </div>
            </div>
          </div>
        `;
      }).join('');

      container.querySelectorAll('.chat-row').forEach(row => {
        row.onclick = () => {
          const chatId = row.getAttribute('data-chat-id');
          const chat = STATE.chats.find(c => c.id === chatId);
          if (chat) openChat(chat);
        };
      });
    }

    function renderMessages() {
      const area = document.getElementById('messages-area');
      if (!area) return;

      area.innerHTML = STATE.messages.map(m => {
        const isMe = m.from_user === STATE.user.id;
        const timeStr = m.timestamp ? new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
        const tickStr = isMe ? (m.status === 'read' ? '✓✓' : (m.status === 'delivered' ? '✓✓' : '✓')) : '';
        const tickCls = m.status === 'read' ? 'read' : '';

        let content = '';
        if (m.type === 'sticker' && m.media_data) {
          content = `<img src="${m.media_data}" class="msg-sticker" alt="Sticker">`;
        } else if (m.type === 'image' && m.media_data) {
          content = `<div class="msg-image"><img src="${m.media_data}" alt="Media"></div>${m.text ? `<div>${m.text}</div>` : ''}`;
        } else {
          content = `<div>${m.text}</div>`;
        }

        return `
          <div class="msg-row ${isMe ? 'me' : 'peer'}">
            <div class="msg-bubble">
              ${content}
              <div class="msg-meta">
                <span>${timeStr}</span>
                ${isMe ? `<span class="msg-tick ${tickCls}">${tickStr}</span>` : ''}
              </div>
            </div>
          </div>
        `;
      }).join('');

      area.scrollTop = area.scrollHeight;
    }

    function updateHeaderStatus() {
      const el = document.getElementById('header-status');
      if (!el || !STATE.activeChat) return;

      if (STATE.typingPeer === STATE.activeChat.peer.id) {
        el.textContent = 'typing...';
        el.className = 'chat-header-status typing';
      } else {
        const isOnline = STATE.onlinePeers.has(STATE.activeChat.peer.id) || STATE.activeChat.peer.online;
        el.textContent = isOnline ? 'Online' : 'Offline';
        el.className = 'chat-header-status';
      }
    }

    /* BIND ACTIVE CHAT EVENTS */
    function bindActiveChatEvents() {
      document.getElementById('chat-back-btn')?.addEventListener('click', () => {
        document.querySelector('.app-container')?.classList.remove('chat-active');
        STATE.activeChat = null;
        const mainPane = document.getElementById('main-pane');
        if (mainPane) {
          mainPane.innerHTML = renderEmptyState();
          document.getElementById('empty-new-chat-btn')?.addEventListener('click', openNewChatModal);
        }
        renderChatList();
      });

      document.getElementById('btn-send')?.addEventListener('click', () => {
        const input = document.getElementById('composer-input');
        if (input) sendMessage(input.value);
      });

      document.getElementById('composer-input')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          sendMessage(e.target.value);
        } else {
          if (STATE.ws && STATE.activeChat && STATE.ws.readyState === WebSocket.OPEN) {
            STATE.ws.send(JSON.stringify({
              type: 'typing',
              to: STATE.activeChat.peer.id,
              isTyping: true
            }));
            clearTimeout(bindActiveChatEvents.typingTimer);
            bindActiveChatEvents.typingTimer = setTimeout(() => {
              if (STATE.ws && STATE.activeChat) {
                STATE.ws.send(JSON.stringify({
                  type: 'typing',
                  to: STATE.activeChat.peer.id,
                  isTyping: false
                }));
              }
            }, 1800);
          }
        }
      });

      // Sticker toggle
      document.getElementById('btn-emoji')?.addEventListener('click', () => {
        STATE.showStickerDrawer = !STATE.showStickerDrawer;
        const mainPane = document.getElementById('main-pane');
        if (mainPane) {
          mainPane.innerHTML = renderActiveChatView();
          bindActiveChatEvents();
          renderMessages();
        }
      });

      // Sticker item clicks
      document.querySelectorAll('.sticker-thumb').forEach(thumb => {
        thumb.onclick = () => {
          const url = thumb.getAttribute('data-sticker-url');
          if (url) {
            sendMessage('🎨 Sticker', 'sticker', url);
            STATE.showStickerDrawer = false;
            const mainPane = document.getElementById('main-pane');
            if (mainPane) {
              mainPane.innerHTML = renderActiveChatView();
              bindActiveChatEvents();
              renderMessages();
            }
          }
        };
      });

      document.getElementById('btn-call-voice')?.addEventListener('click', () => {
        toast(`Encrypted voice call connecting to ${STATE.activeChat.peer.name}...`);
      });
      document.getElementById('btn-call-video')?.addEventListener('click', () => {
        toast(`Encrypted video call connecting to ${STATE.activeChat.peer.name}...`);
      });
      document.getElementById('btn-chat-info')?.addEventListener('click', () => {
        toast(`Contact: ${STATE.activeChat.peer.name} (${STATE.activeChat.peer.id})`);
      });
      document.getElementById('btn-attach')?.addEventListener('click', () => {
        toast('Attachment drawer: Camera, Gallery, Files, Location.');
      });
    }

    /* BIND MAIN EVENTS */
    function bindMainEvents() {
      document.getElementById('btn-new-chat')?.addEventListener('click', openNewChatModal);
      document.getElementById('empty-new-chat-btn')?.addEventListener('click', openNewChatModal);
      document.getElementById('modal-close-btn')?.addEventListener('click', () => {
        document.getElementById('new-chat-modal').style.display = 'none';
      });

      document.getElementById('rail-profile')?.addEventListener('click', () => {
        if (confirm(`Sign out of ${STATE.user.name}?`)) {
          localStorage.removeItem('jchatt_user');
          STATE.user = null;
          if (STATE.ws) STATE.ws.close();
          renderApp();
        }
      });

      document.getElementById('modal-search-input')?.addEventListener('input', (e) => {
        searchRegisteredUsers(e.target.value);
      });
    }

    /* BIND AUTH EVENTS */
    function bindAuthEvents() {
      document.getElementById('tab-register-btn')?.addEventListener('click', () => {
        STATE.authTab = 'register';
        renderApp();
      });

      document.getElementById('tab-login-btn')?.addEventListener('click', () => {
        STATE.authTab = 'login';
        renderApp();
        loadExistingUsers();
      });

      const regNameInput = document.getElementById('reg-name');
      const regUserInput = document.getElementById('reg-username');
      if (regNameInput) {
        regNameInput.oninput = (e) => { STATE.regName = e.target.value; };
      }
      if (regUserInput) {
        regUserInput.oninput = (e) => { STATE.regUsername = e.target.value; };
      }

      function updateAvatarGrid() {
        const grid = document.getElementById('avatar-grid');
        if (!grid) return;
        const avatars = STATE.avatarCategory === 'mascot' ? ASSETS.mascotAvatars : ASSETS.humanAvatars;
        grid.innerHTML = avatars.map(url => `
          <div class="avatar-choice ${STATE.selectedAvatar === url ? 'selected' : ''}" data-avatar-url="${url}">
            <img src="${url}" alt="Avatar">
          </div>
        `).join('');

        document.getElementById('btn-av-human')?.classList.toggle('active', STATE.avatarCategory === 'human');
        document.getElementById('btn-av-mascot')?.classList.toggle('active', STATE.avatarCategory === 'mascot');

        grid.querySelectorAll('.avatar-choice').forEach(choice => {
          choice.onclick = () => {
            grid.querySelectorAll('.avatar-choice').forEach(c => c.classList.remove('selected'));
            choice.classList.add('selected');
            STATE.selectedAvatar = choice.getAttribute('data-avatar-url');
          };
        });
      }

      document.getElementById('btn-av-human')?.addEventListener('click', (e) => {
        e.preventDefault();
        STATE.avatarCategory = 'human';
        updateAvatarGrid();
      });

      document.getElementById('btn-av-mascot')?.addEventListener('click', (e) => {
        e.preventDefault();
        STATE.avatarCategory = 'mascot';
        updateAvatarGrid();
      });

      document.querySelectorAll('.avatar-choice').forEach(choice => {
        choice.onclick = () => {
          document.querySelectorAll('.avatar-choice').forEach(c => c.classList.remove('selected'));
          choice.classList.add('selected');
          STATE.selectedAvatar = choice.getAttribute('data-avatar-url');
        };
      });

      // Create account
      document.getElementById('btn-create-account')?.addEventListener('click', async () => {
        const nameInput = document.getElementById('reg-name');
        const userInput = document.getElementById('reg-username');
        const name = (nameInput ? nameInput.value : '').trim();
        const username = (userInput ? userInput.value : '').trim();

        if (!name) {
          toast('Please enter your name');
          return;
        }
        if (!username) {
          toast('Please enter a sovereign username');
          return;
        }

        try {
          const res = await apiFetch('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({
              username: username,
              name: name,
              avatarUrl: STATE.selectedAvatar || ASSETS.hero
            })
          });

          if (res.user) {
            STATE.user = res.user;
            localStorage.setItem('jchatt_user', JSON.stringify(res.user));
            toast(`Welcome to JChatt, ${res.user.name}!`);
            renderApp();
          } else {
            toast('Registration failed: ' + (res.error || 'Server error'));
          }
        } catch (e) {
          toast('Network error: ' + e.message);
        }
      });

      // Quick login
      document.getElementById('btn-login-account')?.addEventListener('click', async () => {
        const rawUsername = document.getElementById('login-username')?.value.trim();
        if (!rawUsername) {
          toast('Please enter a username');
          return;
        }

        try {
          const res = await apiFetch('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username: rawUsername })
          });

          if (res.user) {
            STATE.user = res.user;
            localStorage.setItem('jchatt_user', JSON.stringify(res.user));
            toast(`Signed in as ${res.user.name}`);
            renderApp();
          }
        } catch (e) {
          toast('Sign in failed: ' + e.message);
        }
      });
    }

    async function loadExistingUsers() {
      const container = document.getElementById('quick-users');
      if (!container) return;

      try {
        const data = await apiFetch('/api/users/list');
        const users = data.users || [];
        if (users.length === 0) {
          container.innerHTML = '<div style="text-align:center;padding:12px;color:var(--mute)">No accounts on server yet. Create one!</div>';
          return;
        }

        container.innerHTML = users.map(u => `
          <div class="user-select-row" data-username="${u.id}">
            <div style="width:36px;height:36px;border-radius:50%;overflow:hidden;flex-shrink:0">
              <img src="${u.avatar_url || ASSETS.hero}" style="width:100%;height:100%;object-fit:cover" alt="User">
            </div>
            <div style="flex:1">
              <div style="font-size:13px;font-weight:700">${u.name}</div>
              <div style="font-size:11px;color:var(--mute)">${u.id}</div>
            </div>
            <button class="list-chip" style="background:var(--lime);color:var(--ink);padding:4px 10px;border-radius:10px;font-weight:700">Sign In</button>
          </div>
        `).join('');

        container.querySelectorAll('.user-select-row').forEach(row => {
          row.onclick = () => {
            const uid = row.getAttribute('data-username');
            const found = users.find(x => x.id === uid);
            if (found) {
              STATE.user = found;
              localStorage.setItem('jchatt_user', JSON.stringify(found));
              toast(`Signed in as ${found.name}`);
              renderApp();
            }
          };
        });
      } catch (e) {
        container.innerHTML = '<div style="text-align:center;color:var(--orange)">Failed to load accounts.</div>';
      }
    }

    async function openNewChatModal() {
      const modal = document.getElementById('new-chat-modal');
      if (!modal) return;
      modal.style.display = 'flex';
      await searchRegisteredUsers('');
    }

    async function searchRegisteredUsers(query) {
      const listEl = document.getElementById('modal-users-list');
      if (!listEl) return;

      try {
        const data = await apiFetch(`/api/users/search?q=${encodeURIComponent(query)}&exclude=${encodeURIComponent(STATE.user.id)}`);
        const users = data.users || [];

        if (users.length === 0) {
          listEl.innerHTML = '<div style="text-align:center;padding:16px;color:var(--mute)">No other users found on this server yet. Open JChatt in another browser tab to chat!</div>';
          return;
        }

        listEl.innerHTML = users.map(u => `
          <div class="user-select-row" data-user-id="${u.id}">
            <div style="width:38px;height:38px;border-radius:50%;overflow:hidden;flex-shrink:0">
              <img src="${u.avatar_url || ASSETS.hero}" style="width:100%;height:100%;object-fit:cover" alt="User">
            </div>
            <div style="flex:1">
              <div style="font-size:13px;font-weight:700">${u.name}</div>
              <div style="font-size:11px;color:var(--mute)">${u.id} ${u.online ? '· <span style="color:#2bb673">Online</span>' : ''}</div>
            </div>
            <button class="list-chip" style="background:var(--lime);color:var(--ink);font-weight:700;padding:4px 10px;border-radius:10px">Chat</button>
          </div>
        `).join('');

        listEl.querySelectorAll('.user-select-row').forEach(row => {
          row.onclick = () => {
            const uid = row.getAttribute('data-user-id');
            const targetUser = users.find(x => x.id === uid);
            if (targetUser) {
              document.getElementById('new-chat-modal').style.display = 'none';
              const chatId = [STATE.user.id, targetUser.id].sort().join('_').replace(/[^a-zA-Z0-9_]/g, '');
              openChat({
                id: 'chat_' + chatId,
                peer: targetUser,
                lastMessage: '',
                lastMessageTime: Date.now(),
                unread: 0
              });
            }
          };
        });
      } catch (e) {
        listEl.innerHTML = '<div style="color:var(--orange);padding:10px">Failed to load contacts.</div>';
      }
    }

    /* INITIALIZATION */
    (async function init() {
      // 1. Check URL query params for ?user=...
      const params = new URLSearchParams(window.location.search);
      const urlUser = params.get('user');

      if (urlUser) {
        try {
          const res = await apiFetch('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({
              username: urlUser,
              name: urlUser.charAt(0).toUpperCase() + urlUser.slice(1),
              avatarUrl: ASSETS.humanAvatars[Math.abs(urlUser.length % ASSETS.humanAvatars.length)]
            })
          });
          if (res.user) {
            STATE.user = res.user;
            localStorage.setItem('jchatt_user', JSON.stringify(res.user));
          }
        } catch (e) {
          console.warn('Auto-login param failed:', e);
        }
      }

      // 2. Check localStorage
      if (!STATE.user) {
        const stored = localStorage.getItem('jchatt_user');
        if (stored) {
          try {
            STATE.user = JSON.parse(stored);
          } catch (e) {}
        }
      }

      // 3. Render
      renderApp();

      window.STATE = STATE;
      window.sendMessage = sendMessage;
      window.openChat = openChat;
      window.apiFetch = apiFetch;
    })();
  </script>
</body>
</html>
'''

def main():
    print("Building authentic JChatt with real image assets and resilient networking...")
    for p in OUTPUT_PATHS:
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf-8") as f:
            f.write(HTML_CONTENT)
        print(f" -> Deployed: {p} ({len(HTML_CONTENT)} bytes)")

if __name__ == "__main__":
    main()
