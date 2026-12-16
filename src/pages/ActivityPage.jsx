import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { ActivityTable, PageHeading, Panel, PanelTitle } from '../components/UI.jsx'
import { useActivity } from '../context/useActivity.js'

export default function ActivityPage() {
  const { activities } = useActivity()
  const [filter, setFilter] = useState('All activity')
  const [query, setQuery] = useState('')
  const rows = useMemo(() => activities.filter((item) => {
    const operationMatches = filter === 'All activity' || item.operation === filter
    return operationMatches && item.filename.toLowerCase().includes(query.toLowerCase())
  }), [activities, filter, query])
  return <>
    <PageHeading eyebrow="Session log" title="Activity history" description="Review successful file operations recorded in memory for this browser session." action={<span className="rounded-full border border-white/[.07] px-3 py-2 text-[10px] text-slate-500">Session only</span>} />
    <Panel><PanelTitle title="Recent operations" subtitle="Only filename, operation, size, time, and status are kept in memory." />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex gap-2">{['All activity', 'Encryption', 'Decryption'].map((item) => <button key={item} onClick={() => setFilter(item)} className={`rounded-lg px-3 py-2 text-[11px] transition ${filter === item ? 'bg-cyan-300/10 text-cyan-200' : 'text-slate-500 hover:bg-white/[.04] hover:text-slate-300'}`}>{item}</button>)}</div><label className="flex h-9 items-center gap-2 rounded-lg border border-white/[.07] bg-slate-950/40 px-3 text-slate-500"><Search size={14} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter filenames" className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600 sm:w-44" /></label></div>
      {rows.length ? <ActivityTable rows={rows} /> : <div className="py-14 text-center"><p className="text-sm font-medium text-slate-300">{activities.length ? 'No matching activity' : 'No activity in this session yet'}</p><p className="mt-2 text-xs text-slate-500">{activities.length ? 'Try a different filter or filename.' : 'Successful encryption and decryption operations will be listed here.'}</p></div>}
      <p className="mt-4 border-t border-white/[.05] pt-4 text-[10px] text-slate-600">Passwords, plaintext, keys, salts, and IVs are never included in activity history.</p>
    </Panel>
  </>
}
