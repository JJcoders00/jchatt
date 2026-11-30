import os, json, shutil

# 1. Read styles
with open('compiled_styles.css', 'r', encoding='utf-8') as f:
    css_content = f.read()

# 2. Read assets
with open('app_assets.json', 'r', encoding='utf-8') as f:
    assets_json = f.read()

# 3. Read icons
with open('inspect_generator_bases.py', 'r', encoding='utf-8') as f:
    # Get extra icons
    extra_icons = """
    back:"M15 18l-6-6 6-6",next:"M9 18l6-6-6-6",video:"M23 7l-7 5 7 5V7z M1 5h15a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H1z",send:"M22 2L11 13 M22 2l-7 20-4-9-9-4z",plus:"M12 5v14M5 12h14",x:"M18 6L6 18M6 6l12 12",star:"M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z",chat:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",lock:"M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4",shield:"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",mic:"M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z M19 10v2a7 7 0 0 1-14 0v-2 M12 19v4",phone:"M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z",play:"M7 4l13 8-13 8z",eye:"M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",search:"M21 21l-4.35-4.35 M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z",settings:"M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z",smile:"M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M8 14s1.5 2 4 2 4-2 4-2 M9 9h.01 M15 9h.01",clip:"M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48",check:"M20 6L9 17l-5-5",doublecheck:"M18 6L7 17l-5-5 M22 10l-7.5 7.5",waveform:"M2 10v4M6 6v12M10 3v18M14 7v10M18 5v14M22 10v4",camera:"M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",link:"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71",external:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6 M15 3h6v6 M10 14L21 3",edit:"M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7 M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z",user:"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",sun:"M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z",moon:"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",info:"M12 16v-4 M12 8h.01 M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"
    """

# 4. Read JS parts
with open('app_engine_core.js', 'r', encoding='utf-8') as f:
    core_js = f.read()

with open('app_engine_mesh.js', 'r', encoding='utf-8') as f:
    mesh_js = f.read()

with open('app_engine_render.js', 'r', encoding='utf-8') as f:
    render_js = f.read()

with open('app_engine_views.js', 'r', encoding='utf-8') as f:
    views_js = f.read()

with open('features_psychology_retention.js', 'r', encoding='utf-8') as f:
    retention_js = f.read()

with open('features_account_legal.js', 'r', encoding='utf-8') as f:
    features_account_legal_js = f.read()

with open('features_search.js', 'r', encoding='utf-8') as f:
    search_js = f.read()

with open('features_messaging.js', 'r', encoding='utf-8') as f:
    messaging_js = f.read()

with open('features_voice_media.js', 'r', encoding='utf-8') as f:
    voice_media_js = f.read()

# Also sync features_search.js, features_account_legal.js, features_messaging.js, features_voice_media.js to web v2
shutil.copy('features_search.js', 'jchatt_web_v2/features_search.js')
shutil.copy('features_account_legal.js', 'jchatt_web_v2/features_account_legal.js')
shutil.copy('features_messaging.js', 'jchatt_web_v2/features_messaging.js')
shutil.copy('features_voice_media.js', 'jchatt_web_v2/features_voice_media.js')
if os.path.exists('jchatt_web_v2/public'):
    shutil.copy('features_search.js', 'jchatt_web_v2/public/features_search.js')
    shutil.copy('features_account_legal.js', 'jchatt_web_v2/public/features_account_legal.js')
    shutil.copy('features_messaging.js', 'jchatt_web_v2/public/features_messaging.js')
    shutil.copy('features_voice_media.js', 'jchatt_web_v2/public/features_voice_media.js')

full_html = f"""<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1, user-scalable=no">
  <meta name="theme-color" content="#0b141a">
  <link rel="icon" type="image/png" href="/images/logo/icon.png">
  <link rel="apple-touch-icon" href="/images/logo/icon.png">
  <title>JChatt · Sovereign Messenger</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
{css_content}
  </style>
</head>
<body>
  <div id="app"></div>
  <div id="ts" class="ts"></div>

  <script>
  window.APP_ASSETS = {assets_json};
  window.IC = {{{extra_icons}}};

{core_js}

{mesh_js}

{render_js}

{views_js}

{retention_js}

{search_js}

{features_account_legal_js}

{messaging_js}

{voice_media_js}
  </script>
</body>
</html>
"""

# Write to jchatt_web_v2/index.html and root index.html
with open('jchatt_web_v2/index.html', 'w', encoding='utf-8') as f:
    f.write(full_html)
with open('index.html', 'w', encoding='utf-8') as f:
    f.write(full_html)

# Also sync to Android asset
android_asset_path = 'jchatt_web_v2/android/app/src/main/assets/public/index.html'
if os.path.exists(os.path.dirname(android_asset_path)):
    with open(android_asset_path, 'w', encoding='utf-8') as f:
        f.write(full_html)
    print("Synced to Android asset index.html")

print(f"Successfully assembled production index.html! Size: {len(full_html)} bytes")
