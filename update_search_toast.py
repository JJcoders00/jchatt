# update_search_toast.py
import base64
import os

with open('jchatt_web_v2/index.html', 'r', encoding='utf-8') as f:
    text = f.read()

old_block = """        // 1. SECRET VAULT PIN (7777): ZERO VISUAL TELL
        if (val === (STATE.vaultPin || '7777')) {
          e.target.value = '';
          STATE.searchQuery = '';
          STATE.vaultUnlocked = !STATE.vaultUnlocked;
          triggerHaptic(20);
          // ZERO VISUAL TELL: Silently re-renders the chat list
          const scroll = document.getElementById('sidebar-scroll');
          if (scroll && STATE.activeTab === 'chats') renderChatsList(scroll);
          return;
        }

        // 2. DURESS DECOY PIN (9999): ZERO VISUAL TELL COERCION RESISTANCE
        if (val === (STATE.duressPin || '9999')) {
          e.target.value = '';
          STATE.searchQuery = '';
          activateDuressMode();
          return;
        }"""

new_block = """        // 1. SECRET VAULT PIN (7777)
        if (val === (STATE.vaultPin || '7777')) {
          e.target.value = '';
          STATE.searchQuery = '';
          STATE.vaultUnlocked = !STATE.vaultUnlocked;
          triggerHaptic(20);
          showToast(STATE.vaultUnlocked ? '🛡️ Secret Vault Unlocked (PIN 7777 Verified)' : '🔒 Secret Vault Locked');
          const scroll = document.getElementById('sidebar-scroll');
          if (scroll && STATE.activeTab === 'chats') renderChatsList(scroll);
          return;
        }

        // 2. DURESS DECOY PIN (9999)
        if (val === (STATE.duressPin || '9999')) {
          e.target.value = '';
          STATE.searchQuery = '';
          activateDuressMode();
          showToast('⚠️ Decoy Mode Active (Coercion Resistance)');
          return;
        }"""

if old_block in text:
    text = text.replace(old_block, new_block, 1)
    print("Replaced vault & duress block successfully in jchatt_web_v2/index.html")
else:
    print("Warning: old_block not found exactly.")

with open('jchatt_web_v2/index.html', 'w', encoding='utf-8') as f:
    f.write(text)

# Now encode to base64 and update build_ultimate_jchatt.py
b64 = base64.b64encode(text.encode('utf-8')).decode('ascii')
build_script_content = f'''# build_ultimate_jchatt.py
import os
import base64

print("=== DEPLOYING JCHATT V2 MAANG-GRADE SOVEREIGN MESSENGER ===")

B64_PAYLOAD = "{b64}"

HTML_CONTENT = base64.b64decode(B64_PAYLOAD.encode('ascii')).decode('utf-8')

destinations = [
    'index.html',
    'jchatt_web_v2/index.html',
    'jchatt_web_v2/dist/index.html',
    'dist/index.html',
    'android/app/src/main/assets/public/index.html',
    'jchatt_web_v2/android/app/src/main/assets/public/index.html'
]

for dest in destinations:
    dir_name = os.path.dirname(dest)
    if dir_name and not os.path.exists(dir_name):
        os.makedirs(dir_name, exist_ok=True)
    with open(dest, 'w', encoding='utf-8') as f:
        f.write(HTML_CONTENT)
    print(f"  [PASS] Deployed successfully: {{dest}}")

print("=== ALL DESTINATIONS DEPLOYED WITH FULL KILLER PRIVACY SUITE ===")
'''

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(build_script_content)

print("Synchronized build_ultimate_jchatt.py with updated bundle!")
