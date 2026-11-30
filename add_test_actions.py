with open('build_clean_master.py', 'r', encoding='utf-8') as f:
    text = f.read()

target = "'switch-profile-johan': () => switchAccount('@johan'),"
replacement = """'switch-profile-johan': () => switchAccount('@johan'),
    'send-voice-test': () => sendVoiceNote('0:07', 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='),
    'send-photo-test': () => sendPhotoMessage('/images/mascot/mascot_hero.png'),"""

assert target in text, "Target not found"
text = text.replace(target, replacement)

with open('build_clean_master.py', 'w', encoding='utf-8') as f:
    f.write(text)

print("Added test actions to ACT!")
