/**
 * AES-256-GCM encryption/decryption for sensitive tokens.
 * Uses Web Crypto API available in Deno runtime.
 */

async function getKey(rawKey: string): Promise<CryptoKey> {
  // Derive a 256-bit key from the raw string using SHA-256
  const keyData = new TextEncoder().encode(rawKey);
  const hash = await crypto.subtle.digest("SHA-256", keyData);
  return crypto.subtle.importKey("raw", hash, { name: "AES-GCM" }, false, [
    "encrypt",
    "decrypt",
  ]);
}

/**
 * Encrypt a plaintext string using AES-256-GCM.
 * Returns a base64 string in format: base64(iv + ciphertext + tag)
 */
export async function encryptToken(
  plaintext: string,
  rawKey: string
): Promise<string> {
  const key = await getKey(rawKey);
  const iv = crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV
  const encoded = new TextEncoder().encode(plaintext);

  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded
  );

  // Concatenate IV + ciphertext (which includes the auth tag)
  const combined = new Uint8Array(iv.length + ciphertext.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(ciphertext), iv.length);

  return btoa(String.fromCharCode(...combined));
}

/**
 * Decrypt a token previously encrypted with encryptToken.
 */
export async function decryptToken(
  encrypted: string,
  rawKey: string
): Promise<string> {
  const key = await getKey(rawKey);
  const combined = Uint8Array.from(atob(encrypted), (c) => c.charCodeAt(0));

  const iv = combined.slice(0, 12);
  const ciphertext = combined.slice(12);

  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    ciphertext
  );

  return new TextDecoder().decode(decrypted);
}
