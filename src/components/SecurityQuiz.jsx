import { useMemo, useState } from 'react'
import { AlertCircle, ArrowRight, CheckCircle2, RotateCcw, ShieldQuestion } from 'lucide-react'
import { securityQuizQuestions } from '../data/securityQuiz.js'
import { Panel } from './UI.jsx'

function AnswerReview({ question, questionNumber, selected }) {
  const correct = selected === question.answer
  return <div className="border-t border-white/[.06] py-4 first:border-0">
    <div className="flex items-start gap-3"><span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${correct ? 'bg-emerald-300/10 text-emerald-300' : 'bg-rose-300/10 text-rose-300'}`}>{correct ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}</span><div><p className="text-xs font-medium leading-5 text-slate-200">{questionNumber}. {question.question}</p><p className="mt-1 text-[11px] text-slate-500">Your answer: {selected === undefined ? 'No answer' : question.options[selected]}</p>{!correct && <p className="mt-1 text-[11px] text-emerald-300">Correct answer: {question.options[question.answer]}</p>}<p className="mt-2 text-[11px] leading-5 text-slate-400">{question.explanation}</p></div></div>
  </div>
}

export default function SecurityQuiz() {
  const [answers, setAnswers] = useState({})
  const [questionIndex, setQuestionIndex] = useState(0)
  const [finished, setFinished] = useState(false)
  const questions = securityQuizQuestions
  const current = questions[questionIndex]
  const selected = answers[questionIndex]
  const hasAnswered = selected !== undefined
  const score = useMemo(() => questions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0), [answers, questions])
  const progress = finished ? 100 : ((questionIndex + (hasAnswered ? 1 : 0)) / questions.length) * 100

  function answerQuestion(optionIndex) {
    if (hasAnswered) return
    setAnswers((previous) => ({ ...previous, [questionIndex]: optionIndex }))
  }

  function advance() {
    if (!hasAnswered) return
    if (questionIndex === questions.length - 1) setFinished(true)
    else setQuestionIndex((index) => index + 1)
  }

  function restart() {
    setAnswers({})
    setQuestionIndex(0)
    setFinished(false)
  }

  return <section id="security-quiz" className="scroll-mt-24">
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="mb-2 text-[11px] font-bold tracking-[.2em] text-cyan-400 uppercase">Knowledge check</p><h2 className="font-display text-2xl font-semibold tracking-tight text-white">Security awareness quiz</h2><p className="mt-2 text-xs leading-5 text-slate-400">15 questions · Four choices each · Learn from every answer.</p></div><span className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-300/10 bg-cyan-300/[.05] px-3 py-2 text-[10px] text-cyan-200"><ShieldQuestion size={14} /> No time limit</span></div>
    <Panel className="p-5 sm:p-7">
      <div className="mb-6"><div className="mb-2 flex items-center justify-between text-[10px] text-slate-500"><span>{finished ? 'Quiz complete' : `Question ${questionIndex + 1} of ${questions.length}`}</span><span>{finished ? `${score} / ${questions.length} correct` : `${Math.round(progress)}% complete`}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-400 transition-all duration-500" style={{ width: `${progress}%` }} /></div></div>
      {finished ? <div>
        <div className="mb-6 rounded-2xl border border-cyan-300/10 bg-cyan-300/[.045] p-5"><p className="text-[10px] font-bold tracking-[.18em] text-cyan-300 uppercase">Your result</p><div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1"><span className="font-display text-4xl font-semibold text-white">{score}<span className="text-xl text-slate-500"> / {questions.length}</span></span><span className="text-sm text-slate-300">{score === questions.length ? 'Excellent work' : score >= 11 ? 'Strong foundation' : score >= 8 ? 'Good start' : 'Keep learning'}</span></div><p className="mt-2 text-xs leading-5 text-slate-400">Review each explanation below to reinforce the security concepts.</p></div>
        <div className="divide-y divide-white/[.06]">{questions.map((question, index) => <AnswerReview key={question.question} question={question} questionNumber={index + 1} selected={answers[index]} />)}</div>
        <button type="button" onClick={restart} className="button-primary mt-6"><RotateCcw size={15} /> Restart quiz</button>
      </div> : <div>
        <h3 className="font-display text-lg font-semibold leading-7 text-white">{current.question}</h3>
        <div className="mt-5 grid gap-2.5">{current.options.map((option, index) => {
          const isSelected = selected === index
          const isCorrect = index === current.answer
          let stateClass = 'border-white/[.07] bg-white/[.015] text-slate-300 hover:border-slate-600 hover:bg-white/[.035]'
          if (hasAnswered && isCorrect) stateClass = 'border-emerald-300/25 bg-emerald-300/[.07] text-emerald-100'
          else if (isSelected && !isCorrect) stateClass = 'border-rose-300/25 bg-rose-300/[.06] text-rose-100'
          else if (hasAnswered) stateClass = 'border-white/[.04] bg-transparent text-slate-600'
          return <button key={option} type="button" onClick={() => answerQuestion(index)} disabled={hasAnswered} aria-pressed={isSelected} className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-xs leading-5 transition ${stateClass}`}><span className={`grid size-6 shrink-0 place-items-center rounded-lg border text-[10px] font-semibold ${hasAnswered && isCorrect ? 'border-emerald-300/20 bg-emerald-300/10 text-emerald-300' : isSelected ? 'border-rose-300/20 bg-rose-300/10 text-rose-300' : 'border-white/[.08] bg-slate-900 text-slate-500'}`}>{String.fromCharCode(65 + index)}</span><span className="flex-1">{option}</span>{hasAnswered && isCorrect && <CheckCircle2 size={15} className="shrink-0 text-emerald-300" />}{isSelected && !isCorrect && <AlertCircle size={15} className="shrink-0 text-rose-300" />}</button>
        })}</div>
        {hasAnswered && <div className={`mt-4 rounded-xl border p-4 ${selected === current.answer ? 'border-emerald-300/15 bg-emerald-300/[.04]' : 'border-rose-300/15 bg-rose-300/[.035]'}`} role="status" aria-live="polite"><p className={`text-xs font-semibold ${selected === current.answer ? 'text-emerald-200' : 'text-rose-200'}`}>{selected === current.answer ? 'Correct answer' : 'Not quite'}</p><p className="mt-1.5 text-xs leading-5 text-slate-300">{current.explanation}</p></div>}
        <div className="mt-6 flex justify-end"><button type="button" onClick={advance} disabled={!hasAnswered} className="button-primary disabled:cursor-not-allowed disabled:opacity-40">{questionIndex === questions.length - 1 ? 'See your score' : 'Next question'} <ArrowRight size={15} /></button></div>
      </div>}
    </Panel>
  </section>
}
