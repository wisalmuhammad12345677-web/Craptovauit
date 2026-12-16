import test from 'node:test'
import assert from 'node:assert/strict'
import { File } from 'node:buffer'
import { MAX_ENCRYPTED_UI_FILE_SIZE, MAX_UI_FILE_SIZE, validateSelectedFile } from '../src/utils/fileValidation.js'

test('accepts empty files and ordinary encryption inputs', () => {
  assert.equal(validateSelectedFile(new File([], 'empty.txt'), 'encrypt'), '')
  assert.equal(validateSelectedFile(new File(['text'], 'notes.txt'), 'encrypt'), '')
})

test('rejects non-CryptoVault files in the decrypt selector', () => {
  assert.match(validateSelectedFile(new File(['text'], 'notes.txt'), 'decrypt'), /\.cvault/u)
})

test('enforces browser memory limits and allows container overhead for decrypt files', () => {
  const tooLarge = new File([new Uint8Array(MAX_UI_FILE_SIZE + 1)], 'large.bin')
  const encryptedAtLimit = new File([new Uint8Array(MAX_ENCRYPTED_UI_FILE_SIZE)], 'large.cvault')
  assert.match(validateSelectedFile(tooLarge, 'encrypt'), /100 MB/u)
  assert.equal(validateSelectedFile(encryptedAtLimit, 'decrypt'), '')
})
