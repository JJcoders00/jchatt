import os
import shutil
from PIL import Image
import numpy as np
from scipy import ndimage

PROJECT_ROOT = r'C:\Users\jomet\Documents\projects\Jchatt'
IMAGES_SRC = os.path.join(PROJECT_ROOT, 'Images')
DEST_ROOT = os.path.join(PROJECT_ROOT, 'jchatt_web_v2', 'public', 'images')

# Target directories
DIRS = {
    'logo': os.path.join(DEST_ROOT, 'logo'),
    'mascot': os.path.join(DEST_ROOT, 'mascot'),
    'stickers': os.path.join(DEST_ROOT, 'stickers'),
    'avatars_mascot': os.path.join(DEST_ROOT, 'avatars', 'mascot'),
    'avatars_human': os.path.join(DEST_ROOT, 'avatars', 'human'),
}

for d in DIRS.values():
    os.makedirs(d, exist_ok=True)

print('[1/6] Processing App Icon and Logos...')
# 1. Icon
im_icon = Image.open(os.path.join(IMAGES_SRC, 'icon.png'))
im_icon.save(os.path.join(DIRS['logo'], 'icon.png'), 'PNG')
im_icon.save(os.path.join(DIRS['mascot'], 'app_icon.png'), 'PNG')
# Also generate standard favicon sizes
im_icon.resize((192, 192), Image.Resampling.LANCZOS).save(os.path.join(PROJECT_ROOT, 'jchatt_web_v2', 'public', 'icon-192.png'), 'PNG')
im_icon.resize((512, 512), Image.Resampling.LANCZOS).save(os.path.join(PROJECT_ROOT, 'jchatt_web_v2', 'public', 'icon-512.png'), 'PNG')
im_icon.resize((64, 64), Image.Resampling.LANCZOS).save(os.path.join(PROJECT_ROOT, 'jchatt_web_v2', 'public', 'favicon.png'), 'PNG')
print('  Saved icon.png, favicon, icon-192, icon-512')

# 2. Main Brand Logo (logo4.png)
im_logo4 = Image.open(os.path.join(IMAGES_SRC, 'logo4.png'))
arr4 = np.array(im_logo4)
arr4[..., 3] = np.where(arr4[..., 3] > 15, arr4[..., 3], 0)
clean_logo4 = Image.fromarray(arr4)
bbox4 = clean_logo4.getbbox()
logo_main = clean_logo4.crop(bbox4)
logo_main.save(os.path.join(DIRS['logo'], 'logo_main.png'), 'PNG')
print(f'  Saved logo_main.png ({logo_main.size[0]}x{logo_main.size[1]})')

# Other logos for alternative views/illustrations
shutil.copyfile(os.path.join(IMAGES_SRC, 'logo1.png'), os.path.join(DIRS['logo'], 'logo_bubble.png'))
shutil.copyfile(os.path.join(IMAGES_SRC, 'logo2.png'), os.path.join(DIRS['logo'], 'logo_holding_chat.png'))
shutil.copyfile(os.path.join(IMAGES_SRC, 'logo3.png'), os.path.join(DIRS['logo'], 'logo_windblown.png'))
shutil.copyfile(os.path.join(IMAGES_SRC, 'logo5.png'), os.path.join(DIRS['logo'], 'logo_circular.png'))
print('  Saved alternative logos 1, 2, 3, 5')

# 3. Hero Mascot with transparent background
print('[2/6] Processing Hero Mascot (standing full-body)...')
im_mascot = Image.open(os.path.join(IMAGES_SRC, 'mascot.png')).convert('RGBA')
arr_m = np.array(im_mascot)
is_near_white = (arr_m[..., 0] > 245) & (arr_m[..., 1] > 245) & (arr_m[..., 2] > 245)
labeled_m, _ = ndimage.label(is_near_white)
corner_lbl = labeled_m[0, 0]
arr_m[labeled_m == corner_lbl, 3] = 0
clean_mascot = Image.fromarray(arr_m)
bbox_m = clean_mascot.getbbox()
mascot_hero = clean_mascot.crop(bbox_m)
mascot_hero.save(os.path.join(DIRS['mascot'], 'mascot_hero.png'), 'PNG')
print(f'  Saved mascot_hero.png ({mascot_hero.size[0]}x{mascot_hero.size[1]})')

# 4. Mascot 6 Stickers
print('[3/6] Slicing 6 Mascot Reaction Stickers (mascot-6-stickers.png)...')
im_stk6 = Image.open(os.path.join(IMAGES_SRC, 'mascot-6-stickers.png'))
names6 = [
    ['sticker_celebrate.png', 'sticker_laugh.png', 'sticker_wave.png'],
    ['sticker_thinking.png', 'sticker_shocked.png', 'sticker_secret.png']
]
for r in range(2):
    for c in range(3):
        box = (c * 512, r * 512, (c + 1) * 512, (r + 1) * 512)
        cell = im_stk6.crop(box)
        carr = np.array(cell)
        carr[..., 3] = np.where(carr[..., 3] > 15, carr[..., 3], 0)
        clean = Image.fromarray(carr)
        bbox = clean.getbbox()
        sticker = clean.crop(bbox)
        fname = names6[r][c]
        sticker.save(os.path.join(DIRS['stickers'], fname), 'PNG')
        print(f'  Saved {fname} ({sticker.size[0]}x{sticker.size[1]})')

