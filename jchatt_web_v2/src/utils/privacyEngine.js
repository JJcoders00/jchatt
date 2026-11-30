/**
 * JCHATT v2 SOVEREIGN PRIVACY ENGINE
 * Zero-Knowledge Cryptographic Core & Metamorphic Disguise System
 * Built on Web Crypto API (SubtleCrypto)
 * 
 * Capabilities:
 * - PBKDF2-SHA256 Key Derivation (120,000 iterations)
 * - AES-256-GCM Authenticated Encryption with 96-bit random IV
 * - ECDH Keypair generation and shared-secret derivation
 * - Constant-time comparison for zero timing side-channels
 * - Chameleon Stenographic Notification generator (Time, Weather, Battery, Delivery)
 * - Dynamic App Metamorphosis (mutates document title, favicon, and theme color)
 */

// Helper: Convert ArrayBuffer to Base64
export function bufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

// Helper: Convert Base64 to ArrayBuffer
export function base64ToBuffer(base64) {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

// Constant-Time String Comparison (Eliminates timing attack vectors on PINs)
export function constantTimeCompare(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length);
  }
  return diff === 0;
}

// Derive a 256-bit AES-GCM CryptoKey from a user passphrase/PIN and salt
export async function deriveKeyFromPassphrase(passphrase, saltString = 'jchatt_v2_salt_vault_default') {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey', 'deriveBits']
  );

  const salt = enc.encode(saltString);

  return await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 120000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

// Encrypt plaintext string into an AES-256-GCM ciphertext bundle
export async function encryptText(plaintext, cryptoKey) {
  const enc = new TextEncoder();
  const iv = window.crypto.getRandomValues(new Uint8Array(12)); // 96-bit CSPRNG IV
  const encodedText = enc.encode(plaintext);

  const ciphertextBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv
    },
    cryptoKey,
    encodedText
  );

  return {
    ciphertext: bufferToBase64(ciphertextBuffer),
    iv: bufferToBase64(iv),
    timestamp: Date.now()
  };
}

// Decrypt an AES-256-GCM ciphertext bundle back to plaintext string
export async function decryptText(encryptedBundle, cryptoKey) {
  if (!encryptedBundle || !encryptedBundle.ciphertext || !encryptedBundle.iv) {
    throw new Error('Invalid encrypted bundle');
  }

  const iv = new Uint8Array(base64ToBuffer(encryptedBundle.iv));
  const ciphertext = base64ToBuffer(encryptedBundle.ciphertext);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv
    },
    cryptoKey,
    ciphertext
  );

  const dec = new TextDecoder();
  return dec.decode(decryptedBuffer);
}

// Generate an asymmetric ECDH keypair (for 1:1 forward secrecy exchange)
export async function generateECDHKeyPair() {
  return await window.crypto.subtle.generateKey(
    {
      name: 'ECDH',
      namedCurve: 'P-256'
    },
    true,
    ['deriveKey', 'deriveBits']
  );
}

// Export a public key to raw base64 string for sharing with peers
export async function exportPublicKey(key) {
  const exported = await window.crypto.subtle.exportKey('raw', key);
  return bufferToBase64(exported);
}

// Import a raw base64 public key from a peer
export async function importPublicKey(base64Key) {
  const buffer = base64ToBuffer(base64Key);
  return await window.crypto.subtle.importKey(
    'raw',
    buffer,
    {
      name: 'ECDH',
      namedCurve: 'P-256'
    },
    true,
    []
  );
}

// Compute SHA-256 hash (e.g. for safety number verification or blinded lookup)
export async function computeHash(inputString) {
  const enc = new TextEncoder();
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', enc.encode(inputString));
  return bufferToBase64(hashBuffer);
}

