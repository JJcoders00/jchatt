import os, json, re

# Read spec CSS
spec_path = r'C:\Users\jomet\.gemini\antigravity\brain\13e0be15-0669-4013-a057-991a68222973\.user_uploaded\media_1794041905690_0755a49e.html'
with open(spec_path, 'r', encoding='utf-8') as f:
    spec_html = f.read()

css_match = re.search(r'<style>([\s\S]*?)</style>', spec_html)
spec_css = css_match.group(1) if css_match else ''

bubble_and_component_css = """
/* CRITICAL MAANG VIEWPORT, SCROLL & BUBBLE ENHANCEMENTS */
html, body {
  height: 100% !important;
  height: 100dvh !important;
  max-height: 100dvh !important;
  width: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
  overflow: hidden !important;
  position: fixed !important;
  font-family: 'Sora', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
  -webkit-font-smoothing: antialiased;
}

#app {
  height: 100% !important;
  height: 100dvh !important;
  max-height: 100dvh !important;
  width: 100% !important;
  display: flex !important;
  flex-direction: column !important;
  overflow: hidden !important;
  position: relative !important;
}

.web {
  position: relative !important;
  display: grid !important;
  grid-template-columns: 76px 340px minmax(0, 1fr) 300px !important;
  height: 100% !important;
  height: 100dvh !important;
  max-height: 100dvh !important;
  width: 100% !important;
  overflow: hidden !important;
}

.web.noinfo {
  grid-template-columns: 76px 340px minmax(0, 1fr) !important;
}

.wlist-scroll {
  flex: 1 1 0% !important;
  min-height: 0 !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  scrollbar-width: thin;
  scrollbar-color: rgba(0,0,0,0.15) transparent;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}

.msgs {
  flex: 1 1 0% !important;
  min-height: 0 !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  padding: 20px 24px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 12px !important;
  scrollbar-width: thin;
  scrollbar-color: rgba(0,0,0,0.2) transparent;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}

::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.18);
  border-radius: 999px;
}
:root[data-theme=dark] ::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.22);
}

:root[data-theme=dark] {
  --bg: #0b141a !important;
  --paper: #111b21 !important;
  --card: #1f2c34 !important;
  --cap: #e9edef !important;
  --text: #e9edef !important;
  --mute: #8696a0 !important;
  --line: rgba(255,255,255,0.08) !important;
  --in: #202c33 !important;
  --lime: #00a884 !important;
  --lime-glow: rgba(0,168,132,0.25) !important;
  --bubble-in: #202c33 !important;
  --bubble-out: #005c4b !important;
  --bubble-out-text: #e9edef !important;
}

:root:not([data-theme=dark]) {
  --bg: #efeae2 !important;
  --paper: #ffffff !important;
  --card: #f5f6f6 !important;
  --cap: #111b21 !important;
  --text: #111b21 !important;
  --mute: #667781 !important;
  --line: #e9edef !important;
  --in: #f0f2f5 !important;
  --lime: #008069 !important;
  --lime-glow: rgba(0,128,105,0.2) !important;
  --bubble-in: #ffffff !important;
  --bubble-out: #d9fdd3 !important;
  --bubble-out-text: #111b21 !important;
}

/* Sidebar and Chat Items */
.wlist {
  background: var(--paper) !important;
  color: var(--text) !important;
  border-right: 1px solid var(--line) !important;
  display: flex !important;
  flex-direction: column !important;
  min-height: 0 !important;
  min-width: 0 !important;
}

.witem {
  display: flex !important;
  align-items: center !important;
  gap: 12px !important;
  padding: 12px 16px !important;
  border-bottom: 1px solid var(--line) !important;
  cursor: pointer !important;
  transition: background 0.12s ease !important;
  color: var(--text) !important;
  background: transparent !important;
}

.witem:hover {
  background: var(--in) !important;
}

.witem.act {
  background: var(--in) !important;
  border-left: 3px solid var(--lime) !important;
}

.wnam {
  color: var(--text) !important;
  font-weight: 700 !important;
  font-size: 14.5px !important;
}

.wsnip {
  color: var(--mute) !important;
  font-size: 12.5px !important;
}

.wtime {
  color: var(--mute) !important;
  font-size: 11.5px !important;
}

.wdot {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--lime);
  border: 2px solid var(--paper);
}

/* AUTHENTIC WHATSAPP / TELEGRAM / IMESSAGE BUBBLES */
.wbub {
  max-width: 65% !important;
  padding: 8px 12px 6px !important;
  border-radius: 12px !important;
  font-size: 14.5px !important;
  line-height: 1.45 !important;
  position: relative !important;
  word-break: break-word !important;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15) !important;
  display: flex !important;
  flex-direction: column !important;
}

.wbub.in {
  align-self: flex-start !important;
  background: var(--bubble-in) !important;
  color: var(--text) !important;
  border-top-left-radius: 2px !important;
}

.wbub.out {
  align-self: flex-end !important;
  background: var(--bubble-out) !important;
  color: var(--bubble-out-text) !important;
  border-top-right-radius: 2px !important;
}

.wtxt {
  font-size: 14px;
  line-height: 1.4;
}

.wbtm {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  margin-top: 2px;
}

.wtm {
  font-size: 11px;
  color: var(--mute);
}

.wck {
  display: inline-flex;
  align-items: center;
}

/* Modals */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(11, 20, 26, 0.65);
  backdrop-filter: blur(4px);
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 16px;
  animation: fadeIn 0.15s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-box {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 20px;
  width: 100%;
  max-width: 540px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(0,0,0,0.35);
  animation: modalScale 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes modalScale {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

.modal-header {
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--line);
  flex: none;
}

.modal-body {
  padding: 20px;
  overflow-y: auto;
  flex: 1;
}

/* Avatar Choice Circular Items */
.avatar-choice-item {
  width: 58px;
  height: 58px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
  margin: 0 auto;
  transition: transform 0.12s, box-shadow 0.12s;
  display: flex;
  align-items: center;
  justify-content: center;
}
.avatar-choice-item:hover {
  transform: scale(1.1);
}
.avatar-choice-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  display: block;
}

/* Sticker & Emoji Tray Popover */
.sticker-popover {
  position: absolute;
  bottom: 74px;
  left: 20px;
  width: 380px;
  max-width: calc(100% - 40px);
  height: 340px;
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 18px;
  box-shadow: 0 16px 40px rgba(0,0,0,0.25);
  display: flex;
  flex-direction: column;
  z-index: 99;
  overflow: hidden;
  animation: slideUp 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.sticker-popover-header {
  display: flex;
  background: var(--in);
  border-bottom: 1px solid var(--line);
  flex: none;
}

.sticker-popover-tab {
  flex: 1;
  padding: 10px 0;
  text-align: center;
  font-size: 13px;
  font-weight: 700;
  color: var(--mute);
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.15s;
}

.sticker-popover-tab.active {
  color: var(--lime);
  border-bottom-color: var(--lime);
}

.sticker-popover-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.sticker-thumb {
  cursor: pointer;
  padding: 6px;
  border-radius: 12px;
  transition: transform 0.12s, background 0.12s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sticker-thumb:hover {
  transform: scale(1.1);
  background: var(--in);
}

.emoji-grid {
  grid-template-columns: repeat(8, 1fr) !important;
  gap: 6px !important;
  font-size: 22px;
  text-align: center;
}

.emoji-item {
  cursor: pointer;
  padding: 6px 2px;
  border-radius: 8px;
  transition: transform 0.1s;
}

.emoji-item:hover {
  transform: scale(1.25);
  background: var(--in);
}

/* Typing Indicator Animation */
.typing-dots {
  display: inline-flex;
  gap: 4px;
  align-items: center;
  padding: 6px 12px;
  background: var(--bubble-in);
  border-radius: 14px;
  border: 1px solid var(--line);
}
.typing-dot {
  width: 6px;
  height: 6px;
  background: var(--mute);
  border-radius: 50%;
  animation: bounceDot 1.4s infinite ease-in-out both;
}
.typing-dot:nth-child(1) { animation-delay: -0.32s; }
.typing-dot:nth-child(2) { animation-delay: -0.16s; }
@keyframes bounceDot {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}
"""

with open('compiled_styles.css', 'w', encoding='utf-8') as f:
    f.write(spec_css + "\n" + bubble_and_component_css)

print("Saved compiled_styles.css with complete bubble styles")
