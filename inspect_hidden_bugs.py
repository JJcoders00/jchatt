with open('app_engine_views.js', 'r', encoding='utf-8') as f:
    text_views = f.read()

import re
print('attach-file click handler:', re.findall(r'act\s*===?\s*[\'"]attach-file[\'"]', text_views))
print('play-audio click handler:', re.findall(r'act\s*===?\s*[\'"]play-audio[\'"]', text_views))
print('add-friend click handler:', re.findall(r'act\s*===?\s*[\'"]add-friend[\'"]', text_views))
