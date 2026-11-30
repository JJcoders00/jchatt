export type ID = string | number;
export type Timer = 'off' | '10s' | '1h' | '1d' | '7d' | 'burn_after_reading';
export type DeliveryState = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
export type MessageKind = 'text' | 'voice' | 'photo' | 'video' | 'file' | 'location' | 'contact' | 'poll' | 'sticker' | 'system';
export interface Message { id: ID; kind: 'me' | 'in' | 'sys' | 'voice' | 'photo'; text?: string; time?: string; state?: 0 | 1 | 2 | 3; quote?: string; forwarded?: boolean; starred?: boolean; reactions?: string; sender?: string; durationLabel?: string; }
export interface Chat { id: ID; name: string; avatarIndex: number; handle: string; isGroup: boolean; unread: number; pinned: boolean; archived: boolean; locked: boolean; muted: '' | '8 hours' | '1 week' | 'Always'; blocked: boolean; timerIndex: number; mask: string; order: number; typing?: boolean; messages: Message[]; }
export interface Contact { name: string; avatarIndex: number; handle: string; }
export interface Tx { avatarIndex: number; name: string; note: string; amount: string; }
export interface Status { who: string; avatarIndex?: number; text: string; time: string; color: string; mine?: boolean; seen?: boolean; }
export interface Wallet { balance: number; coins: number; transactions: Tx[]; }
export type CallRecord = [chatId: ID, direction: 'in' | 'out' | 'miss', time: string, type: 'phone' | 'video'];
export interface AppState {
  version: 2; currentChatId: ID; filter: 'all' | 'unread' | 'groups'; orderCounter: number;
  toggles: Record<string, boolean>; accentTheme: 'dark' | 'mint' | 'blue'; uiMode: 'light' | 'dark' | 'auto';
  disguise: { iconIndex: number }; replyToId: ID | 0; selectedMessageId: ID | 0;
  contacts: Contact[]; chats: Chat[]; wallet: Wallet; calls: CallRecord[]; statuses: Status[];
  poll: { votes: number[]; mine: number }; groupSelection: number[]; payAmount: string; payTo: number;
  call: { chatId: ID; startedAt: number; type: 'phone' | 'video' };
}
export interface Identity { id: ID; privateId: string; masks: Mask[]; recoveryPhraseHash: string; devices: Device[]; }
export interface Mask { id: ID; label: string; handle: string; color: string; avatarUrl?: string; chatIds: ID[]; }
export interface Device { id: ID; name: string; platform: 'ios' | 'android' | 'web' | 'desktop'; linkedAt: number; lastSeenAt: number; }
export interface PrivacySettings { lastSeen: 'nobody' | 'contacts' | 'everyone' | 'custom'; online: 'nobody' | 'contacts' | 'everyone' | 'custom'; profilePhoto: 'nobody' | 'contacts' | 'everyone'; readReceipts: boolean; typing: boolean; linkPreviews: boolean; screenshotShield: boolean; hideIpInCalls: boolean; incognitoKeyboard: boolean; }
export interface DisguiseConfig { iconIndex: number; appName: string; notifications: boolean; screenshots: boolean; fakeFront: 'none' | 'calculator' | 'notes' | 'weather' | 'clock' | 'fitness'; unlockCode?: string; invisible: boolean; }
export interface DecoyConfig { pinReal: string; pinDecoy: string; pinWipe?: string; decoyChats: Chat[]; panicTriggers: ('triple_power' | 'shake' | 'draw_z')[]; deadManSwitchHours?: number; }
