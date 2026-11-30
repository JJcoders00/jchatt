import paramiko
import sys

if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect('192.168.1.106', port=22, username='jjcoders', password='1a2s3d4f5g6h7j8k')

tasks = [
    ("What's on Port 3000?", "sudo netstat -tlpn | grep 3000 || sudo ss -tulpn | grep 3000"),
    ("Docker Containers", "sudo docker ps -a"),
    ("Installed Python packages", "pip list 2>/dev/null | head -n 25 || python3 -m pip list | head -n 25"),
    ("Pen Drive JJ coders folder content", "ls -la '/mnt/jjcloud/JJ coders'")
]

for title, cmd in tasks:
    print(f"=== {title} ===")
    # pass password for sudo if needed
    stdin, stdout, stderr = client.exec_command(f"echo '1a2s3d4f5g6h7j8k' | sudo -S {cmd} 2>/dev/null || {cmd}")
    out = stdout.read().decode('utf-8', errors='replace').strip()
    if out:
        print(out)
    print()

client.close()
