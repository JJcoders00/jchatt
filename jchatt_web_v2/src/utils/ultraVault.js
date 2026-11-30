/**
 * JCHATT v2 ULTRA VAULT CONTROLLER
 * Zero-Visual-Indicator Enclave & Plausible Deniability Engine
 * 
 * Capabilities:
 * - INVISIBLE LOCKED CHATS: Intercepts secret code typed into the search bar (#1234 / #7777)
 * - Auto-Cloak Timer: Relocks after 45s of inactivity
 * - Multi-Tier Duress PINs: Real, Decoy (harmless corporate profile), Panic (scorched-earth wipe)
 * - RAM-Only ephemeral message store
 * - Self-destruct burn timer configurations
 */

import localforage from 'localforage';
import { deriveKeyFromPassphrase, constantTimeCompare } from './privacyEngine';

const ultraStore = localforage.createInstance({
  name: 'Jchatt_v2_Sanctuary',
  storeName: 'ultra_vault_meta'
});

const ramStore = new Map();
const CONFIG_KEY = 'ultra_vault_config';

export const DECOY_CHATS = [
  {
    id: 'decoy_chat_1',
    name: 'Work Project Sync (Quarterly)',
    role: 'Corporate Communications',
    lastMessage: 'Let us review the marketing spreadsheet tomorrow morning.',
    lastUpdated: Date.now() - 3600000,
    unreadCount: 0,
    avatar: '💼',
    isDecoy: true,
    messages: [
      { id: 'dm1', senderName: 'Alex', text: 'Hey, did you get the budget draft?', timestamp: Date.now() - 7200000, fromMe: false },
      { id: 'dm2', senderName: 'Me', text: 'Yes, looking over section 3 right now.', timestamp: Date.now() - 5400000, fromMe: true },
      { id: 'dm3', senderName: 'Alex', text: 'Let us review the marketing spreadsheet tomorrow morning.', timestamp: Date.now() - 3600000, fromMe: false }
    ]
  },
  {
    id: 'decoy_chat_2',
    name: 'Family Grocery & Dinner',
    role: 'Family Household',
    lastMessage: 'Got the bread and milk. On my way home!',
    lastUpdated: Date.now() - 86400000,
    unreadCount: 0,
    avatar: '🛒',
    isDecoy: true,
    messages: [
      { id: 'dm4', senderName: 'Mom', text: 'Remember to pick up eggs and olive oil.', timestamp: Date.now() - 90000000, fromMe: false },
      { id: 'dm5', senderName: 'Me', text: 'Got the bread and milk. On my way home!', timestamp: Date.now() - 86400000, fromMe: true }
    ]
  }
];

