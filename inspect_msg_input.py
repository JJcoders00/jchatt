import sys
sys.stdout.reconfigure(encoding='utf-8')

with open('build_full_jchatt.py', 'r', encoding='utf-8') as f:
    text = f.read()

idx = text.find('id="msgInput"')
if idx != -1:
    print('Found msgInput at', idx)
    print(text[idx-400:idx+600])
else:
    print('Not found')
