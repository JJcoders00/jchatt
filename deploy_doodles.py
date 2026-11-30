import shutil, os

dirs = [
    'images',
    'jchatt_web_v2/dist/images',
    'dist/images',
    'jchatt_web_v2/android/app/src/main/assets/public/images',
    'android/app/src/main/assets/public/images'
]

for d in dirs:
    os.makedirs(d, exist_ok=True)
    shutil.copy2('jchatt_web_v2/src/assets/doodle_pattern.svg', os.path.join(d, 'doodle_pattern.svg'))
    shutil.copy2('jchatt_web_v2/src/assets/doodle_pattern_dark.svg', os.path.join(d, 'doodle_pattern_dark.svg'))
    print(f'Copied doodles to {d}')

print('Doodle pattern SVGs deployed successfully!')
