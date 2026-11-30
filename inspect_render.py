import sys
sys.stdout.reconfigure(encoding='utf-8')

with open(r'C:\Users\jomet\.gemini\antigravity\brain\13e0be15-0669-4013-a057-991a68222973\.user_uploaded\media_1794041905690_0755a49e.html', 'r', encoding='utf-8', errors='ignore') as f:
    text = f.read()

import re
matches = re.findall(r'(\.wrail[^{]*\{[^}]+\}|\.wlist[^{]*\{[^}]+\}|\.wmain[^{]*\{[^}]+\}|\.winfo[^{]*\{[^}]+\}|\.web[^{]*\{[^}]+\})', text)
for m in matches:
    print(m)
