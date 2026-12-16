# CryptoVault User Guide

CryptoVault is a local browser demonstration of file encryption and decryption. Read the warnings below before using it with important files.

## 1. Install and Start CryptoVault

### Requirements

- Node.js 20.19+ (or 22.12+) and npm.
- A modern browser that supports the Web Crypto API and browser file downloads.
- A secure context for Web Crypto. `localhost` and HTTPS are typical secure contexts.

### Install dependencies

Open PowerShell in the project folder and run:

```powershell
npm.cmd install
```

`npm.cmd` runs npm directly without invoking the PowerShell `npm.ps1` script wrapper.

### Start the development server

```powershell
npm.cmd run dev
```

Open the local URL Vite prints in the terminal, commonly `http://localhost:5173/`.

> **Screenshot placeholder — Figure 1.** Insert a screenshot of the CryptoVault dashboard after it opens in a desktop browser.

## 2. Encrypt a File

1. Choose **Encrypt file** from the sidebar or quick search.
2. Drag one file into the drop area or select **Browse files**.
3. Check the displayed filename, type, and size. The UI accepts original files up to 100 MiB; empty files are allowed.
4. Enter a password and enter it again in **Confirm password**. The strength meter is only a rough estimate based on length and character variety. CryptoVault requires a non-empty password but does not enforce the meter's 12-character advice.
5. Select the eye control to show or hide each password field if needed.
6. Select **Encrypt file** and wait for the loading state to finish.
7. The browser should start downloading a filename ending in `.cvault`. A success notification appears, and the password fields clear.

Each encryption uses a new salt and IV. The encrypted file contains a readable header with the original filename, MIME type, salt, IV, and iteration count. Keep the password separately; there is no recovery function.

> **Screenshot placeholder — Figure 2.** Insert an encryption screenshot with a non-sensitive sample filename. Leave password and confirmation fields blank or obscured.

## 3. Decrypt a File

1. Choose **Decrypt file** from the sidebar or quick search.
2. Select or drop the CryptoVault `.cvault` file you want to restore.
3. Enter the exact password used during encryption.
4. Select **Decrypt file** and wait for the loading state.
5. If authentication succeeds, the browser downloads the original filename with the stored MIME type. The successful decryption appears in session activity.

Wrong passwords and modified ciphertext produce the same authentication error. Invalid container format, unsupported version, and invalid metadata can produce distinct format errors. CryptoVault does not return plaintext unless AES-GCM authentication succeeds.

> **Screenshot placeholder — Figure 3.** Insert a decryption screenshot using a sample encrypted filename. Do not show the password.

## 4. Dashboard and Activity History

The Dashboard counts successful encryption and decryption operations in the current page session. Its chart groups those session operations by day for the last seven days. Before any successful file operation, the figures and activity table are empty/zero rather than sample activity.

Activity History shows successful operations with filename, operation, size, date/time, and status. Use the operation filters and filename search to narrow the list. It does not store passwords, file bytes, keys, salts, or IVs. The record is kept in memory only; reloading the page resets the dashboard and history.

> **Screenshot placeholder — Figure 4.** Insert a screenshot showing a sample session's dashboard totals and activity table. Use files that contain no personal information.

## 5. Security Education, Quiz, and Tips

- **Security Education:** Read the lessons covering encryption/decryption, AES-256-GCM, PBKDF2-HMAC-SHA-256, SHA-256, salt, IV, confidentiality, integrity, authentication, and password-based encryption. Each lesson includes a definition, how it works, why it matters, and an example.
- **Security Awareness Quiz:** Answer 15 multiple-choice questions. Select an option to see feedback and an explanation, then continue. At the end, review the score and explanations for all answers. Use **Restart quiz** to try again.
- **Security Tips:** Select one of five categories: Password security, File protection, Online safety, Data privacy, or Backup practices.
- **About Project:** Review the project objectives, scope, technologies, security properties, limitations, and proposed future work.

> **Screenshot placeholder — Figure 5.** Insert an education/quiz screenshot that shows a question and feedback without exposing personal browser data.

## 6. Common Errors and Troubleshooting

| Message / symptom | What to check |
|---|---|
| File not accepted: choose a `.cvault` file | Decryption accepts CryptoVault container files. Renaming another file to `.cvault` does not make it valid. |
| File exceeds the limit | Select an original file no larger than 100 MiB. Encrypted files may include up to 32 KiB of container overhead. |
| Password incorrect or file modified/corrupted | Re-enter the original password exactly. If it still fails, use an untouched complete `.cvault` file. The app intentionally does not distinguish password failure from authentication failure. |
| Invalid header or metadata | The file may be truncated, malformed, or from an unsupported format version. Select a complete CryptoVault version 1 file. |
| Web Crypto unavailable | Use a supported modern browser and open the app from Vite's localhost URL or another secure context. |
| Download does not appear | Check the browser's download shelf, blocked-download prompt, and download permissions. |
| App dependencies fail to install | Check the Node.js and npm versions, run `npm.cmd install` from the project folder, and read the terminal error. |
| PowerShell says scripts are disabled for `npm` | Use the documented `npm.cmd` commands rather than `npm`. |

## 7. Important Security Warnings

- **Keep the password.** CryptoVault has no password reset or recovery. A lost password means the file cannot be decrypted.
- **Use a long, unique passphrase.** The strength meter is a simple heuristic and cannot reliably estimate guessability.
- **Keep the password separate from the `.cvault` file** when sharing it. Confirm the recipient through a trusted channel.
- **The `.cvault` header is readable.** It reveals the original filename, MIME type, salt, IV, and iteration count. Those fields are authenticated, not encrypted.
- **Local browser processing has limits.** It does not protect an unlocked device, a compromised browser, malicious same-origin scripts, or plaintext while the file is open.
- **Keep backups.** Encryption does not prevent deletion or device failure. Back up important encrypted files and keep their passwords safely recoverable.
- **This is an educational project.** It has not been independently audited or penetration tested and should not be treated as a production-certified security product.
- **Memory use can be high.** The UI allows up to 100 MiB originals and processes complete files in memory.

## 8. Project Verification Commands

From the project folder:

```powershell
npm.cmd run test:crypto
node.exe --test
npm.cmd run build
```
