import sys

sys.stdout.reconfigure(encoding='utf-8')

with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    content = f.read()

target = '''        } else if (type === 'move') {
          osc.type = 'square';
          osc.frequency.setValueAtTime(260, now);
          osc.frequency.exponentialRampToValueAtTime(90, now + 0.04);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
          osc.start(now);
          osc.stop(now + 0.04);
        }'''

replacement = '''        } else if (type === 'move') {
          osc.type = 'square';
          osc.frequency.setValueAtTime(260, now);
          osc.frequency.exponentialRampToValueAtTime(90, now + 0.04);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
          osc.start(now);
          osc.stop(now + 0.04);
        } else if (type === 'voice') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.exponentialRampToValueAtTime(540, now + 0.12);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          osc.start(now);
          osc.stop(now + 0.12);
        }'''

if target in content:
    content = content.replace(target, replacement, 1)
    with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
        f.write(content)
    print("✓ Added voice sound tone into playNativeSound")
else:
    print("! Could not find target in build_ultimate_jchatt.py")
