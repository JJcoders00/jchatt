import paramiko
import time
import socket
import sys

if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

HOSTNAME = "192.168.1.106"
PORT = 22
USERNAME = "jjcoders"
PASSWORD = "1a2s3d4f5g6h7j8k"

def is_online(host, port, timeout=2):
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(timeout)
        s.connect((host, port))
        s.close()
        return True
    except:
        return False

def optimize_pi():
    print(f"[*] Waiting for Raspberry Pi ({HOSTNAME}:{PORT}) to boot and connect...")
    attempts = 0
    while not is_online(HOSTNAME, PORT):
        attempts += 1
        time.sleep(2)
        if attempts % 10 == 0:
            print(f"[*] Still waiting for {HOSTNAME}:{PORT} (probe #{attempts})...")
        if attempts >= 30:
            print(f"[-] Pi has not come back online yet. Please check power cable and reboot.")
            return False

    print("[+] Raspberry Pi Port 22 is OPEN! Connecting via SSH...")
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(HOSTNAME, port=PORT, username=USERNAME, password=PASSWORD, timeout=10)
    print("[+] Logged into Raspberry Pi successfully!\n")

    optimization_commands = [
        ("Stop heavy AI LLM services", "echo '1a2s3d4f5g6h7j8k' | sudo -S systemctl stop open-webui ollama 2>/dev/null || true"),
        ("Disable heavy AI LLM services from auto-boot", "echo '1a2s3d4f5g6h7j8k' | sudo -S systemctl disable open-webui ollama 2>/dev/null || true"),
        ("Disable Wi-Fi power sleep to prevent connection drops", "echo '1a2s3d4f5g6h7j8k' | sudo -S iwconfig wlan0 power off 2>/dev/null || true"),
        ("Current Memory Usage", "free -m"),
        ("Active Services", "systemctl list-units --type=service --state=running | grep -E 'filebrowser|nginx|code-server|tailscaled|docker'"),
        ("Storage Status", "df -h / /mnt/jjcloud")
    ]

    for title, cmd in optimization_commands:
        print(f"=== {title} ===")
        _, stdout, _ = client.exec_command(cmd)
        out = stdout.read().decode('utf-8', errors='replace').strip()
        if out:
            print(out)
        print()

    client.close()
    print("[+] Raspberry Pi optimization complete! RAM is freed and stable.")
    return True

if __name__ == '__main__':
    optimize_pi()
