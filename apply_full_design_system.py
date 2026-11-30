# apply_full_design_system.py
import re

with open('jchatt_web_v2/index.html', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Update Avatar Grid and Add Hero Instant Account & Shuffle styles in CSS
avatar_old = """    .avatar-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 8px;
      max-height: 140px;
      overflow-y: auto;
      padding: 4px 2px;
    }
    .avatar-choice {
      aspect-ratio: 1;
      border-radius: 50%;
      overflow: hidden;
      border: 2px solid transparent;
      cursor: pointer;
      background: rgba(255, 255, 255, 0.05);
      transition: all 0.15s;
    }
    .avatar-choice:hover {
      transform: scale(1.05);
    }
    .avatar-choice.selected {
      border-color: var(--lime);
      box-shadow: 0 0 10px rgba(130, 216, 47, 0.4);
    }
    .avatar-choice img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }"""

avatar_new = """    .avatar-grid {
      display: flex;
      gap: 10px;
      overflow-x: auto;
      padding: 6px 2px;
      scrollbar-width: thin;
      -webkit-overflow-scrolling: touch;
    }
    .avatar-choice {
      width: 44px;
      height: 44px;
      flex-shrink: 0;
      border-radius: 50%;
      overflow: hidden;
      border: 2.5px solid transparent;
      cursor: pointer;
      background: rgba(255, 255, 255, 0.05);
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .avatar-choice:hover {
      transform: scale(1.1);
    }
    .avatar-choice.selected {
      border-color: var(--lime);
      box-shadow: 0 0 14px rgba(130, 216, 47, 0.55);
      transform: scale(1.08);
    }
    .avatar-choice img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    /* 1-Tap Instant Hero Account CTA */
    .btn-instant-hero {
      width: 100%;
      position: relative;
      background: linear-gradient(135deg, rgba(130, 216, 47, 0.2) 0%, rgba(18, 49, 64, 0.95) 100%);
      border: 1.5px solid var(--lime);
      border-radius: 16px;
      padding: 12px 16px;
      cursor: pointer;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(130, 216, 47, 0.16);
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      text-align: left;
    }
    .btn-instant-hero:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(130, 216, 47, 0.3);
      border-color: #9cf53d;
    }
    .btn-instant-hero:active {
      transform: scale(0.98);
    }
    .instant-hero-content {
      display: flex;
      align-items: center;
      gap: 12px;
      position: relative;
      z-index: 2;
    }
    .instant-hero-icon {
      font-size: 24px;
      filter: drop-shadow(0 0 8px rgba(130, 216, 47, 0.6));
    }
    .instant-hero-text {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .instant-hero-title {
      font-size: 13.5px;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: -0.2px;
    }
    .instant-hero-subtitle {
      font-size: 11px;
      color: var(--lime);
      font-weight: 600;
      margin-top: 2px;
    }
    .instant-hero-arrow {
      color: var(--lime);
      font-size: 16px;
      font-weight: 800;
      transition: transform 0.2s;
    }
    .btn-instant-hero:hover .instant-hero-arrow {
      transform: translateX(4px);
    }
    .shuffle-dice {
      display: inline-block;
      transition: transform 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28);
    }"""

if avatar_old in code:
    code = code.replace(avatar_old, avatar_new)
    print("Replaced avatar CSS successfully.")
else:
    print("Warning: avatar_old not found.")

# 2. Add Left Rail Active Pill & Badge styles
rail_css_old = """    .rail-btn.active {
      color: var(--lime);
      background: rgba(130, 216, 47, 0.12);
    }"""

rail_css_new = """    .rail-btn.active {
      color: var(--lime);
      background: rgba(130, 216, 47, 0.12);
    }
    .rail-btn.active::before {
      content: '';
      position: absolute;
      left: 0;
      top: 10px;
      bottom: 10px;
      width: 3.5px;
      background: var(--lime);
      border-radius: 0 4px 4px 0;
      box-shadow: 0 0 10px rgba(130, 216, 47, 0.6);
    }
    .rail-badge, .bottom-nav-badge {
      position: absolute;
      top: 3px;
      right: 5px;
      background: var(--lime);
      color: var(--ink);
      font-size: 9.5px;
      font-weight: 800;
      min-width: 16px;
      height: 16px;
      padding: 0 4px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
    }"""

if rail_css_old in code:
    code = code.replace(rail_css_old, rail_css_new)
    print("Replaced rail CSS successfully.")
else:
    print("Warning: rail_css_old not found.")

# 3. Clean up the conflicting .web rules and add production-grade mobile-first responsive rules
mobile_conflict_old = """    /* ===== USER SPEC ATTACHED RESPONSIVE .web CONTAINER ===== */
    .web {
      position: relative;
      display: grid;
      grid-template-columns: 76px 340px minmax(0, 1fr) 300px;
      grid-template-rows: 100%;
      height: 100%;
      width: 100%;
      min-height: 0;
      background: var(--paper);
      color: var(--text);
      overflow: hidden;
    }
    .web.noinfo {
      grid-template-columns: 76px 340px minmax(0, 1fr) !important;
    }
    .wback {
      display: none;
    }

    @media (max-width: 1100px) {
      .web, .web.noinfo {
        grid-template-columns: 76px 320px minmax(0, 1fr) !important;
      }
      .winfo {
        display: none !important;
      }
    }

    @media (max-width: 760px) {
      .web, .web.noinfo {
        grid-template-columns: minmax(0, 1fr) !important;
        grid-template-rows: minmax(0, 1fr) 64px !important;
      }
      .wrail, .nav-rail {
        order: 2 !important;
        grid-row: 2 !important;
        grid-column: 1 !important;
        height: 64px !important;
        width: 100% !important;
        flex-direction: row !important;
        justify-content: space-around !important;
        align-items: center !important;
        padding: 0 8px !important;
        padding-bottom: env(safe-area-inset-bottom, 0px) !important;
        border-right: none !important;
        border-top: 1px solid rgba(255, 255, 255, 0.1) !important;
        z-index: 50 !important;
      }
      .wrail button, .rail-btn {
        width: auto !important;
        flex: 1 !important;
        height: 52px !important;
        border-radius: 14px !important;
      }
      .wlogo, .rail-brand {
        display: none !important;
      }
      .wlist, .wmain, .sidebar-pane, .main-pane {
        grid-row: 1 !important;
        grid-column: 1 !important;
        width: 100% !important;
        height: 100% !important;
      }
      .web:not(.open) .wmain,
      .web:not(.open) .main-pane {
        display: none !important;
      }
      .web:not(.open) .wlist,
      .web:not(.open) .sidebar-pane {
        display: flex !important;
      }
      .web.open .wlist,
      .web.open .sidebar-pane {
        display: none !important;
      }
      .web.open .wmain,
      .web.open .main-pane {
        display: flex !important;
        position: relative !important;
        transform: none !important;
      }
      .wback, #btn-back-mobile {
        display: grid !important;
      }
    }

  
    /* ===== NATIVE-GRADE MOBILE TOUCH ERGONOMICS (44px TARGETS & EXPANDED COMPOSER) ===== */
    @media (max-width: 760px) {
      .composer {
        padding: 8px 12px calc(8px + env(safe-area-inset-bottom, 0px)) !important;
        gap: 8px !important;
      }
      .composer-btn, .btn-action, .icon-btn {
        min-width: 44px !important;
        min-height: 44px !important;
        width: 44px !important;
        height: 44px !important;
        border-radius: 50% !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      #btn-toggle-games {
        display: none !important;
      }
      .composer-input-wrap {
        flex: 1 !important;
        min-width: 0 !important;
      }
      .composer-input, #composer-input {
        font-size: 15px !important;
        padding: 10px 14px !important;
      }
      .btn-send, #btn-send {
        width: 44px !important;
        height: 44px !important;
        min-width: 44px !important;
        min-height: 44px !important;
        border-radius: 50% !important;
      }
      #btn-back-mobile, .wback {
        min-width: 44px !important;
        min-height: 44px !important;
        width: 44px !important;
        height: 44px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
    }"""

mobile_conflict_new = """    /* ===== MAANG-GRADE RESPONSIVE ERGONOMICS (360px - 430px Mobile & 1200px+ Desktop) ===== */
    @media (max-width: 760px) {
      /* Chat Header Clamping */
      .chat-header {
        padding: 0 10px !important;
        gap: 8px !important;
      }
      .chat-header-avatar {
        width: 36px !important;
        height: 36px !important;
      }
      .chat-header-name {
        font-size: 13.5px !important;
      }
      .chat-header-actions {
        gap: 4px !important;
      }
      .chat-header-actions .chat-mask-pill,
      .chat-header-actions .ephemeral-header-pill {
        max-width: 82px !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
        padding: 2px 6px !important;
        font-size: 10px !important;
      }
      .chat-header-actions .icon-btn {
        width: 34px !important;
        height: 34px !important;
        min-width: 34px !important;
        min-height: 34px !important;
      }

      /* Ultra-compact screens <= 400px: hide pill text to prevent horizontal overflow */
      @media (max-width: 400px) {
        .chat-mask-pill span,
        .ephemeral-header-pill span {
          display: none !important;
        }
        .chat-mask-pill, .ephemeral-header-pill {
          padding: 4px 6px !important;
        }
      }

      /* Composer Mobile Ergonomics: 3-Zone Fluid Layout */
      .composer {
        padding: 8px 10px calc(8px + env(safe-area-inset-bottom, 0px)) !important;
        gap: 6px !important;
      }
      .composer .icon-btn {
        width: 38px !important;
        height: 38px !important;
        min-width: 38px !important;
        min-height: 38px !important;
        border-radius: 50% !important;
        flex-shrink: 0 !important;
      }
      .composer-input-wrap {
        flex: 1 !important;
        min-width: 0 !important;
        border-radius: 20px !important;
        padding: 4px 12px !important;
        min-height: 38px !important;
      }
      .composer-input-wrap textarea {
        font-size: 14.5px !important;
        line-height: 1.35 !important;
      }
      .send-btn, #btn-send, #btn-voice-note {
        width: 38px !important;
        height: 38px !important;
        min-width: 38px !important;
        min-height: 38px !important;
        border-radius: 50% !important;
        flex-shrink: 0 !important;
      }

      /* Bottom Nav Polish */
      .bottom-nav {
        height: 58px !important;
        padding-bottom: env(safe-area-inset-bottom, 0px) !important;
      }
    }

    @media (min-width: 1200px) {
      .msg-bubble {
        max-width: 580px !important;
      }
      .sidebar {
        width: 360px !important;
      }
    }"""

if mobile_conflict_old in code:
    code = code.replace(mobile_conflict_old, mobile_conflict_new)
    print("Replaced mobile conflict CSS successfully.")
else:
    print("Warning: mobile_conflict_old not found.")

with open('jchatt_web_v2/index.html', 'w', encoding='utf-8') as f:
    f.write(code)
