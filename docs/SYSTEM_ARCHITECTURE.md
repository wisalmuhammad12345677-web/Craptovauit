# CryptoVault System Architecture

## 1. Overview

CryptoVault is a React single-page application. Routing, file workflows, educational pages, and session state all run in the browser. There is no application backend or database. The browser Web Crypto API performs key derivation and AES-GCM operations. Browser Blob URLs initiate downloads.

## 2. Component Architecture

```mermaid
flowchart TD
  Browser[Browser]
  Main[main.jsx / React root]
  Router[App.jsx / React Router]
  Shell[AppShell / navigation and ActivityProvider]
  Dashboard[Dashboard page]
  FilePages[Encrypt and Decrypt pages]
  Activity[Activity page]
  Learn[Education, Tips, About pages]
  Context[ActivityContext / in-memory state]
  Crypto[cryptoService.js]
  Format[fileFormatService.js]
  Helpers[cryptoHelpers.js]
  WebCrypto[Web Crypto API]
  Blob[Blob URL download]

  Browser --> Main --> Router --> Shell
  Shell --> Dashboard
  Shell --> FilePages
  Shell --> Activity
  Shell --> Learn
  Shell --> Context
  Dashboard --> Context
  Activity --> Context
  FilePages --> Context
  FilePages --> Crypto
  Crypto --> Format
  Crypto --> Helpers
  Helpers --> WebCrypto
  Crypto --> WebCrypto
  Crypto --> Blob
```

## 3. Source Responsibilities

| Area | Responsibility |
|---|---|
| `src/main.jsx` | Mounts React under `StrictMode` and imports global styling. |
| `src/App.jsx` | Declares browser routes and lazy page loading. |
| `src/components/AppShell.jsx` | Shared responsive navigation, search navigator, footer, and activity provider. |
| `src/components/UI.jsx` | Reusable page headings, panels, stat cards, links, and activity table. |
| `src/pages/FilePages.jsx` | File selection/drop zone, password inputs, operation state, notification, and browser download flow. |
| `src/services/cryptoService.js` | Validates password/file inputs, derives keys, encrypts/decrypts, and returns blobs/files. |
| `src/services/fileFormatService.js` | Serializes/parses `.cvault`, sanitizes names, and validates format metadata. |
| `src/utils/cryptoHelpers.js` | Web Crypto provider, secure random bytes, PBKDF2 derivation, encoding, and byte helpers. |
| `src/utils/fileValidation.js` | UI extension and size checks. |
| `src/context/ActivityContext.jsx` and related context modules | Stores successful operation metadata in React memory only. |
| `src/data/` | Navigation, lesson, quiz, and security-tip data. |
| `src/pages/` | Dashboard, activity, education, tips, about, and file-operation pages. |

## 4. Encryption Data Flow

```mermaid
sequenceDiagram
  actor User
  participant UI as Encrypt page
  participant Crypto as cryptoService
  participant Helper as cryptoHelpers
  participant Format as fileFormatService
  participant WC as Web Crypto API
  participant Browser
  participant Activity as ActivityContext

  User->>UI: Select file and enter matching passwords
  UI->>UI: Validate file and 100 MiB UI limit
  UI->>Crypto: encryptFile(file, password)
  Crypto->>Crypto: Read file bytes
  Crypto->>Helper: Generate 16-byte salt and 12-byte IV
  Helper->>WC: crypto.getRandomValues()
  Crypto->>Helper: Derive AES key (PBKDF2-HMAC-SHA-256, 600,000)
  Helper->>WC: importKey() then deriveKey()
  Crypto->>Format: Create version 1 metadata/header
  Format-->>Crypto: Prefix + JSON header as AAD
  Crypto->>WC: AES-256-GCM encrypt(payload, IV, AAD)
  WC-->>Crypto: Ciphertext + 128-bit tag
  Crypto->>Format: Build CVLT container
  Crypto-->>UI: Encrypted Blob + safe metadata
  UI->>Browser: Trigger .cvault download via Blob URL
  UI->>Activity: Add successful non-secret activity fields
```

The UI-level size rule is 100 MiB for original files. `cryptoService.encryptFile()` validates file shape and safe numeric size but does not independently enforce the UI's 100 MiB limit. The file is read into memory as a whole.

