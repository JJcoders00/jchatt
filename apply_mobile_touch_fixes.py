with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    text = f.read()

mobile_touch_css = '''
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
    }
'''

text = text.replace('</style>', mobile_touch_css + '\n  </style>')

global_click_delegation = '''
      // Global click delegation for start first chat buttons
      document.addEventListener('click', (e) => {
        if (e.target && (e.target.closest('#btn-start-first-chat') || e.target.closest('#btn-empty-start-chat') || e.target.closest('#btn-empty-start'))) {
          if (typeof openNewChatModal === 'function') openNewChatModal();
          else window.openNewChat?.();
        }
      });
'''

text = text.replace('bindChatEvents();', 'bindChatEvents();\n' + global_click_delegation)

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(text)

print("SUCCESS: Mobile touch ergonomics and button delegation applied.")
