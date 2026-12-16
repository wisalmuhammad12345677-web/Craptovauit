import { concatBytes, decodeBase64Url, encodeUtf8 } from '../utils/cryptoHelpers.js'

export const FILE_FORMAT_VERSION = 1
export const ENCRYPTED_FILE_EXTENSION = '.cvault'
export const ENCRYPTED_FILE_MIME = 'application/vnd.cryptovault.encrypted'
export const MAX_HEADER_BYTES = 16 * 1024
const MAGIC = encodeUtf8('CVLT')
const PREFIX_LENGTH = 9 // 4-byte magic + 1-byte version + 4-byte header length
const GCM_TAG_BYTES = 16
const MIN_ITERATIONS = 600_000
const MAX_ITERATIONS = 2_000_000
const UTF8 = new TextDecoder('utf-8', { fatal: true })

export class CryptoVaultFormatError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'CryptoVaultFormatError'
    this.code = code
  }
}

/** Strip path separators and control characters before using an embedded name. */
export function sanitizeFileName(name) {
  const leafName = String(name || 'decrypted-file').split(/[\\/]/u).pop()
  const cleaned = Array.from(leafName)
    .filter((character) => character.codePointAt(0) >= 0x20 && character.codePointAt(0) !== 0x7f)
    .join('').trim().slice(0, 255)
  return cleaned || 'decrypted-file'
}

function validateMetadata(metadata, encryptedPayloadLength) {
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
    throw new CryptoVaultFormatError('INVALID_METADATA', 'The encrypted file metadata is invalid.')
  }
  if (metadata.version !== FILE_FORMAT_VERSION) {
    throw new CryptoVaultFormatError('UNSUPPORTED_VERSION', 'This CryptoVault file version is not supported.')
  }
  if (metadata.cipher !== 'AES-256-GCM' || metadata.kdf !== 'PBKDF2-HMAC-SHA-256' || metadata.keyLength !== 256) {
    throw new CryptoVaultFormatError('INVALID_METADATA', 'The encrypted file uses unsupported cryptographic settings.')
  }
  if (!Number.isSafeInteger(metadata.iterations) || metadata.iterations < MIN_ITERATIONS || metadata.iterations > MAX_ITERATIONS) {
    throw new CryptoVaultFormatError('INVALID_METADATA', 'The encrypted file key-derivation settings are invalid.')
  }
  if (!Number.isSafeInteger(metadata.originalSize) || metadata.originalSize < 0 || metadata.originalSize + GCM_TAG_BYTES !== encryptedPayloadLength) {
    throw new CryptoVaultFormatError('INVALID_METADATA', 'The encrypted file size metadata is invalid.')
  }
  if (typeof metadata.originalName !== 'string' || metadata.originalName.length < 1 || metadata.originalName.length > 255 || sanitizeFileName(metadata.originalName) !== metadata.originalName) {
    throw new CryptoVaultFormatError('INVALID_METADATA', 'The encrypted file name metadata is invalid.')
  }
  if (typeof metadata.originalType !== 'string' || metadata.originalType.length > 127 || (metadata.originalType && !/^[\w!#$&^_.+-]+\/[\w!#$&^_.+-]+$/u.test(metadata.originalType))) {
    throw new CryptoVaultFormatError('INVALID_METADATA', 'The encrypted file type metadata is invalid.')
  }
  try {
    decodeBase64Url(metadata.salt, 16)
    decodeBase64Url(metadata.iv, 12)
  } catch {
    throw new CryptoVaultFormatError('INVALID_METADATA', 'The encrypted file cryptographic metadata is invalid.')
  }
}

/**
 * Build the versioned container. The exact prefix and serialized JSON header
 * are returned as AAD so format and file metadata are authenticated by GCM.
 */
export function createAuthenticatedHeader(metadata) {
  const headerBytes = encodeUtf8(JSON.stringify(metadata))
  if (headerBytes.byteLength > MAX_HEADER_BYTES) {
    throw new CryptoVaultFormatError('INVALID_METADATA', 'The encrypted file metadata is too large.')
  }
  validateMetadata(metadata, metadata.originalSize + GCM_TAG_BYTES)

  const prefix = new Uint8Array(PREFIX_LENGTH)
  prefix.set(MAGIC, 0)
  prefix[4] = FILE_FORMAT_VERSION
  new DataView(prefix.buffer).setUint32(5, headerBytes.byteLength, false)
  const authenticatedData = concatBytes(prefix, headerBytes)
  return { authenticatedData, headerBytes }
}

export function createEncryptedContainer(metadata, ciphertext) {
  validateMetadata(metadata, ciphertext.byteLength)
  const { authenticatedData } = createAuthenticatedHeader(metadata)
  return { bytes: concatBytes(authenticatedData, ciphertext), authenticatedData }
}

/** Read and validate a CryptoVault container before deriving a key. */
export async function parseEncryptedContainer(file) {
  if (!file || typeof file.arrayBuffer !== 'function' || !Number.isSafeInteger(file.size)) {
    throw new CryptoVaultFormatError('INVALID_FORMAT', 'This is not a valid CryptoVault encrypted file.')
  }
  if (file.size < PREFIX_LENGTH + 2 + GCM_TAG_BYTES) {
    throw new CryptoVaultFormatError('INVALID_FORMAT', 'This is not a valid CryptoVault encrypted file.')
  }

  const bytes = new Uint8Array(await file.arrayBuffer())
  if (bytes.byteLength !== file.size || MAGIC.some((byte, index) => bytes[index] !== byte)) {
    throw new CryptoVaultFormatError('INVALID_FORMAT', 'This is not a valid CryptoVault encrypted file.')
  }
  if (bytes[4] !== FILE_FORMAT_VERSION) {
    throw new CryptoVaultFormatError('UNSUPPORTED_VERSION', 'This CryptoVault file version is not supported.')
  }

  const headerLength = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(5, false)
  if (headerLength < 2 || headerLength > MAX_HEADER_BYTES || PREFIX_LENGTH + headerLength + GCM_TAG_BYTES > bytes.byteLength) {
    throw new CryptoVaultFormatError('INVALID_FORMAT', 'The CryptoVault file header is invalid.')
  }

  const headerStart = PREFIX_LENGTH
  const headerEnd = headerStart + headerLength
  let metadata
  try {
    metadata = JSON.parse(UTF8.decode(bytes.subarray(headerStart, headerEnd)))
  } catch {
    throw new CryptoVaultFormatError('INVALID_FORMAT', 'The CryptoVault file header is invalid.')
  }

  const ciphertext = bytes.subarray(headerEnd)
  validateMetadata(metadata, ciphertext.byteLength)
  return {
    metadata,
    salt: decodeBase64Url(metadata.salt, 16),
    iv: decodeBase64Url(metadata.iv, 12),
    ciphertext,
    authenticatedData: bytes.subarray(0, headerEnd),
  }
}
