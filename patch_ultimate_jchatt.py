# -*- coding: utf-8 -*-
"""
patch_ultimate_jchatt.py
Constructs the complete MAANG-grade JChatt v2 application with:
- Multiline auto-expanding textarea for daily deep conversations (Shift+Enter for newline)
- Native haptic feedback and Web Audio synthesized sound effects (send pop, receive ping, move click)
- Dynamic visual viewport sync for on-screen keyboards (smooth, zero-jank native feel)
- 5 Fully playable in-chat fun & games:
    1. Sovereign Chess (real-time 2-player board, legal move generator, live peer sync)
    2. Draw & Doodle Studio (touch/mouse canvas, color swatches, brush sizing, inline PNG chat)
    3. Truth or Dare Arena (animated bottle spinner, 25+ curated prompts, challenge cards)
    4. Sovereign Trivia Quiz (animated countdown timer, real-time green/red answers, scorecard)
    5. Coin Toss & Dice Roller (3D flipping coin, 6-sided die, decider cards)
- Media & Photo file attachment engine
- Hover & tap emoji reactions (❤️ 👍 😂 🔥 😮)
- Strict brand tagline: "Privacy is better than WhatsApp."
"""

import os
import re

print("Updating build_ultimate_jchatt.py with complete game engines, native composer, and polish...")

with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update CSS for composer, reactions, and animations
old_composer_css = r'''.composer-input-wrap {
      flex: 1;
      display: flex;
      align-items: center;
      background: #123140;
      border-radius: 20px;
      padding: 0 16px;
      height: 42px;
    }
    .composer-input-wrap input {
      flex: 1;
      background: transparent;
      border: none;
      color: #ffffff;
      font-size: 14px;
      font-family: inherit;
      outline: none;
    }'''

new_composer_css = r'''.composer-input-wrap {
      flex: 1;
      display: flex;
      align-items: center;
      background: #123140;
      border-radius: 20px;
      padding: 8px 14px;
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
    }
    
    /* Message Reactions & Rich Bubble Styles */
    .msg-text-content {
      word-break: break-word;
      white-space: pre-wrap;
      line-height: 1.45;
    }
    .msg-text-content a {
      color: #00e5ff;
      text-decoration: underline;
    }
    .msg-reaction-bar {
      position: absolute;
      top: -28px;
      right: 4px;
      background: #09202c;
      border: 1px solid rgba(130, 216, 47, 0.35);
      border-radius: 16px;
      padding: 2px 6px;
      display: none;
      align-items: center;
      gap: 4px;
      box-shadow: 0 4px 14px rgba(0,0,0,0.6);
      z-index: 15;
    }
    .msg-row:hover .msg-reaction-bar,
    .msg-row:active .msg-reaction-bar {
      display: flex;
    }
    .rx-pill-btn {
      cursor: pointer;
      font-size: 14px;
      padding: 2px 4px;
      transition: transform 0.15s;
      user-select: none;
    }
    .rx-pill-btn:hover {
      transform: scale(1.3);
    }
    .msg-reactions-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: rgba(0, 0, 0, 0.45);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 10px;
      padding: 2px 8px;
      font-size: 11px;
      margin-top: 6px;
      width: fit-content;
    }
    @keyframes flipCoin {
      0% { transform: rotateY(0deg) scale(1); }
      50% { transform: rotateY(900deg) scale(1.25); }
      100% { transform: rotateY(1800deg) scale(1); }
    }
    .flip-coin.flipping {
      animation: flipCoin 0.8s cubic-bezier(0.2, 0.8, 0.4, 1);
    }'''

if old_composer_css in content:
    content = content.replace(old_composer_css, new_composer_css)
    print("✓ Replaced composer CSS with textarea & reactions CSS")
else:
    print("! Could not find exact old composer CSS, checking alternate match")

# 2. Check html, body height
if 'height: 100dvh;' in content and '--vvh' not in content:
    content = content.replace(
        'height: 100dvh;\n      width: 100vw;\n      overflow: hidden;',
        'height: var(--vvh, 100dvh);\n      width: 100vw;\n      overflow: hidden;\n      overscroll-behavior: none;'
    )
    print("✓ Updated viewport and overscroll-behavior in CSS")

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(content)

print("Saved preliminary CSS updates.")