## 5. Decryption Data Flow

```mermaid
sequenceDiagram
  actor User
  participant UI as Decrypt page
  participant Crypto as cryptoService
  participant Format as fileFormatService
  participant Helper as cryptoHelpers
  participant WC as Web Crypto API
  participant Browser
  participant Activity as ActivityContext

  User->>UI: Select .cvault file and enter password
  UI->>UI: Check extension and encrypted-size limit
  UI->>Crypto: decryptFile(encryptedFile, password)
  Crypto->>Format: Parse and validate container
  Format-->>Crypto: Metadata, salt, IV, ciphertext, exact AAD bytes
  Crypto->>Helper: Derive 256-bit AES key from password and stored salt/count
  Helper->>WC: PBKDF2-HMAC-SHA-256 deriveKey()
  Crypto->>WC: AES-GCM decrypt(ciphertext, IV, AAD)
  alt Tag verifies
    WC-->>Crypto: Plaintext bytes
    Crypto-->>UI: File with authenticated original name and MIME type
    UI->>Browser: Trigger restored-file download
    UI->>Activity: Add successful non-secret activity fields
  else Wrong password or authenticated data modified
    WC-->>Crypto: Authentication failure
    Crypto-->>UI: Generic authentication error
  end
```

The parser rejects malformed magic/version/header/metadata before PBKDF2. The UI also restricts the filename suffix to `.cvault`; the container bytes are still independently validated.

## 6. Version 1 `.cvault` File Format

| Order | Field | Encoding and validation |
|---:|---|---|
| 1 | Magic | Four ASCII bytes: `CVLT`. |
| 2 | Format version | One byte; current supported value is `1`. |
| 3 | Header length | Four-byte unsigned big-endian integer. |
| 4 | Header | UTF-8 JSON, at most 16 KiB. Exact bytes are used as AAD together with fields 1–3. |
| 5 | Encrypted payload | AES-GCM ciphertext followed by the 16-byte authentication tag returned by Web Crypto. |

Header properties: `version`, `cipher`, `kdf`, `keyLength`, `iterations`, `salt`, `iv`, `originalName`, `originalType`, and `originalSize`.

- `salt` is unpadded base64url for exactly 16 decoded bytes.
- `iv` is unpadded base64url for exactly 12 decoded bytes.
- The decryption iteration range is 600,000–2,000,000. Encryption currently writes 600,000.
- `originalSize` must equal encrypted-payload length minus the 16-byte tag.
- The header is authenticated, not encrypted. Filename, MIME type, salt, IV, and iteration count are visible to anyone with the `.cvault` file.

## 7. Session Activity Data Flow

Only after cryptographic operation success does the file page dispatch an activity entry. The entry is projected onto an allow-list of fields: generated row ID, filename, operation, file size in bytes, timestamp, status, and MIME type. The activity context keeps the entries in a React reducer. Dashboard totals and the seven-day chart are derived from that list. Activity search/filtering reads the same list. There is no localStorage, sessionStorage, or database write. A full page reload creates a fresh empty provider state.

```mermaid
flowchart LR
  Operation[Successful operation] --> SafeEntry[Allow-listed activity record]
  SafeEntry --> Memory[React reducer in memory]
  Memory --> Summary[Dashboard counters and chart]
  Memory --> History[Activity table, search, and filters]
  Reload[Page reload / session reset] --> Empty[Empty initial state]
```

## 8. Security Boundaries

- Passwords and plaintext are required in memory while encrypting/decrypting; the app does not add them to activity or browser storage.
- The password is not persisted by application code. Browser-level password-management behavior is outside application control.
- AES-GCM tag failure is reported generically for wrong password or tampered authenticated data.
- File processing is local to the browser; the source has no application upload client or backend.
- A compromised browser/device or malicious same-origin script can still observe data during use.
- Whole-file buffers can create substantial memory pressure near the UI limit.

## 9. Verification Reference

The repository's Node tests cover 11 crypto cases and 10 supporting cases (file validation, session models, and education data). In the documentation run: `npm.cmd run test:crypto` passed 11/11, `node.exe --test` passed 21/21, and `npm.cmd run build` passed. The Node tests do not mount React or automate browser drag-and-drop, password UI, downloads, responsive visuals, or quiz interactions.
