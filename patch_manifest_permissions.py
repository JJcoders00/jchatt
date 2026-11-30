with open('jchatt_web_v2/android/app/src/main/AndroidManifest.xml', 'r', encoding='utf-8') as f:
    text = f.read()

permissions_to_add = [
    '<uses-permission android:name="android.permission.WAKE_LOCK" />',
    '<uses-permission android:name="android.permission.USE_BIOMETRIC" />',
    '<uses-permission android:name="android.permission.USE_FINGERPRINT" />',
    '<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />'
]

for p in permissions_to_add:
    if p not in text:
        text = text.replace('</manifest>', f'    {p}\n</manifest>')

with open('jchatt_web_v2/android/app/src/main/AndroidManifest.xml', 'w', encoding='utf-8') as f:
    f.write(text)

print('Added essential permissions to AndroidManifest.xml!')