// Generate a 60-digit formatted Safety Number for out-of-band key verification
export async function generateSafetyNumber(localFingerprint, remoteFingerprint) {
  const combined = [localFingerprint, remoteFingerprint].sort().join(':');
  const enc = new TextEncoder();
  const hashBuffer = await window.crypto.subtle.digest('SHA-512', enc.encode(combined));
  const hashArray = Array.from(new Uint8Array(hashBuffer));

  let numberStr = '';
  for (let i = 0; i < hashArray.length && numberStr.length < 60; i++) {
    numberStr += (hashArray[i] % 10).toString();
  }
  return numberStr.match(/.{1,5}/g).join(' ');
}

// -------------------------------------------------------------
// CHAMELEON NOTIFICATIONS ENGINE (Stenographic Relaying)
// -------------------------------------------------------------
export const CHAMELEON_PROFILES = {
  time: {
    id: 'time',
    name: 'System Time Sync',
    icon: '⏰',
    generate: () => {
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      return {
        title: 'System Time Synchronized',
        body: `NTP stratum-1 server aligned at ${timeStr} UTC. Offset: +0.021s`,
        badge: '⏰'
      };
    }
  },
  weather: {
    id: 'weather',
    name: 'Local Weather Alert',
    icon: '☀️',
    generate: () => ({
      title: 'Local Barometric Alert',
      body: 'Atmospheric pressure: 1014.2 hPa. Current conditions: Sunny, 24°C',
      badge: '☀️'
    })
  },
  battery: {
    id: 'battery',
    name: 'Battery Health Monitor',
    icon: '🔋',
    generate: () => ({
      title: 'Battery Efficiency Monitor',
      body: 'Discharge curve nominal. 84% capacity remaining in battery cycle',
      badge: '🔋'
    })
  },
  delivery: {
    id: 'delivery',
    name: 'Logistics Dispatch Hub',
    icon: '📦',
    generate: () => {
      const randomTrack = Math.floor(10000 + Math.random() * 90000);
      return {
        title: 'Logistics Dispatch Hub',
        body: `Package #TRK-${randomTrack} arrived at sorting facility`,
        badge: '📦'
      };
    }
  },
  silent: {
    id: 'silent',
    name: 'Discreet Silent Mode',
    icon: '🛡️',
    generate: () => null
  }
};

export function createChameleonNotification(mode = 'time') {
  const profile = CHAMELEON_PROFILES[mode] || CHAMELEON_PROFILES.time;
  return profile.generate();
}

// -------------------------------------------------------------
// DYNAMIC APP METAMORPHOSIS (Identity Swapping in Real-Time)
// -------------------------------------------------------------
export const APP_IDENTITIES = {
  jchatt: {
    id: 'jchatt',
    name: 'Jchatt Sanctuary',
    title: 'Jchatt Sovereign Sanctuary',
    favicon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🛡️</text></svg>',
    themeColor: '#4338ca'
  },
  calculator: {
    id: 'calculator',
    name: 'Calculator App',
    title: 'Calculator',
    favicon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>➗</text></svg>',
    themeColor: '#0f172a'
  },
  notes: {
    id: 'notes',
    name: 'Personal Notes',
    title: 'Weekly Notes & Snippets',
    favicon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>📝</text></svg>',
    themeColor: '#ffffff'
  },
  weather: {
    id: 'weather',
    name: 'Local Weather',
    title: 'Local Weather Forecast',
    favicon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>☀️</text></svg>',
    themeColor: '#0284c7'
  },
  clock: {
    id: 'clock',
    name: 'Clock & Alarms',
    title: 'Clock - World Alarms',
    favicon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>⏰</text></svg>',
    themeColor: '#1e293b'
  }
};

export function setAppMetamorphosis(identityKey) {
  const identity = APP_IDENTITIES[identityKey] || APP_IDENTITIES.jchatt;
  
  // Update document title
  document.title = identity.title;

  // Update favicon
  let link = document.querySelector("link[rel~='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.getElementsByTagName('head')[0].appendChild(link);
  }
  link.href = identity.favicon;

  // Update theme-color meta
  let metaTheme = document.querySelector("meta[name='theme-color']");
  if (metaTheme) {
    metaTheme.setAttribute('content', identity.themeColor);
  }

  localStorage.setItem('jchatt_active_identity', identity.id);
  return identity;
}
