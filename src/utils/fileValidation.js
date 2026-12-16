export const MAX_UI_FILE_SIZE = 100 * 1024 * 1024
export const MAX_ENCRYPTED_UI_FILE_SIZE = MAX_UI_FILE_SIZE + 32 * 1024

/** Apply lightweight UI checks before handing a file to the crypto service. */
export function validateSelectedFile(file, mode) {
  if (!file || typeof file.arrayBuffer !== 'function' || !Number.isSafeInteger(file.size) || file.size < 0 || typeof file.name !== 'string') {
    return 'Choose a valid file to continue.'
  }
  const maxSize = mode === 'decrypt' ? MAX_ENCRYPTED_UI_FILE_SIZE : MAX_UI_FILE_SIZE
  if (file.size > maxSize) {
    return mode === 'decrypt'
      ? 'This browser workflow supports encrypted files up to 100 MB plus container metadata.'
      : 'This browser workflow supports original files up to 100 MB.'
  }
  if (mode === 'decrypt' && !file.name.toLowerCase().endsWith('.cvault')) {
    return 'Choose a CryptoVault .cvault file.'
  }
  return ''
}
