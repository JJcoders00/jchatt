import os, json, glob

# Collect all stickers
stickers = sorted(glob.glob('jchatt_web_v2/public/images/stickers/*.png'))
sticker_urls = ['/images/stickers/' + os.path.basename(s) for s in stickers]

# Collect all avatars
mascot_avs = sorted(glob.glob('jchatt_web_v2/public/images/avatars/mascot/*.png'))
mascot_urls = ['/images/avatars/mascot/' + os.path.basename(a) for a in mascot_avs]

human_avs = sorted(glob.glob('jchatt_web_v2/public/images/avatars/human/*.png'))
human_urls = ['/images/avatars/human/' + os.path.basename(a) for a in human_avs]

all_avatars = mascot_urls + human_urls

print(f"Stickers: {len(sticker_urls)}, Mascot: {len(mascot_urls)}, Human: {len(human_urls)}, Total Avatars: {len(all_avatars)}")

# Write json file with asset lists so generator can import directly
assets_dict = {
    'logo': '/images/logo/logo_main.png',
    'icon': '/images/logo/icon.png',
    'hero': '/images/mascot/mascot_hero.png',
    'stickers': sticker_urls,
    'mascotAvatars': mascot_urls,
    'humanAvatars': human_urls,
    'avatars': all_avatars
}

with open('app_assets.json', 'w', encoding='utf-8') as f:
    json.dump(assets_dict, f, indent=2)

print("Saved app_assets.json")
