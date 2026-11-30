# patch_html_killer_features.py
import base64
import os
import re

with open('jchatt_web_v2/index.html', 'r', encoding='utf-8') as f:
    html = f.read()

old_search = """      // Search input live filtering
      document.getElementById('search-input')?.addEventListener('input', (e) => {
        STATE.searchQuery = e.target.value.toLowerCase().trim();
        const scroll = document.getElementById('sidebar-scroll');
        if (scroll && STATE.activeTab === 'chats') renderChatsList(scroll);
      });"""

new_search = """      // Search input live filtering + Killer Secret Codes (7777 Vault & 9999 Duress)
      document.getElementById('search-input')?.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        if (val === '7777') {
          // 🛡️ SECRET VAULT CODE DETECTED!
          e.target.value = '';
          STATE.searchQuery = '';
          STATE.vaultUnlocked = true;
          STATE.activeTab = 'shield';
          document.querySelectorAll('[data-tab]').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-tab') === 'shield');
          });
          updateTabViews();
          showToast('🛡️ Secret Vault Unlocked (PIN 7777 Verified)');
          return;
        }
        if (val === '9999') {
          // 🚨 COERCION RESISTANCE / DURESS DECOY DETECTED!
          e.target.value = '';
          STATE.searchQuery = '';
          STATE.duressMode = true;
          STATE.activeTab = 'chats';
          document.querySelectorAll('[data-tab]').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-tab') === 'chats');
          });
          // Swap with harmless civilian decoy chats
          STATE.chats = [
            { id: 'decoy_mom', peer: { id: '@mom', name: 'Mom ❤️', avatar_url: ASSETS.hero, online: true }, last_message: 'Dinner is at 7:30 tonight sweetie', last_message_time: Date.now() - 3600000, unread: 0 },
            { id: 'decoy_groceries', peer: { id: '@green_market', name: 'Fresh Mart Grocery', avatar_url: ASSETS.hero, online: false }, last_message: 'Your organic grocery order has been delivered', last_message_time: Date.now() - 14400000, unread: 0 },
            { id: 'decoy_work', peer: { id: '@team_sync', name: 'Apartment Maintenance', avatar_url: ASSETS.hero, online: false }, last_message: 'Water heater inspection scheduled for Tuesday', last_message_time: Date.now() - 86400000, unread: 0 }
          ];
          const scroll = document.getElementById('sidebar-scroll');
          if (scroll) renderChatsList(scroll);
          showToast('⚠️ Decoy Mode Active (Coercion Resistance)');
          return;
        }
        STATE.searchQuery = val.toLowerCase();
        const scroll = document.getElementById('sidebar-scroll');
        if (scroll && STATE.activeTab === 'chats') renderChatsList(scroll);
      });"""

if old_search in html:
    html = html.replace(old_search, new_search, 1)
    print("Replaced search listener in jchatt_web_v2/index.html")
else:
    print("Could not find exact old_search, attempting regex search...")
    pattern = re.compile(r"// Search input live filtering\s*\n\s*document\.getElementById\('search-input'\)\?\.addEventListener\('input',\s*\(e\)\s*=>\s*\{[^}]+renderChatsList\(scroll\);\s*\}\);")
    m = pattern.search(html)
    if m:
        html = html[:m.start()] + new_search + html[m.end():]
        print("Regex replaced search listener!")
    else:
        print("Error: Could not find search listener")

# Write updated HTML
with open('jchatt_web_v2/index.html', 'w', encoding='utf-8') as f:
    f.write(html)

# Encode to base64
b64 = base64.b64encode(html.encode('utf-8')).decode('ascii')

# Update build_ultimate_jchatt.py
build_script_content = f'''# build_ultimate_jchatt.py
# MAANG-grade build & deployment script for JChatt Sovereign Messenger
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

print("build_ultimate_jchatt.py synchronized!")
