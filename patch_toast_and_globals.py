# -*- coding: utf-8 -*-
with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Add toast CSS
toast_css = '''    .sovereign-toast {
      position: fixed;
      top: 24px;
      left: 50%;
      transform: translateX(-50%) translateY(-20px);
      background: #09202c;
      border: 1px solid var(--lime);
      color: #ffffff;
      padding: 10px 20px;
      border-radius: 30px;
      font-size: 13px;
      font-weight: 600;
      box-shadow: 0 10px 25px rgba(0,0,0,0.7);
      z-index: 999999;
      opacity: 0;
      pointer-events: none;
      transition: all 0.25s ease-out;
    }
    .sovereign-toast.active {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }'''

if '.sovereign-toast' not in code:
    code = code.replace('</style>', toast_css + '\n  </style>')
    print("Added toast CSS")

# 2. Add showToast and override window.alert
toast_js = '''    /* ===== NATIVE TOAST SYSTEM (NO BLOCKING WEB ALERTS) ===== */
    function showToast(msg) {
      let toast = document.getElementById('sovereign-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'sovereign-toast';
        toast.className = 'sovereign-toast';
        document.body.appendChild(toast);
      }
      toast.textContent = msg;
      toast.classList.add('active');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => {
        toast.classList.remove('active');
      }, 2400);
    }
    window.alert = showToast;
'''

if '/* ===== NATIVE TOAST SYSTEM' not in code:
    code = code.replace('<script>', '<script>\n' + toast_js)
    print("Added native toast JS and window.alert override")

# 3. Expose game objects to window
if 'window.DOODLE = DOODLE;' not in code:
    code = code.replace('const DOODLE = {', 'const DOODLE = window.DOODLE = {')
    code = code.replace('const CHESS = {', 'const CHESS = window.CHESS = {')
    code = code.replace('const TOD = {', 'const TOD = window.TOD = {')
    code = code.replace('const TRIVIA = {', 'const TRIVIA = window.TRIVIA = {')
    code = code.replace('const DECIDER = {', 'const DECIDER = window.DECIDER = {')
    print("Exposed game state machines to window")

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(code)

print("Saved updated build_ultimate_jchatt.py")
