import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import Container from '../components/common/Container'
import { getSessions } from '../services/sessionService'

export default function CompletedSessions() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(false)

  const progressInsight = useMemo(() => {
    if (!sessions.length) return null

    const sorted = [...sessions].sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
    const scores = sorted.map((session) => Number(session.score ?? 0))
    const total = scores.length
    const average = Math.round(scores.reduce((sum, score) => sum + score, 0) / total)
    const bestScore = Math.max(...scores)
    const lastScore = scores[0]
    const previousScore = scores[1] ?? lastScore
    const change = Math.round(lastScore - previousScore)
    const trend = change > 0 ? 'Improving' : change < 0 ? 'Needs more practice' : 'Stable'

    return {
      total,
      average,
      bestScore,
      lastScore,
      change,
      trend,
    }
  }, [sessions])

  useEffect(() => {
    const loadSessions = async () => {
      setLoading(true)
      try {
        const data = await getSessions()
        setSessions((data.sessions || []).filter((session) => session.status === 'completed'))
      } catch (err) {
        toast.error(err?.message || 'Unable to load completed sessions')
      } finally {
        setLoading(false)
      }
    }
    loadSessions()
  }, [])

  return (
    <Container>
      <div className="space-y-8 rounded-[2rem] border border-white/10 bg-slate-950/90 p-8 shadow-2xl shadow-slate-950/20 backdrop-blur-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">Completed reviews</p>
            <h1 className="text-3xl font-semibold text-white">Completed interview sessions</h1>
            <p className="text-slate-400">Review scores, feedback and progress from completed practice sessions.</p>
          </div>
          <Link
            to="/sessions"
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:from-cyan-400 hover:to-fuchsia-400"
          >
            Back to sessions
          </Link>
        </div>

        {loading ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 text-center text-white">Loading completed sessions...</div>
        ) : sessions.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-white/10 bg-white/5 p-8 text-center text-slate-300">
            <p className="text-lg font-semibold text-white">No completed sessions yet.</p>
            <p className="mt-2 text-slate-400">Finish a practice session to see score and feedback here.</p>
          </div>
        ) : (
          <>
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-sm shadow-slate-950/20">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Total practice sessions</p>
                <p className="mt-3 text-3xl font-semibold text-white">{progressInsight?.total}</p>
              </div>
              <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-sm shadow-slate-950/20">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Average score</p>
                <div className="mt-3">
                  <p className="text-3xl font-semibold text-cyan-300">{progressInsight?.average}%</p>
                  <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-3 rounded-full bg-cyan-500" style={{ width: `${progressInsight?.average || 0}%` }} />
                  </div>
                </div>
              </div>
              <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-sm shadow-slate-950/20">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Latest trend</p>
                <p className="mt-3 text-3xl font-semibold text-white">{progressInsight?.trend}</p>
                <p className="mt-1 text-sm text-slate-400">{progressInsight?.change >= 0 ? `+${progressInsight.change}%` : `${progressInsight.change}%`} from previous</p>
              </div>
            </div>
            <div className="rounded-[2rem] border border-white/10 bg-slate-950/90 p-6 shadow-sm shadow-slate-950/20">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Best score</p>
                  <p className="mt-3 text-3xl font-semibold text-cyan-500">{progressInsight?.bestScore}%</p>
                </div>
                <div className="text-right">
                  <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Latest score</p>
                  <p className="mt-3 text-3xl font-semibold text-white">{progressInsight?.lastScore}%</p>
                </div>
              </div>
            </div>
            <div className="grid gap-5 lg:grid-cols-2">
              {sessions.map((session) => (
                <div key={session._id || session.id} className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-sm shadow-slate-950/20">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-semibold text-white">{session.title}</h2>
                      <p className="text-sm text-slate-400">{new Date(session.scheduledAt).toLocaleString()}</p>
                    </div>
                    <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-sm uppercase tracking-[0.35em] text-cyan-300">Completed</span>
                  </div>
                  <div className="mt-4 grid gap-3 text-sm text-slate-300">
                    <p><strong>Candidate:</strong> {session.candidateName}</p>
                    <p><strong>Interviewer:</strong> {session.interviewerName || 'AI Coach'}</p>
                    <p><strong>Score:</strong> {session.score ?? 0}%</p>
                    {session.topics?.length > 0 && <p><strong>Topics:</strong> {session.topics.join(', ')}</p>}
                  </div>
                  <div className="mt-5 rounded-3xl bg-slate-950/80 p-4 text-slate-300">
                    <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Feedback & coaching</p>
                    <p className="mt-2 text-sm leading-6 text-slate-200">{session.feedback || 'No detailed feedback available yet.'}</p>
                  </div>

                  <div className="mt-4 rounded-3xl border border-white/5 bg-slate-950/50 p-4 text-sm text-slate-400">
                    <p>Session completed on {new Date(session.updatedAt || session.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </Container>
  )
}
