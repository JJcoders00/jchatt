with open(r'c:\Users\jomet\Documents\projects\Jchatt\jchatt_web_v2\index.html', 'r', encoding='utf-8', errors='ignore') as f:
    text = f.read()

idx = text.find("function handleCustomHandleInput")
print("Found function handleCustomHandleInput:", idx)
if idx != -1:
    print(text[idx:idx+500])
else:
    # search for handleCustomHandleInput anywhere
    import re
    print("All occurrences:")
    for m in re.finditer(r'handleCustomHandleInput', text):
        print(m.start())
