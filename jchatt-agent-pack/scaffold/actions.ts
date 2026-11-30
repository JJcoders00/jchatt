export type ActionId =
  "open"
  | "filt"
  | "send"
  | "msel"
  | "cancelreply"
  | "react"
  | "mreply"
  | "mfwd"
  | "mstar"
  | "mcopy"
  | "mdel"
  | "fwdto"
  | "startchat"
  | "addcontact"
  | "gsel"
  | "gcreate"
  | "mute"
  | "settimer"
  | "pinchat"
  | "archchat"
  | "lockchat"
  | "unarch"
  | "delchat"
  | "clrchat"
  | "blockchat"
  | "vote"
  | "payto"
  | "amt"
  | "paynow"
  | "reqmoney"
  | "callto"
  | "endcall"
  | "stcol"
  | "poststatus"
  | "viewst"
  | "dsel"
  | "theme3"
  | "ui3"
  | "tg"
  | "ck"
  | "key"
  | "calc"
  | "nsel"
  | "toast"
  | "resetdemo"
  | "wtab"
  | "wchat"
  | "wopen"
  | "wback"
  | "winfo"
  | "wmodal"
  | "wclose"
  | "wcall";

export const actions: Record<ActionId, { description: string; reads: string[]; writes: string[] }> = {
  "open": {
    "description": "Open a chat from the list. Clears its unread count, then navigates to /chat (or /chat-group for groups).",
    "reads": [
      "chats"
    ],
    "writes": [
      "cur",
      "chat.unread"
    ]
  },
  "filt": {
    "description": "Set the chat list filter: all, unread or groups.",
    "reads": [],
    "writes": [
      "filter"
    ]
  },
  "send": {
    "description": "Send the composer text to the current chat. Empty input on phone opens /voice-record. Schedules ticks (sent 450ms, delivered 1100ms) and a demo auto reply (typing at 1500ms, reply at 3200ms, ticks turn read).",
    "reads": [
      "cur",
      "chat"
    ],
    "writes": [
      "chat.msgs",
      "chat.ord",
      "replyTo"
    ]
  },
  "msel": {
    "description": "Select a message and open /msg-actions.",
    "reads": [
      "chat.msgs"
    ],
    "writes": [
      "sel"
    ]
  },
  "cancelreply": {
    "description": "Dismiss the reply bar.",
    "reads": [],
    "writes": [
      "replyTo"
    ]
  },
  "react": {
    "description": "Add an emoji reaction to the selected message and close sheets.",
    "reads": [
      "sel"
    ],
    "writes": [
      "msg.rx"
    ]
  },
  "mreply": {
    "description": "Reply to the selected message: shows a quote bar above the composer.",
    "reads": [
      "sel"
    ],
    "writes": [
      "replyTo"
    ]
  },
  "mfwd": {
    "description": "Open /forward-picker for the selected message.",
    "reads": [
      "sel"
    ],
    "writes": []
  },
  "mstar": {
    "description": "Toggle star on the selected message.",
    "reads": [
      "sel"
    ],
    "writes": [
      "msg.star"
    ]
  },
  "mcopy": {
    "description": "Copy the selected message text to the clipboard.",
    "reads": [
      "sel"
    ],
    "writes": []
  },
  "mdel": {
    "description": "Delete the selected message for me.",
    "reads": [
      "sel"
    ],
    "writes": [
      "chat.msgs"
    ]
  },
  "fwdto": {
    "description": "Forward the selected message into the tapped chat.",
    "reads": [
      "sel",
      "chats"
    ],
    "writes": [
      "target.msgs"
    ]
  },
  "startchat": {
    "description": "Open or create a direct chat with the tapped contact.",
    "reads": [
      "contacts",
      "chats"
    ],
    "writes": [
      "chats",
      "cur"
    ]
  },
  "addcontact": {
    "description": "Add a contact by private ID, create their chat, open it.",
    "reads": [],
    "writes": [
      "contacts",
      "chats",
      "cur"
    ]
  },
  "gsel": {
    "description": "Toggle a contact in the new-group selection.",
    "reads": [
      "grpSel"
    ],
    "writes": [
      "grpSel"
    ]
  },
  "gcreate": {
    "description": "Create a group chat from the selection and open /chat-group.",
    "reads": [
      "grpSel"
    ],
    "writes": [
      "chats",
      "cur"
    ]
  },
  "mute": {
    "description": "Mute the current chat for 8 hours, 1 week or always (tap again to unmute). Muted chats do not add unread.",
    "reads": [
      "cur"
    ],
    "writes": [
      "chat.muted"
    ]
  },
  "settimer": {
    "description": "Set the disappearing timer for the current chat (index into timers).",
    "reads": [
      "cur"
    ],
    "writes": [
      "chat.timer"
    ]
  },
  "pinchat": {
    "description": "Pin or unpin the current chat. Pinned chats form a Pinned section on top.",
    "reads": [
      "cur"
    ],
    "writes": [
      "chat.pinned"
    ]
  },
  "archchat": {
    "description": "Archive or unarchive the current chat and return to the list.",
    "reads": [
      "cur"
    ],
    "writes": [
      "chat.archived"
    ]
  },
  "lockchat": {
    "description": "Move the current chat into the Vault (or out).",
    "reads": [
      "cur"
    ],
    "writes": [
      "chat.locked"
    ]
  },
  "unarch": {
    "description": "Move an archived chat back to the list.",
    "reads": [],
    "writes": [
      "chat.archived"
    ]
  },
  "delchat": {
    "description": "Delete the current chat (also used by Leave group) and return to the list.",
    "reads": [
      "cur"
    ],
    "writes": [
      "chats"
    ]
  },
  "clrchat": {
    "description": "Clear messages of the current chat, keep the chat.",
    "reads": [
      "cur"
    ],
    "writes": [
      "chat.msgs"
    ]
  },
  "blockchat": {
    "description": "Block or unblock the current chat. Blocked chats get no replies.",
    "reads": [
      "cur"
    ],
    "writes": [
      "chat.blocked"
    ]
  },
  "vote": {
    "description": "Vote in the poll (tap again to remove the vote).",
    "reads": [
      "poll"
    ],
    "writes": [
      "poll"
    ]
  },
  "payto": {
    "description": "Choose the payment recipient.",
    "reads": [
      "contacts"
    ],
    "writes": [
      "to"
    ]
  },
  "amt": {
    "description": "Keypad entry for the amount (max 6 digits, backspace supported).",
    "reads": [
      "amt"
    ],
    "writes": [
      "amt"
    ]
  },
  "paynow": {
    "description": "Send money: validates amount and balance, updates balance and history, returns to /wallet.",
    "reads": [
      "wallet",
      "amt",
      "to"
    ],
    "writes": [
      "wallet.bal",
      "wallet.tx",
      "amt"
    ]
  },
  "reqmoney": {
    "description": "Send a money request (demo toast).",
    "reads": [
      "amt",
      "to"
    ],
    "writes": [
      "amt"
    ]
  },
  "callto": {
    "description": "Start a call with a chat. Records start time and opens /call-voice or /call-video.",
    "reads": [
      "chats"
    ],
    "writes": [
      "callWith",
      "callStart",
      "callType"
    ]
  },
  "endcall": {
    "description": "End the call, add it to the log with elapsed time, go back.",
    "reads": [
      "callStart"
    ],
    "writes": [
      "calls"
    ]
  },
  "stcol": {
    "description": "Pick the status background colour.",
    "reads": [],
    "writes": [
      "stcol"
    ]
  },
  "poststatus": {
    "description": "Post a text status (24h). Appears at the top of Updates.",
    "reads": [
      "stcol"
    ],
    "writes": [
      "status"
    ]
  },
  "viewst": {
    "description": "Open a status and mark it seen.",
    "reads": [
      "status"
    ],
    "writes": [
      "viewSt",
      "status.seen"
    ]
  },
  "dsel": {
    "description": "Choose the disguise icon and name.",
    "reads": [],
    "writes": [
      "dis.icon"
    ]
  },
  "theme3": {
    "description": "Choose the accent theme: dark (Friendly Hours), mint, blue.",
    "reads": [],
    "writes": [
      "theme"
    ]
  },
  "ui3": {
    "description": "Choose appearance mode: light, dark or system.",
    "reads": [],
    "writes": [
      "ui"
    ]
  },
  "tg": {
    "description": "Toggle a setting row. State is remembered per screen and row title.",
    "reads": [],
    "writes": [
      "tg"
    ]
  },
  "ck": {
    "description": "Toggle a checkbox or radio mark.",
    "reads": [],
    "writes": []
  },
  "key": {
    "description": "Vault PIN pad: four digits unlock the Vault.",
    "reads": [],
    "writes": []
  },
  "calc": {
    "description": "Fake calculator disguise: typing 314159 then = opens JChatt.",
    "reads": [],
    "writes": []
  },
  "nsel": {
    "description": "Choose which disguise app the notification preview imitates.",
    "reads": [],
    "writes": []
  },
  "toast": {
    "description": "Show a short confirmation message (demo for unbuilt flows).",
    "reads": [],
    "writes": []
  },
  "resetdemo": {
    "description": "Clear saved demo data and reload.",
    "reads": [],
    "writes": [
      "*"
    ]
  },
  "wtab": {
    "description": "Web: switch rail tab.",
    "reads": [],
    "writes": [
      "W.tab"
    ]
  },
  "wchat": {
    "description": "Web: open a chat in the conversation pane.",
    "reads": [
      "chats"
    ],
    "writes": [
      "W.chat",
      "chat.unread"
    ]
  },
  "wopen": {
    "description": "Web: open a chat from the New chat dialog.",
    "reads": [
      "chats"
    ],
    "writes": [
      "W.chat"
    ]
  },
  "wback": {
    "description": "Web mobile layout: back to the list.",
    "reads": [],
    "writes": [
      "W.open"
    ]
  },
  "winfo": {
    "description": "Web: show or hide the contact info panel.",
    "reads": [],
    "writes": [
      "W.infoOpen"
    ]
  },
  "wmodal": {
    "description": "Web: open a modal (new chat, command palette).",
    "reads": [],
    "writes": [
      "W.modal"
    ]
  },
  "wclose": {
    "description": "Web: close modal or end call.",
    "reads": [],
    "writes": [
      "W.modal"
    ]
  },
  "wcall": {
    "description": "Web: open the call overlay.",
    "reads": [],
    "writes": [
      "W.modal"
    ]
  }
};
