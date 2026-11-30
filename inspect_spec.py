import re, json

with open(r'C:\Users\jomet\.gemini\antigravity\brain\13e0be15-0669-4013-a057-991a68222973\.user_uploaded\media_1794041905690_0755a49e.html', 'r', encoding='utf-8', errors='ignore') as f:
    text = f.read()

print("File size:", len(text))
screens = re.findall(r"\{\s*id\s*:\s*'([^']+)',\s*group\s*:\s*(\d+),\s*theme\s*:\s*'([^']+)',\s*purpose\s*:\s*'([^']+)'", text)
print(f"Total screens found: {len(screens)}")
for s in screens:
    print(f"[{s[1]}] id: {s[0]} (theme: {s[2]}) -> {s[3]}")

# Also check GROUPS
groups = re.search(r'const GROUPS\s*=\s*(\[.*?\]);', text, re.DOTALL)
if groups:
    print("\nGROUPS:")
    print(groups.group(1))

# Check ATLAS
atlas = re.search(r'const ATLAS\s*=\s*(\[.*?\]);', text, re.DOTALL)
if atlas:
    print("\nATLAS snippet:")
    print(atlas.group(1)[:1000])
