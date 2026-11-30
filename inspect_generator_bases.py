import os, json, re

with open('app_assets.json', 'r', encoding='utf-8') as f:
    assets = json.load(f)

# Read spec CSS
spec_path = r'C:\Users\jomet\.gemini\antigravity\brain\13e0be15-0669-4013-a057-991a68222973\.user_uploaded\media_1794041905690_0755a49e.html'
with open(spec_path, 'r', encoding='utf-8') as f:
    spec_html = f.read()

css_match = re.search(r'<style>([\s\S]*?)</style>', spec_html)
spec_css = css_match.group(1) if css_match else ''

# Extract icons
ic_match = re.search(r'const IC=\{([\s\S]*?)\};', spec_html)
spec_icons = ic_match.group(1) if ic_match else ''

# Add extra icons if missing
extra_icons = """
,check:"M20 6L9 17l-5-5"
,doublecheck:"M18 6L7 17l-5-5 M22 10l-7.5 7.5"
,waveform:"M2 10v4M6 6v12M10 3v18M14 7v10M18 5v14M22 10v4"
,camera:"M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"
,link:"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
,external:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6 M15 3h6v6 M10 14L21 3"
,edit:"M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7 M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
,user:"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"
,sun:"M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z"
,moon:"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
"""

all_icons = spec_icons.strip() + extra_icons

print("CSS extracted:", len(spec_css))
print("Icons ready!")
