import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, FileKey2, FileLock2,
  FileText, KeyRound, LoaderCircle, LockKeyhole, ShieldCheck, Upload, X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useActivity } from '../context/useActivity.js'
import { decryptFile, encryptFile } from '../services/cryptoService.js'
import { formatBytes } from '../utils/formatters.js'
import { MAX_UI_FILE_SIZE, validateSelectedFile } from '../utils/fileValidation.js'
import { PageHeading, Panel } from '../components/UI.jsx'

const MAX_FILE_LABEL = formatBytes(MAX_UI_FILE_SIZE)

function Notification({ notification, onDismiss }) {
  useEffect(() => {
    if (!notification) return undefined
    const timer = window.setTimeout(onDismiss, 6500)
    return () => window.clearTimeout(timer)
  }, [notification, onDismiss])

  if (!notification) return null
  const success = notification.type === 'success'
  const Icon = success ? CheckCircle2 : AlertCircle
  return <div className={`fixed right-4 top-20 z-[70] flex w-[min(420px,calc(100vw-2rem))] items-start gap-3 rounded-xl border p-4 shadow-2xl backdrop-blur-xl ${success ? 'border-emerald-300/20 bg-[#0b1b19]/95' : 'border-rose-300/20 bg-[#211014]/95'}`} role={success ? 'status' : 'alert'} aria-live={success ? 'polite' : 'assertive'}>
    <Icon size={18} className={`mt-0.5 shrink-0 ${success ? 'text-emerald-300' : 'text-rose-300'}`} />
    <div className="min-w-0 flex-1"><p className={`text-sm font-semibold ${success ? 'text-emerald-100' : 'text-rose-100'}`}>{notification.title}</p><p className="mt-1 text-xs leading-5 text-slate-300">{notification.message}</p></div>
    <button type="button" aria-label="Dismiss notification" onClick={onDismiss} className="rounded-md p-1 text-slate-500 hover:bg-white/5 hover:text-white"><X size={15} /></button>
  </div>
}

function PasswordField({ label, value, onChange, visible, onToggle, disabled = false, autoComplete = 'off' }) {
  const id = label.toLowerCase().replaceAll(' ', '-')
  const ToggleIcon = visible ? EyeOff : Eye
  return <div>
    <label htmlFor={id} className="mb-2 block text-xs font-medium text-slate-300">{label}</label>
    <div className="flex h-11 items-center rounded-xl border border-white/[.09] bg-slate-950/50 transition focus-within:border-cyan-300/40">
      <KeyRound size={15} className="ml-3.5 shrink-0 text-slate-600" />
      <input id={id} type={visible ? 'text' : 'password'} value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled} autoComplete={autoComplete} spellCheck="false" className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-slate-100 outline-none placeholder:text-slate-600 disabled:opacity-60" placeholder="Enter your password" />
      <button type="button" disabled={disabled} onClick={onToggle} aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} className="mr-2 grid size-8 place-items-center rounded-lg text-slate-500 transition hover:bg-white/[.05] hover:text-slate-200 disabled:opacity-40"><ToggleIcon size={16} /></button>
    </div>
  </div>
}

function passwordStrength(password) {
  if (!password) return { label: 'Enter a password to check its strength', score: 0, color: 'bg-slate-700' }
  const characters = Array.from(password)
  const checks = [characters.length >= 12, /[a-z]/u.test(password) && /[A-Z]/u.test(password), /\d/u.test(password), /[^a-z\d]/iu.test(password)]
  const score = checks.filter(Boolean).length
  const uniqueCount = new Set(characters).size
  if (score >= 4 && characters.length >= 16 && uniqueCount >= 10) return { label: 'Good length and variety · rough estimate', score, color: 'bg-emerald-400' }
  if (characters.length >= 12 && uniqueCount >= 8 && score >= 2) return { label: 'Moderate · add length or variety', score, color: 'bg-amber-300' }
  return { label: 'Could be guessable · use 12+ characters', score, color: 'bg-rose-400' }
}

