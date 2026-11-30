const fs = require('fs');
const vm = require('vm');

// Mock browser global
const sandbox = {
  window: {},
  crypto: require('crypto').webcrypto,
  atob: (b64) => Buffer.from(b64, 'base64').toString('binary'),
  btoa: (bin) => Buffer.from(bin, 'binary').toString('base64'),
  TextEncoder: TextEncoder,
  TextDecoder: TextDecoder
};
sandbox.window = sandbox;

const code = fs.readFileSync('js/crypto-and-assets.js', 'utf8');
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const JCA = sandbox.window.JCA;

async function testCrypto() {
  console.log('Testing AES-256-GCM End-to-End Encryption...');
  const chatKey = JCA.sha256('test_alice_bob_chat');
  const secretPayload = {
    kind: 'text',
    text: 'Top Secret Message from Alice to Bob 🛡️',
    imgData: 'data:image/png;base64,SECRET_PHOTO_DATA',
    ts: Date.now()
  };

  console.log('Plaintext payload:', secretPayload);
  
  // Encrypt
  const cipherEnvelope = await JCA.encryptMessagePayload(secretPayload, chatKey);
  console.log('\nEncrypted Ciphertext Envelope:\n', cipherEnvelope);

  // Assert it looks like an unknown code
  if (!cipherEnvelope.startsWith('enc:v2:')) {
    throw new Error('Cipher does not match expected format');
  }

  // Decrypt with correct key
  const decrypted = await JCA.decryptMessagePayload(cipherEnvelope, chatKey);
  console.log('\nDecrypted with matching key:\n', decrypted);

  if (decrypted.text !== secretPayload.text) {
    throw new Error('Decryption text mismatch!');
  }

  // Try decrypting with wrong key (hacker / eavesdropper)
  const wrongKey = JCA.sha256('hacker_wrong_key');
  let hackerSuccess = false;
  try {
    const hacked = await JCA.decryptMessagePayload(cipherEnvelope, wrongKey);
    if (hacked && hacked.text === secretPayload.text) hackerSuccess = true;
  } catch (e) {
    hackerSuccess = false;
  }

  console.log('\nEavesdropper attack with wrong key succeeded?:', hackerSuccess ? 'YES (VULNERABLE)' : 'NO (SECURE)');
  if (hackerSuccess) throw new Error('Eavesdropper was able to decrypt!');

  console.log('\n=== E2EE TEST PASSED 100% ===');
}

// Check if encryptMessagePayload exists
if (typeof JCA.encryptMessagePayload === 'function') {
  testCrypto().catch(console.error);
} else {
  console.log('encryptMessagePayload not yet added to crypto-and-assets.js');
}
