import sys, re
sys.stdout.reconfigure(encoding='utf-8')

with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

lines = text.splitlines()

for idx, l in enumerate(lines):
    if "function renderActiveChatView" in l:
        print(f"Match at line {idx+1}")
        for j in range(idx, min(len(lines), idx + 60)):
            print(f"  {j+1}: {lines[j]}")
        break
