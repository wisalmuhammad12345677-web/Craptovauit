import { ArrowRight, FileText, Image, Sheet, Archive, FileCheck2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatActivityTime, formatBytes } from '../utils/formatters.js'

export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="mb-2 text-[11px] font-bold tracking-[.2em] text-cyan-400 uppercase">{eyebrow}</p>}
        <h1 className="font-display text-3xl font-semibold tracking-[-.04em] text-white sm:text-[34px]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function Panel({ children, className = '' }) {
  return <section className={`panel ${className}`}>{children}</section>
}

export function PanelTitle({ title, subtitle, action }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-4">
      <div>
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatCard({ label, value, change, icon: Icon, tone = 'cyan', detail }) {
  const colors = {
    cyan: 'bg-cyan-400/10 text-cyan-300 ring-cyan-300/15',
    blue: 'bg-blue-400/10 text-blue-300 ring-blue-300/15',
    green: 'bg-emerald-400/10 text-emerald-300 ring-emerald-300/15',
  }
  return (
    <Panel className="group transition duration-300 hover:-translate-y-1 hover:border-slate-700">
      <div className="flex items-start justify-between">
        <span className="text-sm font-medium text-slate-400">{label}</span>
        <span className={`grid size-10 place-items-center rounded-xl ring-1 ${colors[tone]}`}><Icon size={18} /></span>
      </div>
      <div className="mt-5 flex items-end justify-between gap-2">
        <div>
          <p className="font-display text-3xl font-semibold tracking-tight text-white">{value}</p>
          <p className="mt-1 text-xs text-slate-500">{detail}</p>
        </div>
        {change && <span className="mb-1 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">{change}</span>}
      </div>
    </Panel>
  )
}

export function PrimaryLink({ to, children, icon: Icon = ArrowRight, variant = 'primary' }) {
  return (
    <Link to={to} className={variant === 'primary' ? 'button-primary' : 'button-secondary'}>
      {children}<Icon size={16} />
    </Link>
  )
}

const fileIcons = { pdf: FileText, doc: FileText, docx: FileText, xls: Sheet, xlsx: Sheet, csv: Sheet, png: Image, jpg: Image, jpeg: Image, gif: Image, webp: Image, zip: Archive, cvault: FileCheck2 }

export function ActivityTable({ rows, compact = false }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-left">
        <thead><tr className="border-b border-white/[.06] text-[10px] font-semibold tracking-[.14em] text-slate-500 uppercase">
          <th className="pb-3 font-semibold">File</th><th className="pb-3 font-semibold">Operation</th><th className="pb-3 font-semibold">File size</th><th className="pb-3 font-semibold">Date & time</th><th className="pb-3 font-semibold">Status</th>
        </tr></thead>
        <tbody>
          {(compact ? rows.slice(0, 4) : rows).map((row) => {
            const filename = row.filename || row.name
            const operation = row.operation || (row.action === 'Encrypted' ? 'Encryption' : 'Decryption')
            const extension = filename?.split('.').pop()?.toLowerCase()
            const Icon = fileIcons[extension] || FileText
            const encrypted = operation === 'Encryption'
            const timestamp = row.timestamp || row.time
            const size = Number.isFinite(row.fileSizeBytes) ? formatBytes(row.fileSizeBytes) : row.size
            const type = row.mimeType || row.type || 'File'
            return <tr key={row.id || `${filename}-${timestamp}`} className="border-b border-white/[.045] last:border-0">
              <td className="py-4 pr-4"><div className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-800 text-slate-400"><Icon size={16} /></span><div><p className="max-w-48 truncate text-[13px] font-medium text-slate-200">{filename}</p><p className="mt-1 text-[11px] text-slate-500">{type}</p></div></div></td>
              <td className="py-4"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${encrypted ? 'bg-cyan-400/10 text-cyan-300' : 'bg-blue-400/10 text-blue-300'}`}>{operation}</span></td>
              <td className="py-4 text-xs text-slate-400">{size}</td>
              <td className="py-4 text-xs text-slate-500">{row.timestamp ? formatActivityTime(timestamp) : timestamp}</td>
              <td className="py-4"><span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-emerald-300"><i className="size-1.5 rounded-full bg-emerald-400" />{row.status || 'Success'}</span></td>
            </tr>
          })}
        </tbody>
      </table>
    </div>
  )
}
