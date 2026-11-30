for f in ['index.html', 'js/screens-core.js', 'js/screens-extra.js', 'js/web-and-app.js']:
    with open(f, 'r', encoding='utf-8') as fp:
        for i, l in enumerate(fp):
            if 'splash' in l.lower() or 'class="load"' in l:
                print(f'{f}:{i+1}: {l.strip()[:100]}')
