# CryptoVault — Secure File Encryption & Decryption System

## Title Page

**Project:** CryptoVault — Secure File Encryption & Decryption System  
**Course:** Information Security Semester Project  
**Student name:** [Enter student name]  
**Registration number:** [Enter registration number]  
**Department:** [Enter department]  
**University:** [Enter university]  
**Instructor:** [Enter instructor name]  
**Submission date:** [Enter submission date]

> **Screenshot placeholder — Figure 1.** Insert a desktop screenshot of the dashboard. Use sample-free session state where possible; do not show passwords, private documents, or other confidential information.

## Abstract

CryptoVault is a browser-based educational application for encrypting and decrypting files with a password. It uses the Web Crypto API, PBKDF2-HMAC-SHA-256 to derive a key, and AES-256-GCM to encrypt and authenticate file data. Each encrypted file receives a random 16-byte salt and a random 12-byte initialization vector (IV). The version 1 `.cvault` file format stores a JSON metadata header and the encrypted payload; AES-GCM authenticates the header as additional authenticated data (AAD).

File operations take place in the browser. The application has no server-side file processing or database, and its activity history is held in memory for the current page session. The project also includes a dashboard, security lessons, a multiple-choice quiz, categorized security advice, and project information. Tests verify cryptographic round trips and rejection cases, plus session-state, file-validation, and security-content behavior. These checks do not constitute a browser end-to-end test or an independent security audit.

## 1. Introduction and Background

Files are often copied between personal devices, removable media, and shared services. If access controls fail, an unprotected file may disclose its contents. Encryption can reduce that exposure by converting plaintext into ciphertext that requires a key to restore.

CryptoVault demonstrates one password-based file-encryption design using standardized cryptographic primitives exposed by the browser. It is also intended to teach the roles of key derivation, salts, IVs, authenticated encryption, and metadata validation. This is a semester project and is not represented as an audited or production-certified product.

## 2. Problem Statement

Students learning information security need a concrete way to examine file confidentiality and integrity. A static explanation does not show how a password becomes an encryption key, how encrypted data is packaged, or how modified ciphertext is rejected. CryptoVault addresses this learning problem with a local browser workflow and accompanying explanations, while making the system's limits visible.

## 3. Project Objectives

- Demonstrate password-based key derivation using PBKDF2-HMAC-SHA-256.
- Encrypt file bytes with AES-256-GCM through the Web Crypto API.
- Use fresh cryptographically random salt and IV values for each encryption.
- Authenticate the file-format header with AES-GCM AAD and reject invalid or modified data.
- Keep application file processing client-side and activity information in session memory.
- Explain the cryptographic concepts and practical file-security habits to learners.

## 4. Scope

### Included

- React single-page application with dashboard, encrypt, decrypt, activity, education, tips, and about pages.
- Client-side file selection and drag-and-drop, password confirmation for encryption, download of `.cvault` files, and download of restored files.
- Version 1 `.cvault` container parsing and metadata validation.
- Session-only operation history and dashboard figures based on successful operations.
- Ten education lessons, a 15-question quiz, and five categorized security-tip groups.

### Excluded

- Backend, database, accounts, identity verification, password recovery, hosted storage, or server-side encryption.
- Digital signatures, sender identity, team sharing, or cloud backup.
- Streaming encryption for large files.
- Claims of formal standards certification, independent audit, or penetration testing.

## 5. Requirements

### Functional Requirements

| ID | Requirement | Implementation |
|---|---|---|
| FR-1 | Navigate between project pages. | React Router routes within the shared application shell. |
| FR-2 | Encrypt a selected file with a password. | Browser file input/drop zone calls `encryptFile(file, password)`. |
| FR-3 | Download encrypted output. | Encrypted Blob is offered as a `.cvault` download. |
| FR-4 | Decrypt a CryptoVault file. | Parser validates the container; `decryptFile(file, password)` verifies the AES-GCM tag before returning a File. |
| FR-5 | Reject invalid inputs and authentication failures. | File size/extension checks, format/metadata validation, and a generic wrong-password/tampering message. |
| FR-6 | Record successful activity for the current page session. | An in-memory context stores filename, operation, size, timestamp, status, and MIME type. |
| FR-7 | Display current session statistics. | Dashboard counters and seven-day chart derive from the in-memory activity list. |
| FR-8 | Provide security learning content. | Education lessons, quiz, categorized tips, and project information pages. |

