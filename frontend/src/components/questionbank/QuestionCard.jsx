import React, { useState } from 'react'
import { Bookmark, BookmarkCheck, ChevronDown, ChevronUp, Dumbbell, PlayCircle } from 'lucide-react'

const difficultyClass = {
  easy: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200',
  medium: 'border-amber-400/20 bg-amber-500/10 text-amber-200',
  hard: 'border-red-400/20 bg-red-500/10 text-red-200',
}

const typeClass = {
  technical: 'border-blue-400/20 bg-blue-500/10 text-blue-200',
  behavioral: 'border-purple-400/20 bg-purple-500/10 text-purple-200',
}

const companyClass = {
  Google: 'border-cyan-400/20 bg-cyan-500/10 text-cyan-200',
  Amazon: 'border-orange-400/20 bg-orange-500/10 text-orange-200',
  Microsoft: 'border-sky-400/20 bg-sky-500/10 text-sky-200',
  Meta: 'border-indigo-400/20 bg-indigo-500/10 text-indigo-200',
  Netflix: 'border-red-400/20 bg-red-500/10 text-red-200',
  Startup: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200',
  General: 'border-slate-400/20 bg-slate-500/10 text-slate-200',
}

const Badge = ({ children, className }) => (
  <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${className}`}>
    {children}
  </span>
)

export default function QuestionCard({
  question,
  onBookmark,
  onPracticeMark,
  onPractice,
  showRemove = false,
}) {
  const [expanded, setExpanded] = useState(false)
  const saved = question.savedState || {}
  const bookmarked = Boolean(saved.isBookmarked)
  const needsPractice = Boolean(saved.needsPractice)

  return (
    <article className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-5 shadow-xl shadow-slate-950/20 transition hover:border-cyan-400/30 hover:bg-slate-900">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <Badge className={difficultyClass[question.difficulty] || difficultyClass.medium}>{question.difficulty}</Badge>
            <Badge className={typeClass[question.type] || typeClass.technical}>{question.type}</Badge>
            <Badge className={companyClass[question.company] || companyClass.General}>{question.company || 'General'}</Badge>
            <Badge className="border-white/10 bg-white/5 text-slate-300">{question.topic}</Badge>
          </div>
          <h3 className="mt-4 text-lg font-semibold leading-7 text-white">{question.questionText}</h3>
        </div>

        <button
          type="button"
          onClick={() => onBookmark(question, !bookmarked)}
          className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition ${
            bookmarked
              ? 'border-cyan-400/30 bg-cyan-500/15 text-cyan-200'
              : 'border-white/10 bg-slate-950/80 text-slate-400 hover:text-cyan-200'
          }`}
          title={bookmarked ? 'Remove bookmark' : 'Bookmark question'}
        >
          {bookmarked ? <BookmarkCheck size={18} fill="currentColor" /> : <Bookmark size={18} />}
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onPractice(question)}
          className="inline-flex items-center gap-2 rounded-full bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          <PlayCircle size={16} /> Practice This
        </button>
        <button
          type="button"
          onClick={() => onPracticeMark(question, !needsPractice)}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
            needsPractice
              ? 'border-fuchsia-400/30 bg-fuchsia-500/15 text-fuchsia-100'
              : 'border-white/10 bg-slate-950/80 text-slate-300 hover:border-fuchsia-400/30'
          }`}
        >
          <Dumbbell size={16} /> {needsPractice ? 'In practice list' : 'Needs practice'}
        </button>
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/80 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:border-cyan-400/30"
        >
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          {expanded ? 'Hide answer' : 'Show hint'}
        </button>
        {showRemove && (
          <button type="button" onClick={() => onBookmark(question, false)} className="text-sm font-semibold text-red-300 hover:text-red-200">
            Remove bookmark
          </button>
        )}
      </div>

      {expanded && (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-4">
            <p className="text-sm font-semibold text-white">Hints</p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-300">
              {(question.hints || []).map((hint) => <li key={hint}>- {hint}</li>)}
            </ul>
          </div>
          <div className="rounded-3xl border border-cyan-400/20 bg-cyan-500/10 p-4">
            <p className="text-sm font-semibold text-cyan-100">Model answer</p>
            <p className="mt-3 text-sm leading-6 text-slate-300">{question.modelAnswer}</p>
          </div>
        </div>
      )}
    </article>
  )
}
