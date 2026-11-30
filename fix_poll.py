with open('build_clean_master.py', 'r', encoding='utf-8') as f:
    text = f.read()

# Fix pollOfflineMailbox in build_clean_master.py
target = """  async function pollOfflineMailbox() {
    try {
      const res = await fetch(`/api/message/poll?peerId=${encodeURIComponent(CURRENT_USER.h)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.messages && data.messages.length > 0) {
          data.messages.forEach(handleIncomingPacket);
        }
      }}
    } catch(e) {}
  }"""

replacement = """  async function pollOfflineMailbox() {
    try {
      const res = await fetch('/api/message/poll?peerId=' + encodeURIComponent(CURRENT_USER.h));
      if (res.ok) {
        const data = await res.json();
        if (data.messages && data.messages.length > 0) {
          data.messages.forEach(handleIncomingPacket);
        }
      }
    } catch(e) {}
  }"""

assert target in text, "Target not found"
text = text.replace(target, replacement)

with open('build_clean_master.py', 'w', encoding='utf-8') as f:
    f.write(text)

print("Fixed pollOfflineMailbox in build_clean_master.py!")
