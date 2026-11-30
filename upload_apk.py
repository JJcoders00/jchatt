import requests
import json
import os

print("Uploading Jchatt_v2_Release.apk via requests...")
with open('Jchatt_v2_Release.apk', 'rb') as f:
    res = requests.post('https://tmpfiles.org/api/v1/upload', files={'file': f}, timeout=60)

print("Status:", res.status_code)
data = res.json()
print("Response:", data)

url = data['data']['url']
dl_url = url.replace('tmpfiles.org/', 'tmpfiles.org/dl/')

print(f"Uploaded Successfully!")
print(f"Web View: {url}")
print(f"Direct APK Download: {dl_url}")

try:
    import qrcode
    qr = qrcode.QRCode(box_size=10, border=4)
    qr.add_data(dl_url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#0a2230", back_color="#ffffff")
    qr_path = r"C:\Users\jomet\.gemini\antigravity\brain\13e0be15-0669-4013-a057-991a68222973\master_apk_download_qr.png"
    img.save(qr_path)
    print(f"Saved QR code to {qr_path}")
except Exception as e:
    print("QR generation notice:", e)

with open('apk_public_url.txt', 'w') as f:
    f.write(dl_url)
