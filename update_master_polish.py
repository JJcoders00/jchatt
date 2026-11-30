with open('build_clean_master.py', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Update chatBase in script_content
old_hdr = "${hdr('Aria Menon','online · typing hidden'"
new_hdr = "${hdr((window.getActiveContact?window.getActiveContact().n:'Aria Menon'),'online · typing hidden'"

if old_hdr in text:
    text = text.replace(old_hdr, new_hdr)
    print("Replaced static Aria Menon in chatBase header!")

# 2. Add window.getActiveContact helper to engine_js
target_engine = "  // Active Chat State"
addition_engine = """  window.getActiveContact = function() {
    const list = getStoredChats();
    return list.find(c => c.h === activeChatHandle) || list[0] || { n: 'Contact', f: 0 };
  };
"""
if target_engine in text:
    text = text.replace(target_engine, addition_engine + "\n" + target_engine)
    print("Added getActiveContact helper!")

# 3. Update setResponsiveMode
old_resp = """  function setResponsiveMode() {
    if (window.innerWidth >= 768) {
      S.mode = 'web';
    } else {
      S.mode = 'proto';
      if (!S.stack || S.stack.length === 0) S.stack = ['chats'];
    }
  }"""

new_resp = """  function setResponsiveMode() {
    if (window.innerWidth >= 768) {
      S.mode = 'web';
    } else {
      S.mode = 'proto';
      S.stack = ['chats'];
    }
  }"""
if old_resp in text:
    text = text.replace(old_resp, new_resp)
    print("Updated setResponsiveMode to open chats on mobile!")

# 4. Copy to dist/index.html
old_write = "with open('jchatt_web_v2/index.html', 'w', encoding='utf-8') as f:\n    f.write(master_html)"
new_write = """with open('jchatt_web_v2/index.html', 'w', encoding='utf-8') as f:
    f.write(master_html)
if os.path.exists('jchatt_web_v2/dist'):
    with open('jchatt_web_v2/dist/index.html', 'w', encoding='utf-8') as f:
        f.write(master_html)
    print("Synced to jchatt_web_v2/dist/index.html")"""

if old_write in text:
    text = text.replace(old_write, new_write)
    print("Added sync to dist/index.html!")

with open('build_clean_master.py', 'w', encoding='utf-8') as f:
    f.write(text)

print("Updated build_clean_master.py successfully!")
