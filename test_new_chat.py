with open('jchatt_web_v2/index.html', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = re.findall(r'<button[^>]+(?:id|class)=[\'"][^\'"]*new-chat[^\'"]*[\'"][^>]*>', text)
print("Matches with new-chat:", matches)
pos = text.find('openNewChatModal()')
print("openNewChatModal() calls:")
while pos != -1:
    print(text[pos-60:pos+30].encode('ascii', errors='replace').decode('ascii'))
    pos = text.find('openNewChatModal()', pos + 20)
