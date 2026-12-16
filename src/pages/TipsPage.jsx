import { useState } from 'react'
import { AlertTriangle, Check, ShieldCheck } from 'lucide-react'
import { PageHeading, Panel } from '../components/UI.jsx'
import { securityTipCategories } from '../data/securityTips.js'

export default function TipsPage() {
  const [activeCategory, setActiveCategory] = useState(securityTipCategories[0].name)
  const category = securityTipCategories.find((item) => item.name === activeCategory) || securityTipCategories[0]
  return <>
    <PageHeading eyebrow="Safe practices" title="Security tips" description="Practical recommendations for protecting passwords, files, accounts, and backups." action={<span className="rounded-full border border-white/[.07] px-3 py-2 text-[10px] text-slate-500">5 categories · {securityTipCategories.reduce((total, item) => total + item.tips.length, 0)} practices</span>} />
    <div className="mb-5 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Security tip categories">{securityTipCategories.map((item) => { const Icon = item.icon; const active = activeCategory === item.name; return <button key={item.name} type="button" role="tab" aria-selected={active} onClick={() => setActiveCategory(item.name)} className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2.5 text-[11px] font-medium transition ${active ? 'border-cyan-300/15 bg-cyan-300/[.08] text-cyan-100' : 'border-white/[.06] bg-slate-950/25 text-slate-500 hover:border-slate-600 hover:text-slate-300'}`}><Icon size={14} />{item.name}</button> })}</div>
    <div role="tabpanel" aria-label={category.name}>
      <div className="mb-4 flex items-center gap-3 rounded-xl border border-cyan-300/[.08] bg-cyan-300/[.035] p-4"><span className="grid size-9 place-items-center rounded-lg bg-cyan-300/10 text-cyan-300"><category.icon size={17} /></span><div><p className="text-xs font-semibold text-white">{category.name}</p><p className="mt-1 text-[11px] text-slate-400">{category.intro}</p></div></div>
      <div className="grid gap-4 sm:grid-cols-2">{category.tips.map(({ icon: Icon, title, text }, index) => <Panel key={title} className="flex gap-4 transition duration-300 hover:-translate-y-0.5 hover:border-slate-700"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cyan-300/[.08] text-cyan-300"><Icon size={18} /></span><div><p className="mb-1 text-[9px] font-bold tracking-[.15em] text-slate-600 uppercase">Practice {String(index + 1).padStart(2, '0')}</p><h2 className="text-sm font-semibold text-white">{title}</h2><p className="mt-2 text-xs leading-5 text-slate-400">{text}</p></div></Panel>)}</div>
    </div>
    <div className="mt-5 grid gap-5 lg:grid-cols-2">
      <Panel className="border-amber-300/10 bg-gradient-to-br from-amber-300/[.05] to-transparent"><span className="grid size-10 place-items-center rounded-xl bg-amber-300/10 text-amber-200"><AlertTriangle size={19} /></span><h2 className="mt-4 text-sm font-semibold text-white">Passwords cannot be recovered</h2><p className="mt-2 text-xs leading-6 text-slate-400">CryptoVault has no password reset service. If you lose the password, you cannot decrypt the file. Store the password safely and keep a separate backup of important files.</p></Panel>
      <Panel><div className="flex items-center gap-2 text-emerald-300"><ShieldCheck size={16} /><h2 className="text-sm font-semibold text-white">A simple safety routine</h2></div><div className="mt-4 space-y-3">{['Use unique passwords and protect your accounts with MFA.', 'Check recipients before sharing files or passwords.', 'Keep separate backups and test restoring them.'].map((item) => <p key={item} className="flex items-start gap-2 text-[11px] leading-5 text-slate-400"><Check size={13} className="mt-0.5 shrink-0 text-emerald-300" />{item}</p>)}</div></Panel>
    </div>
    <p className="mt-5 text-[10px] leading-5 text-slate-600">These are general security practices. Adapt them to your organization’s policies and the sensitivity of your data.</p>
  </>
}
