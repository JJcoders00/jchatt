import re

with open(r'c:\Users\jomet\Documents\projects\Jchatt\jchatt_web_v2\index.html', 'r', encoding='utf-8', errors='ignore') as f:
    code = f.read()

print("File length:", len(code))

# Check SovereignCrypto
crypto_idx = code.find('const SovereignCrypto')
if crypto_idx != -1:
    print("Found SovereignCrypto:")
    print(code[crypto_idx:crypto_idx+1200])

# Check boot or init
boot_idx = code.find('async function boot')
if boot_idx != -1:
    print("\nFound boot:")
    print(code[boot_idx:boot_idx+1500])

# Check account generation / handle generation
gen_matches = re.findall(r'(generate[A-Za-z0-9_]*|establish[A-Za-z0-9_]*|initIdentity[A-Za-z0-9_]*)', code)
print("\nIdentity functions:", set(gen_matches))
