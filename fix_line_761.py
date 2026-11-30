with open('jchatt_web_v2/signaling_server.cjs', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(730, 770):
    if 'code: \'USER_NOT_FOUND\'' in lines[i]:
        lines[i] = '        res.end(JSON.stringify({ error: `Account ${id} not found. Please create your Sovereign ID first.`, code: "USER_NOT_FOUND", handle: id }));\n'
        break

with open('jchatt_web_v2/signaling_server.cjs', 'w', encoding='utf-8') as f:
    f.writelines(lines)
print('FIXED LINE 761!')
