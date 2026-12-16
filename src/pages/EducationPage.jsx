import { BookOpen, CircleHelp, ShieldCheck } from 'lucide-react'
import { PageHeading, Panel } from '../components/UI.jsx'
import SecurityQuiz from '../components/SecurityQuiz.jsx'
import { securityLessons } from '../data/securityEducation.js'

function LessonCard({ lesson, index }) {
  const Icon = lesson.icon
  return <Panel className="h-full transition duration-300 hover:-translate-y-0.5 hover:border-slate-700">
    <div className="mb-4 flex items-start justify-between gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cyan-300/[.08] text-cyan-300"><Icon size={19} /></span><span className="rounded-full border border-white/[.06] px-2.5 py-1 text-[9px] font-medium text-slate-500">{lesson.tag}</span></div>
    <p className="mb-1 text-[9px] font-bold tracking-[.16em] text-slate-600 uppercase">Concept {String(index + 1).padStart(2, '0')}</p><h3 className="font-display text-base font-semibold text-white">{lesson.title}</h3>
    <div className="mt-4 space-y-3">
      {[['Definition', lesson.definition], ['How it works', lesson.how], ['Why it matters', lesson.why]].map(([label, copy]) => <div key={label}><p className="text-[9px] font-bold tracking-[.13em] text-cyan-200/70 uppercase">{label}</p><p className="mt-1 text-xs leading-5 text-slate-400">{copy}</p></div>)}
      <div className="rounded-xl border border-white/[.055] bg-slate-950/45 p-3"><p className="text-[9px] font-bold tracking-[.13em] text-slate-500 uppercase">Practical example</p><p className="mt-1 text-xs leading-5 text-slate-300">{lesson.example}</p></div>
    </div>
  </Panel>
}

export default function EducationPage() {
  return <>
    <PageHeading eyebrow="Security lab" title="Understand your protection" description="Learn the cryptographic ideas behind CryptoVault, with examples tied to the way the app works." action={<span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/10 bg-cyan-300/[.05] px-3 py-2 text-[10px] text-cyan-200"><BookOpen size={13} /> {securityLessons.length} guided concepts</span>} />
    <div className="mb-6 rounded-2xl border border-cyan-300/10 bg-gradient-to-r from-cyan-300/[.08] via-blue-400/[.04] to-transparent p-5 sm:p-6"><div className="flex items-start gap-4"><div className="grid size-11 shrink-0 place-items-center rounded-xl bg-cyan-300/10 text-cyan-300"><ShieldCheck size={21} /></div><div><p className="text-sm font-semibold text-white">Security is a set of connected controls</p><p className="mt-1 max-w-3xl text-xs leading-6 text-slate-400">A strong cipher, carefully derived key, unique salt and IV, and authenticated integrity checks work together. A weak password, compromised device, or lost backup can still put data at risk.</p></div></div></div>
    <div className="mb-10 grid gap-4 lg:grid-cols-2">{securityLessons.map((lesson, index) => <LessonCard key={lesson.title} lesson={lesson} index={index} />)}</div>
    <div className="mb-4 flex items-start gap-3 rounded-xl border border-slate-700/70 bg-slate-900/45 p-4"><CircleHelp size={16} className="mt-0.5 shrink-0 text-cyan-300" /><p className="text-xs leading-5 text-slate-400">The quiz is educational, not a certification. Each answer includes a short explanation so you can review the reasoning.</p></div>
    <SecurityQuiz />
  </>
}
