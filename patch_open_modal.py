with open('build_ultimate_jchatt.py', 'r', encoding='utf-8') as f:
    text = f.read()

target = '''    function openNewChatModal(targetHandle) {
      if (typeof targetHandle === 'string' && targetHandle.trim()) {
        return connectWithHandle(targetHandle.trim());
      }
      const modal = document.getElementById('new-chat-modal');
      const input = document.getElementById('modal-new-chat-input');
      if (modal) {
        modal.classList.add('active');
        if (input) { input.value = ''; input.focus(); }
      }
    }'''

replacement = '''    async function openNewChatModal(targetHandle) {
      if (typeof targetHandle === 'string' && targetHandle.trim()) {
        return connectWithHandle(targetHandle.trim());
      }
      const modal = document.getElementById('new-chat-modal');
      const input = document.getElementById('modal-new-chat-input');
      if (modal) {
        modal.classList.add('active');
        if (input) { input.value = ''; input.focus(); }
      }

      const listContainer = document.getElementById('modal-quick-users-list');
      if (listContainer) {
        listContainer.innerHTML = '<span style="font-size:12px;color:var(--mute)">Finding registered peers...</span>';
        try {
          const data = await apiFetch('/api/users/list?exclude=' + encodeURIComponent(STATE.user?.id || ''));
          const users = data.users || [];
          if (users.length === 0) {
            listContainer.innerHTML = '<span style="font-size:12px;color:var(--mute)">No other peers registered yet. Share your handle or invite link to connect!</span>';
          } else {
            listContainer.innerHTML = users.map(u => `
              <button type="button" class="filter-chip quick-peer-btn" data-handle="${u.id}" style="cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:16px;background:rgba(255,255,255,0.08);color:#fff;border:1px solid rgba(255,255,255,0.15);font-size:12px">
                <span style="width:8px;height:8px;border-radius:50%;background:${u.online ? 'var(--lime)' : 'var(--mute)'};display:inline-block"></span>
                <b>${u.id}</b>
                <small style="opacity:0.75">${u.name}</small>
              </button>
            `).join('');

            listContainer.querySelectorAll('.quick-peer-btn').forEach(btn => {
              btn.addEventListener('click', () => {
                const handle = btn.getAttribute('data-handle');
                modal.classList.remove('active');
                connectWithHandle(handle);
              });
            });
          }
        } catch (e) {
          listContainer.innerHTML = '<span style="font-size:12px;color:var(--mute)">Enter any friend sovereign handle above to chat</span>';
        }
      }
    }'''

if target in text:
    text = text.replace(target, replacement)
    with open('build_ultimate_jchatt.py', 'w', encoding='utf-8') as f:
        f.write(text)
    print('SUCCESS: Enhanced openNewChatModal with dynamic peer query.')
else:
    print('FAILED: Target not found')
