/** Return the browser's native Web Crypto provider or fail closed. */
export function getCryptoProvider() {
  const provider = globalThis.crypto
  if (!provider?.subtle || typeof provider.getRandomValues !== 'function') {
    throw new Error('Web Crypto API is unavailable in this browser context.')
  }
  return provider
}

/** Generate cryptographically secure random bytes. */
export function randomBytes(length) {
  if (!Number.isInteger(length) || length < 1 || length > 65536) {
    throw new RangeError('Random byte length is outside the supported range.')
  }
  const bytes = new Uint8Array(length)
  getCryptoProvider().getRandomValues(bytes)
  return bytes
}

/** Convert a UTF-8 string to bytes without changing the original password. */
export function encodeUtf8(value) {
  return new TextEncoder().encode(value)
}

/** Convert bytes to unpadded base64url for compact file metadata. */
export function encodeBase64Url(bytes) {
  let binary = ''
  const chunkSize = 0x8000
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize))
  }
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/u, '')
}

/** Decode strict, unpadded base64url metadata. */
export function decodeBase64Url(value, expectedLength) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]+$/u.test(value)) {
    throw new TypeError('Invalid encoded cryptographic metadata.')
  }
  const standard = value.replaceAll('-', '+').replaceAll('_', '/')
  const padded = standard + '='.repeat((4 - (standard.length % 4)) % 4)
  let binary
  try {
    binary = atob(padded)
  } catch {
    throw new TypeError('Invalid encoded cryptographic metadata.')
  }
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))
  if (expectedLength !== undefined && bytes.length !== expectedLength) {
    throw new TypeError('Invalid cryptographic metadata length.')
  }
  if (encodeBase64Url(bytes) !== value) {
    throw new TypeError('Non-canonical cryptographic metadata.')
  }
  return bytes
}

/** Derive a non-extractable AES-256-GCM key using PBKDF2-HMAC-SHA-256. */
export async function deriveAesKey(password, salt, iterations, usages) {
  const provider = getCryptoProvider()
  const material = await provider.subtle.importKey(
    'raw',
    encodeUtf8(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return provider.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    usages,
  )
}

/** Concatenate byte arrays into a new byte array. */
export function concatBytes(...parts) {
  const totalLength = parts.reduce((total, part) => total + part.byteLength, 0)
  const result = new Uint8Array(totalLength)
  let offset = 0
  for (const part of parts) {
    result.set(part, offset)
    offset += part.byteLength
  }
  return result
}
