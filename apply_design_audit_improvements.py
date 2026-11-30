# apply_design_audit_improvements.py
import re

with open('jchatt_web_v2/index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. CSS UPGRADES:
# Update .messages-area, message bubbles, tails, timestamps, checkmarks, composer, attachment drawer, rail badges, and mobile responsiveness

old_css_bubbles = """    .messages-area {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .encryption-notice {
      align-self: center;
      background: rgba(18, 49, 64, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.06);
      color: var(--mute);
      font-size: 11px;
      font-weight: 600;
      padding: 6px 14px;
      border-radius: 20px;
      display: flex;
      align-items: center;
      gap: 6px;
      margin: 8px 0;
    }
    .msg-row {
      display: flex;
      width: 100%;
    }
    .msg-row.out {
      justify-content: flex-end;
    }
    .msg-row.in {
      justify-content: flex-start;
    }
    .msg-bubble {
      max-width: 72%;
      padding: 10px 14px;
      border-radius: 16px;
      font-size: 13.5px;
      line-height: 1.45;
      position: relative;
      word-break: break-word;
    }
    .msg-row.out .msg-bubble {
      background: #82d82f;
      color: #071924;
      border-bottom-right-radius: 4px;
      font-weight: 500;
    }
    .msg-row.in .msg-bubble {
      background: #123140;
      color: #ffffff;
      border-bottom-left-radius: 4px;
    }
    .msg-sticker {
      width: 120px;
      height: 120px;
    }
    .msg-sticker img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .msg-meta {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 4px;
      margin-top: 4px;
      font-size: 10px;
      opacity: 0.7;
    }
    .msg-tick {
      display: inline-flex;
    }

    /* Composer */
    .composer {
      padding: 12px 16px;
      background: #091e2b;
      border-top: 1px solid rgba(255, 255, 255, 0.05);
      display: flex;
      align-items: center;
      gap: 10px;
      position: relative;
    }
    .composer-input-wrap {
      flex: 1;
      display: flex;
      align-items: center;
      background: #123140;
      border-radius: 20px;
      padding: 6px 14px;
      min-height: 42px;
      max-height: 120px;
      border: 1.5px solid transparent;
      transition: border-color 0.15s;
    }
    .composer-input-wrap:focus-within {
      border-color: var(--lime);
    }
    .composer-input-wrap textarea {
      flex: 1;
      background: transparent;
      border: none;
      color: #ffffff;
      font-size: 14px;
      font-family: inherit;
      outline: none;
      resize: none;
      line-height: 1.4;
      max-height: 100px;
      height: 22px;
      overflow-y: auto;
      padding: 0;
      display: block;
    }
    .composer-input-wrap textarea::placeholder {
      color: rgba(255, 255, 255, 0.45);
    }"""

new_css_bubbles = """    .messages-area {
      flex: 1;
      overflow-y: auto;
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      background-color: #071924;
      background-image: url('/doodle_pattern_dark.svg');
      background-repeat: repeat;
      background-size: 380px 380px;
      position: relative;
      -webkit-overflow-scrolling: touch;
      scroll-behavior: smooth;
      overscroll-behavior-y: contain;
    }
    .encryption-notice {
      align-self: center;
      background: rgba(14, 38, 51, 0.85);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(130, 216, 47, 0.2);
      color: rgba(255, 255, 255, 0.7);
      font-size: 11px;
      font-weight: 600;
      padding: 6px 16px;
      border-radius: 20px;
      display: flex;
      align-items: center;
      gap: 6px;
      margin: 6px 0 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
      max-width: 90%;
      text-align: center;
    }
    .msg-row {
      display: flex;
      width: 100%;
      position: relative;
      animation: msgPop 0.15s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes msgPop {
      from { opacity: 0; transform: translateY(4px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .msg-row.out {
      justify-content: flex-end;
      padding-right: 8px;
    }
    .msg-row.in {
      justify-content: flex-start;
      padding-left: 8px;
    }
    .msg-bubble {
      max-width: min(75%, 580px);
      padding: 8px 12px;
      font-size: 14px;
      line-height: 1.45;
      position: relative;
      word-break: break-word;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
    }
    /* Authentic directional message tails */
    .msg-row.out .msg-bubble {
      background: #0d3830;
      color: #f0fdf4;
      border-radius: 14px 12px 4px 14px;
      border: 1px solid rgba(130, 216, 47, 0.15);
    }
    .msg-row.out .msg-bubble::after {
      content: '';
      position: absolute;
      bottom: -1px;
      right: -7px;
      width: 0;
      height: 0;
      border-style: solid;
      border-width: 0 8px 10px 0;
      border-color: transparent transparent #0d3830 transparent;
    }
    .msg-row.in .msg-bubble {
      background: #142735;
      color: #e9edef;
      border-radius: 12px 14px 14px 4px;
      border: 1px solid rgba(255, 255, 255, 0.05);
    }
    .msg-row.in .msg-bubble::before {
      content: '';
      position: absolute;
      bottom: -1px;
      left: -7px;
      width: 0;
      height: 0;
      border-style: solid;
      border-width: 0 0 10px 8px;
      border-color: transparent transparent #142735 transparent;
    }
    .msg-sticker {
      width: 130px;
      height: 130px;
      padding: 4px;
    }
    .msg-sticker img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.4));
    }
    .msg-meta {
      float: right;
      display: inline-flex;
      align-items: center;
      gap: 3px;
      margin-left: 8px;
      margin-top: 4px;
      font-size: 10.5px;
      color: rgba(255, 255, 255, 0.55);
      user-select: none;
      line-height: 1;
    }
    .msg-row.out .msg-meta {
      color: rgba(255, 255, 255, 0.65);
    }
    .msg-tick {
      display: inline-flex;
      align-items: center;
      color: #8295a5;
    }
    .msg-tick.read {
      color: var(--lime);
    }

    /* Composer */
    .composer {
      padding: 10px 14px;
      background: #091e2b;
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      display: flex;
      align-items: flex-end;
      gap: 8px;
      position: relative;
      z-index: 30;
    }
    .composer-input-wrap {
      flex: 1;
      display: flex;
      align-items: center;
      background: #123140;
      border-radius: 22px;
      padding: 6px 14px;
      min-height: 42px;
      max-height: 120px;
      border: 1.5px solid rgba(255, 255, 255, 0.08);
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .composer-input-wrap:focus-within {
      border-color: var(--lime);
      box-shadow: 0 0 10px rgba(130, 216, 47, 0.2);
    }
    .composer-input-wrap textarea {
      flex: 1;
      background: transparent;
      border: none;
      color: #ffffff;
      font-size: 14.5px;
      font-family: inherit;
      outline: none;
      resize: none;
      line-height: 1.4;
      max-height: 100px;
      height: 22px;
      overflow-y: auto;
      padding: 2px 0;
      display: block;
    }
    .composer-input-wrap textarea::placeholder {
      color: rgba(255, 255, 255, 0.45);
    }
    
    /* Attachment Drawer Popover */
    .attachment-drawer {
      position: absolute;
      bottom: 64px;
      left: 12px;
      width: 320px;
      max-width: calc(100vw - 24px);
      background: rgba(13, 37, 53, 0.96);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 20px;
      padding: 16px;
      box-shadow: 0 16px 45px rgba(0, 0, 0, 0.7);
      display: none;
      z-index: 120;
      animation: slideDrawerUp 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .attachment-drawer.open {
      display: block;
    }
    @keyframes slideDrawerUp {
      from { opacity: 0; transform: translateY(10px) scale(0.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .attachment-drawer-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
    }
    .attach-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      padding: 8px 4px;
      border-radius: 12px;
      transition: background 0.15s, transform 0.15s;
    }
    .attach-item:hover {
      background: rgba(255, 255, 255, 0.06);
      transform: translateY(-2px);
    }
    .attach-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
    }
    .attach-icon.media { background: linear-gradient(135deg, #007aff, #00c6ff); color: #fff; }
    .attach-icon.doc { background: linear-gradient(135deg, #5856d6, #af52de); color: #fff; }
    .attach-icon.games { background: linear-gradient(135deg, #30d158, #82d82f); color: #071924; }
    .attach-icon.viewonce { background: linear-gradient(135deg, #ff9500, #ffcc00); color: #071924; font-weight: 800; font-size: 22px; }
    .attach-icon.timer { background: linear-gradient(135deg, #ff3b30, #ff9500); color: #fff; }
    .attach-icon.vault { background: linear-gradient(135deg, #ffd700, #ffaa00); color: #071924; }
    .attach-label {
      font-size: 11px;
      font-weight: 600;
      color: #e9edef;
      text-align: center;
      white-space: nowrap;
    }"""

if old_css_bubbles in content:
    content = content.replace(old_css_bubbles, new_css_bubbles)
    print("Replaced CSS bubbles successfully.")
else:
    print("Warning: old_css_bubbles target not matched exactly.")

with open('jchatt_web_v2/index.html', 'w', encoding='utf-8') as f:
    f.write(content)
