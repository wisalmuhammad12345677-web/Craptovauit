import {
  Archive, Eye, FileCheck2, Fingerprint, KeyRound, Link2Off, LockKeyhole,
  MonitorCog, RefreshCw, ScanEye, ShieldAlert, ShieldCheck, Smartphone,
  UserRoundCheck, UsersRound, Vault,
} from 'lucide-react'

export const securityTipCategories = [
  {
    name: 'Password security', icon: KeyRound, intro: 'Protect the secret that unlocks your files.',
    tips: [
      { icon: KeyRound, title: 'Use a long, unique passphrase', text: 'Choose several unrelated words or a long phrase. Do not reuse an account password for an encrypted file.' },
      { icon: Vault, title: 'Use a reputable password manager', text: 'A password manager can create and retain unique passwords so you do not need to keep them in notes or messages.' },
      { icon: LockKeyhole, title: 'Share passwords separately', text: 'If you send an encrypted file to someone, use a different trusted channel for the password. Confirm who will receive it.' },
      { icon: Fingerprint, title: 'Protect recovery and sign-in accounts', text: 'Use multi-factor authentication on email and password-manager accounts that could expose your other credentials.' },
    ],
  },
  {
    name: 'File protection', icon: FileCheck2, intro: 'Handle files carefully before, during, and after encryption.',
    tips: [
      { icon: ShieldCheck, title: 'Encrypt before sharing sensitive files', text: 'Use encryption when files may pass through shared drives, email, or removable media. Verify the recipient can open the format first.' },
      { icon: UserRoundCheck, title: 'Check recipients and destinations', text: 'Confirm addresses, shared-drive permissions, and download links before sending confidential documents.' },
      { icon: MonitorCog, title: 'Keep your device updated', text: 'Install operating-system and browser security updates. Encryption cannot protect an active session on a compromised device.' },
      { icon: Eye, title: 'Remember what encryption does not hide', text: 'CryptoVault encrypts file content, but the container header includes the original filename, MIME type, salt, IV, and work factor.' },
    ],
  },
  {
    name: 'Online safety', icon: ShieldAlert, intro: 'Reduce the chance that malicious links or downloads reach your files.',
    tips: [
      { icon: Link2Off, title: 'Treat unexpected links with care', text: 'Check the sender and domain independently before signing in or downloading a file from an unexpected message.' },
      { icon: ScanEye, title: 'Verify a request through another channel', text: 'If a message urgently asks for a payment, password, or confidential document, contact the person using a known number or address.' },
      { icon: Archive, title: 'Be cautious with attachments', text: 'Do not open unexpected archives or documents just because they came from a familiar name; accounts can be compromised.' },
      { icon: Smartphone, title: 'Install software from trusted sources', text: 'Use official vendor stores or websites and avoid browser extensions or “security tools” from unverified download pages.' },
    ],
  },
  {
    name: 'Data privacy', icon: Eye, intro: 'Limit exposure of both file contents and identifying details.',
    tips: [
      { icon: Eye, title: 'Share only what is needed', text: 'Remove unnecessary personal details before sending a document, spreadsheet, or screenshot.' },
      { icon: UsersRound, title: 'Review access permissions', text: 'Use the smallest audience that needs a file. Remove old sharing access when the work is complete.' },
      { icon: FileCheck2, title: 'Check metadata before publication', text: 'Documents and images can include names, locations, comments, or revision history. Review metadata before publishing.' },
      { icon: LockKeyhole, title: 'Lock shared devices when you step away', text: 'Close confidential documents and sign out of accounts on public or shared computers.' },
    ],
  },
  {
    name: 'Backup practices', icon: RefreshCw, intro: 'Keep a recovery path for loss, damage, or forgotten credentials.',
    tips: [
      { icon: Archive, title: 'Keep more than one separate copy', text: 'Maintain backups on separate storage or services so one device failure does not destroy every copy.' },
      { icon: RefreshCw, title: 'Test that backups restore', text: 'Occasionally restore a sample file. A backup is useful only if it can be read when needed.' },
      { icon: LockKeyhole, title: 'Back up encrypted files and passwords', text: 'Keep the encrypted file and its password safely available through separate recovery paths. CryptoVault cannot recover a lost password.' },
      { icon: ShieldCheck, title: 'Keep one backup isolated', text: 'A disconnected or otherwise protected backup can reduce exposure to malware that reaches a computer and its connected drives.' },
    ],
  },
]
