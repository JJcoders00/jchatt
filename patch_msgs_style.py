with open('styles.css', 'r', encoding='utf-8') as f:
    text = f.read()

target = '.msgs { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; background: var(--paper); color: var(--text); }'

replacement = '''.msgs {
  flex: 1;
  overflow-y: auto;
  padding: 12px 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  background-color: #efeae2;
  background-image: url('./images/doodle_pattern.svg');
  background-repeat: repeat;
  background-size: 380px 380px;
  background-attachment: local;
  color: var(--text);
  -webkit-overflow-scrolling: touch;
}
.ui-dark .msgs {
  background-color: #0b141a;
  background-image: url('./images/doodle_pattern_dark.svg');
  background-repeat: repeat;
  background-size: 380px 380px;
  background-attachment: local;
}'''

text = text.replace(target, replacement)

# Also let's style .comp and .snd to feel like WhatsApp
comp_target = '.comp { display: flex; gap: 8px; align-items: center; padding: 8px 12px calc(8px + env(safe-area-inset-bottom, 0px)); background: var(--paper); border-top: 1px solid var(--line); }'
comp_replacement = '''.comp {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 8px 10px calc(8px + env(safe-area-inset-bottom, 0px));
  background: transparent;
  position: relative;
  z-index: 5;
}
.snd {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: #00a884;
  color: #ffffff;
  display: grid;
  place-items: center;
  flex: none;
  box-shadow: 0 2px 4px rgba(11,20,26,.25);
  transition: transform .12s ease, background-color .15s ease;
  touch-action: manipulation;
}
.snd:active { transform: scale(.92); }
.snd.lime { background: #00a884; }
.pl {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #54656f;
  flex: none;
  transition: transform .12s ease;
  touch-action: manipulation;
}
.pl:active { transform: scale(.92); }'''

if comp_target in text:
    text = text.replace(comp_target, comp_replacement)
    print('Updated .comp to WhatsApp style!')

with open('styles.css', 'w', encoding='utf-8') as f:
    f.write(text)

print('Updated .msgs to authentic WhatsApp doodle background!')
