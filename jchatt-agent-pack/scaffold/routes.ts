export type RouteId =
  "splash"
  | "welcome-1"
  | "welcome-2"
  | "welcome-3"
  | "create-id"
  | "secure-device"
  | "chats"
  | "chats-empty"
  | "updates"
  | "calls"
  | "shield"
  | "settings"
  | "chat"
  | "attach-sheet"
  | "timer-sheet"
  | "chat-info"
  | "safety"
  | "new-chat"
  | "qr"
  | "search"
  | "status-view"
  | "call-voice"
  | "call-video"
  | "call-group"
  | "vault-lock"
  | "vault"
  | "masks"
  | "devices"
  | "duress-decoy"
  | "lockscreen"
  | "recovery-phrase"
  | "permissions"
  | "folders"
  | "channels"
  | "archive"
  | "starred"
  | "chat-group"
  | "group-info"
  | "group-new"
  | "chat-media"
  | "voice-record"
  | "photo-view"
  | "msg-actions"
  | "stickers"
  | "incoming-call"
  | "status-compose"
  | "profile-edit"
  | "invite"
  | "notifications"
  | "privacy-settings"
  | "blocked"
  | "storage"
  | "appearance"
  | "backup"
  | "app-lock"
  | "key-changed"
  | "offline"
  | "burn-account"
  | "disguise"
  | "disguise-icons"
  | "disguise-notify"
  | "disguise-shot"
  | "fake-calc"
  | "fake-notes"
  | "fake-weather"
  | "fake-clock"
  | "fake-fitness"
  | "decoy-setup"
  | "break-in"
  | "panic-setup"
  | "network"
  | "mesh"
  | "innovations"
  | "ai-assistant"
  | "wallet"
  | "games"
  | "communities"
  | "modes"
  | "insights"
  | "import"
  | "pro"
  | "accessibility"
  | "bots"
  | "tools"
  | "explore"
  | "explore-all"
  | "watch"
  | "d-family"
  | "d-business"
  | "d-wellness"
  | "d-learn"
  | "d-creative"
  | "d-world"
  | "d-future"
  | "d-romance"
  | "d-travel"
  | "d-health"
  | "d-clinical"
  | "d-fitness"
  | "d-food"
  | "d-pets"
  | "d-shopping"
  | "d-jobs"
  | "d-music"
  | "d-film"
  | "d-news"
  | "d-esports"
  | "d-legal"
  | "d-emergency"
  | "d-gig"
  | "d-expat"
  | "d-pride"
  | "d-womens"
  | "d-seniors"
  | "d-kids"
  | "d-access"
  | "d-responders"
  | "d-trades"
  | "d-farm"
  | "d-home"
  | "d-auto"
  | "d-faith"
  | "d-civic"
  | "d-hobbies"
  | "d-science"
  | "d-creator"
  | "skeleton-chats"
  | "skeleton-chat"
  | "skeleton-updates"
  | "skeleton-profile"
  | "skeleton-media"
  | "connecting"
  | "syncing"
  | "empty-search"
  | "empty-calls"
  | "empty-updates"
  | "empty-media"
  | "error-generic"
  | "error-send"
  | "no-camera"
  | "update-required"
  | "maintenance"
  | "success-verified"
  | "account-ready"
  | "tips-coach"
  | "reply-preview"
  | "forward-picker"
  | "pinned-messages"
  | "scheduled-messages"
  | "location-share"
  | "contact-share"
  | "poll-create"
  | "poll-view"
  | "doc-viewer"
  | "chat-search"
  | "message-info"
  | "camera"
  | "photo-edit"
  | "gallery-picker"
  | "call-ended"
  | "user-profile"
  | "my-qr"
  | "mute-sheet"
  | "delete-chat-sheet"
  | "clear-chat-sheet"
  | "block-confirm"
  | "leave-group-confirm"
  | "logout-confirm"
  | "report-flow"
  | "language-picker"
  | "channel-view"
  | "channel-create"
  | "community-detail"
  | "story-viewers"
  | "status-privacy"
  | "add-contact"
  | "help-center"
  | "contact-support"
  | "about"
  | "terms"
  | "changelog"
  | "feedback"
  | "transparency"
  | "data-export"
  | "session-expired"
  | "settings-more"
  | "disguise-more"
  | "privacy-advanced"
  | "send-money"
  | "request-money"
  | "send-money-done"
  | "split-bill"
  | "wallet-history"
  | "coins-store"
  | "ai-summary"
  | "ai-tone"
  | "ai-translate"
  | "scheduled-call"
  | "call-link-join"
  | "call-lobby"
  | "screen-share"
  | "sticker-store"
  | "sticker-creator"
  | "wallpaper-picker"
  | "avatar-creator"
  | "badges"
  | "leaderboard"
  | "streak-detail"
  | "year-wrapped"
  | "notif-center"
  | "dnd-schedule"
  | "ringtone-picker"
  | "2fa-setup"
  | "hardware-key"
  | "sessions"
  | "security-checkup"
  | "trusted-contacts"
  | "auto-download"
  | "storage-by-chat"
  | "caption-settings"
  | "voice-control-setup"
  | "font-size"
  | "quick-reply"
  | "widgets"
  | "keyboard-settings";

export interface RouteMeta { route: string; title: string; kind: 'screen'|'sheet'|'loading'|'empty'|'error'; group: number; tab?: RouteId; purpose: string; opens: RouteId[]; }

