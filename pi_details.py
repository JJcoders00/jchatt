import paramiko
import sys

if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect('192.168.1.106', port=22, username='jjcoders', password='1a2s3d4f5g6h7j8k')

tasks = [
    ("Top Memory Processes", "ps aux --sort=-%mem | head -n 15"),
    ("Listening Ports", "ss -tulpn"),
    ("Pen Drive main.py", "head -n 40 /mnt/jjcloud/main.py"),
    ("Pen Drive JJ coders folder", "ls -la '/mnt/jjcloud/JJ coders'"),
    ("Check.py in Home", "cat /home/jjcoders/check.py"),
    ("Nginx Sites Enabled", "cat /etc/nginx/sites-enabled/* 2>/dev/null")
]

for title, cmd in tasks:
    print(f"=== {title} ===")
    _, stdout, stderr = client.exec_command(cmd)
    out = stdout.read().decode('utf-8', errors='replace').strip()
    err = stderr.read().decode('utf-8', errors='replace').strip()
    if out:
        print(out)
    if err:
        print(f"[err]: {err}")
    print()

client.close()
