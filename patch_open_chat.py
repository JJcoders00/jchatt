# -*- coding: utf-8 -*-
with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    text = f.read()

old_fn = '''    async function openNewChatModal() {
      const handle = prompt('Enter a Sovereign Handle to chat with (e.g. @tester):');'''

new_fn = '''    async function openNewChatModal(targetHandle) {
      const handle = (typeof targetHandle === 'string' && targetHandle) ? targetHandle : prompt('Enter a Sovereign Handle to chat with (e.g. @tester):');'''

if old_fn in text:
    text = text.replace(old_fn, new_fn)
    print("Replaced openNewChatModal signature")

if 'window.openNewChat = openNewChatModal;' not in text:
    text = text.replace(
        'document.getElementById(\'btn-new-chat-top\')?.addEventListener(\'click\', openNewChatModal);',
        'document.getElementById(\'btn-new-chat-top\')?.addEventListener(\'click\', () => openNewChatModal());\n      window.openNewChat = openNewChatModal;'
    )
    print("Exposed window.openNewChat")

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(text)

print("Saved build_ultimate_jchatt.py")
