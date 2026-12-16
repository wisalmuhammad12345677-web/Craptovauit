import { deriveAesKey, encodeBase64Url, getCryptoProvider, randomBytes } from '../utils/cryptoHelpers.js'
import {
  createEncryptedContainer,
  createAuthenticatedHeader,
  CryptoVaultFormatError,
  ENCRYPTED_FILE_EXTENSION,
  ENCRYPTED_FILE_MIME,
  FILE_FORMAT_VERSION,
  parseEncryptedContainer,
  sanitizeFileName,
} from './fileFormatService.js'

export const PBKDF2_ITERATIONS = 600_000
const SALT_LENGTH = 16
const IV_LENGTH = 12
const PASSWORD_MAX_BYTES = 1024

function validateFile(file) {
  if (!file || typeof file.arrayBuffer !== 'function' || !Number.isSafeInteger(file.size) || file.size < 0) {
    throw new TypeError('Choose a valid file to continue.')
  }
  if (file.size > Number.MAX_SAFE_INTEGER - 16) {
    throw new RangeError('This file is too large to process safely.')
  }
}

function validatePassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    throw new TypeError('Enter a password to continue.')
  }
  if (new TextEncoder().encode(password).byteLength > PASSWORD_MAX_BYTES) {
    throw new RangeError('The password is too long to process safely.')
  }
}

function fileMetadata(file, salt, iv) {
  const originalName = sanitizeFileName(file.name)
  const requestedType = typeof file.type === 'string' ? file.type.toLowerCase() : ''
  const originalType = /^[\w!#$&^_.+-]+\/[\w!#$&^_.+-]+$/u.test(requestedType) ? requestedType : ''
  return {
    version: FILE_FORMAT_VERSION,
    cipher: 'AES-256-GCM',
    kdf: 'PBKDF2-HMAC-SHA-256',
    keyLength: 256,
    iterations: PBKDF2_ITERATIONS,
    salt: encodeBase64Url(salt),
    iv: encodeBase64Url(iv),
    originalName,
    originalType,
    originalSize: file.size,
  }
}

/**
 * Encrypt a browser File/Blob with a fresh PBKDF2 salt and AES-GCM IV.
 * Returns the portable encrypted Blob and public, non-secret file metadata.
 */
export async function encryptFile(file, password) {
  validateFile(file)
  validatePassword(password)

  const [plaintext, salt, iv] = await Promise.all([
    file.arrayBuffer(),
    Promise.resolve(randomBytes(SALT_LENGTH)),
    Promise.resolve(randomBytes(IV_LENGTH)),
  ])
  const metadata = fileMetadata(file, salt, iv)
  const key = await deriveAesKey(password, salt, PBKDF2_ITERATIONS, ['encrypt'])
  const authenticatedHeader = createAuthenticatedHeader(metadata)
  const ciphertext = new Uint8Array(await getCryptoProvider().subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: authenticatedHeader.authenticatedData, tagLength: 128 },
    key,
    plaintext,
  ))
  const container = createEncryptedContainer(metadata, ciphertext)
  const blob = new Blob([container.bytes], { type: ENCRYPTED_FILE_MIME })
  return {
    blob,
    metadata: {
      ...metadata,
      encryptedName: `${metadata.originalName}${ENCRYPTED_FILE_EXTENSION}`,
      encryptedSize: blob.size,
    },
  }
}

/**
 * Decrypt a CryptoVault Blob/File. Authentication failures intentionally share
 * one message so callers cannot distinguish a wrong password from tampering.
 * The returned File is a Blob with the authenticated original name and MIME type.
 */
export async function decryptFile(encryptedFile, password) {
  validatePassword(password)
  const parsed = await parseEncryptedContainer(encryptedFile)
  const key = await deriveAesKey(password, parsed.salt, parsed.metadata.iterations, ['decrypt'])

  let plaintext
  try {
    plaintext = await getCryptoProvider().subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: parsed.iv,
        additionalData: parsed.authenticatedData,
        tagLength: 128,
      },
      key,
      parsed.ciphertext,
    )
  } catch {
    throw new CryptoVaultFormatError(
      'AUTHENTICATION_FAILED',
      'Decryption failed. Check the password or use an unmodified, complete CryptoVault file.',
    )
  }

  const restored = new File([plaintext], parsed.metadata.originalName, {
    type: parsed.metadata.originalType,
  })
  return restored
}
