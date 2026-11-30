import re

with open('jchatt_web_v2/index.html', 'r', encoding='utf-8') as f:
    text = f.read()

print("--- whead ---")
for m in re.finditer(r'<div class="whead".*?</div>\s*</div>', text, re.DOTALL):
    print(m.group(0)[:600])
    break

print("--- wreact-bar ---")
for m in re.finditer(r'\.wreact-bar[^{]*\{[^}]*\}', text):
    print(m.group(0))

print("--- winp ---")
for m in re.finditer(r'<div class="winp".*?</div>\s*</div>', text, re.DOTALL):
    print(m.group(0)[:800])
    break