### Non-Functional Requirements

- **Privacy:** Application code does not upload selected files or passwords to a CryptoVault backend.
- **Confidentiality and integrity:** AES-GCM encrypts payload data and authenticates the ciphertext and supplied header bytes.
- **Usability:** The responsive interface provides file feedback, operation status, and friendly errors.
- **Session boundary:** Activity is not persisted; reloading the application clears it.
- **Resource boundary:** The UI limits original files to 100 MiB and reads complete files into memory.
- **Compatibility:** A browser with the required Web Crypto, File, Blob, and download APIs is required; Web Crypto is expected to run in a secure context such as localhost or HTTPS.

## 6. Technologies and Tools

| Technology | Role in the project |
|---|---|
| React and JavaScript | UI components, page state, and application logic |
| Vite | Local development server and production build |
| React Router | Client-side page navigation |
| Tailwind CSS | Responsive interface styling |
| Lucide React | Interface icons |
| Recharts | Dashboard activity chart |
| Web Crypto API | PBKDF2, secure random values, AES-GCM encryption/decryption |
| Node.js built-in test runner | Cryptographic and supporting unit tests |
| Oxlint | Static source linting |

## 7. System Architecture

CryptoVault is a client-side single-page application. `App.jsx` declares routes and lazy-loads pages. `AppShell.jsx` provides the shared navigation and wraps the routed content in `ActivityProvider`. The file pages call the isolated `cryptoService.js` API. That service delegates binary container creation and parsing to `fileFormatService.js` and Web Crypto helper work to `cryptoHelpers.js`. Successful operations update in-memory activity state; the dashboard and activity page read this state.

There is no application server or database in this architecture. Browser downloads use Blob object URLs. The complete component and data flow is documented in [SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md).

> **Screenshot placeholder — Figure 2.** Insert a screenshot of the Encrypt File page with a non-sensitive sample filename. Never capture the password field contents.

## 8. Encryption and Decryption Workflow

### Encryption

1. The UI accepts one file, checks that it is a browser file object, and enforces the 100 MiB original-file limit.
2. The user enters and confirms a non-empty password. A visible strength meter gives a rough estimate based on length and character variety; it is not a password-guessing analysis and does not enforce a minimum password length.
3. `encryptFile` reads the file into an `ArrayBuffer`, creates a 16-byte salt and 12-byte IV with `crypto.getRandomValues()`, and validates the password (maximum 1,024 UTF-8 bytes).
4. The password is imported as PBKDF2 material. PBKDF2-HMAC-SHA-256 derives a 256-bit non-extractable AES-GCM key using 600,000 iterations.
5. CryptoVault serializes the versioned metadata header. The binary prefix and exact serialized header bytes are used as AES-GCM AAD.
6. Web Crypto encrypts the file bytes with AES-GCM and a 128-bit tag. The versioned container is returned as a Blob and downloaded with a `.cvault` suffix.
7. On success, passwords are cleared from the UI and an approved set of non-secret activity fields is added to session memory.

### Decryption

1. The UI accepts a file with the `.cvault` suffix and limits the encrypted container to the 100 MiB original-file limit plus container overhead.
2. `decryptFile` parses the binary marker, version, header length, JSON header, and ciphertext. It checks metadata types and bounds before key derivation.
3. The stored salt and iteration count, together with the entered password, are used to derive the key again.
4. AES-GCM verifies the tag using the IV, ciphertext, and exact prefix/header AAD bytes. A wrong password or modified authenticated content fails verification.
5. Only after successful verification does the browser create a File with the stored original name and MIME type, begin a download, and record the successful operation.

The UI intentionally reports wrong passwords and authentication failures with the same friendly message. Malformed format/version/metadata failures can be reported earlier by validation.

## 9. Cryptographic Design and Actual Implementation

### AES-256-GCM

AES is a symmetric block cipher. AES-256 names the 256-bit key size; AES itself operates on 128-bit blocks. GCM is an authenticated-encryption mode that provides confidentiality and verifies a tag over ciphertext and AAD [1][2]. CryptoVault calls `crypto.subtle.encrypt()` and `crypto.subtle.decrypt()` with `{ name: 'AES-GCM', tagLength: 128 }`. Web Crypto returns the ciphertext and authentication tag as the AES-GCM result buffer; the project stores that buffer after the header.

