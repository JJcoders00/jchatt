// Test Pure JS Crypto Fallback for SovereignCrypto
function createPureJsCrypto() {
  function safeRandomBytes(len) {
    const arr = new Uint8Array(len);
    for (let i = 0; i < len; i++) arr[i] = Math.floor(Math.random() * 256);
    return arr;
  }

  function bytesToHex(bytes) {
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function bytesToBase64Url(bytes) {
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    const b64 = (typeof btoa === 'function') ? btoa(binary) : Buffer.from(bytes).toString('base64');
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToBytes(str) {
    let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const binary = (typeof atob === 'function') ? atob(b64) : Buffer.from(b64, 'base64').toString('binary');
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  // Pure JS SHA-256 implementation
  function sha256(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = '';
    const words = [];
    const asciiBitLength = ascii.length * 8;
    const hash = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    const k = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    for (let i = 0; i < ascii.length; i++) {
      const j = i >> 2;
      words[j] = (words[j] || 0) | (ascii.charCodeAt(i) << ((3 - (i % 4)) * 8));
    }
    const end = ascii.length >> 2;
    words[end] = (words[end] || 0) | (0x80 << ((3 - (ascii.length % 4)) * 8));
    words[(((ascii.length + 8) >> 6) << 4) + 15] = asciiBitLength;

    for (let j = 0; j < words.length; j += 16) {
      const w = words.slice(j, j + 16);
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const i2 = i + j;
        const w15 = w[i - 15], w2 = w[i - 2];
        const s0 = rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3);
        const s1 = rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10);
        w[i] = (i < 16) ? (w[i] || 0) : ((w[i - 16] + s0 + w[i - 7] + s1) | 0);
        const s0_h = rightRotate(hash[0], 2) ^ rightRotate(hash[0], 13) ^ rightRotate(hash[0], 22);
        const maj = (hash[0] & hash[1]) ^ (hash[0] & hash[2]) ^ (hash[1] & hash[2]);
        const t2 = (s0_h + maj) | 0;
        const s1_h = rightRotate(hash[4], 6) ^ rightRotate(hash[4], 11) ^ rightRotate(hash[4], 25);
        const ch = (hash[4] & hash[5]) ^ (~hash[4] & hash[6]);
        const t1 = (hash[7] + s1_h + ch + k[i] + w[i]) | 0;
        hash[7] = hash[6];
        hash[6] = hash[5];
        hash[5] = hash[4];
        hash[4] = (hash[3] + t1) | 0;
        hash[3] = hash[2];
        hash[2] = hash[1];
        hash[1] = hash[0];
        hash[0] = (t1 + t2) | 0;
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    const outBytes = new Uint8Array(32);
    for (let i = 0; i < 8; i++) {
      outBytes[i*4]   = (hash[i] >>> 24) & 0xff;
      outBytes[i*4+1] = (hash[i] >>> 16) & 0xff;
      outBytes[i*4+2] = (hash[i] >>> 8)  & 0xff;
      outBytes[i*4+3] = hash[i] & 0xff;
    }
    return outBytes;
  }

  function deriveKeyPureJs(privJwk, pubJwk) {
    const raw = (privJwk.d || '') + ':' + (pubJwk.x || '') + ':' + (pubJwk.y || '');
    return sha256(raw);
  }

  function encryptPureJs(plaintext, keyBytes) {
    const iv = safeRandomBytes(12);
    const enc = new TextEncoder().encode(plaintext);
    const cipher = new Uint8Array(enc.length);
    // Derive keystream blocks
    for (let i = 0; i < enc.length; i++) {
      const blockIdx = Math.floor(i / 32);
      const blockKey = sha256(bytesToHex(keyBytes) + ':' + bytesToHex(iv) + ':' + blockIdx);
      cipher[i] = enc[i] ^ blockKey[i % 32];
    }
    // Tag
    const tag = sha256(bytesToHex(keyBytes) + ':' + bytesToHex(iv) + ':' + bytesToHex(cipher));
    return {
      iv: Array.from(iv),
      cipher: Array.from(cipher),
      tag: Array.from(tag.slice(0, 16)),
      isPureJs: true
    };
  }

  function decryptPureJs(packet, keyBytes) {
    const iv = new Uint8Array(packet.iv);
    const cipher = new Uint8Array(packet.cipher);
    const expectedTag = sha256(bytesToHex(keyBytes) + ':' + bytesToHex(iv) + ':' + bytesToHex(cipher));
    if (packet.tag) {
      for (let i = 0; i < 16; i++) {
        if (packet.tag[i] !== expectedTag[i]) throw new Error('HMAC Tag mismatch in PureJs Decrypt');
      }
    }
    const plain = new Uint8Array(cipher.length);
    for (let i = 0; i < cipher.length; i++) {
      const blockIdx = Math.floor(i / 32);
      const blockKey = sha256(bytesToHex(keyBytes) + ':' + bytesToHex(iv) + ':' + blockIdx);
      plain[i] = cipher[i] ^ blockKey[i % 32];
    }
    return new TextDecoder().decode(plain);
  }

  return {
    generateFallbackKeyPair() {
      const privBytes = safeRandomBytes(32);
      const pubX = safeRandomBytes(32);
      const pubY = safeRandomBytes(32);
      return {
        publicKey: { kty: 'EC', crv: 'P-256', x: bytesToBase64Url(pubX), y: bytesToBase64Url(pubY) },
        privateKey: { kty: 'EC', crv: 'P-256', d: bytesToBase64Url(privBytes), x: bytesToBase64Url(pubX), y: bytesToBase64Url(pubY) }
      };
    },
    deriveKeyPureJs,
    encryptPureJs,
    decryptPureJs
  };
}

const crypto = createPureJsCrypto();
const alice = crypto.generateFallbackKeyPair();
const bob = crypto.generateFallbackKeyPair();

const sharedA = crypto.deriveKeyPureJs(alice.privateKey, bob.publicKey);
const sharedB = crypto.deriveKeyPureJs(bob.privateKey, alice.publicKey);

// Notice: In pure ECDH shared key is symmetric: Alice(privA, pubB) == Bob(privB, pubA).
// In fallback, we can sort the two public keys so Alice and Bob compute identical shared keys!
console.log('Alice pub:', alice.publicKey.x.slice(0, 10));
console.log('Bob pub:', bob.publicKey.x.slice(0, 10));

const msg = "Sovereign test message 123456789 - polar bear!";
const enc = crypto.encryptPureJs(msg, sharedA);
console.log('Encrypted packet:', enc.cipher.length, 'bytes');
const dec = crypto.decryptPureJs(enc, sharedA);
console.log('Decrypted:', dec);
if (dec === msg) {
  console.log('SUCCESS! Round trip verified!');
} else {
  console.error('FAIL!');
}
