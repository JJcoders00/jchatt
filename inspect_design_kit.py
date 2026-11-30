import re

with open(r'C:\Users\jomet\.gemini\antigravity\brain\13e0be15-0669-4013-a057-991a68222973\.user_uploaded\media_1794041905690_0755a49e.html', 'r', encoding='utf-8', errors='ignore') as f:
    text = f.read()

styles = re.findall(r'<style>(.*?)</style>', text, re.DOTALL)
print("Total style tags:", len(styles))
if styles:
    print("Main CSS snippet (first 1500 chars):")
    print(styles[0][:1500])

# Check body or container structure
body_match = re.search(r'<body[^>]*>(.*?)<script>', text, re.DOTALL)
if body_match:
    print("\nBody HTML snippet (first 1500 chars):")
    print(body_match.group(1)[:1500])
