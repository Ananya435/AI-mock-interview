import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { ArrowRight, Dumbbell } from 'lucide-react'
import { getPracticeList } from '../../services/questionService'

export default function PracticeList({ compact = false }) {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const data = await getPracticeList({ limit: compact ? 3 : 10 })
        setQuestions(data.questions || [])
      } catch (err) {
        toast.error(err?.message || 'Unable to load practice list')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [compact])

  return (
    <section className="rounded-[2rem] border border-fuchsia-400/20 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/20">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm uppercase tracking-[0.3em] text-fuchsia-300">
            <Dumbbell size={16} /> Practice list
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-white">{loading ? '...' : questions.length} marked</h2>
        </div>
        <Link to="/question-bank" className="inline-flex items-center gap-2 text-sm font-semibold text-fuchsia-200 hover:text-fuchsia-100">
          Browse <ArrowRight size={16} />
        </Link>
      </div>

      <div className="mt-5 space-y-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-20 animate-pulse rounded-3xl bg-white/10" />
          ))
        ) : questions.length ? (
          questions.map((question) => (
            <div key={question._id} className="rounded-3xl border border-white/10 bg-slate-950/80 p-4">
              <p className="line-clamp-2 text-sm font-semibold leading-6 text-white">{question.questionText}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-fuchsia-500/10 px-3 py-1 text-fuchsia-200">{question.topic}</span>
                <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-300">{question.company}</span>
              </div>
            </div>
          ))
        ) : (
          <p className="rounded-3xl border border-white/10 bg-slate-950/80 p-4 text-sm text-slate-400">
            Mark questions as needs practice to build a focused list here.
          </p>
        )}
      </div>
    </section>
  )
}