function FileDropzone({ mode, file, onFile, disabled }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const decrypt = mode === 'decrypt'
  const Icon = decrypt ? FileKey2 : FileLock2

  function acceptFile(candidate) {
    if (!candidate) return
    onFile(candidate)
    if (inputRef.current) inputRef.current.value = ''
  }

  function handleDrop(event) {
    event.preventDefault()
    setDragging(false)
    if (disabled) return
    if (event.dataTransfer.files.length > 1) {
      onFile(null, 'Choose one file at a time.')
      return
    }
    acceptFile(event.dataTransfer.files[0])
  }

  return <div>
    <input ref={inputRef} type="file" accept={decrypt ? '.cvault,application/vnd.cryptovault.encrypted' : undefined} className="sr-only" onChange={(event) => acceptFile(event.target.files?.[0])} disabled={disabled} />
    <div onDragEnter={(event) => { event.preventDefault(); if (!disabled) setDragging(true) }} onDragLeave={(event) => { event.preventDefault(); if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false) }} onDragOver={(event) => event.preventDefault()} onDrop={handleDrop}
      className={`rounded-2xl border border-dashed px-5 py-7 transition sm:px-8 sm:py-9 ${dragging ? 'border-cyan-300/60 bg-cyan-300/[.06]' : 'border-slate-700 bg-slate-950/35 hover:border-slate-600'}`}>
      {file ? <div className="flex flex-col items-center text-center">
        <span className="grid size-12 place-items-center rounded-xl border border-cyan-300/10 bg-cyan-300/[.07] text-cyan-300"><Icon size={21} /></span>
        <p className="mt-4 max-w-full break-all text-sm font-semibold text-slate-100">{file.name}</p>
        <p className="mt-1 text-xs text-slate-500">{file.type || (decrypt ? 'CryptoVault encrypted file' : 'Unspecified file type')} · {formatBytes(file.size)}</p>
        <button type="button" disabled={disabled} onClick={() => onFile(null)} className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-slate-500 transition hover:text-rose-300 disabled:opacity-40"><X size={13} /> Remove file</button>
      </div> : <div className="flex flex-col items-center text-center">
        <span className="grid size-12 place-items-center rounded-xl bg-slate-800 text-slate-400"><Upload size={20} /></span>
        <p className="mt-4 text-sm font-medium text-slate-200">{dragging ? 'Drop to add your file' : 'Drag and drop a file here'}</p>
        <p className="mt-1 text-xs text-slate-500">{decrypt ? 'CryptoVault .cvault file' : 'Any file type'} · Up to {MAX_FILE_LABEL}</p>
        <button type="button" disabled={disabled} onClick={() => inputRef.current?.click()} className="button-secondary mt-5 disabled:opacity-40"><FileText size={15} /> Browse files</button>
      </div>}
    </div>
  </div>
}