The tag authenticates the encrypted payload. The project also passes the nine-byte binary prefix plus the exact JSON header bytes as AAD. This makes the header and format prefix integrity-protected, but the header remains readable.

### PBKDF2-HMAC-SHA-256

PBKDF2 repeatedly applies a pseudorandom function to password material and a salt to derive key bytes [3][5]. CryptoVault imports the UTF-8 password as PBKDF2 material and calls `deriveKey()` with SHA-256, 600,000 iterations, a 256-bit AES-GCM output, `extractable: false`, and encrypt/decrypt usage. The iteration count is written in the file header. Decryption accepts counts from 600,000 through 2,000,000 before it performs derivation; encryption uses the fixed 600,000 value.

The 600,000 setting is this project's implementation choice. It is not a value prescribed by the cited standards, and its runtime cost depends on the device and browser. The password itself is not the AES key and is not written into the container.

### SHA-256

SHA-256 is a member of the SHA-2 family specified by NIST's Secure Hash Standard [4]. In this project SHA-256 is used as the HMAC hash within PBKDF2. CryptoVault does not use a standalone SHA-256 digest as file encryption or as a replacement for the AES-GCM authentication tag.

### Salt, IV, and Authentication Tag

- **Salt:** 16 bytes from `crypto.getRandomValues()`. The salt is public and is encoded in the header so the same password can derive the same key later. A fresh salt makes per-file derived keys differ in normal use.
- **IV:** 12 bytes (96 bits) from `crypto.getRandomValues()` for each encryption. It is stored in the header and need not be secret. Reuse with the same AES-GCM key must be avoided.
- **Authentication tag:** 128 bits (16 bytes), produced and checked by AES-GCM. It is part of the Web Crypto ciphertext output and is included in the encrypted payload length.
- **AAD:** The full prefix and serialized metadata header. AAD is authenticated but not encrypted.

### Password-Based Encryption

The design converts a user-entered password into a cryptographic key using PBKDF2, then uses that key with AES-GCM. The app requires a non-empty password and limits its UTF-8 encoding to 1,024 bytes; the UI recommends at least 12 characters but does not enforce that recommendation. A weak password can still be guessed, and losing the password makes the file unrecoverable.

## 10. File Format and Validation

Version 1 has the following layout:

| Offset / field | Size | Meaning |
|---|---:|---|
| Magic | 4 bytes | ASCII `CVLT` |
| Format version | 1 byte | Value `1` |
| Header length | 4 bytes | Unsigned big-endian byte length of the UTF-8 JSON header |
| Metadata header | Variable, maximum 16 KiB | Public JSON fields listed below |
| Encrypted payload | Variable | AES-GCM ciphertext followed by its 16-byte tag |

The JSON metadata includes `version`, `cipher`, `kdf`, `keyLength`, `iterations`, base64url `salt`, base64url `iv`, `originalName`, `originalType`, and `originalSize`. The parser validates the magic, version, header length, JSON encoding, supported algorithm identifiers, key length, iteration range, salt and IV lengths, filename and MIME type, and equality between payload length and original size plus tag size. It rejects malformed files before key derivation. The header bytes are subsequently verified as AES-GCM AAD.

The header is not confidential: an observer can read the original filename, MIME type, salt, IV, and iteration count. Validation is not a substitute for authentication; the GCM tag is what verifies that the header and payload match the encryption key.

## 11. Testing Methodology and Results

The Node.js built-in test runner is used for tests in `tests/`. Crypto tests use Node's Web Crypto implementation and compare restored bytes with the exact input. Supporting tests exercise file-selection validation, session summary/reducer logic, education lesson structure, quiz question structure, and tip categories. The React UI is not mounted in these tests.

**Test run for this report:**

| Command | Result |
|---|---|
| `npm.cmd run test:crypto` | 11 tests passed, 0 failed |
| `node.exe --test` | 21 tests passed, 0 failed |
| `npm.cmd run build` | Passed; Vite production bundle generated |

