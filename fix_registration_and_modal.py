# fix_registration_and_modal.py

with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Remove bindServerConfigEvents from openMiniAppsModal
code = code.replace(
    'renderMiniAppsModal();\n      bindServerConfigEvents();\n      modal.classList.add(\'active\');',
    'renderMiniAppsModal();\n      modal.classList.add(\'active\');'
)

# 2. Add bindServerConfigEvents to DOMContentLoaded
code = code.replace(
    'document.addEventListener(\'DOMContentLoaded\', () => {\n      renderApp();',
    'document.addEventListener(\'DOMContentLoaded\', () => {\n      renderApp();\n      bindServerConfigEvents();'
)

# 3. Fix reg-form and login-form onsubmit + button type
code = code.replace(
    '<form class="auth-form" id="reg-form" onsubmit="event.preventDefault(); document.getElementById(\'btn-submit-register\')?.click();">',
    '<form class="auth-form" id="reg-form" onsubmit="event.preventDefault();">'
)
code = code.replace(
    '<form class="auth-form" id="login-form" onsubmit="event.preventDefault(); document.getElementById(\'btn-submit-login\')?.click();">',
    '<form class="auth-form" id="login-form" onsubmit="event.preventDefault();">'
)
code = code.replace(
    '<button type="submit" class="btn-primary" id="btn-submit-register">Create Account & Enter JChatt</button>',
    '<button type="button" class="btn-primary" id="btn-submit-register">Create Account & Enter JChatt</button>'
)
code = code.replace(
    '<button type="submit" class="btn-primary" id="btn-submit-login">Sign In</button>',
    '<button type="button" class="btn-primary" id="btn-submit-login">Sign In</button>'
)

# 4. In btn-submit-register, read values fresh from DOM
code = code.replace(
    'document.getElementById(\'btn-submit-register\')?.addEventListener(\'click\', async () => {\n        let handle = handleInput?.value.trim().toLowerCase();',
    'document.getElementById(\'btn-submit-register\')?.addEventListener(\'click\', async (e) => {\n        if (e) e.preventDefault();\n        let handle = document.getElementById(\'reg-handle\')?.value.trim().toLowerCase();'
)

# 5. Add Enter key listeners on inputs
enter_key_hook = r'''      [handleInput, document.getElementById('reg-name'), document.getElementById('reg-pin')].forEach(inp => {
        inp?.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            document.getElementById('btn-submit-register')?.click();
          }
        });
      });

      // Register submit (Resilient: never blocks with Failed to fetch!)'''

code = code.replace('// Register submit (Resilient: never blocks with Failed to fetch!)', enter_key_hook)

with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
    f.write(code)

print("Fixes applied successfully!")
