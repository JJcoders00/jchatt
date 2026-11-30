with open('build_clean_master.py', 'r', encoding='utf-8') as f:
    text = f.read()

# Make sure script_content has the enhanced bubble
target = 'const bubble=m=>m[0]==\'sys\'?'
idx = text.find(target)
if idx != -1:
    end_idx = text.find(';', idx)
    old_bubble = text[idx:end_idx+1]
    new_bubble = """const bubble=m=>m[0]=='sys'?`<div class="sys">${ic('lock',11)} ${m[1]}</div>`:m[0]=='voice'?`<div class="mr ${m[0]=='me'?'me':''}"><div class="vb" data-audio="${m[6]||''}"><button class="pl" data-act="play-audio" data-src="${m[6]||''}" style="cursor:pointer">${ic('play',14)}</button>${Array.from({length:18},(_,k)=>`<i style="height:${5+Math.abs(Math.sin(k*1.9))*15}px"></i>`).join('')}<small>${m[1]}</small></div></div>`:m[0]=='photo'?`<div class="mr ${m[0]=='me'?'me':''}"><div class="ph1" data-act="view-photo" data-src="${m[6]||''}" style="cursor:pointer">${m[6]?`<img src="${m[6]}" style="width:100%;height:100%;object-fit:cover;display:block">`:face(2)}</div></div>`:`<div class="mr ${m[0]=='me'?'me':''}"><div class="b ${m[0]=='me'?'me':''}" data-go="msg-actions">${m[3]?`<div class="rq">${m[3]}</div>`:''}${m[1]}<small>${m[2]}${m[0]=='me'?(m[4]==='read'?' <span class="tk" style="color:var(--lime)">✓✓</span>':(m[4]==='delivered'?' <span class="tk">✓✓</span>':' <span class="tk">✓</span>')):''}</small></div></div>`;"""
    text = text[:idx] + new_bubble + text[end_idx+1:]
    with open('build_clean_master.py', 'w', encoding='utf-8') as f:
        f.write(text)
    print("Successfully replaced bubble in build_clean_master.py!")
else:
    print("Target not found.")
