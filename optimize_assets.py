import os
from PIL import Image

image_dir = r'c:\Users\jomet\Documents\projects\Jchatt\jchatt_web_v2\public\images'

# 1. Remove nested APK from public and assets
for p in [
    r'c:\Users\jomet\Documents\projects\Jchatt\jchatt_web_v2\public\Jchatt.apk',
    r'c:\Users\jomet\Documents\projects\Jchatt\jchatt_web_v2\android\app\src\main\assets\public\Jchatt.apk',
    r'c:\Users\jomet\Documents\projects\Jchatt\android\app\src\main\assets\public\Jchatt.apk'
]:
    if os.path.exists(p):
        os.remove(p)
        print(f"Removed nested APK: {p}")

# 2. Optimize large PNG images
saved_bytes = 0
for root, dirs, files in os.walk(image_dir):
    for f in files:
        if f.endswith('.png'):
            fp = os.path.join(root, f)
            sz = os.path.getsize(fp)
            if sz > 400 * 1024:
                try:
                    img = Image.open(fp)
                    # Resize if unreasonably huge (e.g. > 1024px)
                    if img.width > 1024 or img.height > 1024:
                        img.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
                    img.save(fp, format='PNG', optimize=True)
                    new_sz = os.path.getsize(fp)
                    saved = sz - new_sz
                    saved_bytes += saved
                    print(f"Optimized {f}: {sz/1024:.1f} KB -> {new_sz/1024:.1f} KB (saved {saved/1024:.1f} KB)")
                except Exception as e:
                    print(f"Failed to optimize {f}: {e}")

print(f"\nTotal image optimization savings: {saved_bytes / (1024*1024):.2f} MB")
