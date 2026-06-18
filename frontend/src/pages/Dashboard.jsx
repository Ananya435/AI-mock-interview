import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Flame,
  Lightbulb,
  Medal,
  Plus,
  Target,
  TrendingUp,
  UserRound,
} from 'lucide-react'
import Container from '../components/common/Container'
import useAuth from '../hooks/useAuth'
import { getSessions } from '../services/sessionService'

const formatDate = (date) => {
  if (!date) return 'Not scheduled'
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return 'Not scheduled'
  return parsed.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const getSessionId = (session) => session._id || session.id

const getSessionTime = (session) => {
  const value = session.scheduledAt || session.createdAt || session.updatedAt
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime()
}

const getTopicCounts = (sessions) => {
  const counts = new Map()

  sessions.forEach((session) => {
    const topics = Array.isArray(session.topics) && session.topics.length
      ? session.topics
      : [session.sessionType || session.interviewMode || 'General']

    topics.forEach((topic) => {
      const label = String(topic || '').trim()
      if (label) counts.set(label, (counts.get(label) || 0) + 1)
    })
  })

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
}

export default function Dashboard() {
  const { user, refreshProfile } = useAuth() || {}
  const [profile, setProfile] = useState(user)
  const [loading, setLoading] = useState(false)
  const [sessions, setSessions] = useState([])
  const [sessionsLoading, setSessionsLoading] = useState(false)

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true)
      setSessionsLoading(true)

      const [profileResult, sessionsResult] = await Promise.allSettled([
        refreshProfile(),
        getSessions(),
      ])

      if (profileResult.status === 'fulfilled') {
        const profileData = profileResult.value
        setProfile(profileData?.user || null)
      } else {
        toast.error(profileResult.reason?.message || 'Unable to load profile')
      }

      if (sessionsResult.status === 'fulfilled') {
        const sessionData = sessionsResult.value
        setSessions(sessionData?.sessions || [])
      } else {
        toast.error(sessionsResult.reason?.message || 'Unable to load sessions')
      }

      setLoading(false)
      setSessionsLoading(false)
    }

    if (refreshProfile) loadDashboard()
  }, [refreshProfile])

  const dashboard = useMemo(() => {
    const now = Date.now()
    const completed = sessions.filter((session) => session.status === 'completed')
    const scheduled = sessions.filter((session) => session.status === 'scheduled')
    const upcoming = scheduled
      .filter((session) => getSessionTime(session) >= now)
      .sort((a, b) => getSessionTime(a) - getSessionTime(b))[0] || scheduled[0]
    const recent = [...sessions].sort((a, b) => getSessionTime(b) - getSessionTime(a)).slice(0, 4)
    const scores = completed.map((session) => Number(session.score || 0))
    const averageScore = scores.length
      ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
      : 0
    const bestScore = scores.length ? Math.max(...scores) : 0
    const answeredRate = sessions.length ? Math.round((completed.length / sessions.length) * 100) : 0
    const topicCounts = getTopicCounts(sessions)
    const strongestTopic = topicCounts[0]?.[0] || 'Start a session'

    return {
      completed,
      scheduled,
      upcoming,
      recent,
      averageScore,
      bestScore,
      answeredRate,
      topicCounts,
      strongestTopic,
    }
  }, [sessions])

  const statCards = [
    {
      title: 'Total sessions',
      value: sessions.length,
      detail: `${dashboard.scheduled.length} scheduled`,
      icon: CalendarClock,
      tone: 'text-cyan-200 bg-cyan-500/10 border-cyan-400/20',
    },
    {
      title: 'Completed',
      value: dashboard.completed.length,
      detail: `${dashboard.answeredRate}% completion`,
      icon: CheckCircle2,
      tone: 'text-emerald-200 bg-emerald-500/10 border-emerald-400/20',
    },
    {
      title: 'Average score',
      value: `${dashboard.averageScore}%`,
      detail: `Best ${dashboard.bestScore}%`,
      icon: BarChart3,
      tone: 'text-fuchsia-200 bg-fuchsia-500/10 border-fuchsia-400/20',
    },
    {
      title: 'Main focus',
      value: dashboard.strongestTopic,
      detail: 'Based on your sessions',
      icon: Target,
      tone: 'text-amber-200 bg-amber-500/10 border-amber-400/20',
    },
  ]

  return (
    <Container>
      <div className="space-y-8">
        <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-slate-950/20 backdrop-blur-xl sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="flex items-center gap-2 text-sm uppercase tracking-[0.35em] text-cyan-300">
                <UserRound size={16} /> Your dashboard
              </p>
              <h1 className="mt-3 text-3xl font-semibold text-white">Welcome back, {profile?.name || 'Candidate'}</h1>
              <p className="mt-2 max-w-2xl text-slate-400">
                {loading ? 'Loading your practice data...' : `Signed in as ${profile?.email || 'verified account'}. Track progress, resume your next session, and keep your interview reps moving.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link to="/sessions" className="inline-flex items-center gap-2 rounded-full bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400">
                <Plus size={16} /> New session
              </Link>
              <Link to="/sessions/completed" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/80 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-cyan-400/40">
                Review history <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {statCards.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="rounded-3xl border border-white/10 bg-slate-950/80 p-5 shadow-sm shadow-slate-950/20">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm text-slate-400">{item.title}</p>
                    <span className={`rounded-2xl border p-2 ${item.tone}`}>
                      <Icon size={18} />
                    </span>
                  </div>
                  <p className="mt-4 truncate text-3xl font-semibold text-white">{sessionsLoading ? '...' : item.value}</p>
                  <p className="mt-2 text-sm text-slate-500">{item.detail}</p>
                </div>
              )
            })}
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <section className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/20">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-fuchsia-300">Up next</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Practice plan</h2>
              </div>
              <Clock3 className="text-fuchsia-300" size={24} />
            </div>

            {dashboard.upcoming ? (
              <div className="mt-6 rounded-3xl border border-fuchsia-400/20 bg-slate-950/80 p-5">
                <p className="text-sm text-slate-400">{formatDate(dashboard.upcoming.scheduledAt)}</p>
                <h3 className="mt-2 text-xl font-semibold text-white">{dashboard.upcoming.title}</h3>
                <div className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
                  <span>Role: {dashboard.upcoming.role || 'Software Engineer'}</span>
                  <span>Mode: {dashboard.upcoming.interviewMode || dashboard.upcoming.sessionType || 'Technical'}</span>
                  <span>Difficulty: {dashboard.upcoming.difficulty || 'Intermediate'}</span>
                  <span>{dashboard.upcoming.questionCount || 5} questions</span>
                </div>
                <Link to={`/practice/${getSessionId(dashboard.upcoming)}`} className="mt-5 inline-flex items-center gap-2 rounded-full bg-fuchsia-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-fuchsia-400">
                  Start practice <ArrowRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="mt-6 rounded-3xl border border-white/10 bg-slate-950/80 p-5">
                <p className="text-slate-300">No scheduled sessions yet.</p>
                <Link to="/sessions" className="mt-4 inline-flex items-center gap-2 rounded-full bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400">
                  Create your first session <Plus size={16} />
                </Link>
              </div>
            )}

            <div className="mt-6 rounded-3xl border border-cyan-400/20 bg-cyan-500/10 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-cyan-100">
                <Lightbulb size={17} /> Coach note
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                {dashboard.completed.length
                  ? `Your average is ${dashboard.averageScore}%. Review brief answers and add examples, metrics, and trade-offs to lift your score.`
                  : 'Create one focused session, answer every question, then use completed-session feedback to choose your next topic.'}
              </p>
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Progress</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Recent sessions</h2>
              </div>
              <Link to="/sessions" className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-200 hover:text-cyan-100">
                Manage sessions <ArrowRight size={16} />
              </Link>
            </div>

            <div className="mt-6 space-y-3">
              {dashboard.recent.length ? dashboard.recent.map((session) => {
                const score = Number(session.score || 0)
                return (
                  <div key={getSessionId(session)} className="rounded-3xl border border-white/10 bg-slate-950/80 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">{session.title}</p>
                        <p className="mt-1 text-sm text-slate-400">{session.sessionType || 'Technical'} / {formatDate(session.scheduledAt || session.createdAt)}</p>
                      </div>
                      <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] ${
                        session.status === 'completed'
                          ? 'bg-emerald-500/10 text-emerald-200'
                          : 'bg-cyan-500/10 text-cyan-200'
                      }`}>
                        {session.status || 'scheduled'}
                      </span>
                    </div>
                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
                      <div className="h-full rounded-full bg-cyan-400" style={{ width: `${Math.min(Math.max(score, 0), 100)}%` }} />
                    </div>
                    <p className="mt-2 text-xs text-slate-500">Score {score}%</p>
                  </div>
                )
              }) : (
                <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-5 text-slate-400">
                  Your recent sessions will appear here.
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/20 lg:col-span-2">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-cyan-300" size={22} />
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Focus areas</p>
                <h2 className="mt-1 text-xl font-semibold text-white">Topic coverage</h2>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {dashboard.topicCounts.length ? dashboard.topicCounts.map(([topic, count]) => {
                const maxCount = dashboard.topicCounts[0]?.[1] || 1
                const width = Math.max(12, Math.round((count / maxCount) * 100))
                return (
                  <div key={topic}>
                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-200">{topic}</span>
                      <span className="text-slate-500">{count}</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                      <div className="h-full rounded-full bg-fuchsia-400" style={{ width: `${width}%` }} />
                    </div>
                  </div>
                )
              }) : (
                <p className="text-slate-400">Add topics when creating sessions to see your coverage here.</p>
              )}
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/20">
            <div className="flex items-center gap-3">
              <Medal className="text-amber-300" size={22} />
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-amber-300">Milestones</p>
                <h2 className="mt-1 text-xl font-semibold text-white">Readiness</h2>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {[
                { label: 'Create 3 sessions', done: sessions.length >= 3 },
                { label: 'Complete first practice', done: dashboard.completed.length >= 1 },
                { label: 'Reach 80% score', done: dashboard.bestScore >= 80 },
                { label: 'Try 3 focus topics', done: dashboard.topicCounts.length >= 3 },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3 rounded-3xl border border-white/10 bg-slate-950/80 p-3">
                  <span className={`rounded-full p-1.5 ${item.done ? 'bg-emerald-500/20 text-emerald-200' : 'bg-slate-800 text-slate-500'}`}>
                    {item.done ? <CheckCircle2 size={16} /> : <Flame size={16} />}
                  </span>
                  <span className="text-sm text-slate-300">{item.label}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </Container>
  )
}
