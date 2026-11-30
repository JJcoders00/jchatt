with open('jchatt_web_v2/android/app/src/main/AndroidManifest.xml', 'r', encoding='utf-8') as f:
    text = f.read()

service_entry = """        <service
            android:name="io.capawesome.capacitorjs.plugins.foregroundservice.AndroidForegroundService"
            android:foregroundServiceType="dataSync"
            android:exported="false" />
    </application>"""

if 'io.capawesome.capacitorjs.plugins.foregroundservice.AndroidForegroundService' not in text:
    text = text.replace('</application>', service_entry)
    with open('jchatt_web_v2/android/app/src/main/AndroidManifest.xml', 'w', encoding='utf-8') as f:
        f.write(text)
    print('Added AndroidForegroundService to AndroidManifest.xml!')
else:
    print('AndroidForegroundService already present!')
