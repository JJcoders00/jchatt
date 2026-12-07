"""
Extracts seamless articulated PNG layers from images/stickers/sticker_wave.png
into images/koda_rig/ for real-time 60fps skeletal puppet animation.
"""
import os
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

SRC = os.path.join("images", "stickers", "sticker_wave.png")
OUT_DIR = os.path.join("images", "koda_rig")
os.makedirs(OUT_DIR, exist_ok=True)

orig = Image.open(SRC).convert("RGBA")
W, H = orig.size  # 408 x 494
arr = np.array(orig, dtype=np.float32)


def smooth_mask_from_poly(poly, feather=5):
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    if feather > 0:
        m = m.filter(ImageFilter.GaussianBlur(feather))
    return np.array(m, dtype=np.float32) / 255.0


def apply_mask(img_arr, mask):
    out = img_arr.copy()
    out[:, :, 3] = np.clip(out[:, :, 3] * mask, 0, 255)
    return Image.fromarray(out.astype(np.uint8))


def inpaint_region(img_arr, hole_mask, radius=14):
    """Smoothly fills an erased region using nearby opaque pixels."""
    out = img_arr.copy()
    valid = (img_arr[:, :, 3] > 180) & (hole_mask < 0.15)
    base = np.zeros_like(img_arr)
    base[valid] = img_arr[valid]
    cur = base.copy()
    for _ in range(radius):
        pil = Image.fromarray(np.clip(cur, 0, 255).astype(np.uint8))
        blurred = np.array(pil.filter(ImageFilter.GaussianBlur(3.2)), dtype=np.float32)
        a = blurred[:, :, 3:4]
        norm = np.where(a > 1e-3, blurred / np.maximum(a / 255.0, 1e-3), 0)
        norm[:, :, 3] = 255.0
        cur = np.where(valid[:, :, None], img_arr, norm)
    blend = np.clip(hole_mask, 0, 1)[:, :, None]
    out[:, :, :3] = img_arr[:, :, :3] * (1 - blend) + cur[:, :, :3] * blend
    return out


# 1. Teal wave lines (top-right: x > 344, y < 170)
wave_mask = smooth_mask_from_poly([(346, 95), (408, 95), (408, 174), (346, 174)], feather=2)
apply_mask(arr, wave_mask).save(os.path.join(OUT_DIR, "wave_lines.png"))

# 2. Waving right arm/paw (tight along arm crease, excluding cheek/scarf and teal wave lines)
arm_poly = [(276, 304), (304, 240), (326, 182), (406, 172), (408, 278), (376, 342), (288, 346)]
arm_mask = smooth_mask_from_poly(arm_poly, feather=3) * (1.0 - wave_mask)
apply_mask(arr, arm_mask).save(os.path.join(OUT_DIR, "arm_wave.png"))

# 3. Flowing scarf tail on bottom-left
scarf_poly = [(0, 226), (92, 232), (106, 305), (96, 448), (0, 448)]
scarf_mask = smooth_mask_from_poly(scarf_poly, feather=4)
left_paw_cut = smooth_mask_from_poly([(44, 295), (124, 295), (124, 376), (44, 376)], feather=5)
scarf_mask = scarf_mask * (1.0 - left_paw_cut)
apply_mask(arr, scarf_mask).save(os.path.join(OUT_DIR, "scarf_tail.png"))

# 4. Left ear & Right ear
ear_l_mask = smooth_mask_from_poly([(0, 25), (104, 30), (92, 126), (62, 164), (0, 162)], feather=3)
apply_mask(arr, ear_l_mask).save(os.path.join(OUT_DIR, "ear_l.png"))

ear_r_mask = smooth_mask_from_poly([(252, 0), (370, 0), (370, 118), (308, 124), (248, 48)], feather=3)
apply_mask(arr, ear_r_mask).save(os.path.join(OUT_DIR, "ear_r.png"))

# 5. Head (keep full smooth fur contour, only exclude outer ear regions and waving arm)
head_poly = [(36, 0), (336, 0), (340, 236), (266, 298), (154, 308), (74, 260), (36, 200)]
head_mask = smooth_mask_from_poly(head_poly, feather=4) * (1.0 - wave_mask) * (1.0 - arm_mask * 0.9)
apply_mask(arr, head_mask).save(os.path.join(OUT_DIR, "head.png"))

# 6. Body + Legs + Left Arm
body_poly = [(44, 232), (318, 232), (324, 494), (62, 494), (44, 385)]
body_mask = smooth_mask_from_poly(body_poly, feather=4) * (1.0 - wave_mask) * (1.0 - arm_mask * 0.9) * (1.0 - scarf_mask * 0.85)
apply_mask(arr, body_mask).save(os.path.join(OUT_DIR, "body.png"))

# 7. Seamless 3D-shaded Eyelids interpolated strictly from bright fur pixels around each eye
def make_seamless_eyelid(cx, cy, rx, ry, out_name):
    yy, xx = np.mgrid[0:H, 0:W]
    dist = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    # Sample bright fur pixels in the ring 1.02 <= dist <= 1.35 around the eye
    ring = (dist >= 1.02) & (dist <= 1.38) & (arr[:, :, 3] > 200) & (arr[:, :, 0] > 185) & (arr[:, :, 1] > 195)
    ry_idx, rx_idx = np.where(ring)
    r_cols = arr[ry_idx, rx_idx, :3]
    # Inverse-distance weighted interpolation for every pixel inside dist <= 1.08
    lid_arr = np.zeros((H, W, 4), dtype=np.float32)
    iy, ix = np.where(dist <= 1.1)
    for y0, x0 in zip(iy, ix):
        d2 = (ry_idx - y0) ** 2 + (rx_idx - x0) ** 2 + 16.0
        w = 1.0 / (d2 * d2)
        lid_arr[y0, x0, :3] = (w[:, None] * r_cols).sum(axis=0) / w.sum()
    alpha = np.clip((1.05 - dist) / 0.16, 0.0, 1.0)
    lid_arr[:, :, 3] = alpha * 255.0
    lid_img = Image.fromarray(np.clip(lid_arr, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(lid_img)
    # Crisp dark navy closed-eye lash curve
    d.arc([cx - rx + 10, cy - ry * 0.2, cx + rx - 10, cy + ry * 0.62], start=18, end=162, fill=(22, 34, 68, 255), width=6)
    lid_img.save(os.path.join(OUT_DIR, out_name))


make_seamless_eyelid(139, 170, 50, 50, "eyelid_l.png")
make_seamless_eyelid(251, 152, 47, 47, "eyelid_r.png")

print("Rigged Koda layers updated in", OUT_DIR)