export const routes: Record<RouteId, RouteMeta> = {
  "splash": { route: "/splash", title: "", kind: "screen", group: 0, purpose: "Brand moment while keys load.", opens: [] },
  "welcome-1": { route: "/welcome-1", title: "", kind: "screen", group: 0, purpose: "Promise 1: end-to-end encryption.", opens: ["create-id", "welcome-2"] },
  "welcome-2": { route: "/welcome-2", title: "", kind: "screen", group: 0, purpose: "Promise 2: vanishing and burn-after-reading messages.", opens: ["create-id", "welcome-3"] },
  "welcome-3": { route: "/welcome-3", title: "", kind: "screen", group: 0, purpose: "Promise 3: no phone number, masks.", opens: ["create-id"] },
  "create-id": { route: "/create-id", title: "Create your private ID", kind: "screen", group: 0, purpose: "Create a private ID and first mask. No phone or email.", opens: ["secure-device"] },
  "secure-device": { route: "/secure-device", title: "Lock it down", kind: "screen", group: 0, purpose: "Set app lock, real PIN and the Duress PIN.", opens: ["recovery-phrase"] },
  "chats": { route: "/chats", title: "jchatt", kind: "screen", group: 1, tab: "chats", purpose: "Home, live: sorted by recency and pins, real unread badges, working filters. Send a message and watch it move up.", opens: ["search", "qr", "new-chat"] },
  "chats-empty": { route: "/chats-empty", title: "jchatt", kind: "screen", group: 5, tab: "chats-empty", purpose: "Empty state for a fresh install.", opens: ["search", "new-chat"] },
  "updates": { route: "/updates", title: "Updates", kind: "screen", group: 1, tab: "updates", purpose: "Statuses are real: post one and it appears at the top.", opens: ["status-compose"] },
  "calls": { route: "/calls", title: "Calls", kind: "screen", group: 1, tab: "calls", purpose: "Call log is real: end a call and it appears here.", opens: ["search"] },
  "shield": { route: "/shield", title: "Shield", kind: "screen", group: 1, tab: "shield", purpose: "Shield. One score, one suggestion, four shortcuts. Fits one screen.", opens: ["privacy-settings", "masks", "vault-lock", "disguise", "devices"] },
  "settings": { route: "/settings", title: "You", kind: "screen", group: 5, tab: "settings", purpose: "You tab. Six big tiles instead of twenty rows. Nothing to scroll.", opens: ["profile-edit", "privacy-settings", "disguise", "notifications", "storage", "appearance", "help-center", "settings-more"] },
  "chat": { route: "/chat", title: "Aria Menon", kind: "screen", group: 2, purpose: "Live conversation. Send, get a reply, tick states, vanish timer, reply, star, forward, delete.", opens: ["chat-info", "photo-view", "attach-sheet", "stickers", "camera"] },
  "attach-sheet": { route: "/attach-sheet", title: "Aria Menon", kind: "sheet", group: 2, purpose: "Attachment picker. Location is approximate by default.", opens: ["chat-info", "call-video", "call-voice", "msg-actions", "photo-view", "attach-sheet", "stickers", "camera"] },
  "timer-sheet": { route: "/timer-sheet", title: "Aria Menon", kind: "sheet", group: 2, purpose: "Pick 10 seconds and your next message really disappears.", opens: ["chat-info", "photo-view", "attach-sheet", "stickers", "camera"] },
  "chat-info": { route: "/chat-info", title: "Contact", kind: "screen", group: 2, purpose: "Contact page with working Pin, Archive, Lock, Block and Delete.", opens: ["chat-search", "mute-sheet", "chat-media", "timer-sheet", "safety", "block-confirm", "delete-chat-sheet"] },
  "safety": { route: "/safety", title: "Safety number", kind: "screen", group: 2, purpose: "Verify encryption by scanning or comparing a safety number.", opens: [] },
  "new-chat": { route: "/new-chat", title: "New chat", kind: "screen", group: 2, purpose: "New chat: pick a contact and the chat opens (or is created).", opens: ["group-new", "add-contact"] },
  "qr": { route: "/qr", title: "Scan code", kind: "screen", group: 2, purpose: "Camera scanner with \u201cMy code\u201d tab for in-person pairing.", opens: [] },
  "search": { route: "/search", title: "", kind: "screen", group: 2, purpose: "Live search over chats and messages, on this device only. Type to filter.", opens: [] },
  "status-view": { route: "/status-view", title: "Aria Menon", kind: "screen", group: 3, purpose: "Full-screen story with private reply.", opens: [] },
  "call-voice": { route: "/call-voice", title: "", kind: "screen", group: 3, purpose: "Encrypted voice call. IP hidden through a relay.", opens: [] },
  "call-video": { route: "/call-video", title: "", kind: "screen", group: 3, purpose: "Encrypted video call with self view and background blur.", opens: [] },
  "call-group": { route: "/call-group", title: "Peak Seekers", kind: "screen", group: 3, purpose: "Group call grid with speaking highlight.", opens: [] },
  "vault-lock": { route: "/vault-lock", title: "", kind: "screen", group: 4, purpose: "PIN gate for Vault. Any 4 digits open it in the demo.", opens: [] },
  "vault": { route: "/vault", title: "Vault", kind: "screen", group: 4, purpose: "Locked chats. Hidden from the main list; auto-locks.", opens: ["chats"] },
  "masks": { route: "/masks", title: "Masks", kind: "screen", group: 4, purpose: "Masks: a separate identity per chat. Core differentiator.", opens: [] },
  "devices": { route: "/devices", title: "Linked devices", kind: "screen", group: 4, purpose: "Linked devices and QR pairing.", opens: [] },
  "duress-decoy": { route: "/duress-decoy", title: "Messages", kind: "screen", group: 4, purpose: "What the Duress PIN opens: a harmless decoy chat list. Real chats stay hidden.", opens: [] },
  "lockscreen": { route: "/lockscreen", title: "", kind: "screen", group: 5, purpose: "Panic or auto-lock screen.", opens: ["chats"] },
  "recovery-phrase": { route: "/recovery-phrase", title: "Recovery phrase", kind: "screen", group: 0, purpose: "Show the 12-word recovery phrase. With no phone number it is the only way to restore an account.", opens: ["permissions"] },
  "permissions": { route: "/permissions", title: "", kind: "screen", group: 0, purpose: "Ask for camera, mic and notifications with plain reasons. Each is optional.", opens: ["chats"] },
  "folders": { route: "/folders", title: "Folders", kind: "screen", group: 1, purpose: "Organise chats into folders (Telegram-style).", opens: [] },
  "channels": { route: "/channels", title: "Channels", kind: "screen", group: 1, purpose: "Broadcast channels. Followers are anonymous to the owner.", opens: [] },
  "archive": { route: "/archive", title: "Archived", kind: "screen", group: 1, purpose: "Archived chats stay quiet and out of the list.", opens: [] },
  "starred": { route: "/starred", title: "Starred messages", kind: "screen", group: 1, purpose: "Starred messages, stored only on this device.", opens: ["chat"] },
  "chat-group": { route: "/chat-group", title: "Aria Menon", kind: "screen", group: 2, purpose: "Group conversation with sender names and masks.", opens: ["chat-info", "photo-view", "attach-sheet", "stickers", "camera"] },
  "group-info": { route: "/group-info", title: "Group info", kind: "screen", group: 2, purpose: "Group profile, quick actions, members and admin tools.", opens: ["call-voice", "call-group", "search", "timer-sheet"] },
  "group-new": { route: "/group-new", title: "New group", kind: "screen", group: 2, purpose: "Pick members, tap the check: the group exists.", opens: [] },
  "chat-media": { route: "/chat-media", title: "Media, links, files", kind: "screen", group: 2, purpose: "Shared media, files and links for one chat.", opens: [] },
  "voice-record": { route: "/voice-record", title: "Aria Menon", kind: "sheet", group: 2, purpose: "Recording a voice note. Encrypted before it leaves the device.", opens: ["chat-info", "call-video", "call-voice", "msg-actions", "photo-view", "attach-sheet", "stickers", "camera"] },
  "photo-view": { route: "/photo-view", title: "View once", kind: "screen", group: 2, purpose: "View-once photo. Closes itself; screenshots blocked.", opens: [] },
  "msg-actions": { route: "/msg-actions", title: "Aria Menon", kind: "sheet", group: 2, purpose: "Long-press menu. Reactions and actions really change the message.", opens: ["chat-info", "photo-view", "attach-sheet", "stickers", "camera"] },
  "stickers": { route: "/stickers", title: "Aria Menon", kind: "sheet", group: 2, purpose: "Emoji and sticker tray.", opens: ["chat-info", "call-video", "call-voice", "msg-actions", "photo-view", "attach-sheet", "stickers", "camera"] },
  "incoming-call": { route: "/incoming-call", title: "", kind: "screen", group: 3, purpose: "Full-screen incoming encrypted call.", opens: ["call-video"] },
  "status-compose": { route: "/status-compose", title: "", kind: "screen", group: 3, purpose: "Type, pick a colour, post. It shows up in Updates.", opens: [] },
  "profile-edit": { route: "/profile-edit", title: "Profile", kind: "screen", group: 5, purpose: "Edit display name, bio and private ID.", opens: [] },
  "invite": { route: "/invite", title: "Invite friends", kind: "screen", group: 5, purpose: "Invite friends with a one-time link. Growth without contact upload.", opens: [] },
  "notifications": { route: "/notifications", title: "Notifications", kind: "screen", group: 6, purpose: "Notification privacy controls.", opens: [] },
  "privacy-settings": { route: "/privacy-settings", title: "Privacy", kind: "screen", group: 6, purpose: "Privacy basics in six rows. Everything else is one tap deeper.", opens: ["privacy-advanced"] },
  "blocked": { route: "/blocked", title: "Blocked", kind: "screen", group: 6, purpose: "Blocked contacts. They are never told.", opens: [] },
  "storage": { route: "/storage", title: "Storage", kind: "screen", group: 6, purpose: "Storage use and auto-delete.", opens: [] },
  "appearance": { route: "/appearance", title: "Appearance", kind: "screen", group: 6, purpose: "Pick a theme and the whole phone recolours.", opens: [] },
  "backup": { route: "/backup", title: "Backup", kind: "screen", group: 6, purpose: "Encrypted backup. Recovery phrase decrypts it.", opens: [] },
  "app-lock": { route: "/app-lock", title: "App lock", kind: "screen", group: 6, purpose: "Auto-lock, panic gesture, wipe rule and disguised app icon.", opens: ["duress-decoy"] },
  "key-changed": { route: "/key-changed", title: "Safety number changed", kind: "error", group: 7, purpose: "Warning when a contact\u2019s encryption key changes.", opens: ["safety", "chat"] },
  "offline": { route: "/offline", title: "", kind: "error", group: 7, purpose: "Offline state. Messages queue sealed on the device.", opens: [] },
  "burn-account": { route: "/burn-account", title: "Burn account", kind: "screen", group: 7, purpose: "Danger zone: erase everything everywhere.", opens: [] },
  "disguise": { route: "/disguise", title: "Disguise", kind: "screen", group: 8, purpose: "Disguise. One decision per row; advanced options are one tap away.", opens: ["disguise-icons", "disguise-notify", "disguise-shot", "disguise-more"] },
  "disguise-icons": { route: "/disguise-icons", title: "App icon", kind: "screen", group: 8, purpose: "Tap an icon: the preview and the Disguise page change and stay saved.", opens: [] },
  "disguise-notify": { route: "/disguise-notify", title: "", kind: "screen", group: 8, purpose: "Notification lab: incoming messages look like the active disguise app. Real text only after unlock.", opens: [] },
  "disguise-shot": { route: "/disguise-shot", title: "Screenshots", kind: "screen", group: 8, purpose: "Screenshot redirection: captures, recordings, casting and ADB show the fake app instead of chat.", opens: [] },
  "fake-calc": { route: "/fake-calc", title: "", kind: "screen", group: 8, purpose: "Fake front: a working calculator. Type 314159 then = to open JChatt.", opens: [] },
  "fake-notes": { route: "/fake-notes", title: "", kind: "screen", group: 8, purpose: "Fake front: a notes app. A secret gesture opens JChatt.", opens: [] },
  "fake-weather": { route: "/fake-weather", title: "", kind: "screen", group: 8, purpose: "Fake front: a weather app. Secret code opens JChatt.", opens: [] },
  "fake-clock": { route: "/fake-clock", title: "", kind: "screen", group: 8, purpose: "Fake front: a clock app. Secret tap pattern opens JChatt.", opens: [] },
  "fake-fitness": { route: "/fake-fitness", title: "", kind: "screen", group: 8, purpose: "Fake front: a step counter. Long-press the ring to open JChatt.", opens: [] },
  "decoy-setup": { route: "/decoy-setup", title: "Decoy PINs", kind: "screen", group: 9, purpose: "Three PINs: A opens the real account, B opens a decoy account, C wipes.", opens: ["duress-decoy"] },
  "break-in": { route: "/break-in", title: "Break-in log", kind: "screen", group: 9, purpose: "Break-in camera: photo, location and IP of anyone who enters a wrong PIN.", opens: [] },
  "panic-setup": { route: "/panic-setup", title: "Panic and safety", kind: "screen", group: 9, purpose: "Panic triggers, SOS, dead man switch, travel and protest modes.", opens: [] },
  "network": { route: "/network", title: "Network", kind: "screen", group: 9, purpose: "Network privacy: Tor, VPN, multi-hop, domain fronting, DNS over HTTPS.", opens: ["mesh"] },
  "mesh": { route: "/mesh", title: "Mesh", kind: "screen", group: 9, purpose: "Offline mesh messaging over Bluetooth, Wi-Fi Direct and LoRa.", opens: ["chat"] },
  "innovations": { route: "/innovations", title: "Magic messages", kind: "screen", group: 10, purpose: "Magic messages that only JChatt has.", opens: [] },
  "ai-assistant": { route: "/ai-assistant", title: "Aria Menon", kind: "sheet", group: 10, purpose: "JJ AI inside any chat: summarise, suggest, translate. On-device by default.", opens: ["chat-info", "call-video", "call-voice", "msg-actions", "photo-view", "attach-sheet", "stickers", "camera"] },
  "wallet": { route: "/wallet", title: "Wallet", kind: "screen", group: 10, purpose: "Wallet with a real balance and history. Send money to change them.", opens: ["send-money", "request-money", "split-bill", "qr"] },
  "games": { route: "/games", title: "Play", kind: "screen", group: 10, purpose: "In-chat games and watch-together.", opens: [] },
  "communities": { route: "/communities", title: "Communities", kind: "screen", group: 10, purpose: "Communities: many groups and channels under one roof, with discovery.", opens: ["chat-group"] },
  "modes": { route: "/modes", title: "Modes", kind: "screen", group: 10, purpose: "Context modes: Focus, Driving, Sleep, Travel, Protest and custom.", opens: [] },
  "insights": { route: "/insights", title: "Your year", kind: "screen", group: 10, purpose: "Your JChatt in numbers: streaks, heat map, friendship score. Computed on-device.", opens: [] },
  "import": { route: "/import", title: "Import chats", kind: "screen", group: 10, purpose: "Import chats from other apps. Everything is encrypted locally.", opens: [] },
  "pro": { route: "/pro", title: "JChatt Pro", kind: "screen", group: 10, purpose: "JChatt Pro paywall. No ads on any plan.", opens: [] },
  "accessibility": { route: "/accessibility", title: "Accessibility", kind: "screen", group: 10, purpose: "Accessibility settings: reader, voice, contrast, colour-blind modes, motor and cognitive aids.", opens: [] },
  "bots": { route: "/bots", title: "Bots", kind: "screen", group: 10, purpose: "Bot marketplace, API and webhooks.", opens: [] },
  "tools": { route: "/tools", title: "Tools", kind: "screen", group: 10, purpose: "Built-in productivity tools.", opens: [] },
  "explore": { route: "/explore", title: "Mini-apps", kind: "screen", group: 10, purpose: "Mini-apps: eight popular tiles, everything else one tap away.", opens: ["d-family", "d-wellness", "d-learn", "d-fitness", "d-travel", "d-womens", "d-creator", "d-business", "explore-all"] },
  "explore-all": { route: "/explore-all", title: "All mini-apps", kind: "screen", group: 10, purpose: "All 36 mini-apps in one grid.", opens: ["d-family", "d-business", "d-wellness", "d-learn", "d-creative", "d-world", "d-future", "d-romance", "d-travel", "d-health", "d-clinical", "d-fitness", "d-food", "d-pets", "d-shopping", "d-jobs", "d-music", "d-film", "d-news", "d-esports", "d-legal", "d-emergency", "d-gig", "d-expat", "d-pride", "d-womens", "d-seniors", "d-kids", "d-access", "d-responders", "d-trades", "d-farm", "d-home", "d-auto", "d-faith", "d-civic", "d-hobbies", "d-science", "d-creator"] },
  "watch": { route: "/watch", title: "", kind: "screen", group: 10, purpose: "Smartwatch companion: chat list, quick reply, SOS.", opens: [] },
  "d-family": { route: "/d-family", title: "Family and safety", kind: "screen", group: 11, purpose: "Always know your people are safe. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-business": { route: "/d-business", title: "Business", kind: "screen", group: 11, purpose: "Run a shop from a chat. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-wellness": { route: "/d-wellness", title: "Wellness", kind: "screen", group: 11, purpose: "Gentle tools for your head. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-learn": { route: "/d-learn", title: "Education", kind: "screen", group: 11, purpose: "Study together. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-creative": { route: "/d-creative", title: "Creative tools", kind: "screen", group: 11, purpose: "Make things without leaving chat. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-world": { route: "/d-world", title: "Real world", kind: "screen", group: 11, purpose: "Chat with your surroundings. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-future": { route: "/d-future", title: "Experimental lab", kind: "screen", group: 11, purpose: "Early ideas you can try. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-romance": { route: "/d-romance", title: "Couples", kind: "screen", group: 11, purpose: "A private space for two. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-travel": { route: "/d-travel", title: "Travel", kind: "screen", group: 11, purpose: "Trips without the chaos. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-health": { route: "/d-health", title: "Health", kind: "screen", group: 11, purpose: "Your records, your keys. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-clinical": { route: "/d-clinical", title: "Healthcare providers", kind: "screen", group: 11, purpose: "Compliant messaging for clinics. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-fitness": { route: "/d-fitness", title: "Fitness and sports", kind: "screen", group: 11, purpose: "Move with your people. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-food": { route: "/d-food", title: "Food and dining", kind: "screen", group: 11, purpose: "Plan meals together. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-pets": { route: "/d-pets", title: "Pets", kind: "screen", group: 11, purpose: "For the furry family. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-shopping": { route: "/d-shopping", title: "Shopping", kind: "screen", group: 11, purpose: "Buy and sell with trust. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-jobs": { route: "/d-jobs", title: "Jobs and career", kind: "screen", group: 11, purpose: "Grow your career privately. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-music": { route: "/d-music", title: "Music and audio", kind: "screen", group: 11, purpose: "Share what you hear. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-film": { route: "/d-film", title: "Film and TV", kind: "screen", group: 11, purpose: "Watch together. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-news": { route: "/d-news", title: "News", kind: "screen", group: 11, purpose: "Informed, not tracked. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-esports": { route: "/d-esports", title: "Gaming and esports", kind: "screen", group: 11, purpose: "Squad up. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-legal": { route: "/d-legal", title: "Legal and justice", kind: "screen", group: 11, purpose: "Know your rights. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-emergency": { route: "/d-emergency", title: "Emergency and disaster", kind: "screen", group: 11, purpose: "When networks fail. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-gig": { route: "/d-gig", title: "Gig economy", kind: "screen", group: 11, purpose: "Tools for independent workers. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-expat": { route: "/d-expat", title: "Expats and refugees", kind: "screen", group: 11, purpose: "Settle in with support. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-pride": { route: "/d-pride", title: "Pride and community", kind: "screen", group: 11, purpose: "Safe spaces, always. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-womens": { route: "/d-womens", title: "Women\u2019s safety", kind: "screen", group: 11, purpose: "Get home safe. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-seniors": { route: "/d-seniors", title: "Seniors", kind: "screen", group: 11, purpose: "Simple and clear. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-kids": { route: "/d-kids", title: "Kids and teens", kind: "screen", group: 11, purpose: "Safe by default. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-access": { route: "/d-access", title: "Accessibility", kind: "screen", group: 11, purpose: "Built for everyone. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-responders": { route: "/d-responders", title: "First responders", kind: "screen", group: 11, purpose: "Tactical, offline-first. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-trades": { route: "/d-trades", title: "Trades and construction", kind: "screen", group: 11, purpose: "Job-site chat. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-farm": { route: "/d-farm", title: "Agriculture", kind: "screen", group: 11, purpose: "Fields to market. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-home": { route: "/d-home", title: "Real estate and home", kind: "screen", group: 11, purpose: "Move and maintain. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-auto": { route: "/d-auto", title: "Automotive", kind: "screen", group: 11, purpose: "Roads and rides. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-faith": { route: "/d-faith", title: "Faith and spirituality", kind: "screen", group: 11, purpose: "Together, your way. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-civic": { route: "/d-civic", title: "Civic and community", kind: "screen", group: 11, purpose: "Neighbours helping neighbours. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-hobbies": { route: "/d-hobbies", title: "Hobbies and crafts", kind: "screen", group: 11, purpose: "Find your people. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-science": { route: "/d-science", title: "Science and research", kind: "screen", group: 11, purpose: "Collaborate on discovery. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "d-creator": { route: "/d-creator", title: "Creator economy", kind: "screen", group: 11, purpose: "Make a living from your work. Mini-app template: hero, modules, community.", opens: ["communities"] },
  "skeleton-chats": { route: "/skeleton-chats", title: "jchatt", kind: "loading", group: 12, tab: "chats", purpose: "Chat list loading. Shimmer rows keep the layout stable. No spinner, no jump.", opens: [] },
  "skeleton-chat": { route: "/skeleton-chat", title: "", kind: "loading", group: 12, purpose: "Conversation loading. Header and bubbles shimmer, composer stays usable.", opens: ["attach-sheet", "stickers", "camera"] },
  "skeleton-updates": { route: "/skeleton-updates", title: "Updates", kind: "loading", group: 12, tab: "updates", purpose: "Updates loading.", opens: [] },
  "skeleton-profile": { route: "/skeleton-profile", title: "Contact", kind: "loading", group: 12, purpose: "Profile loading.", opens: [] },
  "skeleton-media": { route: "/skeleton-media", title: "Media, links, files", kind: "loading", group: 12, purpose: "Media grid loading.", opens: [] },
  "connecting": { route: "/connecting", title: "jchatt", kind: "loading", group: 12, tab: "chats", purpose: "Connecting banner. Chats stay readable; messages queue sealed.", opens: ["search", "qr", "chat", "chat-group", "new-chat"] },
  "syncing": { route: "/syncing", title: "", kind: "loading", group: 12, purpose: "Restoring or syncing chats. Honest progress, one clear tip.", opens: ["chats"] },
  "empty-search": { route: "/empty-search", title: "Search", kind: "empty", group: 12, purpose: "No search results.", opens: [] },
  "empty-calls": { route: "/empty-calls", title: "Calls", kind: "empty", group: 12, tab: "calls", purpose: "No calls yet. One action: start a call.", opens: ["new-chat"] },
  "empty-updates": { route: "/empty-updates", title: "Updates", kind: "empty", group: 12, tab: "updates", purpose: "No updates yet.", opens: ["status-compose"] },
  "empty-media": { route: "/empty-media", title: "Media, links, files", kind: "empty", group: 12, purpose: "No shared media.", opens: [] },
  "error-generic": { route: "/error-generic", title: "", kind: "error", group: 12, purpose: "Something went wrong. Plain words, one fix, one escape.", opens: ["chats", "contact-support"] },
  "error-send": { route: "/error-send", title: "Aria Menon", kind: "error", group: 12, purpose: "Message failed to send. Tap to retry. Nothing is lost.", opens: ["chat-info", "call-video", "call-voice", "msg-actions", "photo-view", "attach-sheet", "stickers", "camera"] },
  "no-camera": { route: "/no-camera", title: "Scan code", kind: "error", group: 12, purpose: "Permission off. Explain why, offer the exact fix.", opens: [] },
  "update-required": { route: "/update-required", title: "", kind: "error", group: 12, purpose: "Required update for security fixes.", opens: [] },
  "maintenance": { route: "/maintenance", title: "", kind: "error", group: 12, purpose: "Planned maintenance. Honest ETA.", opens: [] },
  "success-verified": { route: "/success-verified", title: "", kind: "screen", group: 12, purpose: "Positive confirmation after verifying a contact.", opens: ["chat"] },
  "account-ready": { route: "/account-ready", title: "", kind: "screen", group: 12, purpose: "End of onboarding: celebrate, then three short tips.", opens: ["tips-coach"] },
  "tips-coach": { route: "/tips-coach", title: "jchatt", kind: "sheet", group: 12, tab: "chats", purpose: "First-run coach mark on the chat list. One tip, one tap to dismiss.", opens: ["search", "qr", "chat", "chat-group", "new-chat", "chats"] },
  "reply-preview": { route: "/reply-preview", title: "Aria Menon", kind: "screen", group: 13, purpose: "Replying to a message: quoted bar above the composer.", opens: ["chat-info", "call-video", "call-voice", "msg-actions", "photo-view", "attach-sheet", "stickers", "camera"] },
  "forward-picker": { route: "/forward-picker", title: "Aria Menon", kind: "sheet", group: 13, purpose: "Forward: tap a chat and it is sent there.", opens: ["chat-info", "photo-view", "attach-sheet", "stickers", "camera"] },
  "pinned-messages": { route: "/pinned-messages", title: "Pinned", kind: "screen", group: 13, purpose: "Pinned messages in a chat.", opens: ["chat"] },
  "scheduled-messages": { route: "/scheduled-messages", title: "Scheduled", kind: "screen", group: 13, purpose: "Messages scheduled to send later.", opens: [] },
  "location-share": { route: "/location-share", title: "Share location", kind: "screen", group: 13, purpose: "Share a place. Approximate by default, live share is time-boxed.", opens: [] },
  "contact-share": { route: "/contact-share", title: "Share contact", kind: "screen", group: 13, purpose: "Share a contact card.", opens: [] },
  "poll-create": { route: "/poll-create", title: "New poll", kind: "screen", group: 13, purpose: "Create a poll in two fields.", opens: ["poll-view"] },
  "poll-view": { route: "/poll-view", title: "Aria Menon", kind: "screen", group: 13, purpose: "Tap an option to vote; bars and counts update.", opens: ["chat-info", "photo-view", "attach-sheet", "stickers", "camera"] },
  "doc-viewer": { route: "/doc-viewer", title: "Route.pdf", kind: "screen", group: 13, purpose: "Document viewer with save and share.", opens: [] },
  "chat-search": { route: "/chat-search", title: "", kind: "screen", group: 13, purpose: "Search inside one chat with result stepper.", opens: ["chat"] },
  "message-info": { route: "/message-info", title: "Aria Menon", kind: "sheet", group: 13, purpose: "Delivery details. Read time is hidden if receipts are off.", opens: ["chat-info", "call-video", "call-voice", "msg-actions", "photo-view", "attach-sheet", "stickers", "camera"] },
  "camera": { route: "/camera", title: "", kind: "screen", group: 13, purpose: "In-app camera with view-once toggle. No location is saved.", opens: ["photo-edit"] },
  "photo-edit": { route: "/photo-edit", title: "", kind: "screen", group: 13, purpose: "Edit before sending. Location data is stripped automatically.", opens: ["chat"] },
  "gallery-picker": { route: "/gallery-picker", title: "Gallery", kind: "screen", group: 13, purpose: "Pick photos. Only what you choose is shared.", opens: [] },
  "call-ended": { route: "/call-ended", title: "", kind: "screen", group: 13, purpose: "Call summary with the two likely next steps.", opens: ["call-voice", "chat"] },
  "user-profile": { route: "/user-profile", title: "Profile", kind: "screen", group: 14, purpose: "Public profile of a person. Three obvious actions first.", opens: ["chat", "call-voice", "call-video", "chat-media", "mute-sheet", "block-confirm"] },
  "my-qr": { route: "/my-qr", title: "My code", kind: "screen", group: 14, purpose: "My code: share your private ID without a phone number.", opens: [] },
  "mute-sheet": { route: "/mute-sheet", title: "Aria Menon", kind: "sheet", group: 14, purpose: "Mute really mutes: badge turns into a bell and new replies do not add unread.", opens: ["chat-info", "photo-view", "attach-sheet", "stickers", "camera"] },
  "delete-chat-sheet": { route: "/delete-chat-sheet", title: "Aria Menon", kind: "sheet", group: 14, purpose: "Delete a chat. Says exactly what is lost.", opens: ["chat-info", "photo-view", "attach-sheet", "stickers", "camera"] },
  "clear-chat-sheet": { route: "/clear-chat-sheet", title: "Aria Menon", kind: "sheet", group: 14, purpose: "Clear messages but keep the chat.", opens: ["chat-info", "photo-view", "attach-sheet", "stickers", "camera"] },
  "block-confirm": { route: "/block-confirm", title: "Aria Menon", kind: "sheet", group: 14, purpose: "Block confirmation. They are never told.", opens: ["chat-info", "photo-view", "attach-sheet", "stickers", "camera"] },
  "leave-group-confirm": { route: "/leave-group-confirm", title: "Aria Menon", kind: "sheet", group: 14, purpose: "Leave group confirmation.", opens: ["chat-info", "photo-view", "attach-sheet", "stickers", "camera"] },
  "logout-confirm": { route: "/logout-confirm", title: "jchatt", kind: "sheet", group: 14, purpose: "Log out of this device without erasing the account.", opens: ["search", "qr", "chat", "chat-group"] },
  "report-flow": { route: "/report-flow", title: "Report", kind: "screen", group: 14, purpose: "Report in one screen. Only the last 5 messages are shared.", opens: [] },
  "language-picker": { route: "/language-picker", title: "Language", kind: "screen", group: 14, purpose: "Language list. 100+ languages, right-to-left supported.", opens: [] },
  "channel-view": { route: "/channel-view", title: "Privacy Weekly", kind: "screen", group: 14, purpose: "A channel: one-way posts, anonymous followers.", opens: [] },
  "channel-create": { route: "/channel-create", title: "New channel", kind: "screen", group: 14, purpose: "Create a channel in one screen.", opens: ["channel-view"] },
  "community-detail": { route: "/community-detail", title: "JJ Coders", kind: "screen", group: 14, purpose: "Inside a community: announcements and groups.", opens: ["channel-view", "chat-group"] },
  "story-viewers": { route: "/story-viewers", title: "", kind: "sheet", group: 14, purpose: "Who viewed my status.", opens: [] },
  "status-privacy": { route: "/status-privacy", title: "Status privacy", kind: "screen", group: 14, purpose: "Who can see my status.", opens: [] },
  "add-contact": { route: "/add-contact", title: "Add contact", kind: "screen", group: 14, purpose: "Add by typing a private ID. A chat is created instantly.", opens: ["qr"] },
  "help-center": { route: "/help-center", title: "Help", kind: "screen", group: 15, purpose: "Help search and four obvious topics.", opens: ["contact-support"] },
  "contact-support": { route: "/contact-support", title: "Contact support", kind: "screen", group: 15, purpose: "Support form. We never ask for your messages.", opens: [] },
  "about": { route: "/about", title: "About", kind: "screen", group: 15, purpose: "About: version, open source, audits.", opens: ["transparency", "terms", "changelog", "feedback"] },
  "terms": { route: "/terms", title: "Terms of use", kind: "screen", group: 15, purpose: "Terms in plain language, with a short summary first.", opens: [] },
  "changelog": { route: "/changelog", title: "What\u2019s new", kind: "screen", group: 15, purpose: "What is new, newest first.", opens: [] },
  "feedback": { route: "/feedback", title: "Feedback", kind: "screen", group: 15, purpose: "One-tap rating plus an optional note.", opens: [] },
  "transparency": { route: "/transparency", title: "Transparency", kind: "screen", group: 15, purpose: "Warrant canary, audits and open-source proof.", opens: [] },
  "data-export": { route: "/data-export", title: "Export my data", kind: "screen", group: 15, purpose: "Export your data in standard formats.", opens: [] },
  "session-expired": { route: "/session-expired", title: "", kind: "error", group: 15, purpose: "Session expired. Sign in with biometrics or recovery phrase.", opens: ["chats", "recovery-phrase"] },
  "settings-more": { route: "/settings-more", title: "More settings", kind: "screen", group: 5, purpose: "The less-used settings, grouped. Shows 7, reveals the rest on request.", opens: ["masks", "devices", "backup", "app-lock", "network", "folders", "starred", "invite", "blocked", "accessibility", "explore", "pro", "burn-account"] },
  "disguise-more": { route: "/disguise-more", title: "More disguise options", kind: "screen", group: 8, purpose: "Advanced disguise options, one tap away from the main page.", opens: ["fake-calc"] },
  "privacy-advanced": { route: "/privacy-advanced", title: "More privacy controls", kind: "screen", group: 6, purpose: "Full privacy controls for power users. Collapsed by default.", opens: ["blocked", "status-privacy"] },
  "send-money": { route: "/send-money", title: "Send money", kind: "screen", group: 10, purpose: "Pick a person, type an amount, send. Balance and history update.", opens: [] },
  "request-money": { route: "/request-money", title: "Request money", kind: "screen", group: 10, purpose: "Request money from a contact.", opens: [] },
  "send-money-done": { route: "/send-money-done", title: "", kind: "screen", group: 10, purpose: "Payment sent confirmation.", opens: ["wallet"] },
  "split-bill": { route: "/split-bill", title: "Split a bill", kind: "screen", group: 10, purpose: "Split a bill and request each share.", opens: [] },
  "wallet-history": { route: "/wallet-history", title: "Wallet history", kind: "screen", group: 10, purpose: "Full transaction history.", opens: [] },
  "coins-store": { route: "/coins-store", title: "Coins", kind: "screen", group: 10, purpose: "Spend and earn JChatt coins.", opens: [] },
  "ai-summary": { route: "/ai-summary", title: "Summary", kind: "screen", group: 10, purpose: "AI summary of unread messages, on-device.", opens: [] },
  "ai-tone": { route: "/ai-tone", title: "Change tone", kind: "screen", group: 10, purpose: "Rewrite a draft in another tone.", opens: [] },
  "ai-translate": { route: "/ai-translate", title: "Translate", kind: "screen", group: 10, purpose: "Translate messages in place.", opens: [] },
  "scheduled-call": { route: "/scheduled-call", title: "Schedule a call", kind: "screen", group: 10, purpose: "Schedule a call with a reminder.", opens: [] },
  "call-link-join": { route: "/call-link-join", title: "Join with link", kind: "screen", group: 10, purpose: "Join a call from a one-time link.", opens: [] },
  "call-lobby": { route: "/call-lobby", title: "Waiting room", kind: "screen", group: 10, purpose: "Admit people into a call.", opens: [] },
  "screen-share": { route: "/screen-share", title: "Share screen", kind: "screen", group: 10, purpose: "Screen sharing with notification hiding.", opens: [] },
  "sticker-store": { route: "/sticker-store", title: "Sticker store", kind: "screen", group: 10, purpose: "Sticker packs.", opens: [] },
  "sticker-creator": { route: "/sticker-creator", title: "Make a sticker", kind: "screen", group: 10, purpose: "Turn a photo into a sticker.", opens: [] },
  "wallpaper-picker": { route: "/wallpaper-picker", title: "Wallpaper", kind: "screen", group: 10, purpose: "Choose a chat wallpaper.", opens: [] },
  "avatar-creator": { route: "/avatar-creator", title: "Avatar", kind: "screen", group: 10, purpose: "Create an avatar.", opens: [] },
  "badges": { route: "/badges", title: "Badges", kind: "screen", group: 10, purpose: "Achievement badges.", opens: [] },
  "leaderboard": { route: "/leaderboard", title: "Leaderboard", kind: "screen", group: 10, purpose: "Friends leaderboard.", opens: [] },
  "streak-detail": { route: "/streak-detail", title: "Streak", kind: "screen", group: 10, purpose: "Streak details.", opens: [] },
  "year-wrapped": { route: "/year-wrapped", title: "Your year", kind: "screen", group: 10, purpose: "Year in review.", opens: [] },
  "notif-center": { route: "/notif-center", title: "Notification history", kind: "screen", group: 6, purpose: "Notification history.", opens: [] },
  "dnd-schedule": { route: "/dnd-schedule", title: "Do not disturb", kind: "screen", group: 6, purpose: "Schedule quiet hours.", opens: [] },
  "ringtone-picker": { route: "/ringtone-picker", title: "Ringtone", kind: "screen", group: 6, purpose: "Pick a ringtone.", opens: [] },
  "2fa-setup": { route: "/2fa-setup", title: "Two-step login", kind: "screen", group: 6, purpose: "Two-step login setup.", opens: [] },
  "hardware-key": { route: "/hardware-key", title: "Security key", kind: "screen", group: 6, purpose: "Hardware key support.", opens: [] },
  "sessions": { route: "/sessions", title: "Active sessions", kind: "screen", group: 6, purpose: "Active sessions.", opens: [] },
  "security-checkup": { route: "/security-checkup", title: "Security checkup", kind: "screen", group: 6, purpose: "Guided security checkup.", opens: [] },
  "trusted-contacts": { route: "/trusted-contacts", title: "Trusted contacts", kind: "screen", group: 6, purpose: "Trusted contacts for recovery.", opens: [] },
  "auto-download": { route: "/auto-download", title: "Auto-download", kind: "screen", group: 6, purpose: "Media auto-download rules.", opens: [] },
  "storage-by-chat": { route: "/storage-by-chat", title: "Storage by chat", kind: "screen", group: 6, purpose: "Storage by chat.", opens: [] },
  "caption-settings": { route: "/caption-settings", title: "Captions", kind: "screen", group: 6, purpose: "Caption settings.", opens: [] },
  "voice-control-setup": { route: "/voice-control-setup", title: "Voice control", kind: "screen", group: 6, purpose: "Voice control setup.", opens: [] },
  "font-size": { route: "/font-size", title: "Text size", kind: "screen", group: 6, purpose: "Text size.", opens: [] },
  "quick-reply": { route: "/quick-reply", title: "Quick replies", kind: "screen", group: 6, purpose: "Quick replies.", opens: [] },
  "widgets": { route: "/widgets", title: "Widgets", kind: "screen", group: 6, purpose: "Home screen widgets.", opens: [] },
  "keyboard-settings": { route: "/keyboard-settings", title: "Keyboard", kind: "screen", group: 6, purpose: "Keyboard settings.", opens: [] },
};
