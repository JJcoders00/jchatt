with open('build_clean_master.py', 'r', encoding='utf-8') as f:
    text = f.read()

target = "human_av_6.png'\n  ]\n};\"\"\"\n)\n"

patch = """human_av_6.png'
  ]
};\"\"\"
)

# Enhance bubble helper for real media, audio playback, lightbox, and live delivery acks
bubble_target = "const bubble=m=>m[0]=='sys'?`<div class=\\\"sys\\\">${ic('lock',11)} ${m[1]}</div>`:m[0]=='voice'?`<div class=\\\"mr\\\"><div class=\\\"vb\\\"><span class=\\\"pl\\\">${ic('play',14)}</span>${Array.from({length:18},(_,k)=>`<i style=\\\"height:${5+Math.abs(Math.sin(k*1.9))*15}px\\\"></i>`).join('')}<small>${m[1]}</small></div></div>`:m[0]=='photo'?`<div class=\\\"mr\\\"><div class=\\\"ph1\\\" data-go=\\\"photo-view\\\">${face(2)}</div></div>`:`<div class=\\\"mr ${m[0]=='me'?'me':''}\\\"><div class=\\\"b ${m[0]=='me'?'me':''}\\\" data-go=\\\"msg-actions\\\">${m[3]?`<div class=\\\"rq\\\">${m[3]}</div>`:''}${m[1]}<small>${m[2]}${m[0]=='me'?' <span class=\\\"tk\\\">✓✓</span>':''}</small></div></div>`;"

bubble_replacement = '''const bubble=m=>m[0]=='sys'?`<div class=\"sys\">${ic('lock',11)} ${m[1]}</div>`:m[0]=='voice'?`<div class=\"mr ${m[0]=='me'?'me':''}\"><div class=\"vb\" data-audio=\"${m[6]||''}\"><button class=\"pl\" data-act=\"play-audio\" data-src=\"${m[6]||''}\" style=\"cursor:pointer\">${ic('play',14)}</button>${Array.from({length:18},(_,k)=>`<i style=\"height:${5+Math.abs(Math.sin(k*1.9))*15}px\"></i>`).join('')}<small>${m[1]}</small></div></div>`:m[0]=='photo'?`<div class=\"mr ${m[0]=='me'?'me':''}\"><div class=\"ph1\" data-act=\"view-photo\" data-src=\"${m[6]||''}\" style=\"cursor:pointer\">${m[6]?`<img src=\"${m[6]}\" style=\"width:100%;height:100%;object-fit:cover;display:block\">`:face(2)}</div></div>`:`<div class=\"mr ${m[0]=='me'?'me':''}\"><div class=\"b ${m[0]=='me'?'me':''}\" data-go=\"msg-actions\">${m[3]?`<div class=\"rq\">${m[3]}</div>`:''}${m[1]}<small>${m[2]}${m[0]=='me'?(m[4]==='read'?' <span class=\"tk\" style=\"color:var(--lime)\">✓✓</span>':(m[4]==='delivered'?' <span class=\"tk\">✓✓</span>':' <span class=\"tk\">✓</span>')):''}</small></div></div>`;'''

script_content = script_content.replace(bubble_target, bubble_replacement)

# Enhance wchat router action to notify chat engine
script_content = script_content.replace(
    "wchat:b=>{W.chat=+b.dataset.v;W.open=1;render()}",
    "wchat:b=>{W.chat=+b.dataset.v;W.open=1;if(window.onSelectChat)window.onSelectChat(W.chat);else render()}"
)
"""

assert target in text, "Target not found in text"
new_text = text.replace(target, patch)

with open('build_clean_master.py', 'w', encoding='utf-8') as f:
    f.write(new_text)

print("Successfully patched build_clean_master.py!")
