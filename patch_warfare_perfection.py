# patch_warfare_perfection.py
import re

with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    code = f.read()

target_str = r"// Search input live filtering\n      document.getElementById(\'search-input\')?.addEventListener(\'input\', (e) => {\n        STATE.searchQuery = e.target.value.toLowerCase().trim();\n        const scroll = document.getElementById(\'sidebar-scroll\');\n        if (scroll && STATE.activeTab === \'chats\') renderChatsList(scroll);\n      });"

replacement_str = r"""// Search input live filtering + Killer Secret Codes (7777 Vault & 9999 Duress)
      document.getElementById(\'search-input\')?.addEventListener(\'input\', (e) => {
        const val = e.target.value.trim();
        if (val === \'7777\') {
          e.target.value = \'\';
          STATE.searchQuery = \'\';
          STATE.vaultUnlocked = true;
          STATE.activeTab = \'shield\';
          document.querySelectorAll(\'[data-tab]\').forEach(btn => {
            btn.classList.toggle(\'active\', btn.getAttribute(\'data-tab\') === \'shield\');
          });
          updateTabViews();
          showToast(\'🛡️ Secret Vault Unlocked (PIN 7777 Verified)\');
          return;
        }
        if (val === \'9999\') {
          e.target.value = \'\';
          STATE.searchQuery = \'\';
          STATE.duressMode = true;
          STATE.activeTab = \'chats\';
          document.querySelectorAll(\'[data-tab]\').forEach(btn => {
            btn.classList.toggle(\'active\', btn.getAttribute(\'data-tab\') === \'chats\');
          });
          STATE.chats = [
            { id: \'decoy_mom\', peer: { id: \'@mom\', name: \'Mom ❤️\', avatar_url: ASSETS.hero, online: true }, last_message: \'Dinner is at 7:30 tonight sweetie\', last_message_time: Date.now() - 3600000, unread: 0 },
            { id: \'decoy_groceries\', peer: { id: \'@green_market\', name: \'Fresh Mart Grocery\', avatar_url: ASSETS.hero, online: false }, last_message: \'Your organic grocery order has been delivered\', last_message_time: Date.now() - 14400000, unread: 0 },
            { id: \'decoy_work\', peer: { id: \'@team_sync\', name: \'Apartment Maintenance\', avatar_url: ASSETS.hero, online: false }, last_message: \'Water heater inspection scheduled for Tuesday\', last_message_time: Date.now() - 86400000, unread: 0 }
          ];
          const scroll = document.getElementById(\'sidebar-scroll\');
          if (scroll) renderChatsList(scroll);
          showToast(\'⚠️ Decoy Mode Active (Coercion Resistance)\');
          return;
        }
        STATE.searchQuery = val.toLowerCase();
        const scroll = document.getElementById(\'sidebar-scroll\');
        if (scroll && STATE.activeTab === \'chats\') renderChatsList(scroll);
      });"""

if target_str in code:
    code = code.replace(target_str, replacement_str, 1)
    print("Found exact target_str and replaced successfully!")
else:
    print("Exact target_str not found, trying regex...")
    pattern = re.compile(r"// Search input live filtering\\n\s*document\.getElementById\(\\'search-input\\'\)\?\.addEventListener\(\\'input\\', \(e\) => \{\\n\s*STATE\.searchQuery = e\.target\.value\.toLowerCase\(\)\.trim\(\);\\n\s*const scroll = document\.getElementById\(\\'sidebar-scroll\\'\);\\n\s*if \(scroll && STATE\.activeTab === \\'chats\\'\) renderChatsList\(scroll\);\\n\s*\}\);")
    m = pattern.search(code)
    if m:
        code = code[:m.start()] + replacement_str + code[m.end():]
        print("Regex replaced successfully!")
    else:
        print("Error: Could not locate search listener in build_ultimate_jchatt.py")

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(code)

print("Patch complete.")