The 11 cryptographic tests cover TXT, PDF-labelled fixture, PNG fixture, wrong password, tampered ciphertext, tampered authenticated filename, invalid format, unsafe iteration count, empty file, fresh salt/IV generation, and empty-password rejection. PDF and PNG checks compare encrypted/decrypted bytes; they do not open the documents in a native viewer. The other ten tests cover file-validation boundaries, activity summaries and reset reducer, safe activity-field filtering, lesson fields, quiz data shape, and tip categories.

No automated browser end-to-end test verifies actual rendered layouts, drag-and-drop, password toggles, browser download behavior, or quiz interaction. No independent audit or penetration test was performed.

> **Screenshot placeholder — Figure 3.** Insert a screenshot of the Decrypt File page showing a sample encrypted filename, with no password or private file content visible.

## 12. Security Features

- Uses Web Crypto primitives rather than a custom cipher.
- Uses secure random generation for per-encryption salt and IV.
- Derives a non-extractable AES key with PBKDF2-HMAC-SHA-256.
- Uses AES-256-GCM authentication for encrypted bytes and header AAD.
- Validates file format metadata and iteration bounds before key derivation.
- Uses the same authentication error for wrong-password and tag-failure cases.
- Keeps history in memory and filters its fields to filename, operation, size, time, status, MIME type, and a generated row ID.
- Source contains no application backend, database, or runtime upload call.

These are implementation properties, not a claim that the whole application is completely secure.

## 13. Limitations and Risks

- The interface permits original files up to 100 MiB. Encryption and parsing read full file data into memory rather than streaming, so memory pressure can be significant.
- The `.cvault` header reveals the filename, MIME type, salt, IV, and work factor, even though it is authenticated.
- The application cannot recover a forgotten password and does not provide sender identity or signatures.
- A compromised browser, device, operating system, or same-origin script could access a password or plaintext while the app is running.
- The UI strength indicator is a simple heuristic; it cannot reliably estimate password guessability.
- Activity is lost on page reload. The app does not maintain a persistent audit log.
- Current tests cover algorithms and supporting data logic but not real browser interactions or a broad browser/device compatibility matrix.
- The project has not had an independent security audit or penetration test.

## 14. Future Improvements

The following are proposals, not implemented features:

- Independent cryptographic and application security review.
- A published, versioned file-format specification with interoperability vectors.
- Web Worker processing and a separately reviewed format for large-file streaming.
- Browser-based end-to-end tests for file selection, downloads, navigation, responsiveness, and quiz interactions.
- More complete accessibility and assistive-technology testing.
- Consider encrypting selected identifying metadata in a carefully versioned future format.
- A documented release process and dependency vulnerability review.

## 15. Conclusion

CryptoVault demonstrates a complete browser-side file-encryption workflow built from Web Crypto PBKDF2 and AES-GCM primitives. Its tests show byte-for-byte round trips and rejection of wrong passwords, tampered content, and invalid containers. The project also explains the cryptographic concepts and its limits. It remains an educational application whose memory use, metadata exposure, password dependency, and lack of independent review should be considered before any sensitive real-world use.

## References

1. NIST, *FIPS 197: Advanced Encryption Standard (AES)*, updated edition. [NIST publication page](https://csrc.nist.gov/pubs/fips/197/final).
2. NIST, *SP 800-38D: Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC*. [NIST publication page](https://csrc.nist.gov/pubs/sp/800/38/d/final).
3. Moriarty, K., Kaliski, B., Rusch, A. and T. Schaad, *RFC 8018: PKCS #5: Password-Based Cryptography Specification Version 2.1*. [RFC Editor](https://www.rfc-editor.org/rfc/rfc8018.html).
4. NIST, *FIPS 180-4: Secure Hash Standard (SHS)*. [Official NIST PDF](https://csrc.nist.gov/files/pubs/fips/180-4/final/docs/fips180-4.pdf).
5. NIST, *SP 800-132: Recommendation for Password-Based Key Derivation: Part 1: Storage Applications*. [NIST publication page](https://csrc.nist.gov/pubs/sp/800/132/final).
6. W3C, *Web Cryptography API, Level 2*. [W3C Recommendation](https://www.w3.org/TR/webcrypto-2/).
7. MDN Web Docs, [`SubtleCrypto.deriveKey()`](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveKey) and [`SubtleCrypto.encrypt()`](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/encrypt).
8. React, [React documentation](https://react.dev/); Vite, [Getting Started](https://vite.dev/guide/).