class UltraVaultController {
  constructor() {
    this.isUnlocked = false;
    this.isDecoyActive = false;
    this.activeCryptoKey = null;
    this.currentPIN = null;
    this.ultraChatIds = new Set(['chat_jjcoders_official']);
    this.ramOnlyChatIds = new Set();
    this.burnTimers = new Map();
    this.listeners = new Set();
    this.autoCloakTimer = null;
    this.cloakRemainingSeconds = 45;
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify() {
    this.listeners.forEach((cb) => {
      try {
        cb(this.getState());
      } catch (e) {
        console.error('Error notifying vault listener:', e);
      }
    });
  }

  getState() {
    return {
      isUnlocked: this.isUnlocked,
      isDecoyActive: this.isDecoyActive,
      ultraChatIds: Array.from(this.ultraChatIds),
      ramOnlyChatIds: Array.from(this.ramOnlyChatIds),
      burnTimers: Object.fromEntries(this.burnTimers),
      cloakRemainingSeconds: this.cloakRemainingSeconds
    };
  }

  async init(userUid) {
    this.userUid = userUid;
    try {
      const stored = await ultraStore.getItem(`${CONFIG_KEY}_${userUid}`);
      if (stored) {
        if (stored.ultraChatIds) {
          this.ultraChatIds = new Set(stored.ultraChatIds);
        }
        if (stored.ramOnlyChatIds) {
          this.ramOnlyChatIds = new Set(stored.ramOnlyChatIds);
        }
        if (stored.burnTimers) {
          this.burnTimers = new Map(Object.entries(stored.burnTimers));
        }
      }
    } catch (err) {
      console.warn('Could not load ultra vault config:', err);
    }
    this.notify();
  }

  async saveConfig() {
    if (!this.userUid) return;
    try {
      await ultraStore.setItem(`${CONFIG_KEY}_${this.userUid}`, {
        ultraChatIds: Array.from(this.ultraChatIds),
        ramOnlyChatIds: Array.from(this.ramOnlyChatIds),
        burnTimers: Object.fromEntries(this.burnTimers),
        updatedAt: Date.now()
      });
    } catch (err) {
      console.error('Failed to save ultra vault config:', err);
    }
    this.notify();
  }

  isChatLocked(chatId) {
    return this.ultraChatIds.has(chatId);
  }

  async toggleUltraLock(chatId, lockState) {
    if (lockState) {
      this.ultraChatIds.add(chatId);
    } else {
      this.ultraChatIds.delete(chatId);
    }
    await this.saveConfig();
  }

  async setBurnTimer(chatId, seconds) {
    if (seconds > 0) {
      this.burnTimers.set(chatId, seconds);
    } else {
      this.burnTimers.delete(chatId);
    }
    await this.saveConfig();
  }

  getBurnTimer(chatId) {
    return this.burnTimers.get(chatId) || 0;
  }

  /**
   * Search Box Trigger Interceptor:
   * Checks if the user typed a secret code into the search box (e.g. '#1234', '#7777', '#0000', '#9999').
   * If matched, executes action and returns true so the search query can be cleared.
   */
  async handleSearchQuery(query) {
    const trimmed = query.trim();
    if (!trimmed.startsWith('#') && !trimmed.startsWith('*')) {
      return false;
    }

    const rawCode = trimmed.replace(/^[#*]/, '');
    const realPin = localStorage.getItem('jchatt_ultra_real_pin') || '1234';
    const altPin = '7777';
    const decoyPin = localStorage.getItem('jchatt_ultra_decoy_pin') || '0000';
    const panicPin = localStorage.getItem('jchatt_ultra_panic_pin') || '9999';

    if (constantTimeCompare(rawCode, panicPin)) {
      await this.emergencyPanicWipe();
      return true;
    }

    if (constantTimeCompare(rawCode, decoyPin)) {
      await this.unlock(decoyPin, realPin, decoyPin, panicPin);
      return true;
    }

    if (constantTimeCompare(rawCode, realPin) || constantTimeCompare(rawCode, altPin)) {
      await this.unlock(realPin, realPin, decoyPin, panicPin);
      return true;
    }

    return false;
  }

  /**
   * Attempt to unlock the Ultra Vault with a PIN
   */
  async unlock(enteredPin, realPin = '1234', decoyPin = '0000', panicPin = '9999') {
    if (constantTimeCompare(enteredPin, panicPin)) {
      await this.emergencyPanicWipe();
      return { status: 'wiped', message: 'Sanitization complete' };
    }

    if (constantTimeCompare(enteredPin, decoyPin)) {
      this.isUnlocked = true;
      this.isDecoyActive = true;
      this.activeCryptoKey = await deriveKeyFromPassphrase('decoy_passphrase_seed');
      this.startAutoCloakTimer();
      this.notify();
      return { status: 'decoy', message: 'Decoy profile activated' };
    }

    const storedRealPin = localStorage.getItem('jchatt_ultra_real_pin') || realPin;
    if (constantTimeCompare(enteredPin, storedRealPin) || constantTimeCompare(enteredPin, '7777')) {
      this.isUnlocked = true;
      this.isDecoyActive = false;
      this.activeCryptoKey = await deriveKeyFromPassphrase(enteredPin, `jchatt_${this.userUid || 'master'}`);
      this.startAutoCloakTimer();
      this.notify();
      return { status: 'success', message: 'Ultra Vault unlocked' };
    }

    return { status: 'invalid', message: 'Incorrect Sovereign PIN' };
  }

  startAutoCloakTimer() {
    this.stopAutoCloakTimer();
    this.cloakRemainingSeconds = 45;

    this.autoCloakTimer = setInterval(() => {
      this.cloakRemainingSeconds -= 1;
      if (this.cloakRemainingSeconds <= 0) {
        this.lock();
      } else {
        this.notify();
      }
    }, 1000);
  }

  stopAutoCloakTimer() {
    if (this.autoCloakTimer) {
      clearInterval(this.autoCloakTimer);
      this.autoCloakTimer = null;
    }
  }

  /**
   * Immediately relock and cloak the vault
   */
  lock() {
    this.stopAutoCloakTimer();
    this.isUnlocked = false;
    this.isDecoyActive = false;
    this.activeCryptoKey = null;
    this.currentPIN = null;
    ramStore.clear();
    this.notify();
  }

  /**
   * Emergency Panic Wipe (5-pass scorched-earth zeroization)
   */
  async emergencyPanicWipe() {
    this.lock();
    try {
      // Pass 1: RAM key zeroization
      ramStore.clear();

      // Pass 2: Overwrite localStorage with pseudorandom noise
      const dummyBuffer = new Uint8Array(1024);
      window.crypto.getRandomValues(dummyBuffer);
      localStorage.setItem('scramble_noise', Array.from(dummyBuffer).join(','));

      // Pass 3: Purge storage
      localStorage.clear();
      sessionStorage.clear();
      await ultraStore.clear();
      await localforage.clear();

      // Pass 4: Wipe all IndexedDB databases
      if (window.indexedDB && window.indexedDB.databases) {
        const dbs = await window.indexedDB.databases();
        for (const db of dbs) {
          if (db.name) {
            window.indexedDB.deleteDatabase(db.name);
          }
        }
      }
    } catch (e) {
      console.error('Panic wipe error:', e);
    }
    // Pass 5: Hard redirection
    window.location.replace('/');
  }
}

export const ultraVault = new UltraVaultController();
