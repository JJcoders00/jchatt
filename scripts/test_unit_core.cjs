/**
 * JChatt Core Unit & Contract Test Suite (SPEC.md Gate 1)
 * Verifies:
 *  1. JCA.mascot multi-part Koda SVG across all 6 moods + legacy BEAR aliases + customUrl + a11y
 *  2. JCA.encryptMessagePayload / decryptMessagePayload (enc:v3:ratchet:), dynamic voice MIME preservation,
 *     JCA.safetyNumbers 2-arg & 4-arg behavior, and JFE.getChatKey determinism
 *  3. JCSOUND Duolingo .hla haptic presets, legacy haptic(kind) keys, AndroidSync.vibrateWaveform & SFX methods
 *  4. styles.css & web.html Duolingo tokens, duoShake, .duo-prog, .duo-speech, typography & script hygiene
 *  5. Android MainActivity.java guarded vibrateWaveform & runOnUiThread setSystemBarTheme
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const nodeCrypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');

let total = 0;
let passed = 0;
const failures = [];

function test(name, fn) {
  total++;
  try {
    fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failures.push({ name, error: err && err.message ? err.message : String(err) });
    console.error(`  [FAIL] ${name}: ${err && err.message ? err.message : err}`);
  }
}

async function testAsync(name, fn) {
  total++;
  try {
    await fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failures.push({ name, error: err && err.message ? err.message : String(err) });
    console.error(`  [FAIL] ${name}: ${err && err.message ? err.message : err}`);
  }
}

function createDomSandbox(extra = {}) {
  const storage = new Map();
  const win = {
    crypto: nodeCrypto.webcrypto,
    TextEncoder,
    TextDecoder,
    Buffer,
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    navigator: {
      onLine: true,
      userActivation: { hasBeenActive: true },
      vibrate: () => true
    },
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k)
    },
    document: {
      createElement: () => ({ getContext: () => ({}), style: {} }),
      addEventListener: () => {}
    },
    addEventListener: () => {},
    matchMedia: () => ({ matches: false }),
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    ...extra
  };
  win.window = win;
  win.global = win;
  const ctx = {
    ...win,
    window: win,
    global: win
  };
  vm.createContext(ctx);
  return { ctx, win };
}

async function main() {
  console.log('================================================================');
  console.log('JCHATT CORE UNIT & CONTRACT TEST SUITE');
  console.log('================================================================\n');

  // ----------------------------------------------------------------
  // 1. Load JCA (js/crypto-and-assets.js)
  // ----------------------------------------------------------------
  const cryptoCode = fs.readFileSync(path.join(ROOT, 'js', 'crypto-and-assets.js'), 'utf8');
  const { ctx: jcaCtx, win: jcaWin } = createDomSandbox();
  vm.runInContext(cryptoCode, jcaCtx);
  const JCA = jcaWin.JCA;

  console.log('1) Mascot & Visual Contract (JCA.mascot)');
  const primaryMoods = ['happy', 'wave', 'think', 'celebrate', 'concerned', 'secret'];
  const legacyAliases = ['laugh', 'shocked', 'sleep', 'shield'];

  primaryMoods.concat(legacyAliases).forEach((mood) => {
    test(`JCA.mascot("${mood}") renders accessible multi-part Koda SVG`, () => {
      const html = JCA.mascot(mood, 96);
      assert(typeof html === 'string' && html.length > 100, 'Mascot HTML must be non-empty');
      assert(html.includes(`m-${mood}`), `Missing mood class m-${mood}`);
      assert(html.includes('role="button"'), 'Mascot wrapper must have role="button"');
      assert(html.includes('tabindex="0"'), 'Mascot wrapper must have tabindex="0"');
      assert(/aria-label="[^"]*(koda|mascot)[^"]*"/i.test(html), 'Mascot must include descriptive aria-label');
      assert(html.includes('<svg'), 'Koda mascot must render inline SVG');
      assert(html.includes('koda-rig'), 'Missing .koda-rig group');
      assert(html.includes('koda-body'), 'Missing .koda-body group');
      assert(html.includes('koda-head'), 'Missing .koda-head group');
      assert(html.includes('koda-eyes'), 'Missing .koda-eyes group');
      assert(html.includes('koda-eyelids'), 'Missing .koda-eyelids group');
      assert(html.includes('koda-pupils'), 'Missing .koda-pupils group');
      assert(html.includes('koda-paw-r'), 'Missing .koda-paw-r group');
      if (mood === 'secret' || mood === 'shield') {
        assert(html.includes('koda-shield'), `Mood "${mood}" must include .koda-shield`);
      }
      if (mood === 'celebrate' || mood === 'wave') {
        assert(html.includes('koda-sparks') || html.includes('jc-mascot-sparks'), `Mood "${mood}" must include sparkle group`);
      }
    });
  });

  test('JCA.mascot preserves customUrl <img> fallback & keyboard a11y', () => {
    const custom = 'https://example.com/custom-bear.png';
    const html = JCA.mascot('happy', 72, custom);
    assert(html.includes('jc-mascot'), 'Must wrap in .jc-mascot');
    assert(html.includes('role="button"') && html.includes('tabindex="0"'), 'Custom mascot must preserve keyboard a11y');
    assert(html.includes('<img') && html.includes(custom), 'customUrl must render <img> with provided URL');
  });

  test('JCA.BEAR preserves all legacy mood keys', () => {
    ['happy', 'wave', 'celebrate', 'laugh', 'secret', 'shocked', 'think', 'sleep', 'shield'].forEach((k) => {
      assert(JCA.BEAR && JCA.BEAR[k], `JCA.BEAR.${k} must remain defined`);
    });
  });

  test('F2: JCA.face() blocks malicious photoUrl & sanitizes/escapes initials and alt', () => {
    const xssJs = JCA.face('<script>alert(1)</script>', 44, 'javascript:alert(1)');
    assert(!xssJs.includes('javascript:'), 'Must block javascript: photoUrl');
    assert(!xssJs.includes('<script>'), 'Must escape raw <script> in alt/initials');
    assert(!xssJs.includes('outerHTML'), 'Must not interpolate user values into outerHTML inline handler');
    assert(xssJs.includes('src="./images/'), 'Unsafe photoUrl must fall back to safe pickAvatar URL');

    const xssData = JCA.face('Bob" onclick="alert(1)', 44, 'data:text/html,<script>alert(1)</script>');
    assert(!xssData.includes('data:text/html'), 'Must block data:text/html photoUrl');
    assert(!xssData.includes('" onclick="'), 'Must escape double quotes in alt attribute');

    const safeDataImg = JCA.face('Alice.Dev', 48, 'data:image/png;base64,iVBORw0KGgo=');
    assert(safeDataImg.includes('src="data:image/png;base64,iVBORw0KGgo="'), 'Valid data:image/ URL must be preserved');
  });

  // ----------------------------------------------------------------
  // 2. Crypto, Envelope MIME Preservation, Safety Numbers & ChatKey
  // ----------------------------------------------------------------
  console.log('\n2) Cryptography, Voice MIME Preservation & Key Determinism');

  await testAsync('JCA.encryptMessagePayload / decryptMessagePayload enc:v3:ratchet: text round-trip', async () => {
    const key = 'uid_alice:uid_bob';
    const payload = { id: 'm1', kind: 'text', text: 'Zero phone numbers. Private by design.', ts: 1700000000000 };
    const cipher = await JCA.encryptMessagePayload(payload, key);
    assert(typeof cipher === 'string' && cipher.startsWith('enc:v3:ratchet:'), 'Expected enc:v3:ratchet: prefix');
    assert(!cipher.includes('Zero phone numbers'), 'Ciphertext must not leak plaintext');
    const dec = await JCA.decryptMessagePayload(cipher, key);
    assert(dec && dec.text === payload.text && dec.id === payload.id, 'Decrypted text payload mismatch');
    const wrong = await JCA.decryptMessagePayload(cipher, 'uid_eve:uid_bob');
    assert.strictEqual(wrong, null, 'Wrong chat key must fail authentication and return null');
  });

  for (const mime of ['audio/wav', 'audio/mp4', 'audio/webm;codecs=opus']) {
    await testAsync(`Dynamic voice MIME preserved across E2EE envelope (${mime})`, async () => {
      const rawAudio = Buffer.from('RIFF_SYNTHETIC_VOICE_FRAME_' + mime + '_' + '0123456789abcdef'.repeat(4));
      const dataUri = `data:${mime};base64,${rawAudio.toString('base64')}`;
      const cipher = await JCA.encryptMessagePayload({ id: 'v1', kind: 'voice', audioData: dataUri, audioSec: 2 }, 'u1:u2');
      assert(cipher.startsWith('enc:v3:ratchet:'), 'Expected enc:v3:ratchet:');
      assert(!cipher.includes(rawAudio.toString('base64').slice(0, 24)), 'Wire payload must not leak raw base64 audio');
      const dec = await JCA.decryptMessagePayload(cipher, 'u1:u2');
      assert(dec && typeof dec.audioData === 'string', 'Decrypted payload must restore audioData');
      assert(
        dec.audioData.startsWith(`data:${mime};base64,`),
        `Expected MIME "${mime}" preserved, got "${dec.audioData.slice(0, 48)}"`
      );
      assert.strictEqual(dec.audioData, dataUri, 'Decrypted voice data URI must match input bit-exact');
    });
  }

  test('JCA.safetyNumbers 2-arg legacy compatibility & symmetry', () => {
    const a = JCA.safetyNumbers('uid_alice', 'uid_bob');
    const b = JCA.safetyNumbers('uid_bob', 'uid_alice');
    assert(Array.isArray(a) && a.length === 12, 'Safety numbers must have 12 blocks (60 digits)');
    a.forEach((blk) => assert(/^\d{5}$/.test(blk), `Each block must be 5 digits, got "${blk}"`));
    assert.deepStrictEqual(a, b, '2-arg safetyNumbers must be order-symmetric');
  });

  test('JCA.safetyNumbers 4-arg public-key fingerprint symmetry & MITM sensitivity', () => {
    const leg = JCA.safetyNumbers('uid_alice', 'uid_bob');
    const pubA = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEAliceTestPubKey1234567890';
    const pubB = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEBobTestPubKey0987654321';
    const pubEve = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEEveMitmPubKey9999999999';

    const fp1 = JCA.safetyNumbers('uid_alice', 'uid_bob', pubA, pubB);
    const fp2 = JCA.safetyNumbers('uid_bob', 'uid_alice', pubB, pubA);
    const fpMitm = JCA.safetyNumbers('uid_alice', 'uid_bob', pubA, pubEve);

    assert(Array.isArray(fp1) && fp1.length === 12, '4-arg safetyNumbers must return 12 blocks');
    fp1.forEach((blk) => assert(/^\d{5}$/.test(blk), `Each block must be 5 digits, got "${blk}"`));
    assert.deepStrictEqual(fp1, fp2, '4-arg safetyNumbers must be symmetric for swapped (uid, pubKey) pairs');
    assert.notDeepStrictEqual(fp1, leg, '4-arg safetyNumbers with keys must differ from 2-arg legacy fallback');
    assert.notDeepStrictEqual(fp1, fpMitm, '4-arg safetyNumbers must change when peer public key changes');
  });

  test('F12: JCA.safetyNumbers 4-arg prevents delimiter collision ("a:b"+"c" vs "a"+"b:c")', () => {
    const pub1 = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEKeyOne1234567890';
    const pub2 = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEKeyTwo0987654321';
    const fpLeft = JCA.safetyNumbers('a:b', 'c', pub1, pub2);
    const fpRight = JCA.safetyNumbers('a', 'b:c', pub1, pub2);
    const fpLeftSwapped = JCA.safetyNumbers('c', 'a:b', pub2, pub1);
    assert.notDeepStrictEqual(fpLeft, fpRight, '4-arg safetyNumbers must not collide on ":" delimiter boundary');
    assert.deepStrictEqual(fpLeft, fpLeftSwapped, '4-arg safetyNumbers must remain symmetric when (uid, pubKey) pairs are swapped');
  });

  await testAsync('F10: encryptMediaEnvelope / decryptMediaEnvelope round-trip speed & integrity', async () => {
    const payload = new Uint8Array(1024 * 1024); // 1 MB binary payload
    for (let i = 0; i < payload.length; i += 97) payload[i] = (i * 31) & 0xff;
    const sessionKey = nodeCrypto.randomBytes(32);
    const t0 = Date.now();
    const env = await JCA.encryptMediaEnvelope(payload, 'application/octet-stream', sessionKey);
    assert(env && env.isMediaEnvelope === true && env.mediaCipherB64 && env.encDesc, 'Expected valid media envelope');
    const dec = await JCA.decryptMediaEnvelope(env, sessionKey);
    const elapsedMs = Date.now() - t0;
    assert(dec && ArrayBuffer.isView(dec.rawBytes), 'Decrypted media envelope missing rawBytes');
    assert.strictEqual(dec.checksum, env.checksum, 'Checksum mismatch');
    assert.strictEqual(Buffer.compare(Buffer.from(dec.rawBytes), Buffer.from(payload)), 0, 'Decrypted bytes mismatch');
    assert(elapsedMs < 2000, `1 MB media envelope round-trip too slow: ${elapsedMs}ms`);

    // Tamper detection
    const tampered = Object.assign({}, env, {
      mediaCipherB64: env.mediaCipherB64.slice(0, -4) + (env.mediaCipherB64.endsWith('AAAA') ? 'BBBB' : 'AAAA')
    });
    const bad = await JCA.decryptMediaEnvelope(tampered, sessionKey);
    assert.strictEqual(bad, null, 'Tampered media envelope must fail authentication/integrity and return null');
  });

  await testAsync('JCA.generateIdentityKeyPair returns valid SPKI publicKeyB64', async () => {
    const kp = await JCA.generateIdentityKeyPair();
    assert(kp && typeof kp.publicKeyB64 === 'string' && kp.publicKeyB64.length > 20, 'Must generate non-empty publicKeyB64');
  });

  test('JFE.getChatKey determinism across DM & Group chats', () => {
    const engineCode = fs.readFileSync(path.join(ROOT, 'js', 'firebase-engine.js'), 'utf8');
    const { ctx: feCtx, win: feWin } = createDomSandbox({
      firebase: {
        apps: [],
        database: { ServerValue: { TIMESTAMP: 1, increment: (n) => n } }
      }
    });
    vm.runInContext(cryptoCode, feCtx);
    vm.runInContext(engineCode, feCtx);
    const JFE = feWin.JFE;

    JFE.uid = 'uid_alice';
    const k1 = JFE.getChatKey('dm_uid_alice__uid_bob', { peerUid: 'uid_bob' });
    const k2 = JFE.getChatKey('dm_uid_alice__uid_bob', null);
    JFE.uid = 'uid_bob';
    const k3 = JFE.getChatKey('dm_uid_alice__uid_bob', { peerUid: 'uid_alice' });
    assert.strictEqual(k1, 'uid_alice:uid_bob');
    assert.strictEqual(k2, 'uid_alice:uid_bob');
    assert.strictEqual(k3, 'uid_alice:uid_bob');

    const kg1 = JFE.getChatKey('grp_room_42', { kind: 'group' });
    const kg2 = JFE.getChatKey('grp_room_42', { kind: 'group' });
    assert.strictEqual(kg1, kg2);
    assert.strictEqual(kg1, 'jchatt:chat:grp_room_42');
  });

  // ----------------------------------------------------------------
  // 3. Sound Engine & Duolingo .hla Haptic Presets (JCSOUND)
  // ----------------------------------------------------------------
  console.log('\n3) Sound Engine & Haptic Waveforms (JCSOUND)');

  const soundCode = fs.readFileSync(path.join(ROOT, 'js', 'sound-engine.js'), 'utf8');
  const vibCalls = [];
  const nativeWaveformCalls = [];
  const oscCalls = [];

  class MockAudioContext {
    constructor() {
      this.state = 'running';
      this.currentTime = 0;
      this.destination = {};
    }
    resume() { return Promise.resolve(); }
    createOscillator() {
      const o = {
        type: 'sine',
        frequency: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} },
        connect: () => {},
        start: () => { oscCalls.push(o.type); },
        stop: () => {}
      };
      return o;
    }
    createGain() {
      return {
        gain: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} },
        connect: () => {}
      };
    }
    createBiquadFilter() {
      return { type: 'lowpass', frequency: { setValueAtTime: () => {} }, connect: () => {} };
    }
  }

  const { ctx: sndCtx, win: sndWin } = createDomSandbox({
    AudioContext: MockAudioContext,
    LV: { settings: { soundEffects: true, vibration: true } },
    navigator: {
      userActivation: { hasBeenActive: true },
      vibrate: (pat) => { vibCalls.push(pat); return true; }
    },
    AndroidSync: {
      vibrateWaveform: (tJson, aJson) => { nativeWaveformCalls.push({ tJson, aJson }); }
    }
  });
  vm.runInContext(soundCode, sndCtx);
  const JCSOUND = sndWin.JCSOUND;

  const hlaPresets = ['cta_press', 'cta_release', 'node_tap', 'checkmark', 'correct', 'notification', 'onboarding_step', 'shake'];
  const legacyHaptics = ['selection', 'success', 'warning', 'error', 'press', 'release', 'heavy', 'medium', 'light'];

  test('JCSOUND.haptic supports all Duolingo .hla presets & legacy keys with valid AndroidSync waveform payloads', () => {
    hlaPresets.concat(legacyHaptics).forEach((kind) => {
      const beforeNative = nativeWaveformCalls.length;
      const beforeWeb = vibCalls.length;
      JCSOUND.haptic(kind);
      const firedNative = nativeWaveformCalls.length > beforeNative;
      const firedWeb = vibCalls.length > beforeWeb;
      assert(firedNative || firedWeb, `Haptic "${kind}" did not trigger native waveform or web vibrate`);
      if (firedNative) {
        const last = nativeWaveformCalls[nativeWaveformCalls.length - 1];
        const timings = JSON.parse(last.tJson);
        const amps = JSON.parse(last.aJson);
        assert(Array.isArray(timings) && timings.length > 0, `Timings must be non-empty array for "${kind}"`);
        assert(Array.isArray(amps) && amps.length === timings.length, `Amplitudes length must match timings for "${kind}"`);
        timings.forEach((t) => assert(typeof t === 'number' && t >= 0, `Invalid timing ${t} for "${kind}"`));
        amps.forEach((a) => assert(typeof a === 'number' && a >= 0 && a <= 255, `Invalid amplitude ${a} for "${kind}"`));
      }
    });
  });

  test('JCSOUND.haptic falls back to navigator.vibrate when AndroidSync is absent', () => {
    const webOnlyVibs = [];
    const { ctx: webCtx, win: webWin } = createDomSandbox({
      AudioContext: MockAudioContext,
      LV: { settings: { soundEffects: true, vibration: true } },
      navigator: {
        userActivation: { hasBeenActive: true },
        vibrate: (pat) => { webOnlyVibs.push(pat); return true; }
      }
    });
    vm.runInContext(soundCode, webCtx);
    hlaPresets.concat(legacyHaptics).forEach((kind) => {
      const prev = webOnlyVibs.length;
      webWin.JCSOUND.haptic(kind);
      assert(webOnlyVibs.length > prev, `Web navigator.vibrate fallback did not fire for "${kind}"`);
    });
  });

  test('JCSOUND exposes and executes all required SFX methods', () => {
    const requiredMethods = [
      'playTap', 'playCtaPress', 'playCtaRelease', 'playMsgSent', 'playMsgReceived',
      'playReaction', 'playVoiceStart', 'playVoiceStop', 'playOnboardingStep',
      'playStreakStep', 'playSwitch', 'playSuccess', 'playError', 'playMascotPurr'
    ];
    requiredMethods.forEach((fnName) => {
      assert.strictEqual(typeof JCSOUND[fnName], 'function', `JCSOUND.${fnName} must be a function`);
    });
    const beforeOsc = oscCalls.length;
    JCSOUND.playTap();
    JCSOUND.playCtaPress();
    JCSOUND.playCtaRelease();
    JCSOUND.playMsgSent();
    JCSOUND.playMsgReceived();
    JCSOUND.playReaction();
    JCSOUND.playVoiceStart();
    JCSOUND.playVoiceStop();
    JCSOUND.playOnboardingStep(3);
    JCSOUND.playStreakStep(2);
    JCSOUND.playSwitch(true);
    JCSOUND.playSuccess();
    JCSOUND.playError();
    JCSOUND.playMascotPurr();
    assert(oscCalls.length > beforeOsc + 10, 'SFX methods must synthesize Web Audio tones');
  });

  // ----------------------------------------------------------------
  // 4. CSS Tokens, Motion & web.html Contract
  // ----------------------------------------------------------------
  console.log('\n4) CSS Design Tokens & web.html Contract');

  test('styles.css defines Duolingo design tokens, duoShake, .duo-prog, .duo-speech & typography', () => {
    const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
    [
      '--duo-owl', '--duo-macaw', '--duo-bee', '--duo-fox', '--duo-cardinal',
      '--duo-peacock', '--duo-snow', '--duo-polar', '--duo-swan', '--duo-eel',
      'duoShake', '.duo-prog', '.duo-speech', 'Nunito', 'Inter', 'JetBrains Mono',
      'prefers-reduced-motion'
    ].forEach((token) => {
      assert(css.includes(token), `styles.css missing required token/rule: ${token}`);
    });
  });

  test('web.html loads Nunito/Inter/JetBrains Mono, theme-color, and clean 6-script bundle', () => {
    const webHtml = fs.readFileSync(path.join(ROOT, 'web.html'), 'utf8');
    assert(webHtml.includes('Nunito'), 'web.html must load Nunito font');
    assert(webHtml.includes('Inter'), 'web.html must load Inter font');
    assert(webHtml.includes('JetBrains+Mono') || webHtml.includes('JetBrains Mono'), 'web.html must load JetBrains Mono font');
    assert(/<meta\s+name="theme-color"/i.test(webHtml), 'web.html must declare theme-color meta tag');
    assert(!webHtml.includes('landing-page.js'), 'web.html must remove stale landing-page.js reference');
    [
      './js/crypto-and-assets.js',
      './js/sound-engine.js',
      './js/firebase-engine.js',
      './js/screens-core.js',
      './js/screens-extra.js',
      './js/web-and-app.js'
    ].forEach((src) => {
      assert(webHtml.includes(src), `web.html missing canonical script: ${src}`);
    });
  });

  // ----------------------------------------------------------------
  // 5. Android MainActivity.java Native Bridge Contract
  // ----------------------------------------------------------------
  console.log('\n5) Android MainActivity.java Native Bridge Contract');

  test('MainActivity.java contains guarded vibrateWaveform & runOnUiThread setSystemBarTheme', () => {
    const javaPath = path.join(ROOT, 'jchatt_web_v2', 'android', 'app', 'src', 'main', 'java', 'com', 'jjcoders', 'jchatt', 'MainActivity.java');
    const java = fs.readFileSync(javaPath, 'utf8');
    assert(/public\s+void\s+vibrateWaveform\s*\(\s*String\s+\w+\s*,\s*String\s+\w+\s*\)/.test(java), 'MainActivity.java missing vibrateWaveform(String, String)');
    assert(java.includes('hasAmplitudeControl()'), 'vibrateWaveform must check vibrator.hasAmplitudeControl()');
    assert(java.includes('VibratorManager'), 'vibrateWaveform must support VibratorManager on API 31+');
    assert(java.includes('VibrationEffect.createWaveform'), 'vibrateWaveform must call VibrationEffect.createWaveform');
    assert(/try\s*\{[\s\S]*vibrateWaveform|vibrateWaveform[\s\S]*try\s*\{/.test(java), 'vibrateWaveform must wrap JSON/vibrator calls in try/catch');

    assert(/public\s+void\s+setSystemBarTheme\s*\(\s*boolean\s+\w+\s*\)/.test(java), 'MainActivity.java missing setSystemBarTheme(boolean)');
    const idx = java.indexOf('setSystemBarTheme');
    const slice = java.slice(idx, idx + 1800);
    assert(slice.includes('runOnUiThread'), 'setSystemBarTheme must run UI bar updates inside runOnUiThread');
  });

  // ----------------------------------------------------------------
  // Summary
  // ----------------------------------------------------------------
  console.log('\n================================================================');
  console.log(`SUMMARY: ${passed}/${total} tests passed`);
  if (failures.length) {
    console.log('Failures:');
    failures.forEach((f) => console.log(`  - ${f.name}: ${f.error}`));
    console.log('================================================================\n');
    process.exit(1);
  }
  console.log('ALL CORE UNIT & CONTRACT TESTS PASSED (100%)');
  console.log('================================================================\n');
}

main().catch((err) => {
  console.error('Fatal runner error:', err);
  process.exit(1);
});
