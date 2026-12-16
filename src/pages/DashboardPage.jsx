import { ArrowDownToLine, ArrowUpFromLine, ArrowUpRight, BadgeCheck, Clock3, FileLock2, FileKey2, Fingerprint, ShieldCheck, Sparkles } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Link } from 'react-router-dom'
import { ActivityTable, PageHeading, Panel, PanelTitle, PrimaryLink, StatCard } from '../components/UI.jsx'
import { useActivity } from '../context/useActivity.js'
import { formatBytes } from '../utils/formatters.js'

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return <div className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 shadow-xl"><p className="text-xs text-slate-400">{label}</p>{payload.map((item) => <p key={item.dataKey} className="mt-1 text-xs font-medium" style={{ color: item.color }}>{item.name}: {item.value}</p>)}</div>
}

export default function DashboardPage() {
  const { activities, summary, weeklyActivity } = useActivity()
  return <>
    <PageHeading eyebrow="Current browser session" title="Good to see you." description="A live view of successful file operations in this session." action={<span className="inline-flex items-center gap-2 self-start rounded-full border border-emerald-400/15 bg-emerald-400/6 px-3 py-2 text-[11px] font-medium text-emerald-300 sm:self-auto"><span className="size-1.5 rounded-full bg-emerald-400" /> Processing stays local</span>} />
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Files encrypted" value={summary.encryptedFiles} detail="This browser session" icon={FileLock2} tone="cyan" />
      <StatCard label="Files decrypted" value={summary.decryptedFiles} detail="This browser session" icon={FileKey2} tone="blue" />
      <StatCard label="Encrypted data" value={formatBytes(summary.encryptedBytes)} detail="Original file sizes" icon={ShieldCheck} tone="green" />
      <StatCard label="Successful operations" value={summary.totalOperations} detail="Encryption + decryption" icon={Fingerprint} tone="blue" />
    </div>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(290px,.8fr)]">
      <Panel>
        <PanelTitle title="Encryption activity" subtitle="Successful operations over the last 7 days" />
        <div className="mb-3 flex gap-5 text-[10px] text-slate-400"><span className="flex items-center gap-2"><i className="size-2 rounded-full bg-cyan-300" />Encrypted</span><span className="flex items-center gap-2"><i className="size-2 rounded-full bg-blue-400" />Decrypted</span></div>
        <div className="h-[225px] w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={weeklyActivity} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}><CartesianGrid stroke="rgba(148,163,184,.09)" vertical={false} /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} dy={9} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} /><Tooltip content={<ChartTooltip />} /><Line name="Encrypted" type="monotone" dataKey="encrypted" stroke="#67e8f9" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: '#67e8f9', stroke: '#0b1320', strokeWidth: 3 }} /><Line name="Decrypted" type="monotone" dataKey="decrypted" stroke="#60a5fa" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: '#60a5fa', stroke: '#0b1320', strokeWidth: 3 }} /></LineChart></ResponsiveContainer></div>
      </Panel>
      <Panel className="relative overflow-hidden">
        <div className="absolute -right-12 -top-14 size-44 rounded-full bg-cyan-400/[.07] blur-3xl" />
        <PanelTitle title="Security snapshot" subtitle="Your browser session" />
        <div className="relative flex items-center gap-4 rounded-xl border border-emerald-400/10bg-emerald-400/4 p-4"><span className="grid size-11 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300"><BadgeCheck size={21} /></span><div><p className="text-sm font-semibold text-white">Looking good</p><p className="mt-1 text-[11px] text-slate-400">No security issues detected</p></div></div>
        <div className="mt-5 space-y-4">{[['Encryption standard', 'AES-256-GCM'], ['Key derivation', 'PBKDF2 · SHA-256'], ['Storage mode', 'Local session only']].map(([key, value]) => <div className="flex items-center justify-between border-b border-white/5 pb-3 last:border-0 last:pb-0" key={key}><span className="text-xs text-slate-500">{key}</span><span className="text-[11px] font-medium text-slate-300">{value}</span></div>)}</div>
        <Link to="/education" className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-cyan-300 transition hover:text-cyan-200">Explore security details <ArrowUpRight size={14} /></Link>
      </Panel>
    </div>
    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(290px,.8fr)]">
      <Panel><PanelTitle title="Recent activity" subtitle="Successful operations in this session" action={<Link to="/activity" className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300 hover:text-cyan-200">View all <ArrowUpRight size={13} /></Link>} />{activities.length ? <ActivityTable rows={activities} compact /> : <div className="grid min-h-40 place-items-center text-center"><div><p className="text-sm font-medium text-slate-300">No file activity yet</p><p className="mt-2 text-xs text-slate-500">Successful operations will appear here for this session.</p></div></div>}</Panel>
      <div className="space-y-5">
        <Panel className="bg-linear-to-br from-[#0d1a28] to-[#0b111b]"><div className="mb-4 flex items-center gap-2"><span className="grid size-8 place-items-center rounded-lg bg-cyan-300/10 text-cyan-300"><Sparkles size={16} /></span><span className="text-sm font-semibold text-white">Security tip</span></div><p className="text-[13px] leading-6 text-slate-300">A strong passphrase is your last line of defense. Use at least 12 characters and make it unique to each file.</p><Link to="/tips" className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200">More tips <ArrowUpRight size={13} /></Link></Panel>
        <Panel><PanelTitle title="Quick actions" subtitle="Start a file operation" /><div className="grid grid-cols-2 gap-3"><PrimaryLink to="/encrypt" icon={ArrowUpFromLine}>Encrypt file</PrimaryLink><PrimaryLink to="/decrypt" icon={ArrowDownToLine} variant="secondary">Decrypt file</PrimaryLink></div></Panel>
        <div className="flex items-start gap-3 px-1 text-[11px] leading-5 text-slate-500"><Clock3 size={14} className="mt-0.5 shrink-0 text-slate-600" /><span>Activity is held in memory only and clears when this page session ends.</span></div>
      </div>
    </div>
  </>
}
