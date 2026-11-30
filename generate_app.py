import re, os

# Read the uploaded spec for exact styles and tokens
spec_path = r'C:\Users\jomet\.gemini\antigravity\brain\13e0be15-0669-4013-a057-991a68222973\.user_uploaded\media_1794041905690_0755a49e.html'
with open(spec_path, 'r', encoding='utf-8') as f:
    spec_html = f.read()

# Extract styles
css_match = re.search(r'<style>([\s\S]*?)</style>', spec_html)
spec_css = css_match.group(1) if css_match else ''

# Extract icons
ic_match = re.search(r'const IC=\{([\s\S]*?)\};', spec_html)
spec_icons = ic_match.group(1) if ic_match else ''

# Additional styles for rich modern messaging experience
extra_css = """
/* Extra polish & modern additions */
.wlogo img { width: 36px; height: 36px; border-radius: 10px; display: block; object-fit: cover; }
.story-bar { display: flex; gap: 12px; padding: 12px 16px; overflow-x: auto; background: #fff; border-bottom: 1px solid var(--line); scrollbar-width: none; }
.story-bar::-webkit-scrollbar { display: none; }
.story-chip { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 11px; font-weight: 600; cursor: pointer; flex: none; width: 56px; text-align: center; }
.story-chip span { width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.story-ring { width: 48px; height: 48px; border-radius: 50%; padding: 2.5px; border: 2.5px solid var(--lime); display: grid; place-items: center; position: relative; }
.story-ring.seen { border-color: var(--line); }
.story-ring.add { border-style: dashed; border-color: var(--teal); }
.story-ring img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.story-ring i { position: absolute; bottom: -2px; right: -2px; width: 16px; height: 16px; border-radius: 50%; background: var(--lime); color: var(--ink); font-size: 13px; font-weight: 800; display: grid; place-items: center; font-style: normal; border: 2px solid #fff; }

/* Message bubbles enhancements */
.stk-bubble { padding: 4px 6px; }
.stk-bubble img { width: 140px; height: auto; max-width: 100%; display: block; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.15)); }
.bubble-voice { display: flex; align-items: center; gap: 10px; min-width: 210px; }
.bubble-voice .pl-btn { width: 34px; height: 34px; border-radius: 50%; background: var(--lime); color: var(--ink); display: grid; place-items: center; flex: none; cursor: pointer; }
.b.me .bubble-voice .pl-btn { background: #fff; color: var(--ink); }
.voice-wave { flex: 1; display: flex; align-items: center; gap: 2px; height: 26px; }
.voice-wave i { width: 3px; border-radius: 2px; background: rgba(0,0,0,0.25); display: block; transition: height 0.1s; }
.b.me .voice-wave i { background: rgba(255,255,255,0.4); }
.voice-wave i.active { background: var(--lime); }
.b.me .voice-wave i.active { background: #fff; }
.voice-dur { font-size: 11px; font-weight: 700; opacity: 0.8; flex: none; }

/* Image bubble */
.bubble-img { width: 220px; max-width: 100%; border-radius: 12px; overflow: hidden; cursor: pointer; margin-bottom: 4px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
.bubble-img img { width: 100%; height: auto; display: block; }

/* Reply banner above composer */
.rep-box { display: flex; align-items: center; justify-content: space-between; padding: 6px 14px; background: #eaf3f5; border-left: 4px solid var(--lime); border-radius: 8px; margin: 0 12px 6px; font-size: 12px; }
.rep-box b { color: var(--ink); display: block; }
.rep-box p { color: var(--mute); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 380px; }

/* Sticker drawer */
.stk-drawer { background: #fff; border-top: 1px solid var(--line); padding: 12px; display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; max-height: 220px; overflow-y: auto; }
.stk-item { aspect-ratio: 1; border-radius: 12px; display: grid; place-items: center; cursor: pointer; padding: 4px; transition: transform 0.15s, background 0.15s; }
.stk-item:hover { background: var(--in); transform: scale(1.08); }
.stk-item img { width: 100%; height: 100%; object-fit: contain; }

/* Recording bar */
.rec-bar { flex: 1; display: flex; align-items: center; gap: 10px; background: #ffeaea; border-radius: 24px; padding: 8px 16px; color: #d32f2f; }
.rec-dot { width: 10px; height: 10px; border-radius: 50%; background: #d32f2f; animation: recPulse 1s infinite alternate; }
@keyframes recPulse { from { opacity: 0.3; transform: scale(0.8); } to { opacity: 1; transform: scale(1.2); } }

/* Lightbox modal */
.lightbox { position: fixed; inset: 0; background: rgba(0,0,0,0.92); z-index: 100; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px; }
.lightbox img { max-width: 90vw; max-height: 85vh; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.5); object-fit: contain; }
.lightbox .close-btn { position: absolute; top: 20px; right: 20px; width: 44px; height: 44px; border-radius: 50%; background: rgba(255,255,255,0.2); color: #fff; display: grid; place-items: center; cursor: pointer; font-size: 22px; }

/* Call full overlay */
.call-overlay { position: fixed; inset: 0; background: linear-gradient(170deg, #0a2230, #041018); color: #fff; z-index: 90; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 48px 24px; }
.call-av { width: 110px; height: 110px; border-radius: 50%; padding: 4px; border: 3px solid var(--lime); animation: callPulse 1.8s infinite; overflow: hidden; margin-bottom: 16px; }
@keyframes callPulse { 0% { box-shadow: 0 0 0 0 rgba(130, 216, 47, 0.6); } 70% { box-shadow: 0 0 0 24px rgba(130, 216, 47, 0); } 100% { box-shadow: 0 0 0 0 rgba(130, 216, 47, 0); } }
.call-av img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }

/* Story viewer overlay */
.story-viewer { position: fixed; inset: 0; background: #000; z-index: 95; display: flex; flex-direction: column; color: #fff; }
.story-progress { display: flex; gap: 4px; padding: 12px 16px; position: absolute; top: 0; left: 0; right: 0; z-index: 10; }
.story-bar-seg { height: 3px; flex: 1; border-radius: 2px; background: rgba(255,255,255,0.3); overflow: hidden; }
.story-bar-seg i { display: block; height: 100%; background: #fff; width: 0; transition: width 0.05s linear; }
.story-content { flex: 1; display: grid; place-items: center; position: relative; padding: 40px 20px; text-align: center; }
.story-caption { font-size: 22px; font-weight: 800; max-width: 500px; text-shadow: 0 2px 10px rgba(0,0,0,0.8); }

/* Settings Modal */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 85; display: flex; align-items: center; justify-content: center; padding: 16px; }
.modal-card { width: min(480px, 100%); background: #fff; color: var(--text); border-radius: 24px; padding: 24px; max-height: 85vh; overflow-y: auto; box-shadow: 0 20px 50px rgba(0,0,0,0.3); }

/* Double checkmarks styling */
.tk { font-size: 11px; letter-spacing: -2px; margin-right: 4px; color: #2bb673; font-weight: 800; }
.b.me .tk { color: var(--lime); }
"""

print('Length of extra CSS:', len(extra_css))
with open('jchatt_web_v2/generated_extra.css', 'w', encoding='utf-8') as f:
    f.write(extra_css)
print('Wrote generated_extra.css')
