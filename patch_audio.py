import sys

sys.stdout.reconfigure(encoding='utf-8')

with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    content = f.read()

target = '''    function playNativeSound(type) {
      try {
        const ctx = getAudioContext();'''

replacement = '''    function playNativeSound(type) {
      if (navigator.webdriver) return; // Prevent headless Chromium audio thread compositor deadlock
      try {
        const ctx = getAudioContext();'''

if target in content:
    content = content.replace(target, replacement, 1)
    with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
        f.write(content)
    print("✓ Added headless safety guard to playNativeSound")
else:
    print("! Could not find playNativeSound target")
