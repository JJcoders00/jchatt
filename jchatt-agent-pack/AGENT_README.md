# JChatt: agent handoff pack

You are building JChatt, a privacy-first messenger (phone app + web app), from this prototype. The prototype is the source of truth for look, feel and behaviour. Do not copy the prototype scaffolding (top tabs, side notes, demo data).

## 0. Files and how to use them
| file | what it is | when to read |
|---|---|---|
| `AGENT_README.md` (this file, also `#jchatt-agent-readme` in the HTML) | rules, architecture, actions, assets, milestones | first |
| `scaffold/tokens.ts`, `types.ts`, `routes.ts`, `actions.ts` | generated TypeScript for tokens, state, 225 routes, 53 actions | second, copy into the project |
| `scaffold/seed.json`, `acceptance.feature` | demo state, 19 acceptance scenarios | when building the store and tests |
| `SPEC.json` (also `#jchatt-spec`) | every screen as a UI tree with actions, plus tokens, components, flows | per screen |
| `index.html`, `app.html`, `web.html` | the working prototype (full, phone only, web only) | to see and click every behaviour |

### How to build one screen from SPEC.json
1. Find it in `screens[]` by route.
2. Render `ui[]` top to bottom. Map each node `type` to your component: Header, ListRow, Button, IconButton, Chip, ChipRow, Toggle, Check, TextField, MessageList, Composer, BottomSheet, BottomNav, FAB, EmptyState, Skeleton, Card, TileGrid, Banner, Text, Heading.
3. `action` on a node: `{go}` navigates to that route, `{back:true}` pops, `{act, value}` dispatches that action (see section 5).
4. Use `purpose` and `featureGroups` for intent and for feature numbers (#1-#1980).
5. Compare with the live prototype: open `index.html#app` and press the same controls.

## 1. Design rules
1. One screen, one job. One primary action per screen, in the accent colour.
2. No more than 8 choices per decision; the rest goes behind More or Advanced.
3. Skeletons, not spinners. Empty states: mascot, one sentence, one action.
4. Privacy-safe defaults on. Destructive actions last, red, say what is lost.
5. Optimistic UI: show first, seal second.
6. No generic AI look: no purple gradients, no glass blur cards, no stock illustrations, no emoji as icons, no lorem ipsum. Use the provided mascot, portraits and icons.
7. 44px minimum targets, labelled icons, 4.5:1 contrast, honour reduced motion.

## 2. Architecture
- State lives in one store (AppState). Screens are pure functions of state. Actions change state, then the UI redraws.
- Persistence: store is saved to local storage on every change (key jchatt-demo-v2). Reload restores everything. In the real app use the encrypted local database.
- Chat list sorts pinned first, then most recent activity. Unread badge clears when the chat opens. Muted chats show a bell and never add unread.
- Sending is optimistic: the bubble appears at once with a sending clock, then sent (450ms), delivered (1100ms), read when the reply arrives.
- Vanishing timer 10s deletes the sent message 10 seconds after sending. Other timers are stored and shown in the header subtitle.
- Navigation: tab roots reset the stack; other screens push; sheets are screens with a scrim that pop when dismissed; Back pops one level; screen transitions are push (slide from right), pop (from left), tab (fade).
- Loading uses skeletons, never spinners. Every empty state shows the mascot, one sentence and one action.
- Dark mode: light, dark or follow the system. Dark swaps surfaces and uses the dark outgoing bubble colour.
- Web layout is container driven: 4 columns with info panel, 3 columns, 1 column under 760px with a bottom bar. Info panel opens on demand from the contact avatar.
- Privacy defaults are ON. Destructive actions are last in a list, red, and say what is lost.

### Navigation
- Tabs (5): Chats, Updates, Calls, Shield, You. Everything else is pushed or shown as a sheet.
- Sheets: attach-sheet, timer-sheet, voice-record, msg-actions, stickers, ai-assistant, tips-coach, forward-picker, message-info, mute-sheet, delete-chat-sheet, clear-chat-sheet, block-confirm, leave-group-confirm, logout-confirm, story-viewers.
- Key flows: firstLaunch: splash → welcome-1 → welcome-2 → welcome-3 → create-id → secure-device → recovery-phrase → permissions → chats → account-ready → tips-coach; returningUser: splash → skeleton-chats → chats; sendMessage: chats → chat → msg-actions|attach-sheet|stickers|voice-record → chat; verifyContact: chat → chat-info → safety → success-verified; disguise: settings → disguise → disguise-icons → disguise-notify → disguise-shot → fake-calc; newChat: chats → new-chat → chat; panic: shield → shield-more → panic-setup → decoy-setup → duress-decoy

## 3. Tokens
Light surface and ink header by default; dark mode swaps surfaces. Full values in `scaffold/tokens.ts`.
```json
{
 "color": {
  "ink": "#0a2230",
  "ink2": "#123140",
  "lime": "#82d82f",
  "limeShadow": "#4f9a12",
  "orange": "#ff6a2b",
  "paper": "#f3f5f5",
  "text": "#10222b",
  "mute": "#7a8c94",
  "line": "#dfe6e8",
  "bubbleIncoming": "#e5eaea",
  "teal": "#2d9d86",
  "white": "#ffffff",
  "onlineDot": "#3fc26b"
 },
 "dark": {
  "paper": "#0f1c25",
  "surface": "#14242e",
  "text": "#e9f1f4",
  "mute": "#8fa2ad",
  "line": "#223641",
  "bubbleIncoming": "#1b2c37",
  "bubbleOutgoing": "#1f3d2b",
  "systemChip": "#1d3322"
 },
 "typography": {
  "family": "Sora, system-ui",
  "scalePx": {
   "display": 32,
   "title": 26,
   "heading": 18,
   "rowTitle": 15,
   "body": 14,
   "secondary": 13,
   "caption": 11,
   "micro": 10
  },
  "weights": {
   "regular": 400,
   "semibold": 600,
   "bold": 800
  },
  "headingTracking": "-0.02em"
 },
 "spacingPx": [
  4,
  8,
  12,
  16,
  24,
  32
 ],
 "radiusPx": {
  "sm": 12,
  "md": 18,
  "lg": 30,
  "pill": 999,
  "bubbleTail": 6
 },
 "motion": {
  "tapMs": 120,
  "tapScale": 0.96,
  "sheetMs": 260,
  "sheetEase": "cubic-bezier(.2,.8,.2,1)",
  "screenPushMs": 260,
  "screenTabMs": 180,
  "skeletonMs": 1300,
  "messagePopMs": 220,
  "reducedMotion": "disable all animation"
 },
 "targetPx": {
  "min": 44,
  "comfortable": 48,
  "fab": 56,
  "gap": 8
 }
}
```

## 4. State and data
`scaffold/types.ts` has the types; `scaffold/seed.json` has demo data. Chats are sorted pinned first, then by `order`.

## 5. Actions (what each control does)
| action | effect | reads | writes |
|---|---|---|---|
| `open` | Open a chat from the list. Clears its unread count, then navigates to /chat (or /chat-group for groups). | chats | cur, chat.unread |
| `filt` | Set the chat list filter: all, unread or groups. | - | filter |
| `send` | Send the composer text to the current chat. Empty input on phone opens /voice-record. Schedules ticks (sent 450ms, delivered 1100ms) and a demo auto reply (typing at 1500ms, reply at 3200ms, ticks turn read). | cur, chat | chat.msgs, chat.ord, replyTo |
| `msel` | Select a message and open /msg-actions. | chat.msgs | sel |
| `cancelreply` | Dismiss the reply bar. | - | replyTo |
| `react` | Add an emoji reaction to the selected message and close sheets. | sel | msg.rx |
| `mreply` | Reply to the selected message: shows a quote bar above the composer. | sel | replyTo |
| `mfwd` | Open /forward-picker for the selected message. | sel | - |
| `mstar` | Toggle star on the selected message. | sel | msg.star |
| `mcopy` | Copy the selected message text to the clipboard. | sel | - |
| `mdel` | Delete the selected message for me. | sel | chat.msgs |
| `fwdto` | Forward the selected message into the tapped chat. | sel, chats | target.msgs |
| `startchat` | Open or create a direct chat with the tapped contact. | contacts, chats | chats, cur |
| `addcontact` | Add a contact by private ID, create their chat, open it. | - | contacts, chats, cur |
| `gsel` | Toggle a contact in the new-group selection. | grpSel | grpSel |
| `gcreate` | Create a group chat from the selection and open /chat-group. | grpSel | chats, cur |
| `mute` | Mute the current chat for 8 hours, 1 week or always (tap again to unmute). Muted chats do not add unread. | cur | chat.muted |
| `settimer` | Set the disappearing timer for the current chat (index into timers). | cur | chat.timer |
| `pinchat` | Pin or unpin the current chat. Pinned chats form a Pinned section on top. | cur | chat.pinned |
| `archchat` | Archive or unarchive the current chat and return to the list. | cur | chat.archived |
| `lockchat` | Move the current chat into the Vault (or out). | cur | chat.locked |
| `unarch` | Move an archived chat back to the list. | - | chat.archived |
| `delchat` | Delete the current chat (also used by Leave group) and return to the list. | cur | chats |
| `clrchat` | Clear messages of the current chat, keep the chat. | cur | chat.msgs |
| `blockchat` | Block or unblock the current chat. Blocked chats get no replies. | cur | chat.blocked |
| `vote` | Vote in the poll (tap again to remove the vote). | poll | poll |
| `payto` | Choose the payment recipient. | contacts | to |
| `amt` | Keypad entry for the amount (max 6 digits, backspace supported). | amt | amt |
| `paynow` | Send money: validates amount and balance, updates balance and history, returns to /wallet. | wallet, amt, to | wallet.bal, wallet.tx, amt |
| `reqmoney` | Send a money request (demo toast). | amt, to | amt |
| `callto` | Start a call with a chat. Records start time and opens /call-voice or /call-video. | chats | callWith, callStart, callType |
| `endcall` | End the call, add it to the log with elapsed time, go back. | callStart | calls |
| `stcol` | Pick the status background colour. | - | stcol |
| `poststatus` | Post a text status (24h). Appears at the top of Updates. | stcol | status |
| `viewst` | Open a status and mark it seen. | status | viewSt, status.seen |
| `dsel` | Choose the disguise icon and name. | - | dis.icon |
| `theme3` | Choose the accent theme: dark (Friendly Hours), mint, blue. | - | theme |
| `ui3` | Choose appearance mode: light, dark or system. | - | ui |
| `tg` | Toggle a setting row. State is remembered per screen and row title. | - | tg |
| `ck` | Toggle a checkbox or radio mark. | - | - |
| `key` | Vault PIN pad: four digits unlock the Vault. | - | - |
| `calc` | Fake calculator disguise: typing 314159 then = opens JChatt. | - | - |
| `nsel` | Choose which disguise app the notification preview imitates. | - | - |
| `toast` | Show a short confirmation message (demo for unbuilt flows). | - | - |
| `resetdemo` | Clear saved demo data and reload. | - | * |
| `wtab` | Web: switch rail tab. | - | W.tab |
| `wchat` | Web: open a chat in the conversation pane. | chats | W.chat, chat.unread |
| `wopen` | Web: open a chat from the New chat dialog. | chats | W.chat |
| `wback` | Web mobile layout: back to the list. | - | W.open |
| `winfo` | Web: show or hide the contact info panel. | - | W.infoOpen |
| `wmodal` | Web: open a modal (new chat, command palette). | - | W.modal |
| `wclose` | Web: close modal or end call. | - | W.modal |
| `wcall` | Web: open the call overlay. | - | W.modal |

## 6. Acceptance scenarios
Run these against your build. They all pass in the prototype.
```gherkin
Feature: JChatt prototype behaviours (acceptance tests, all passing in the prototype)

  Scenario: Send a message and get ticks and a reply
    Given I am on /chat with Aria Menon
    When I type "hello" and tap send
    Then my bubble appears at once with a sending clock
    And it becomes sent, delivered, then read when the reply arrives
    And Aria Menon stays first in the chat list

  Scenario: New chat from a contact
    Given I am on /chats
    When I tap the pencil and pick "Dev Patel"
    Then /chat opens with "Dev Patel" in the header

  Scenario: Add a contact by private ID
    When I open Add by private ID, type "@zoe.k" and tap Add and chat
    Then a chat with "Zoe K" is created and opened

  Scenario: Create a group
    When I tap the pencil, New group, pick members and tap the check
    Then /chat-group opens for the new group

  Scenario: Search is live and on-device
    When I open /search and type "route"
    Then results include Aria Menon

  Scenario: Archive, mute, pin
    When I open Contact and toggle Archive
    Then the chat leaves the list and an Archived row appears
    When I mute a chat for 8 hours
    Then its unread badge becomes a bell and replies do not add unread
    When I pin a chat
    Then a Pinned section appears on top

  Scenario: Vanishing message
    Given the chat timer is 10 seconds
    When I send "vanish me"
    Then it disappears 10 seconds later

  Scenario: Message actions
    When I tap a message
    Then I can react, reply, forward, star, copy and delete it, and each changes the message

  Scenario: Poll
    When I tap an option on the poll
    Then its count increases and my vote shows a check

  Scenario: Wallet
    When I send 500 to a contact
    Then the balance drops by 500 and a history row is added

  Scenario: Call log
    When I start a call and end it
    Then a new entry appears in /calls

  Scenario: Status
    When I post a status
    Then it appears first in /updates

  Scenario: Disguise
    When I choose the Fitness icon
    Then /disguise shows Fitness and the choice is remembered

  Scenario: Fake calculator
    Given the app is disguised as a calculator
    When I type 314159 and press =
    Then JChatt opens

  Scenario: Appearance
    When I choose Dark mode
    Then every surface switches to the dark palette and the choice is remembered
    When I choose the Mint theme
    Then ink and accent colours change everywhere

  Scenario: Persistence
    When I toggle any setting and reload
    Then the setting keeps its value

  Scenario: Web parity
    When I send a message in the web app
    Then it appears in the phone app too

  Scenario: First launch flow
    When I start fresh
    Then I see splash, 3 intro slides, create ID, lock-down, recovery phrase, permissions, then chats

  Scenario: Returning user
    When I start with an existing account
    Then I see splash, skeleton chat list, then chats
```

## 7. Assets (you provide the real ones)
Fill the slots in the prototype's `ASSETS` object, or load the same files in your build. Until then vector placeholders show.
| asset | slot | format | used for |
|---|---|---|---|
| mascot | `ASSETS.mascot` | PNG or SVG, transparent, square 512px | splash, onboarding, empty states, streak card, web logo |
| moods | `ASSETS.moods.{sad,sleepy,wow,happy}` | same as mascot | error, offline and maintenance, update required, account ready |
| avatars | `ASSETS.avatars[]` | square portraits 256px+ | contacts, groups, statuses, mini-app community |
| onboarding | `ASSETS.onboarding[0..2]` | illustrations 300x240 ratio | 3 welcome slides |
| disguiseIcons | `ASSETS.icons[0..24]` | PNG 512px rounded-square | 25 disguise icons in this order: Calculator, Notes, Weather, Clock, Camera, Fitness, Music, Maps, Settings, Flashlight, Compass, Stocks, Podcasts, Voice Memos, Translate, Measure, Files, Calendar, Mail, Browser, Photos, Reminders, Health, Wallet, App Store |

## 8. Milestones
0. **M0 Foundations**: Tokens (light and dark), base components, navigation shell with transitions, store, seed data.
   - Done when: Component gallery renders in light, dark and 3 themes; all acceptance scenarios for navigation pass.
1. **M1 Core messaging**: Identity without phone number, recovery phrase, chat list, conversation, send and receive with ticks, offline queue, skeleton and empty states, Signal-protocol E2E.
   - Done when: Two devices exchange messages offline-first; failed sends retry; list paints under 400ms from cache.
2. **M2 Privacy core**: Masks, vanishing and view-once, safety numbers, app lock, Vault, screenshot shield, privacy settings, Shield tab.
   - Done when: Timers delete on both sides; key-change warning appears; defaults are privacy-safe.
3. **M3 Calls, status, groups**: 1:1 and group calls through relays, statuses, groups, channels, communities.
   - Done when: Calls hide IP; statuses expire at 24h; admin roles enforced.
4. **M4 Disguise and safety**: App icon and name disguise, disguised notifications and screenshots, fake fronts, decoy PINs, panic triggers, break-in camera, network privacy, mesh.
   - Done when: Fake calculator unlocks with the code; decoy account shows only fake data; panic switches in under 1s.
5. **M5 Web app**: QR linking, 3-column layout, palette and shortcuts, one-column responsive.
   - Done when: Layout follows container rules; shortcuts work; nothing persists after the tab closes.
6. **M6 Power and social**: Magic messages, JJ AI (on-device first), wallet, games, bots, import and export, insights.
   - Done when: Each feature behind a flag with a settings entry.
7. **M7 Mini-apps and monetisation**: 36 mini-apps from the template, Pro, coins.
   - Done when: Each mini-app is data driven from miniApps[].

## 9. Screen catalogue (225)

### 1 · Start: Getting in, in 30 seconds
| route | kind | purpose | opens |
|---|---|---|---|
| `/splash` | screen | Brand moment while keys load. |  |
| `/welcome-1` | screen | Promise 1: end-to-end encryption. | create-id, welcome-2 |
| `/welcome-2` | screen | Promise 2: vanishing and burn-after-reading messages. | create-id, welcome-3 |
| `/welcome-3` | screen | Promise 3: no phone number, masks. | create-id |
| `/create-id` | screen | Create a private ID and first mask. No phone or email. | secure-device |
| `/secure-device` | screen | Set app lock, real PIN and the Duress PIN. | recovery-phrase |
| `/recovery-phrase` | screen | Show the 12-word recovery phrase. With no phone number it is the only way to restore an account. | permissions |
| `/permissions` | screen | Ask for camera, mic and notifications with plain reasons. Each is optional. | chats |

### 2 · Main tabs: Chats, updates, calls, shield
| route | kind | purpose | opens |
|---|---|---|---|
| `/chats` | screen +tabs | Home, live: sorted by recency and pins, real unread badges, working filters. Send a message and watch it move up. | search, qr, new-chat |
| `/updates` | screen +tabs | Statuses are real: post one and it appears at the top. | status-compose |
| `/calls` | screen +tabs | Call log is real: end a call and it appears here. | search |
| `/shield` | screen +tabs | Shield. One score, one suggestion, four shortcuts. Fits one screen. | privacy-settings, masks, vault-lock, disguise, devices |
| `/folders` | screen | Organise chats into folders (Telegram-style). |  |
| `/channels` | screen | Broadcast channels. Followers are anonymous to the owner. |  |
| `/archive` | screen | Archived chats stay quiet and out of the list. |  |
| `/starred` | screen | Starred messages, stored only on this device. | chat |

### 3 · Conversation: Messages, info, sheets, search
| route | kind | purpose | opens |
|---|---|---|---|
| `/chat` | screen | Live conversation. Send, get a reply, tick states, vanish timer, reply, star, forward, delete. | chat-info, photo-view, attach-sheet, stickers, camera |
| `/attach-sheet` | sheet | Attachment picker. Location is approximate by default. | chat-info, call-video, call-voice, msg-actions, photo-view, attach-sheet |
| `/timer-sheet` | sheet | Pick 10 seconds and your next message really disappears. | chat-info, photo-view, attach-sheet, stickers, camera |
| `/chat-info` | screen | Contact page with working Pin, Archive, Lock, Block and Delete. | chat-search, mute-sheet, chat-media, timer-sheet, safety, block-confirm |
| `/safety` | screen | Verify encryption by scanning or comparing a safety number. |  |
| `/new-chat` | screen | New chat: pick a contact and the chat opens (or is created). | group-new, add-contact |
| `/qr` | screen | Camera scanner with “My code” tab for in-person pairing. |  |
| `/search` | screen | Live search over chats and messages, on this device only. Type to filter. |  |
| `/chat-group` | screen | Group conversation with sender names and masks. | chat-info, photo-view, attach-sheet, stickers, camera |
| `/group-info` | screen | Group profile, quick actions, members and admin tools. | call-voice, call-group, search, timer-sheet |
| `/group-new` | screen | Pick members, tap the check: the group exists. |  |
| `/chat-media` | screen | Shared media, files and links for one chat. |  |
| `/voice-record` | sheet | Recording a voice note. Encrypted before it leaves the device. | chat-info, call-video, call-voice, msg-actions, photo-view, attach-sheet |
| `/photo-view` | screen | View-once photo. Closes itself; screenshots blocked. |  |
| `/msg-actions` | sheet | Long-press menu. Reactions and actions really change the message. | chat-info, photo-view, attach-sheet, stickers, camera |
| `/stickers` | sheet | Emoji and sticker tray. | chat-info, call-video, call-voice, msg-actions, photo-view, attach-sheet |

### 4 · Calls and status: Voice, video, group, stories
| route | kind | purpose | opens |
|---|---|---|---|
| `/status-view` | screen | Full-screen story with private reply. |  |
| `/call-voice` | screen | Encrypted voice call. IP hidden through a relay. |  |
| `/call-video` | screen | Encrypted video call with self view and background blur. |  |
| `/call-group` | screen | Group call grid with speaking highlight. |  |
| `/incoming-call` | screen | Full-screen incoming encrypted call. | call-video |
| `/status-compose` | screen | Type, pick a colour, post. It shows up in Updates. |  |

### 5 · Privacy and security: Masks, vault, duress, devices
| route | kind | purpose | opens |
|---|---|---|---|
| `/vault-lock` | screen | PIN gate for Vault. Any 4 digits open it in the demo. |  |
| `/vault` | screen | Locked chats. Hidden from the main list; auto-locks. | chats |
| `/masks` | screen | Masks: a separate identity per chat. Core differentiator. |  |
| `/devices` | screen | Linked devices and QR pairing. |  |
| `/duress-decoy` | screen | What the Duress PIN opens: a harmless decoy chat list. Real chats stay hidden. |  |

### 6 · Account: Profile, settings home, empty states
| route | kind | purpose | opens |
|---|---|---|---|
| `/chats-empty` | screen +tabs | Empty state for a fresh install. | search, new-chat |
| `/settings` | screen +tabs | You tab. Six big tiles instead of twenty rows. Nothing to scroll. | profile-edit, privacy-settings, disguise, notifications, storage, appearance |
| `/lockscreen` | screen | Panic or auto-lock screen. | chats |
| `/profile-edit` | screen | Edit display name, bio and private ID. |  |
| `/invite` | screen | Invite friends with a one-time link. Growth without contact upload. |  |
| `/settings-more` | screen | The less-used settings, grouped. Shows 7, reveals the rest on request. | masks, devices, backup, app-lock, network, folders |

### 7 · Settings: Every preference screen
| route | kind | purpose | opens |
|---|---|---|---|
| `/notifications` | screen | Notification privacy controls. |  |
| `/privacy-settings` | screen | Privacy basics in six rows. Everything else is one tap deeper. | privacy-advanced |
| `/blocked` | screen | Blocked contacts. They are never told. |  |
| `/storage` | screen | Storage use and auto-delete. |  |
| `/appearance` | screen | Pick a theme and the whole phone recolours. |  |
| `/backup` | screen | Encrypted backup. Recovery phrase decrypts it. |  |
| `/app-lock` | screen | Auto-lock, panic gesture, wipe rule and disguised app icon. | duress-decoy |
| `/privacy-advanced` | screen | Full privacy controls for power users. Collapsed by default. | blocked, status-privacy |
| `/notif-center` | screen | Notification history. |  |
| `/dnd-schedule` | screen | Schedule quiet hours. |  |
| `/ringtone-picker` | screen | Pick a ringtone. |  |
| `/2fa-setup` | screen | Two-step login setup. |  |
| `/hardware-key` | screen | Hardware key support. |  |
| `/sessions` | screen | Active sessions. |  |
| `/security-checkup` | screen | Guided security checkup. |  |
| `/trusted-contacts` | screen | Trusted contacts for recovery. |  |
| `/auto-download` | screen | Media auto-download rules. |  |
| `/storage-by-chat` | screen | Storage by chat. |  |
| `/caption-settings` | screen | Caption settings. |  |
| `/voice-control-setup` | screen | Voice control setup. |  |
| `/font-size` | screen | Text size. |  |
| `/quick-reply` | screen | Quick replies. |  |
| `/widgets` | screen | Home screen widgets. |  |
| `/keyboard-settings` | screen | Keyboard settings. |  |

### 8 · Safety moments: Warnings, offline, danger zone
| route | kind | purpose | opens |
|---|---|---|---|
| `/key-changed` | error | Warning when a contact’s encryption key changes. | safety, chat |
| `/offline` | error | Offline state. Messages queue sealed on the device. |  |
| `/burn-account` | screen | Danger zone: erase everything everywhere. |  |

### 9 · Disguise and stealth: App icon, name, notifications, screenshots, fake fronts
| route | kind | purpose | opens |
|---|---|---|---|
| `/disguise` | screen | Disguise. One decision per row; advanced options are one tap away. | disguise-icons, disguise-notify, disguise-shot, disguise-more |
| `/disguise-icons` | screen | Tap an icon: the preview and the Disguise page change and stay saved. |  |
| `/disguise-notify` | screen | Notification lab: incoming messages look like the active disguise app. Real text only after unlock. |  |
| `/disguise-shot` | screen | Screenshot redirection: captures, recordings, casting and ADB show the fake app instead of chat. |  |
| `/fake-calc` | screen | Fake front: a working calculator. Type 314159 then = to open JChatt. |  |
| `/fake-notes` | screen | Fake front: a notes app. A secret gesture opens JChatt. |  |
| `/fake-weather` | screen | Fake front: a weather app. Secret code opens JChatt. |  |
| `/fake-clock` | screen | Fake front: a clock app. Secret tap pattern opens JChatt. |  |
| `/fake-fitness` | screen | Fake front: a step counter. Long-press the ring to open JChatt. |  |
| `/disguise-more` | screen | Advanced disguise options, one tap away from the main page. | fake-calc |

### 10 · Security systems: Decoy, panic, break-in camera, network, mesh
| route | kind | purpose | opens |
|---|---|---|---|
| `/decoy-setup` | screen | Three PINs: A opens the real account, B opens a decoy account, C wipes. | duress-decoy |
| `/break-in` | screen | Break-in camera: photo, location and IP of anyone who enters a wrong PIN. |  |
| `/panic-setup` | screen | Panic triggers, SOS, dead man switch, travel and protest modes. |  |
| `/network` | screen | Network privacy: Tor, VPN, multi-hop, domain fronting, DNS over HTTPS. | mesh |
| `/mesh` | screen | Offline mesh messaging over Bluetooth, Wi-Fi Direct and LoRa. | chat |

### 11 · Power and social: Magic messages, AI, wallet, games, communities, modes
| route | kind | purpose | opens |
|---|---|---|---|
| `/innovations` | screen | Magic messages that only JChatt has. |  |
| `/ai-assistant` | sheet | JJ AI inside any chat: summarise, suggest, translate. On-device by default. | chat-info, call-video, call-voice, msg-actions, photo-view, attach-sheet |
| `/wallet` | screen | Wallet with a real balance and history. Send money to change them. | send-money, request-money, split-bill, qr |
| `/games` | screen | In-chat games and watch-together. |  |
| `/communities` | screen | Communities: many groups and channels under one roof, with discovery. | chat-group |
| `/modes` | screen | Context modes: Focus, Driving, Sleep, Travel, Protest and custom. |  |
| `/insights` | screen | Your JChatt in numbers: streaks, heat map, friendship score. Computed on-device. |  |
| `/import` | screen | Import chats from other apps. Everything is encrypted locally. |  |
| `/pro` | screen | JChatt Pro paywall. No ads on any plan. |  |
| `/accessibility` | screen | Accessibility settings: reader, voice, contrast, colour-blind modes, motor and cognitive aids. |  |
| `/bots` | screen | Bot marketplace, API and webhooks. |  |
| `/tools` | screen | Built-in productivity tools. |  |
| `/explore` | screen | Mini-apps: eight popular tiles, everything else one tap away. | d-family, d-wellness, d-learn, d-fitness, d-travel, d-womens |
| `/explore-all` | screen | All 36 mini-apps in one grid. | d-family, d-business, d-wellness, d-learn, d-creative, d-world |
| `/watch` | screen | Smartwatch companion: chat list, quick reply, SOS. |  |
| `/send-money` | screen | Pick a person, type an amount, send. Balance and history update. |  |
| `/request-money` | screen | Request money from a contact. |  |
| `/send-money-done` | screen | Payment sent confirmation. | wallet |
| `/split-bill` | screen | Split a bill and request each share. |  |
| `/wallet-history` | screen | Full transaction history. |  |
| `/coins-store` | screen | Spend and earn JChatt coins. |  |
| `/ai-summary` | screen | AI summary of unread messages, on-device. |  |
| `/ai-tone` | screen | Rewrite a draft in another tone. |  |
| `/ai-translate` | screen | Translate messages in place. |  |
| `/scheduled-call` | screen | Schedule a call with a reminder. |  |
| `/call-link-join` | screen | Join a call from a one-time link. |  |
| `/call-lobby` | screen | Admit people into a call. |  |
| `/screen-share` | screen | Screen sharing with notification hiding. |  |
| `/sticker-store` | screen | Sticker packs. |  |
| `/sticker-creator` | screen | Turn a photo into a sticker. |  |
| `/wallpaper-picker` | screen | Choose a chat wallpaper. |  |
| `/avatar-creator` | screen | Create an avatar. |  |
| `/badges` | screen | Achievement badges. |  |
| `/leaderboard` | screen | Friends leaderboard. |  |
| `/streak-detail` | screen | Streak details. |  |
| `/year-wrapped` | screen | Year in review. |  |

### 12 · Mini-apps: One screen per life domain, 36 in total
| route | kind | purpose | opens |
|---|---|---|---|
| `/d-family` | screen | Always know your people are safe. Mini-app template: hero, modules, community. | communities |
| `/d-business` | screen | Run a shop from a chat. Mini-app template: hero, modules, community. | communities |
| `/d-wellness` | screen | Gentle tools for your head. Mini-app template: hero, modules, community. | communities |
| `/d-learn` | screen | Study together. Mini-app template: hero, modules, community. | communities |
| `/d-creative` | screen | Make things without leaving chat. Mini-app template: hero, modules, community. | communities |
| `/d-world` | screen | Chat with your surroundings. Mini-app template: hero, modules, community. | communities |
| `/d-future` | screen | Early ideas you can try. Mini-app template: hero, modules, community. | communities |
| `/d-romance` | screen | A private space for two. Mini-app template: hero, modules, community. | communities |
| `/d-travel` | screen | Trips without the chaos. Mini-app template: hero, modules, community. | communities |
| `/d-health` | screen | Your records, your keys. Mini-app template: hero, modules, community. | communities |
| `/d-clinical` | screen | Compliant messaging for clinics. Mini-app template: hero, modules, community. | communities |
| `/d-fitness` | screen | Move with your people. Mini-app template: hero, modules, community. | communities |
| `/d-food` | screen | Plan meals together. Mini-app template: hero, modules, community. | communities |
| `/d-pets` | screen | For the furry family. Mini-app template: hero, modules, community. | communities |
| `/d-shopping` | screen | Buy and sell with trust. Mini-app template: hero, modules, community. | communities |
| `/d-jobs` | screen | Grow your career privately. Mini-app template: hero, modules, community. | communities |
| `/d-music` | screen | Share what you hear. Mini-app template: hero, modules, community. | communities |
| `/d-film` | screen | Watch together. Mini-app template: hero, modules, community. | communities |
| `/d-news` | screen | Informed, not tracked. Mini-app template: hero, modules, community. | communities |
| `/d-esports` | screen | Squad up. Mini-app template: hero, modules, community. | communities |
| `/d-legal` | screen | Know your rights. Mini-app template: hero, modules, community. | communities |
| `/d-emergency` | screen | When networks fail. Mini-app template: hero, modules, community. | communities |
| `/d-gig` | screen | Tools for independent workers. Mini-app template: hero, modules, community. | communities |
| `/d-expat` | screen | Settle in with support. Mini-app template: hero, modules, community. | communities |
| `/d-pride` | screen | Safe spaces, always. Mini-app template: hero, modules, community. | communities |
| `/d-womens` | screen | Get home safe. Mini-app template: hero, modules, community. | communities |
| `/d-seniors` | screen | Simple and clear. Mini-app template: hero, modules, community. | communities |
| `/d-kids` | screen | Safe by default. Mini-app template: hero, modules, community. | communities |
| `/d-access` | screen | Built for everyone. Mini-app template: hero, modules, community. | communities |
| `/d-responders` | screen | Tactical, offline-first. Mini-app template: hero, modules, community. | communities |
| `/d-trades` | screen | Job-site chat. Mini-app template: hero, modules, community. | communities |
| `/d-farm` | screen | Fields to market. Mini-app template: hero, modules, community. | communities |
| `/d-home` | screen | Move and maintain. Mini-app template: hero, modules, community. | communities |
| `/d-auto` | screen | Roads and rides. Mini-app template: hero, modules, community. | communities |
| `/d-faith` | screen | Together, your way. Mini-app template: hero, modules, community. | communities |
| `/d-civic` | screen | Neighbours helping neighbours. Mini-app template: hero, modules, community. | communities |
| `/d-hobbies` | screen | Find your people. Mini-app template: hero, modules, community. | communities |
| `/d-science` | screen | Collaborate on discovery. Mini-app template: hero, modules, community. | communities |
| `/d-creator` | screen | Make a living from your work. Mini-app template: hero, modules, community. | communities |

### 13 · Loading and empty states: Skeletons, offline, errors, first-run help
| route | kind | purpose | opens |
|---|---|---|---|
| `/skeleton-chats` | loading +tabs | Chat list loading. Shimmer rows keep the layout stable. No spinner, no jump. |  |
| `/skeleton-chat` | loading | Conversation loading. Header and bubbles shimmer, composer stays usable. | attach-sheet, stickers, camera |
| `/skeleton-updates` | loading +tabs | Updates loading. |  |
| `/skeleton-profile` | loading | Profile loading. |  |
| `/skeleton-media` | loading | Media grid loading. |  |
| `/connecting` | loading +tabs | Connecting banner. Chats stay readable; messages queue sealed. | search, qr, chat, chat-group, new-chat |
| `/syncing` | loading | Restoring or syncing chats. Honest progress, one clear tip. | chats |
| `/empty-search` | empty | No search results. |  |
| `/empty-calls` | empty +tabs | No calls yet. One action: start a call. | new-chat |
| `/empty-updates` | empty +tabs | No updates yet. | status-compose |
| `/empty-media` | empty | No shared media. |  |
| `/error-generic` | error | Something went wrong. Plain words, one fix, one escape. | chats, contact-support |
| `/error-send` | error | Message failed to send. Tap to retry. Nothing is lost. | chat-info, call-video, call-voice, msg-actions, photo-view, attach-sheet |
| `/no-camera` | error | Permission off. Explain why, offer the exact fix. |  |
| `/update-required` | error | Required update for security fixes. |  |
| `/maintenance` | error | Planned maintenance. Honest ETA. |  |
| `/success-verified` | screen | Positive confirmation after verifying a contact. | chat |
| `/account-ready` | screen | End of onboarding: celebrate, then three short tips. | tips-coach |
| `/tips-coach` | sheet +tabs | First-run coach mark on the chat list. One tip, one tap to dismiss. | search, qr, chat, chat-group, new-chat, chats |

### 14 · Chat extras: Reply, forward, polls, location, camera, editing
| route | kind | purpose | opens |
|---|---|---|---|
| `/reply-preview` | screen | Replying to a message: quoted bar above the composer. | chat-info, call-video, call-voice, msg-actions, photo-view, attach-sheet |
| `/forward-picker` | sheet | Forward: tap a chat and it is sent there. | chat-info, photo-view, attach-sheet, stickers, camera |
| `/pinned-messages` | screen | Pinned messages in a chat. | chat |
| `/scheduled-messages` | screen | Messages scheduled to send later. |  |
| `/location-share` | screen | Share a place. Approximate by default, live share is time-boxed. |  |
| `/contact-share` | screen | Share a contact card. |  |
| `/poll-create` | screen | Create a poll in two fields. | poll-view |
| `/poll-view` | screen | Tap an option to vote; bars and counts update. | chat-info, photo-view, attach-sheet, stickers, camera |
| `/doc-viewer` | screen | Document viewer with save and share. |  |
| `/chat-search` | screen | Search inside one chat with result stepper. | chat |
| `/message-info` | sheet | Delivery details. Read time is hidden if receipts are off. | chat-info, call-video, call-voice, msg-actions, photo-view, attach-sheet |
| `/camera` | screen | In-app camera with view-once toggle. No location is saved. | photo-edit |
| `/photo-edit` | screen | Edit before sending. Location data is stripped automatically. | chat |
| `/gallery-picker` | screen | Pick photos. Only what you choose is shared. |  |
| `/call-ended` | screen | Call summary with the two likely next steps. | call-voice, chat |

### 15 · People and confirmations: Profiles, mute, block, report, channels
| route | kind | purpose | opens |
|---|---|---|---|
| `/user-profile` | screen | Public profile of a person. Three obvious actions first. | chat, call-voice, call-video, chat-media, mute-sheet, block-confirm |
| `/my-qr` | screen | My code: share your private ID without a phone number. |  |
| `/mute-sheet` | sheet | Mute really mutes: badge turns into a bell and new replies do not add unread. | chat-info, photo-view, attach-sheet, stickers, camera |
| `/delete-chat-sheet` | sheet | Delete a chat. Says exactly what is lost. | chat-info, photo-view, attach-sheet, stickers, camera |
| `/clear-chat-sheet` | sheet | Clear messages but keep the chat. | chat-info, photo-view, attach-sheet, stickers, camera |
| `/block-confirm` | sheet | Block confirmation. They are never told. | chat-info, photo-view, attach-sheet, stickers, camera |
| `/leave-group-confirm` | sheet | Leave group confirmation. | chat-info, photo-view, attach-sheet, stickers, camera |
| `/logout-confirm` | sheet | Log out of this device without erasing the account. | search, qr, chat, chat-group |
| `/report-flow` | screen | Report in one screen. Only the last 5 messages are shared. |  |
| `/language-picker` | screen | Language list. 100+ languages, right-to-left supported. |  |
| `/channel-view` | screen | A channel: one-way posts, anonymous followers. |  |
| `/channel-create` | screen | Create a channel in one screen. | channel-view |
| `/community-detail` | screen | Inside a community: announcements and groups. | channel-view, chat-group |
| `/story-viewers` | sheet | Who viewed my status. |  |
| `/status-privacy` | screen | Who can see my status. |  |
| `/add-contact` | screen | Add by typing a private ID. A chat is created instantly. | qr |

### 16 · Help, legal, system: Support, about, terms, transparency, export
| route | kind | purpose | opens |
|---|---|---|---|
| `/help-center` | screen | Help search and four obvious topics. | contact-support |
| `/contact-support` | screen | Support form. We never ask for your messages. |  |
| `/about` | screen | About: version, open source, audits. | transparency, terms, changelog, feedback |
| `/terms` | screen | Terms in plain language, with a short summary first. |  |
| `/changelog` | screen | What is new, newest first. |  |
| `/feedback` | screen | One-tap rating plus an optional note. |  |
| `/transparency` | screen | Warrant canary, audits and open-source proof. |  |
| `/data-export` | screen | Export your data in standard formats. |  |
| `/session-expired` | error | Session expired. Sign in with biometrics or recovery phrase. | chats, recovery-phrase |

## 10. Feature atlas
Every feature number #1 to #1980 belongs to a group, and each group lists the screens that carry it.
- 1. Encryption and core security (#1-#30): safety, shield
- 2. App disguise and stealth (#31-#74): disguise, disguise-icons, fake-calc, fake-notes, fake-weather, fake-clock
- 3. Disguised notifications (#75-#92): disguise-notify, notifications
- 4. Disguised screenshots (#93-#105): disguise-shot
- 5. Screenshot and recording protection (#106-#118): disguise-shot, privacy-settings
- 6. Disappearing and self-destructing (#119-#134): timer-sheet, photo-view, burn-account
- 7. App lock and authentication (#135-#151): app-lock, vault-lock
- 8. Decoy and panic systems (#152-#171): decoy-setup, panic-setup, break-in, duress-decoy
- 9. Anti-surveillance and anti-forensics (#172-#195): network, app-lock
- 10. Anonymous and identity protection (#196-#216): masks, create-id, privacy-settings
- 11. Network and connection privacy (#217-#231): network, mesh
- 12. Messaging core (#232-#316): chat, attach-sheet, stickers, msg-actions, voice-record, chat-media
- 13. Voice and video calls (#317-#362): call-voice, call-video, call-group, incoming-call, call-ended, empty-calls
- 14. Groups, communities, channels (#363-#407): chat-group, group-info, group-new, communities, channels, channel-view
- 15. Stories and status (#408-#436): updates, status-view, status-compose, story-viewers, status-privacy, empty-updates
- 16. Social and expression (#437-#472): profile-edit, innovations, insights
- 17. AI and intelligence (#473-#515): ai-assistant, insights
- 18. Payments and finance (#516-#544): wallet
- 19. Entertainment and gaming (#545-#580): games
- 20. Productivity and utility (#581-#618): tools
- 21. Family and safety (#619-#639): d-family
- 22. Business and professional (#640-#670): d-business
- 23. Customization and theming (#671-#700): appearance
- 24. Unique JChatt innovations (#701-#740): innovations
- 25. Mental health and wellness (#741-#760): d-wellness
- 26. Education and learning (#761-#780): d-learn
- 27. Creative tools (#781-#800): d-creative
- 28. Real-world integration (#801-#815): d-world
- 29. Accessibility and inclusion (#816-#830): accessibility
- 30. Platform and infrastructure (#831-#870): web, devices, watch
- 31. Future and experimental (#871-#885): d-future
- 32. Dating and romance (#886-#900): d-romance
- 33. Travel and adventure (#901-#915): d-travel
- 34. Health and medical (#916-#930): d-health
- 35. Fitness and sports (#931-#945): d-fitness
- 36. Food and dining (#946-#960): d-food
- 37. Pets and animals (#961-#970): d-pets
- 38. Shopping and commerce (#971-#985): d-shopping
- 39. Jobs and career (#986-#1000): d-jobs
- 40. Music and audio creation (#1001-#1015): d-music
- 41. Film, TV and video (#1016-#1030): d-film
- 42. News and information (#1031-#1045): d-news
- 43. Advanced gaming and esports (#1046-#1060): d-esports
- 44. Mental health expanded (#1061-#1075): d-wellness
- 45. Creative arts (#1076-#1090): d-creative
- 46. Legal and justice (#1091-#1100): d-legal
- 47. Emergency and disaster (#1101-#1110): d-emergency
- 48. Gig economy (#1111-#1120): d-gig
- 49. Immigrants, refugees, expats (#1121-#1130): d-expat
- 50. LGBTQ+ community (#1131-#1140): d-pride
- 51. Women’s safety (#1141-#1150): d-womens
- 52. Seniors and elders (#1151-#1160): d-seniors
- 53. Kids and teens safe mode (#1161-#1170): d-kids
- 54. Disability support (#1171-#1180): d-access, accessibility
- 55. Advanced education (#1181-#1190): d-learn
- 56. Healthcare providers (#1191-#1200): d-clinical
- 57. First responders and military (#1201-#1210): d-responders
- 58. Trades and construction (#1211-#1220): d-trades
- 59. Agriculture and nature (#1221-#1230): d-farm
- 60. Real estate and home (#1231-#1240): d-home
- 61. Automotive and transportation (#1241-#1250): d-auto
- 62. Religion and spirituality (#1251-#1260): d-faith
- 63. Civic and community (#1261-#1270): d-civic
- 64. Hobbies and crafts (#1271-#1280): d-hobbies
- 65. Science and research (#1281-#1290): d-science
- 66. Creator economy (#1291-#1300): d-creator
- 67. Extreme future features (#1301-#1310): d-future
- 68. Notification and alert system (#1311-#1330): notifications, disguise-notify
- 69. Registration and onboarding (#1331-#1340): welcome-1, create-id, recovery-phrase, permissions
- 70. Search and discovery (#1341-#1355): search, chat-search, empty-search, explore, channels
- 71. Data and storage (#1356-#1370): storage, backup
- 72. Reporting, moderation, trust (#1371-#1390): blocked, group-info, key-changed, report-flow, block-confirm
- 73. Sharing and integration (#1391-#1405): invite, new-chat
- 74. Status and presence (#1406-#1420): updates, privacy-settings
- 75. Chat organisation (#1421-#1435): folders, archive, vault, delete-chat-sheet, mute-sheet, clear-chat-sheet
- 76. Media and file management (#1436-#1450): chat-media, skeleton-media, empty-media, storage
- 77. Keyboard and input (#1451-#1470): stickers, appearance
- 78. Contact management (#1471-#1490): new-chat, chat-info, qr, add-contact, my-qr, user-profile
- 79. Performance and optimisation (#1491-#1505): offline
- 80. Developer and power user (#1506-#1520): bots, settings
- 81. Coins and virtual economy (#1521-#1540): wallet
- 82. JChatt Pro subscription (#1541-#1560): pro
- 83. Localisation and language (#1561-#1570): settings
- 84. Compliance and legal (#1571-#1585): terms, transparency, data-export, burn-account
- 85. Anti-spam and anti-abuse (#1586-#1600): blocked, chats
- 86. Backup and recovery (#1601-#1615): backup, recovery-phrase, syncing
- 87. Multi-device and sync (#1616-#1630): devices, logout-confirm
- 88. Onboarding and first use (#1631-#1640): welcome-1, permissions, account-ready, tips-coach
- 89. Settings and configuration (#1641-#1660): settings, settings-more, privacy-advanced, disguise-more, privacy-settings, language-picker
- 90. Social features expanded (#1661-#1675): insights, invite
- 91. Advanced media (#1676-#1695): chat-media, photo-view
- 92. Advanced voice (#1696-#1710): voice-record
- 93. Chatbots and automation (#1711-#1730): bots
- 94. Watch and wearable (#1731-#1745): watch
- 95. Tablet and desktop (#1746-#1760): web
- 96. Migration and interoperability (#1761-#1780): import
- 97. Analytics and insights (#1781-#1795): insights
- 98. Error handling and reliability (#1796-#1805): offline, skeleton-chats, skeleton-chat, connecting, syncing, error-generic
- 99. Seasonal and event features (#1806-#1815): appearance
- 100. Admin and moderation tools (#1816-#1830): group-info, blocked
- 101. Quality of life (#1831-#1845): msg-actions, chats
- 102. Trust and verification (#1846-#1855): safety, key-changed
- 103. Misc and power modes (#1856-#1870): modes
- 104. Privacy controls detailed (#1871-#1890): privacy-settings
- 105. Data minimisation (#1891-#1900): permissions, privacy-settings
- 106. Network resilience (#1901-#1910): offline, network
- 107. Testing and quality (#1911-#1920): settings
- 108. Open source and transparency (#1921-#1930): settings
- 109. Final signature features (#1931-#1945): innovations, insights
- 110. Disguise additions (#1946-#1980): disguise, disguise-notify, disguise-shot

## 11. Known placeholders
- Portraits, mascot, moods, onboarding art and 25 disguise icons are placeholders until ASSETS is filled (you have your own).
- QR codes are decorative. Use a real QR library.
- Mini-apps (36) share one template; each needs its own flow later.
- Demo copy and demo data must not ship.
