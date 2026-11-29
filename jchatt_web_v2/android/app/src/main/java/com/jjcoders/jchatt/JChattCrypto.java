package com.jjcoders.jchatt;

import android.util.Base64;
import org.json.JSONObject;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;

import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/**
 * Bit-exact Java interoperability for JChatt v3 Double-Ratchet & AES-256-GCM envelopes.
 * Allows closed-app Android services and notification inline replies to decrypt previews
 * and encrypt replies identically to js/crypto-and-assets.js.
 */
public final class JChattCrypto {
    private static final String PREFIX_V3 = "enc:v3:ratchet:";
    private static final SecureRandom RNG = new SecureRandom();

    private JChattCrypto() {}

    public static String deriveChatKey(String myUid, String chatId, String peerUid) {
        if (chatId != null && chatId.startsWith("dm_")) {
            String raw = chatId.substring(3);
            String[] parts = raw.split("__");
            if (parts.length >= 2) {
                String[] pair = new String[]{parts[0], parts[1]};
                Arrays.sort(pair);
                return pair[0] + ":" + pair[1];
            }
        }
        if (myUid != null && !myUid.isEmpty() && peerUid != null && !peerUid.isEmpty()) {
            String[] pair = new String[]{myUid, peerUid};
            Arrays.sort(pair);
            return pair[0] + ":" + pair[1];
        }
        return "jchatt:chat:" + (chatId != null && !chatId.isEmpty() ? chatId : "global");
    }

    private static byte[] hmacSha256(byte[] key, byte[] data) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(key, "HmacSHA256"));
        return mac.doFinal(data);
    }

    private static byte[] hkdfSha256(byte[] ikm, byte[] salt, byte[] info) throws Exception {
        byte[] prk = hmacSha256(salt, ikm);
        byte[] step1 = new byte[info.length + 1];
        System.arraycopy(info, 0, step1, 0, info.length);
        step1[info.length] = 0x01;
        return hmacSha256(prk, step1);
    }

    private static byte[] deriveMessageKey(String chatKey) throws Exception {
        byte[] ikm = ("jchatt:master:salt:" + chatKey).getBytes(StandardCharsets.UTF_8);
        byte[] salt = "jchatt_v3_ratchet_salt_2026".getBytes(StandardCharsets.UTF_8);
        byte[] info = "jchatt:v3:double-ratchet".getBytes(StandardCharsets.UTF_8);
        byte[] master = hkdfSha256(ikm, salt, info);
        return hmacSha256(master, new byte[]{0x01});
    }

    public static String encryptTextMessage(String text, String chatKey) {
        try {
            JSONObject payload = new JSONObject();
            payload.put("kind", "text");
            payload.put("text", text != null ? text : "");
            byte[] plain = payload.toString().getBytes(StandardCharsets.UTF_8);
            byte[] msgKey = deriveMessageKey(chatKey);

            byte[] iv = new byte[12];
            RNG.nextBytes(iv);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(msgKey, "AES"), new GCMParameterSpec(128, iv));
            byte[] enc = cipher.doFinal(plain);

            byte[] combined = new byte[iv.length + enc.length];
            System.arraycopy(iv, 0, combined, 0, iv.length);
            System.arraycopy(enc, 0, combined, iv.length, enc.length);
            return PREFIX_V3 + Base64.encodeToString(combined, Base64.NO_WRAP);
        } catch (Exception e) {
            return null;
        }
    }

    public static JSONObject decryptEnvelope(String envelopeStr, String chatKey) {
        if (envelopeStr == null || !envelopeStr.startsWith(PREFIX_V3) || chatKey == null) return null;
        String b64 = envelopeStr.substring(PREFIX_V3.length());
        try {
            byte[] msgKey = deriveMessageKey(chatKey);
            byte[] combined = Base64.decode(b64, Base64.DEFAULT);
            if (combined.length > 12) {
                try {
                    byte[] iv = Arrays.copyOfRange(combined, 0, 12);
                    byte[] ct = Arrays.copyOfRange(combined, 12, combined.length);
                    Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
                    cipher.init(Cipher.DECRYPT_MODE, new SecretKeySpec(msgKey, "AES"), new GCMParameterSpec(128, iv));
                    byte[] plain = cipher.doFinal(ct);
                    return new JSONObject(new String(plain, StandardCharsets.UTF_8));
                } catch (Exception ignored) {}
            }
            // Stream cipher fallback compatibility (for non-WebCrypto WebView environments)
            String secretStr = Base64.encodeToString(msgKey, Base64.NO_WRAP);
            byte[] out = new byte[combined.length];
            byte[] block = null;
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            for (int i = 0; i < combined.length; i++) {
                if (i % 32 == 0) {
                    md.reset();
                    block = md.digest((secretStr + ":" + (i / 32)).getBytes(StandardCharsets.UTF_8));
                }
                out[i] = (byte) (combined[i] ^ block[i % 32]);
            }
            return new JSONObject(new String(out, StandardCharsets.UTF_8));
        } catch (Exception e) {
            return null;
        }
    }

    public static String previewFromPayload(JSONObject dec) {
        if (dec == null) return "New encrypted message";
        String txt = dec.optString("text", "").trim();
        if (!txt.isEmpty()) return txt;
        String k = dec.optString("kind", "text");
        if ("photo".equals(k)) return "Photo";
        if ("sticker".equals(k)) return "Sticker";
        if ("voice".equals(k)) return "Voice message";
        if ("poll".equals(k)) return "Poll";
        if ("loc".equals(k)) return "Location pin";
        if ("contact".equals(k)) return "Contact card";
        if ("doc".equals(k)) return "Document";
        return "New encrypted message";
    }
}