# 5. Mascot Sticker Avatars (24 characters from mascot-avatars.png)
print('[4/6] Slicing 24 Mascot Character Stickers (mascot-avatars.png)...')
im_stk24 = Image.open(os.path.join(IMAGES_SRC, 'mascot-avatars.png'))
arr_stk24 = np.array(im_stk24)
alpha_stk24 = arr_stk24[..., 3] > 20
labeled_24, _ = ndimage.label(alpha_stk24)
slices_24 = ndimage.find_objects(labeled_24)
large_24 = [s for s in slices_24 if (s[0].stop - s[0].start) > 50 and (s[1].stop - s[1].start) > 50]
# Sort by row (y start) then column (x start)
# Group into 4 rows roughly by y_center
large_24.sort(key=lambda s: ((s[0].start + s[0].stop)//2 // 240, (s[1].start + s[1].stop)//2))
print(f'  Found {len(large_24)} mascot character stickers')
for idx, s in enumerate(large_24):
    crop_arr = arr_stk24[s].copy()
    crop_arr[..., 3] = np.where(crop_arr[..., 3] > 15, crop_arr[..., 3], 0)
    stk_im = Image.fromarray(crop_arr)
    bbox = stk_im.getbbox()
    if bbox:
        stk_im = stk_im.crop(bbox)
    fname = f'mascot_char_{idx+1}.png'
    stk_im.save(os.path.join(DIRS['stickers'], fname), 'PNG')
print(f'  Saved 24 mascot character stickers to stickers/mascot_char_*.png')

# 6. Mascot Circular Avatars (mascot-avatars1.png and mascot-avatars2.png)
print('[5/6] Slicing Circular Mascot Avatars (mascot-avatars1.png & mascot-avatars2.png)...')
def slice_circular_sheet(sheet_name, out_prefix, start_idx=1):
    im_sheet = Image.open(os.path.join(IMAGES_SRC, sheet_name))
    arr = np.array(im_sheet)
    alpha = arr[..., 3] > 20
    labeled, _ = ndimage.label(alpha)
    slices = ndimage.find_objects(labeled)
    large = [s for s in slices if (s[0].stop - s[0].start) > 50 and (s[1].stop - s[1].start) > 50]
    large.sort(key=lambda s: ((s[0].start + s[0].stop)//2 // 240, (s[1].start + s[1].stop)//2))
    print(f'  Found {len(large)} avatars in {sheet_name}')
    saved = []
    for i, s in enumerate(large):
        idx = start_idx + i
        crop_arr = arr[s].copy()
        crop_arr[..., 3] = np.where(crop_arr[..., 3] > 15, crop_arr[..., 3], 0)
        av_im = Image.fromarray(crop_arr)
        bbox = av_im.getbbox()
        if bbox:
            av_im = av_im.crop(bbox)
        # make square with equal dimensions for perfect circular avatar rendering
        max_dim = max(av_im.size)
        sq = Image.new('RGBA', (max_dim, max_dim), (0,0,0,0))
        offset = ((max_dim - av_im.size[0]) // 2, (max_dim - av_im.size[1]) // 2)
        sq.paste(av_im, offset)
        fname = f'{out_prefix}_{idx}.png'
        sq.save(os.path.join(DIRS['avatars_mascot'], fname), 'PNG')
        saved.append(fname)
    return len(saved)

n1 = slice_circular_sheet('mascot-avatars1.png', 'mascot_av', start_idx=1)
n2 = slice_circular_sheet('mascot-avatars2.png', 'mascot_av', start_idx=n1+1)
print(f'  Total circular mascot avatars saved: {n1 + n2}')

# 7. Human Circular Avatars (human-avatars.png)
print('[6/6] Slicing Circular Human Avatars (human-avatars.png)...')
im_hum = Image.open(os.path.join(IMAGES_SRC, 'human-avatars.png'))
arr_h = np.array(im_hum)
alpha_h = arr_h[..., 3] > 20
labeled_h, _ = ndimage.label(alpha_h)
slices_h = ndimage.find_objects(labeled_h)
large_h = [s for s in slices_h if (s[0].stop - s[0].start) > 50 and (s[1].stop - s[1].start) > 50]
large_h.sort(key=lambda s: ((s[0].start + s[0].stop)//2 // 240, (s[1].start + s[1].stop)//2))
print(f'  Found {len(large_h)} human avatars')
for i, s in enumerate(large_h):
    crop_arr = arr_h[s].copy()
    crop_arr[..., 3] = np.where(crop_arr[..., 3] > 15, crop_arr[..., 3], 0)
    av_im = Image.fromarray(crop_arr)
    bbox = av_im.getbbox()
    if bbox:
        av_im = av_im.crop(bbox)
    max_dim = max(av_im.size)
    sq = Image.new('RGBA', (max_dim, max_dim), (0,0,0,0))
    offset = ((max_dim - av_im.size[0]) // 2, (max_dim - av_im.size[1]) // 2)
    sq.paste(av_im, offset)
    fname = f'human_av_{i+1}.png'
    sq.save(os.path.join(DIRS['avatars_human'], fname), 'PNG')
print(f'  Total human avatars saved: {len(large_h)}')

print('\nALL BRAND ASSETS PROCESSED AND EXPORTED SUCCESSFULLY!')
