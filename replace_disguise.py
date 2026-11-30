path = r'c:\Users\jomet\Documents\projects\Jchatt\jchatt_web_v2\index.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

target = "  } else if (act === 'exit-disguise') {\n    STATE.activeDisguise = null;\n    render();\n  } else if (act === 'calc-key') {\n    const k = btn.dataset.k;\n    if (k === 'AC') {\n      STATE.calcVal = '0';\n    } else if (k === '=') {\n      // Secret unlock codes: 314159 or 7777\n      if (STATE.calcVal === '314159' || STATE.calcVal === '7777') {\n        STATE.activeDisguise = null;\n        toast('Calculator Disguise Deactivated');\n        render();\n        return;\n      }"

replacement = "  } else if (act === 'exit-disguise') {\n    STATE.activeDisguise = null;\n    STATE.activeTab = 'chats';\n    render();\n  } else if (act === 'calc-key') {\n    const k = btn.dataset.k;\n    if (k === 'AC') {\n      STATE.calcVal = '0';\n    } else if (k === '=') {\n      // Secret unlock codes: 314159 or 7777\n      if (STATE.calcVal === '314159' || STATE.calcVal === '7777') {\n        STATE.activeDisguise = null;\n        STATE.activeTab = 'chats';\n        toast('Calculator Disguise Deactivated');\n        render();\n        return;\n      }"

# Try both CRLF and LF
if target in text:
    text = text.replace(target, replacement)
    print("Replaced with LF target")
elif target.replace('\n', '\r\n') in text:
    text = text.replace(target.replace('\n', '\r\n'), replacement.replace('\n', '\r\n'))
    print("Replaced with CRLF target")
else:
    print("Target not found directly, performing flexible replace")
    sub1 = "STATE.activeDisguise = null;\n    render();"
    sub1_crlf = "STATE.activeDisguise = null;\r\n    render();"
    if "act === 'exit-disguise'" in text:
        text = text.replace("} else if (act === 'exit-disguise') {\n    STATE.activeDisguise = null;\n    render();", "} else if (act === 'exit-disguise') {\n    STATE.activeDisguise = null;\n    STATE.activeTab = 'chats';\n    render();")
        text = text.replace("} else if (act === 'exit-disguise') {\r\n    STATE.activeDisguise = null;\r\n    render();", "} else if (act === 'exit-disguise') {\r\n    STATE.activeDisguise = null;\r\n    STATE.activeTab = 'chats';\r\n    render();")
        text = text.replace("STATE.activeDisguise = null;\n        toast('Calculator Disguise Deactivated');", "STATE.activeDisguise = null;\n        STATE.activeTab = 'chats';\n        toast('Calculator Disguise Deactivated');")
        text = text.replace("STATE.activeDisguise = null;\r\n        toast('Calculator Disguise Deactivated');", "STATE.activeDisguise = null;\r\n        STATE.activeTab = 'chats';\r\n        toast('Calculator Disguise Deactivated');")
        print("Flexible replacement executed")

with open(path, 'w', encoding='utf-8') as f:
    f.write(text)
print("File updated successfully")
