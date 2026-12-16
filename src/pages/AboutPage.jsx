import {
  AlertTriangle, ArrowUpRight, BookOpenCheck, Check, Code2, Cpu, Fingerprint,
  Layers3, LockKeyhole, ShieldCheck, Target, Telescope,
} from 'lucide-react'
import { PageHeading, Panel, PanelTitle } from '../components/UI.jsx'

const stack = [
  ['React + JavaScript', 'Reusable component-based interface'],
  ['React Router', 'Client-side navigation between sections'],
  ['Vite', 'Development server and production build'],
  ['Tailwind CSS', 'Responsive interface styling'],
  ['Web Crypto API', 'Browser-native PBKDF2 and AES-GCM operations'],
  ['Recharts', 'Session activity visualization'],
  ['Lucide React', 'Consistent interface icons'],
]

const objectives = [
  'Demonstrate password-based key derivation and authenticated encryption.',
  'Show how salt, IV, integrity, and authentication fit into a file format.',
  'Keep file processing inside the browser without an application backend.',
  'Explain practical security concepts and their limitations to learners.',
]

const scopeItems = [
  ['In scope', 'Client-side file encryption and decryption, a versioned .cvault container, session-only activity, and security education.'],
  ['Out of scope', 'User accounts, password recovery, file hosting, team sharing, cloud backups, and server-side processing.'],
]

const securityFeatures = [
  ['AES-256-GCM', '256-bit derived key with a 128-bit authentication tag.'],
  ['PBKDF2-HMAC-SHA-256', '600,000 iterations; the count is recorded and range-checked in the file format.'],
  ['Fresh random values', '16-byte salt and 12-byte IV generated for each encryption using Web Crypto.'],
  ['Authenticated header', 'Format version and serialized metadata are supplied as AES-GCM additional authenticated data.'],
  ['Memory-only operation', 'Passwords, plaintext, and derived keys are not written to app storage or activity history.'],
  ['Local processing', 'Selected files are handled in the browser and are not sent to a CryptoVault backend.'],
]

const limitations = [
  'The interface limits selected files to 100 MB to reduce browser memory pressure. The engine reads complete files into memory; it does not stream large files.',
  'The .cvault header exposes the original filename, MIME type, salt, IV, and PBKDF2 iteration count. GCM authenticates that metadata but does not conceal it.',
  'A compromised device, browser, or same-origin script may access a password or plaintext while an operation is in progress. Local processing does not remove that risk.',
  'There is no password recovery, sender signature, user authentication, or independent security audit. Losing the password makes the encrypted file unrecoverable.',
]

const improvements = [
  'Commission an independent security review and document a stable, testable file-format specification.',
  'Move expensive file operations to a Web Worker and design a carefully reviewed large-file format.',
  'Add accessibility and browser compatibility testing, including real-device download workflows.',
  'Consider authenticated encryption of selected metadata and a signed release process.',
]

function BulletList({ items, tone = 'cyan' }) {
  const color = tone === 'amber' ? 'text-amber-200' : 'text-emerald-300'
  return <ul className="space-y-3">{items.map((item) => <li key={item} className="flex items-start gap-2.5 text-xs leading-5 text-slate-400"><Check size={14} className={`mt-0.5 shrink-0 ${color}`} />{item}</li>)}</ul>
}