function OperationPage({ mode }) {
  const encrypt = mode === 'encrypt'
  const title = encrypt ? 'Encrypt a file' : 'Decrypt a file'
  const { addActivity } = useActivity()
  const [file, setFile] = useState(null)
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [processing, setProcessing] = useState(false)
  const processingRef = useRef(false)
  const [notification, setNotification] = useState(null)
  const dismissNotification = useCallback(() => setNotification(null), [])
  const strength = passwordStrength(password)

  function chooseFile(candidate, validationMessage = '') {
    if (validationMessage) {
      setFile(null)
      setNotification({ type: 'error', title: 'File not accepted', message: validationMessage })
      return
    }
    if (!candidate) {
      setFile(null)
      return
    }
    const error = validateSelectedFile(candidate, mode)
    if (error) {
      setFile(null)
      setNotification({ type: 'error', title: 'File not accepted', message: error })
      return
    }
    setNotification(null)
    setFile(candidate)
  }

  function downloadBlob(blob, filename) {
    const objectUrl = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = objectUrl
    anchor.download = filename
    anchor.style.display = 'none'
    document.body.append(anchor)
    try {
      anchor.click()
    } finally {
      anchor.remove()
      // Give browsers time to start reading large Blob URLs before revocation.
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000)
    }
  }

  function clearAfterSuccess() {
    setFile(null)
    setPassword('')
    setConfirmation('')
  }

  async function submit(event) {
    event.preventDefault()
    if (processingRef.current) return
    if (!file) {
      setNotification({ type: 'error', title: 'Select a file', message: 'Choose a file before starting this operation.' })
      return
    }
    if (!password) {
      setNotification({ type: 'error', title: 'Password required', message: 'Enter the password for this file operation.' })
      return
    }
    if (encrypt && password !== confirmation) {
      setNotification({ type: 'error', title: 'Passwords do not match', message: 'Check both password fields and try again.' })
      return
    }

    processingRef.current = true
    setProcessing(true)
    setNotification(null)
    try {
      if (encrypt) {
        const result = await encryptFile(file, password)
        downloadBlob(result.blob, result.metadata.encryptedName)
        addActivity({ filename: result.metadata.originalName, operation: 'Encryption', fileSizeBytes: file.size, timestamp: new Date().toISOString(), status: 'Success', mimeType: result.metadata.originalType || 'Unspecified file type' })
      } else {
        const restoredFile = await decryptFile(file, password)
        downloadBlob(restoredFile, restoredFile.name)
        addActivity({ filename: restoredFile.name, operation: 'Decryption', fileSizeBytes: restoredFile.size, timestamp: new Date().toISOString(), status: 'Success', mimeType: restoredFile.type || 'Unspecified file type' })
      }
      setNotification({ type: 'success', title: encrypt ? 'Encryption complete' : 'Decryption complete', message: encrypt ? 'Your encrypted .cvault download has started.' : 'Your restored file download has started.' })
      clearAfterSuccess()
    } catch (error) {
      const message = error?.code === 'INVALID_FORMAT'
        ? 'This file is not a valid CryptoVault encrypted file.'
        : error?.code === 'UNSUPPORTED_VERSION'
          ? 'This CryptoVault file version is not supported.'
          : error?.code === 'INVALID_METADATA'
            ? 'The file metadata is invalid or incomplete.'
            : error?.code === 'AUTHENTICATION_FAILED'
              ? 'The password is incorrect, or the encrypted file was modified or corrupted.'
              : error?.message || 'The operation could not be completed. Check the file and try again.'
      setNotification({ type: 'error', title: encrypt ? 'Encryption failed' : 'Decryption failed', message })
    } finally {
      processingRef.current = false
      setProcessing(false)
    }
  }

  const Icon = encrypt ? FileLock2 : FileKey2
  return <>
    <Notification notification={notification} onDismiss={dismissNotification} />
    <PageHeading eyebrow="File workspace" title={title} description={encrypt ? 'Protect a document with authenticated encryption in a few simple steps.' : 'Restore a protected file using its original encryption password.'} action={<Link to="/" className="inline-flex items-center gap-2 text-xs text-slate-400 transition hover:text-white"><ArrowLeft size={15} /> Back to overview</Link>} />
    <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-[minmax(0,1fr)_270px]">
      <Panel className="p-5 sm:p-8">
        <form onSubmit={submit}>
          <div className="mb-6 flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl border border-cyan-300/10 bg-cyan-300/[.07] text-cyan-300"><Icon size={20} /></span><div><h2 className="text-sm font-semibold text-white">{encrypt ? 'Choose a file to protect' : 'Choose an encrypted file'}</h2><p className="mt-1 text-xs text-slate-500">Files are processed locally in this browser.</p></div></div>
          <FileDropzone mode={mode} file={file} onFile={chooseFile} disabled={processing} />
          <div className="mt-6 space-y-4">
            <PasswordField label="Password" value={password} onChange={setPassword} visible={showPassword} onToggle={() => setShowPassword((value) => !value)} disabled={processing} />
            {encrypt && <>
              <div><div className="mb-2 flex items-center justify-between gap-3"><span className="text-[10px] font-medium text-slate-500">Password strength</span><span className={`text-right text-[10px] ${strength.score >= 4 && strength.color === 'bg-emerald-400' ? 'text-emerald-300' : strength.score >= 2 ? 'text-amber-200' : 'text-slate-500'}`}>{strength.label}</span></div><div className="grid grid-cols-4 gap-1.5" aria-label={`Password strength estimate: ${strength.label}`} role="meter" aria-valuemin="0" aria-valuemax="4" aria-valuenow={strength.score}>{[0, 1, 2, 3].map((step) => <span key={step} className={`h-1 rounded-full ${step < strength.score ? strength.color : 'bg-slate-800'}`} />)}</div><p className="mt-1.5 text-[9px] leading-4 text-slate-600">Rough estimate from length and character variety; predictable patterns can still be weak.</p></div>
              <PasswordField label="Confirm password" value={confirmation} onChange={setConfirmation} visible={showConfirmation} onToggle={() => setShowConfirmation((value) => !value)} disabled={processing} />
            </>}
          </div>
          <div className="mt-6 flex flex-col gap-3 border-t border-white/[.06] pt-5 sm:flex-row sm:items-center sm:justify-between"><p className="max-w-sm text-[10px] leading-5 text-slate-500">{encrypt ? 'AES-256-GCM · PBKDF2-SHA-256 · 600,000 iterations. Losing this password means the file cannot be recovered.' : 'Wrong passwords and modified files are rejected by the authentication check.'}</p><button type="submit" disabled={processing || !file} className="button-primary min-w-40 disabled:cursor-not-allowed disabled:opacity-45">{processing ? <><LoaderCircle size={15} className="animate-spin" /> {encrypt ? 'Encrypting…' : 'Decrypting…'}</> : <>{encrypt ? 'Encrypt file' : 'Decrypt file'}<Icon size={15} /></>}</button></div>
        </form>
      </Panel>
      <aside className="space-y-4">
        <Panel><div className="mb-4 grid size-10 place-items-center rounded-xl bg-cyan-300/10 text-cyan-300"><KeyRound size={19} /></div><h2 className="text-sm font-semibold text-white">{encrypt ? 'A note about passwords' : 'Password and integrity'}</h2><p className="mt-2 text-xs leading-5 text-slate-400">{encrypt ? 'Use a unique passphrase with at least 12 characters. CryptoVault cannot recover a forgotten password.' : 'The password is used only in this browser. Authentication protects the encrypted content and its file metadata.'}</p></Panel>
        <Panel><div className="flex items-center gap-2 text-emerald-300"><ShieldCheck size={16} /><span className="text-xs font-semibold">Privacy by design</span></div><p className="mt-2 text-xs leading-5 text-slate-400">No backend or database is used. Passwords and file contents stay in memory for the operation only.</p></Panel>
        <div className="flex gap-2 rounded-xl border border-slate-700/70 bg-slate-900/55 p-3 text-[10px] leading-4 text-slate-400"><LockKeyhole size={13} className="mt-0.5 shrink-0 text-cyan-300" /><span>Maximum original file size: {MAX_FILE_LABEL}. Activity metadata remains only until the page session ends.</span></div>
      </aside>
    </div>
  </>
}

export function EncryptPage() { return <OperationPage mode="encrypt" /> }
export function DecryptPage() { return <OperationPage mode="decrypt" /> }
