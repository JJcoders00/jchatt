import paramiko
import sys

# Ensure UTF-8 output on Windows console
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

HOSTNAME = "192.168.1.106"
PORT = 22
USERNAME = "jjcoders"
PASSWORD = "1a2s3d4f5g6h7j8k"

def main():
    print(f"[*] Connecting to Raspberry Pi at {HOSTNAME}:{PORT} as {USERNAME}...")
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    
    try:
        client.connect(HOSTNAME, port=PORT, username=USERNAME, password=PASSWORD, timeout=10)
        print("[+] SSH Connection Established Successfully!\n")
    except Exception as e:
        print(f"[-] SSH Connection Failed: {e}")
        sys.exit(1)

    commands = [
        ("Host & Kernel", "uname -a"),
        ("OS Release", "cat /etc/os-release | grep -E 'PRETTY_NAME|VERSION='"),
        ("CPU Model & Hardware", "cat /proc/cpuinfo | grep -E 'Model|Hardware|Revision|Processor|model name' | head -n 10"),
        ("Memory & Swap", "free -m"),
        ("Storage & Mounted Pen Drive", "df -h"),
        ("Block Devices (USB / SD)", "lsblk"),
        ("Pen Drive Contents (/mnt/jjcloud)", "ls -la /mnt/jjcloud"),
        ("User Home Directory", "ls -la /home/jjcoders"),
        ("User Projects / Scripts", "find /home/jjcoders -maxdepth 3 -type f -name '*.py' -o -name '*.sh' -o -name '*.service' -o -name '*.conf' 2>/dev/null | head -n 30"),
        ("Active Services", "systemctl list-units --type=service --state=running --no-pager | head -n 30"),
        ("Installed Runtimes", "which python3 node npm git docker 2>/dev/null; python3 --version 2>&1; node -v 2>&1; npm -v 2>&1; git --version 2>&1"),
        ("Uptime & Temperature", "uptime; temp=$(cat /sys/class/thermal/thermal_zone0/temp 2>/dev/null); if [ -n \"$temp\" ]; then echo \"Temp: $(echo \"scale=1; $temp / 1000\" | bc -l 2>/dev/null || echo \"$((temp/1000))C\")\"; fi")
    ]

    for title, cmd in commands:
        print(f"=== {title} (`{cmd}`) ===")
        stdin, stdout, stderr = client.exec_command(cmd, timeout=10)
        out = stdout.read().decode('utf-8', errors='replace').strip()
        err = stderr.read().decode('utf-8', errors='replace').strip()
        if out:
            print(out)
        if err:
            print(f"[stderr]: {err}")
        print()

    client.close()
    print("[*] Exploration completed.")

if __name__ == '__main__':
    main()
