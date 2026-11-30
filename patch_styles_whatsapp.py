with open('styles.css', 'r', encoding='utf-8') as f:
    text = f.read()

# Fix broken selector
text = text.replace('.ui-dark /* .b.me .tk respects .tk and .tk.r */\n.ui-dark .sys', '/* .b.me .tk respects .tk and .tk.r */\n.ui-dark .sys')
text = text.replace('.ui-dark /* .b.me .tk respects .tk and .tk.r */', '/* .b.me .tk respects .tk and .tk.r */')

# Add authentic WhatsApp styling to .msgs
old_msgs = '''.msgs {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  background: var(--paper);
}'''

new_msgs = '''.msgs {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 10px 14px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background-color: #efeae2;
  background-image: url('./images/doodle_pattern.svg');
  background-repeat: repeat;
  background-size: 380px 380px;
  background-attachment: local;
  -webkit-overflow-scrolling: touch;
}
.ui-dark .msgs {
  background-color: #0b141a;
  background-image: url('./images/doodle_pattern_dark.svg');
  background-repeat: repeat;
  background-size: 380px 380px;
  background-attachment: local;
}'''

if old_msgs in text:
    text = text.replace(old_msgs, new_msgs)
    print('Updated .msgs style to WhatsApp doodle background!')
else:
    print('old_msgs not found exactly, will search for .msgs')

# Update bubble styles to WhatsApp
old_bubble = '''.b {
  background: var(--in); color: var(--text); padding: 9px 13px; border-radius: 18px;
  max-width: 80%; font-size: 13.5px; border-bottom-left-radius: 18px; overflow-wrap: anywhere;
}
.b.tail { border-bottom-left-radius: 6px; }
.b.me { background: var(--ink); color: #fff; border-bottom-right-radius: 18px; }
.b.me.tail { border-bottom-right-radius: 6px; border-bottom-left-radius: 18px; }'''

new_bubble = '''.b {
  background: #ffffff;
  color: #111b21;
  padding: 6px 9px 8px;
  border-radius: 8px;
  max-width: 82%;
  font-size: 14.5px;
  line-height: 19px;
  overflow-wrap: anywhere;
  word-break: break-word;
  box-shadow: 0 1px 0.5px rgba(11, 20, 26, .13);
  position: relative;
  transition: transform .12s cubic-bezier(.2,.8,.2,1);
}
.b.tail { border-top-left-radius: 0; }
.b.me {
  background: #d9fdd3;
  color: #111b21;
  margin-left: auto;
  box-shadow: 0 1px 0.5px rgba(11, 20, 26, .13);
}
.b.me.tail { border-top-right-radius: 0; border-top-left-radius: 8px; }
.ui-dark .b {
  background: #202c33;
  color: #e9edef;
  box-shadow: 0 1px 0.5px rgba(0, 0, 0, .25);
}
.ui-dark .b.me {
  background: #005c4b;
  color: #e9edef;
}'''

if old_bubble in text:
    text = text.replace(old_bubble, new_bubble)
    print('Updated bubble styles to WhatsApp luxury standard!')
else:
    print('old_bubble not found exactly')

with open('styles.css', 'w', encoding='utf-8') as f:
    f.write(text)

print('styles.css updated!')
