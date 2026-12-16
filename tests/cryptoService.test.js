import test, { before } from 'node:test'
import assert from 'node:assert/strict'
import { File } from 'node:buffer'
import { webcrypto } from 'node:crypto'
import { decryptFile, encryptFile } from '../src/services/cryptoService.js'

before(() => {
  if (!globalThis.crypto) Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true })
})

const password = 'correct horse battery staple · 2026'

function makePdf() {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    '<< /Length 42 >>\nstream\nBT /F1 18 Tf 20 100 Td (Vault test) Tj ET\nendstream',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  let document = '%PDF-1.4\n'
  const offsets = [0]
  objects.forEach((body, index) => {
    offsets.push(Buffer.byteLength(document))
    document += `${index + 1} 0 obj\n${body}\nendobj\n`
  })
  const xrefOffset = Buffer.byteLength(document)
  document += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`
  document += offsets.slice(1).map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')
  document += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  return Buffer.from(document, 'ascii')
}

async function roundTrip(name, type, content) {
  const source = new File([content], name, { type })
  const encrypted = await encryptFile(source, password)
  const restored = await decryptFile(encrypted.blob, password)
  assert.equal(restored.name, name)
  assert.equal(restored.type, type)
  assert.deepEqual(Buffer.from(await restored.arrayBuffer()), Buffer.from(content))
  assert.equal(encrypted.metadata.iterations, 600_000)
  assert.equal(encrypted.metadata.encryptedName, `${name}.cvault`)
  assert.equal('password' in encrypted.metadata, false)
  return encrypted.blob
}

test('encrypts and restores a TXT file byte-for-byte', async () => {
  await roundTrip('notes.txt', 'text/plain', Buffer.from('CryptoVault round-trip test\n', 'utf8'))
})

test('encrypts and restores a PDF file byte-for-byte', async () => {
  await roundTrip('report.pdf', 'application/pdf', makePdf())
})

test('encrypts and restores a PNG image byte-for-byte', async () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/LwAAAABJRU5ErkJggg==', 'base64')
  await roundTrip('pixel.png', 'image/png', png)
})

test('rejects a wrong password with a safe authentication error', async () => {
  const encrypted = await encryptFile(new File(['private'], 'secret.txt', { type: 'text/plain' }), password)
  await assert.rejects(decryptFile(encrypted.blob, 'a different password'), (error) => {
    assert.equal(error.code, 'AUTHENTICATION_FAILED')
    assert.match(error.message, /password or use an unmodified/u)
    return true
  })
})

test('rejects modified ciphertext', async () => {
  const encrypted = await encryptFile(new File(['authenticated bytes'], 'source.txt'), password)
  const bytes = new Uint8Array(await encrypted.blob.arrayBuffer())
  bytes[bytes.length - 1] ^= 0x01
  await assert.rejects(decryptFile(new Blob([bytes]), password), { code: 'AUTHENTICATION_FAILED' })
})

test('rejects modified security metadata through AES-GCM AAD', async () => {
  const encrypted = await encryptFile(new File(['authenticated metadata'], 'source.txt'), password)
  const bytes = new Uint8Array(await encrypted.blob.arrayBuffer())
  const nameOffset = Buffer.from(bytes).indexOf(Buffer.from('source.txt'))
  assert.notEqual(nameOffset, -1)
  bytes[nameOffset] = 'f'.charCodeAt(0)
  await assert.rejects(decryptFile(new Blob([bytes]), password), { code: 'AUTHENTICATION_FAILED' })
})

test('rejects non-CryptoVault file data before password derivation', async () => {
  await assert.rejects(decryptFile(new Blob(['not a CryptoVault file']), password), { code: 'INVALID_FORMAT' })
})

test('rejects an unsafe PBKDF2 iteration count before key derivation', async () => {
  const encrypted = await encryptFile(new File(['bounded work factor'], 'source.txt'), password)
  const bytes = new Uint8Array(await encrypted.blob.arrayBuffer())
  const countOffset = Buffer.from(bytes).indexOf(Buffer.from('"iterations":600000'))
  assert.notEqual(countOffset, -1)
  bytes.set(Buffer.from('100000'), countOffset + Buffer.byteLength('"iterations":'))
  await assert.rejects(decryptFile(new Blob([bytes]), password), { code: 'INVALID_METADATA' })
})

test('supports empty files and restores an empty byte sequence', async () => {
  await roundTrip('empty.txt', 'text/plain', Buffer.alloc(0))
})

test('uses a fresh random salt and IV for each encryption', async () => {
  const source = new File(['same plaintext'], 'same.txt')
  const first = await encryptFile(source, password)
  const second = await encryptFile(source, password)
  assert.notEqual(first.metadata.salt, second.metadata.salt)
  assert.notEqual(first.metadata.iv, second.metadata.iv)
})

test('rejects an empty password without processing file contents', async () => {
  await assert.rejects(encryptFile(new File(['data'], 'file.txt'), ''), /Enter a password/u)
})
