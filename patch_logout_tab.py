import sys

sys.stdout.reconfigure(encoding='utf-8')

with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    content = f.read()

target = '''      document.getElementById('btn-logout')?.addEventListener('click', () => {
        localStorage.removeItem('jchatt_user');
        STATE.user = null;
        showToast('Signed out safely. Local keys remain sealed.');
        renderApp();
      });'''

replacement = '''      document.getElementById('btn-logout')?.addEventListener('click', () => {
        localStorage.removeItem('jchatt_user');
        STATE.user = null;
        STATE.authTab = 'login';
        showToast('Signed out safely. Local keys remain sealed.');
        renderApp();
      });'''

if target in content:
    content = content.replace(target, replacement, 1)
    with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
        f.write(content)
    print("✓ Set STATE.authTab = 'login' on logout for returning users")
else:
    print("! Could not find target in build_ultimate_jchatt.py")
