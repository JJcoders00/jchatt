with open('jchatt_web_v2/signaling_server.cjs', 'r', encoding='utf-8') as f:
    lines = f.readlines()

sql_stmt = '            db.prepare("INSERT INTO users (id, name, avatar_url, pin_hash, duress_pin_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(id, defaultName, avatarUrl, pinHash, duressPinHash, now);\n'
del lines[746:750]
lines.insert(746, sql_stmt)

with open('jchatt_web_v2/signaling_server.cjs', 'w', encoding='utf-8') as f:
    f.writelines(lines)
print('FIXED!')
