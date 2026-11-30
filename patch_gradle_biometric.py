with open('jchatt_web_v2/android/app/build.gradle', 'r', encoding='utf-8') as f:
    text = f.read()

target = "implementation project(':capacitor-android')"
replacement = "implementation project(':capacitor-android')\n    implementation 'androidx.biometric:biometric:1.1.0'"

if target in text and 'androidx.biometric:biometric' not in text:
    text = text.replace(target, replacement)
    with open('jchatt_web_v2/android/app/build.gradle', 'w', encoding='utf-8') as f:
        f.write(text)
    print('Added androidx.biometric to build.gradle successfully!')
else:
    print('Already present or target not found!')
