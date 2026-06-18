import React, { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import { CalendarCheck, CheckCircle2, Sparkles } from 'lucide-react'
import { completeQuestion, getDailyChallenge } from '../../services/questionService'

export default function DailyChallenge() {
  const [question, setQuestion] = useState(null)
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const data = await getDailyChallenge()
        setQuestion(data.question)
      } catch (err) {
        toast.error(err?.message || 'Unable to load daily challenge')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const handleComplete = async () => {
    if (!question?._id || !answer.trim()) {
      toast.error('Write a short answer before completing the challenge')
      return
    }

    try {
      setSubmitting(true)
      await completeQuestion({ questionId: question._id, isCompleted: true })
      setQuestion((current) => ({
        ...current,
        savedState: { ...(current.savedState || {}), isCompleted: true, needsPractice: false },
      }))
      toast.success('Daily challenge completed')
    } catch (err) {
      toast.error(err?.message || 'Unable to complete challenge')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <section className="rounded-[2rem] border border-cyan-400/20 bg-cyan-500/10 p-6">
        <div className="h-5 w-36 animate-pulse rounded-full bg-white/10" />
        <div className="mt-4 h-16 animate-pulse rounded-3xl bg-white/10" />
      </section>
    )
  }

  if (!question) return null

  const completed = Boolean(question.savedState?.isCompleted)

  return (
    <section className="rounded-[2rem] border border-cyan-400/20 bg-cyan-500/10 p-6 shadow-2xl shadow-slate-950/20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm uppercase tracking-[0.3em] text-cyan-200">
            <Sparkles size={16} /> Daily challenge
          </p>
          <h2 className="mt-3 text-xl font-semibold leading-7 text-white">{question.questionText}</h2>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full border border-white/10 bg-slate-950/70 px-3 py-1 text-slate-300">{question.topic}</span>
            <span className="rounded-full border border-amber-400/20 bg-amber-500/10 px-3 py-1 text-amber-200">{question.difficulty}</span>
            <span className="rounded-full border border-fuchsia-400/20 bg-fuchsia-500/10 px-3 py-1 text-fuchsia-200">{question.company}</span>
          </div>
        </div>
        <span className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
          completed ? 'bg-emerald-500/15 text-emerald-200' : 'bg-slate-950/70 text-slate-300'
        }`}>
          {completed ? <CheckCircle2 size={14} /> : <CalendarCheck size={14} />}
          {completed ? 'Completed' : 'Today'}
        </span>
      </div>

      <textarea
        value={answer}
        onChange={(event) => setAnswer(event.target.value)}
        rows={4}
        disabled={completed}
        className="mt-5 w-full rounded-3xl border border-white/10 bg-slate-950/80 p-4 text-sm text-white outline-none transition focus:border-cyan-400 disabled:opacity-70"
        placeholder="Answer today's challenge..."
      />

      <button
        type="button"
        onClick={handleComplete}
        disabled={completed || submitting}
        className="mt-4 rounded-full bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {completed ? 'Challenge complete' : submitting ? 'Saving...' : 'Mark completed'}
      </button>
    </section>
  )
}