export default function AboutPage() {
  return <>
    <PageHeading eyebrow="Project profile" title="About CryptoVault" description="A university information security project that demonstrates local, password-based file protection and explains the design choices behind it." action={<span className="rounded-full border border-white/[.07] px-3 py-2 text-[10px] text-slate-500">Semester project</span>} />

    <Panel className="mb-5 overflow-hidden p-6 sm:p-8"><div className="absolute -right-16 -top-20 size-64 rounded-full bg-cyan-400/[.06] blur-3xl" /><div className="relative grid gap-7 lg:grid-cols-[minmax(0,1.4fr)_minmax(240px,.6fr)] lg:items-center"><div><div className="mb-5 grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-cyan-300 to-blue-500 text-slate-950"><LockKeyhole size={23} /></div><h2 className="font-display text-xl font-semibold text-white">Project introduction</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">People often need to protect documents before carrying them between devices or sharing them. CryptoVault provides a browser-based demonstration of how password-derived keys and authenticated encryption can protect file contents without uploading them to an application server.</p></div><div className="rounded-2xl border border-white/[.06] bg-slate-950/45 p-5"><p className="text-[10px] font-bold tracking-[.16em] text-cyan-300 uppercase">Core demonstration</p><p className="mt-3 font-display text-lg font-semibold text-white">Password → PBKDF2 → AES-GCM</p><p className="mt-2 text-xs leading-5 text-slate-500">The same password and file metadata let a browser derive the key again for decryption.</p></div></div></Panel>

    <div className="mb-5 grid gap-5 lg:grid-cols-2">
      <Panel><PanelTitle title="Problem statement" subtitle="Why this project exists" /><p className="text-xs leading-6 text-slate-400">Files copied to removable media, shared folders, or messaging systems may be exposed if access controls fail. Many people also confuse encryption, hashing, and password storage. This project demonstrates a local encryption workflow and makes those concepts easier to inspect.</p></Panel>
      <Panel><PanelTitle title="Project objectives" subtitle="Learning and implementation goals" /><BulletList items={objectives} /></Panel>
    </div>

    <Panel className="mb-5"><PanelTitle title="Project scope" subtitle="What this application demonstrates" /><div className="grid gap-4 md:grid-cols-2">{scopeItems.map(([title, text], index) => <div key={title} className={`rounded-xl border p-4 ${index === 0 ? 'border-emerald-300/10 bg-emerald-300/[.035]' : 'border-slate-700/70 bg-slate-950/35'}`}><p className={`text-xs font-semibold ${index === 0 ? 'text-emerald-200' : 'text-slate-300'}`}>{title}</p><p className="mt-2 text-xs leading-5 text-slate-400">{text}</p></div>)}</div></Panel>

    <Panel className="mb-5"><PanelTitle title="Technology stack" subtitle="Libraries and browser capabilities used" /><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{stack.map(([name, description], index) => { const icons = [Code2, Code2, Cpu, Layers3, Fingerprint, Layers3, BookOpenCheck]; const Icon = icons[index]; return <div key={name} className="flex items-center gap-3 rounded-xl border border-white/[.05] bg-slate-950/30 p-3"><span className="grid size-9 place-items-center rounded-lg bg-slate-800 text-cyan-300"><Icon size={16} /></span><div><p className="text-xs font-semibold text-slate-200">{name}</p><p className="mt-1 text-[10px] leading-4 text-slate-500">{description}</p></div></div> })}</div></Panel>

    <Panel className="mb-5"><PanelTitle title="Key security features" subtitle="Implemented properties, not a guarantee of overall security" /><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{securityFeatures.map(([title, description]) => <div key={title} className="rounded-xl border border-white/[.05] bg-slate-950/30 p-4"><div className="mb-2 flex items-center gap-2 text-cyan-200"><ShieldCheck size={15} /><h3 className="text-xs font-semibold">{title}</h3></div><p className="text-[11px] leading-5 text-slate-500">{description}</p></div>)}</div></Panel>

    <div className="mb-5 grid gap-5 xl:grid-cols-2">
      <Panel className="border-amber-300/10 bg-gradient-to-br from-amber-300/[.035] to-transparent"><PanelTitle title="Project limitations" subtitle="Important boundaries to understand" /><ul className="space-y-3">{limitations.map((item) => <li key={item} className="flex items-start gap-2.5 text-xs leading-5 text-slate-400"><AlertTriangle size={14} className="mt-0.5 shrink-0 text-amber-200" />{item}</li>)}</ul></Panel>
      <Panel><PanelTitle title="Future improvements" subtitle="Possible next steps" /><BulletList items={improvements} /></Panel>
    </div>

    <div className="flex items-start gap-3 rounded-xl border border-cyan-300/[.08] bg-cyan-300/[.025] p-4"><Target size={16} className="mt-0.5 shrink-0 text-cyan-300" /><div><p className="text-xs font-semibold text-slate-200">Educational use</p><p className="mt-1 text-[11px] leading-5 text-slate-500">CryptoVault is a learning project. Its use of standard cryptographic primitives does not replace independent review or a security assessment for production-sensitive data.</p></div><Telescope size={15} className="ml-auto mt-0.5 hidden shrink-0 text-slate-600 sm:block" /></div>
    <p className="mt-5 flex items-center gap-2 text-[10px] text-slate-600"><Code2 size={13} /> Built as a learning project <ArrowUpRight size={12} /> No backend or database</p>
  </>
}
