import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import {
  BarChart3,
  Briefcase,
  CalendarClock,
  FileText,
  Mic,
  MonitorPlay,
  Sparkles,
  Target,
  UploadCloud,
  Video,
} from 'lucide-react'
import Container from '../components/common/Container'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { createSession, getSessions } from '../services/sessionService'
import { uploadResume } from '../services/uploadService'

const sessionTypes = ['Technical', 'DSA', 'OS', 'DBMS', 'Cloud', 'DevOps', 'Data Science', 'Cybersecurity', 'QA/Test', 'Frontend', 'Backend', 'System Design', 'Behavioral']
const roleOptions = ['Software Engineer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Analyst', 'DevOps Engineer', 'QA Engineer', 'Cloud Engineer']
const interviewModes = ['Technical', 'HR', 'Behavioral', 'Coding', 'System Design', 'Mixed']
const difficulties = ['Beginner', 'Intermediate', 'Advanced']

const questionTemplates = {
  Technical: [
    'Explain one core concept from {topics} and where you used it in a project.',
    'Walk through a production issue you would anticipate for a {role} role.',
    'How would you compare two possible solutions for this problem?',
  ],
  Coding: [
    'Solve a medium problem related to {topics} and explain complexity.',
    'How would you test edge cases before submitting your solution?',
    'Refactor a solution to make it easier to read and maintain.',
  ],
  Behavioral: [
    'Tell me about a time you handled a difficult technical disagreement.',
    'Describe a project where you had to learn quickly.',
    'What feedback have you received recently, and how did you act on it?',
  ],
  HR: [
    'Why are you interested in this role?',
    'What are your strengths and improvement areas?',
    'How do you stay motivated during a challenging project?',
  ],
  'System Design': [
    'Design a scalable service related to {topics}.',
    'What database and caching choices would you make, and why?',
    'How would you monitor reliability after launch?',
  ],
  Mixed: [
    'Start with a short introduction tailored to the {role} role.',
    'Explain a technical decision from your resume or project work.',
    'Share a behavioral example using situation, task, action, and result.',
  ],
}

const initialForm = {
  title: '',
  candidateName: '',
  interviewerName: 'AI Coach',
  sessionType: 'Technical',
  role: 'Software Engineer',
  difficulty: 'Intermediate',
  interviewMode: 'Technical',
  durationMinutes: 30,
  questionCount: 5,
  scheduledAt: '',
  topics: '',
  resumeUrl: '',
  resumeSummary: '',
  jobDescription: '',
  aiVoice: true,
  videoMode: false,
}

const splitTopics = (topics) =>
  String(topics || '')
    .split(',')
    .map((topic) => topic.trim())
    .filter(Boolean)

const formatDate = (date) => {
  if (!date) return 'Not scheduled'
  const parsed = new Date(date)
  return Number.isNaN(parsed.getTime()) ? 'Not scheduled' : parsed.toLocaleString()
}

const buildQuestionPreview = (form) => {
  const topicLabel = splitTopics(form.topics).slice(0, 3).join(', ') || form.sessionType
  const source = questionTemplates[form.interviewMode] || questionTemplates.Technical

  return source.slice(0, 3).map((template) =>
    template
      .replace('{topics}', topicLabel)
      .replace('{role}', form.role)
  )
}

const getSessionIdentity = (session) => session._id || session.id

const mapParsedDifficulty = (difficulty) => {
  if (difficulty === 'easy') return 'Beginner'
  if (difficulty === 'medium') return 'Intermediate'
  if (difficulty === 'hard') return 'Advanced'
  return null
}

const buildResumeSummary = (parsedResume) => {
  if (!parsedResume) return ''

  const lines = []
  if (parsedResume.role) lines.push(`Role: ${parsedResume.role}`)
  if (parsedResume.seniority) lines.push(`Seniority: ${parsedResume.seniority}`)
  if (parsedResume.years_experience !== null && parsedResume.years_experience !== undefined) {
    lines.push(`Experience: ${parsedResume.years_experience} years`)
  }
  if (Array.isArray(parsedResume.tech_stack) && parsedResume.tech_stack.length) {
    lines.push(`Tech stack: ${parsedResume.tech_stack.join(', ')}`)
  }
  if (Array.isArray(parsedResume.projects) && parsedResume.projects.length) {
    const projects = parsedResume.projects
      .map((project) => `${project.name || 'Project'} - ${project.summary || 'No summary provided'}`)
      .join('\n')
    lines.push(`Projects:\n${projects}`)
  }
  if (parsedResume.education) lines.push(`Education: ${parsedResume.education}`)

  return lines.join('\n\n')
}

export default function InterviewSessions() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [resumeUploading, setResumeUploading] = useState(false)
  const [parsedResume, setParsedResume] = useState(null)
  const [form, setForm] = useState(initialForm)

  const loadSessions = async () => {
    setLoading(true)
    try {
      const data = await getSessions()
      setSessions(data.sessions || [])
    } catch (err) {
      toast.error(err?.message || 'Unable to load sessions')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSessions()
  }, [])

  const sessionStats = useMemo(() => {
    const completed = sessions.filter((session) => session.status === 'completed')
    const scheduled = sessions.filter((session) => session.status === 'scheduled')
    const averageScore = completed.length
      ? Math.round(completed.reduce((sum, session) => sum + Number(session.score || 0), 0) / completed.length)
      : 0

    return {
      completed: completed.length,
      scheduled: scheduled.length,
      averageScore,
      total: sessions.length,
    }
  }, [sessions])

  const aiPlan = useMemo(() => {
    const topics = splitTopics(form.topics)
    const hasResume = form.resumeSummary.trim().length > 0
    const hasJobDescription = form.jobDescription.trim().length > 0
    const questionPreview = buildQuestionPreview(form)
    const focusAreas = [
      form.difficulty === 'Advanced' ? 'trade-offs and production depth' : 'clear fundamentals',
      form.interviewMode === 'Behavioral' || form.interviewMode === 'HR' ? 'structured stories' : 'technical accuracy',
      hasResume ? 'resume/project follow-ups' : 'topic-based follow-ups',
      hasJobDescription ? 'job description alignment' : 'role expectations',
    ]

    return {
      topics,
      questionPreview,
      focusAreas,
      readinessScore: Math.min(
        100,
        42 +
          (form.title.trim() ? 10 : 0) +
          (form.candidateName.trim() ? 10 : 0) +
          (topics.length ? 12 : 0) +
          (hasResume ? 13 : 0) +
          (hasJobDescription ? 13 : 0)
      ),
    }
  }, [form])

  const handleChange = (event) => {
    const { name, type, checked, value } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleResumeUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setResumeUploading(true)
    try {
      const response = await uploadResume(file)
      const data = response.data || {}
      const parsed = data.parsedResume || null
      const parsedDifficulty = mapParsedDifficulty(parsed?.suggested_difficulty)
      const summary = buildResumeSummary(parsed)

      setParsedResume(parsed)
      setForm((current) => ({
        ...current,
        candidateName: parsed?.name || current.candidateName,
        role: parsed?.role || current.role,
        difficulty: parsedDifficulty || current.difficulty,
        topics: Array.isArray(parsed?.tech_stack) && parsed.tech_stack.length
          ? parsed.tech_stack.join(', ')
          : current.topics,
        resumeUrl: data.resumeUrl || current.resumeUrl,
        resumeSummary: summary || data.resumeText || current.resumeSummary,
      }))

      toast.success('Resume parsed and form updated')
    } catch (err) {
      toast.error(err?.message || 'Resume parsing failed')
    } finally {
      setResumeUploading(false)
      event.target.value = ''
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      const payload = {
        title: form.title,
        candidateName: form.candidateName,
        interviewerName: form.interviewerName,
        sessionType: form.sessionType,
        role: form.role,
        difficulty: form.difficulty,
        interviewMode: form.interviewMode,
        durationMinutes: Number(form.durationMinutes),
        questionCount: Number(form.questionCount),
        scheduledAt: form.scheduledAt,
        topics: form.topics,
        resumeUrl: form.resumeUrl,
        resumeSummary: form.resumeSummary,
        jobDescription: form.jobDescription,
        aiVoice: form.aiVoice,
        videoMode: form.videoMode,
      }
      await createSession(payload)
      toast.success('AI mock interview session created')
      setForm(initialForm)
      loadSessions()
    } catch (err) {
      toast.error(err?.message || 'Session creation failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Container>
      <div className="space-y-8">
        <section className="grid gap-4 lg:grid-cols-4">
          <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-5 shadow-lg shadow-slate-950/20">
            <div className="flex items-center gap-3 text-slate-400">
              <CalendarClock size={18} />
              <p className="text-xs uppercase tracking-[0.28em]">Scheduled</p>
            </div>
            <p className="mt-3 text-3xl font-semibold text-white">{sessionStats.scheduled}</p>
          </div>
          <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-5 shadow-lg shadow-slate-950/20">
            <div className="flex items-center gap-3 text-slate-400">
              <MonitorPlay size={18} />
              <p className="text-xs uppercase tracking-[0.28em]">Completed</p>
            </div>
            <p className="mt-3 text-3xl font-semibold text-white">{sessionStats.completed}</p>
          </div>
          <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-5 shadow-lg shadow-slate-950/20">
            <div className="flex items-center gap-3 text-slate-400">
              <BarChart3 size={18} />
              <p className="text-xs uppercase tracking-[0.28em]">Avg score</p>
            </div>
            <p className="mt-3 text-3xl font-semibold text-cyan-300">{sessionStats.averageScore}%</p>
          </div>
          <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-5 shadow-lg shadow-slate-950/20">
            <div className="flex items-center gap-3 text-slate-400">
              <Target size={18} />
              <p className="text-xs uppercase tracking-[0.28em]">Total</p>
            </div>
            <p className="mt-3 text-3xl font-semibold text-white">{sessionStats.total}</p>
          </div>
        </section>

        <div className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
          <section className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-slate-950/20 backdrop-blur-xl">
            <div className="space-y-3">
              <p className="flex items-center gap-2 text-sm uppercase tracking-[0.35em] text-cyan-300">
                <Sparkles size={16} /> AI mock interview
              </p>
              <h1 className="text-3xl font-semibold text-white">Create a tailored practice session</h1>
              <p className="text-slate-400">Configure the role, difficulty, interview style, voice mode, and resume/job context in one place.</p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <Input label="Session title" name="title" value={form.title} onChange={handleChange} required />
                <Input label="Candidate name" name="candidateName" value={form.candidateName} onChange={handleChange} required />
                <Input label="Interviewer name" name="interviewerName" value={form.interviewerName} onChange={handleChange} />
                <label className="block">
                  <span className="text-sm font-medium text-slate-200">Target role</span>
                  <select name="role" value={form.role} onChange={handleChange} className="mt-2 block w-full rounded-3xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 shadow-sm shadow-slate-950/10 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20">
                    {[...new Set([...roleOptions, form.role].filter(Boolean))].map((role) => <option key={role} value={role}>{role}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-slate-200">Session type</span>
                  <select name="sessionType" value={form.sessionType} onChange={handleChange} className="mt-2 block w-full rounded-3xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 shadow-sm shadow-slate-950/10 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20">
                    {sessionTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-slate-200">Interview mode</span>
                  <select name="interviewMode" value={form.interviewMode} onChange={handleChange} className="mt-2 block w-full rounded-3xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 shadow-sm shadow-slate-950/10 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20">
                    {interviewModes.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-slate-200">Difficulty</span>
                  <select name="difficulty" value={form.difficulty} onChange={handleChange} className="mt-2 block w-full rounded-3xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 shadow-sm shadow-slate-950/10 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20">
                    {difficulties.map((difficulty) => <option key={difficulty} value={difficulty}>{difficulty}</option>)}
                  </select>
                </label>
                <Input label="Duration (minutes)" name="durationMinutes" type="number" min="5" max="180" value={form.durationMinutes} onChange={handleChange} />
                <Input label="Questions" name="questionCount" type="number" min="3" max="20" value={form.questionCount} onChange={handleChange} />
                <Input label="Schedule date" name="scheduledAt" type="datetime-local" value={form.scheduledAt} onChange={handleChange} />
                <Input label="Topics (comma separated)" name="topics" value={form.topics} onChange={handleChange} />
              </div>

              <div className="rounded-3xl border border-cyan-400/20 bg-slate-950/70 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="flex items-center gap-2 text-sm font-semibold text-white"><UploadCloud size={17} /> Upload resume</p>
                    <p className="mt-1 text-sm text-slate-400">PDF or DOCX files are parsed into name, role, skills, projects, education, and difficulty.</p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center justify-center rounded-full bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400">
                    {resumeUploading ? 'Parsing...' : 'Choose file'}
                    <input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={handleResumeUpload} disabled={resumeUploading} className="sr-only" />
                  </label>
                </div>

                {parsedResume && (
                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    {parsedResume.name && <span className="rounded-full border border-white/10 px-3 py-1 text-slate-300">{parsedResume.name}</span>}
                    {parsedResume.role && <span className="rounded-full border border-white/10 px-3 py-1 text-slate-300">{parsedResume.role}</span>}
                    {parsedResume.seniority && <span className="rounded-full border border-white/10 px-3 py-1 text-slate-300">{parsedResume.seniority}</span>}
                    {parsedResume.suggested_difficulty && <span className="rounded-full border border-cyan-400/20 px-3 py-1 text-cyan-200">{parsedResume.suggested_difficulty}</span>}
                  </div>
                )}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="flex items-center gap-2 text-sm font-medium text-slate-200"><FileText size={16} /> Resume/project summary</span>
                  <textarea name="resumeSummary" value={form.resumeSummary} onChange={handleChange} rows="5" className="mt-2 block w-full rounded-3xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 shadow-sm shadow-slate-950/10 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20" placeholder="Paste key skills, projects, achievements, or resume highlights." />
                </label>
                <label className="block">
                  <span className="flex items-center gap-2 text-sm font-medium text-slate-200"><Briefcase size={16} /> Job description focus</span>
                  <textarea name="jobDescription" value={form.jobDescription} onChange={handleChange} rows="5" className="mt-2 block w-full rounded-3xl border border-slate-700 bg-slate-950/70 px-4 py-3 text-slate-100 shadow-sm shadow-slate-950/10 transition focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20" placeholder="Paste the job requirements or interview focus areas." />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-200">
                  <span className="flex items-center gap-3"><Mic size={18} /> AI voice interviewer</span>
                  <input type="checkbox" name="aiVoice" checked={form.aiVoice} onChange={handleChange} className="h-5 w-5 rounded border-slate-600 bg-slate-950 text-cyan-500 focus:ring-cyan-500" />
                </label>
                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-200">
                  <span className="flex items-center gap-3"><Video size={18} /> Webcam practice mode</span>
                  <input type="checkbox" name="videoMode" checked={form.videoMode} onChange={handleChange} className="h-5 w-5 rounded border-slate-600 bg-slate-950 text-cyan-500 focus:ring-cyan-500" />
                </label>
              </div>

              <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Create AI session'}</Button>
            </form>
          </section>

          <aside className="space-y-6">
            <section className="rounded-[2rem] border border-cyan-400/20 bg-slate-950/90 p-6 shadow-2xl shadow-slate-950/20">
              <p className="flex items-center gap-2 text-sm uppercase tracking-[0.3em] text-cyan-300"><Sparkles size={16} /> Live AI plan</p>
              <div className="mt-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-400">Setup readiness</p>
                    <p className="mt-1 text-4xl font-semibold text-white">{aiPlan.readinessScore}%</p>
                  </div>
                  <p className="text-right text-sm text-slate-400">{form.questionCount} questions / {form.durationMinutes} min</p>
                </div>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full rounded-full bg-cyan-500 transition-all" style={{ width: `${aiPlan.readinessScore}%` }} />
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <p className="text-sm font-semibold text-white">Question preview</p>
                  <div className="mt-3 space-y-3">
                    {aiPlan.questionPreview.map((question) => (
                      <p key={question} className="rounded-3xl border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-300">{question}</p>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Feedback rubric</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {['Clarity', 'Correctness', 'Examples', 'Confidence', 'Role fit'].map((item) => (
                      <span key={item} className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-200">{item}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Focus areas</p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-300">
                    {aiPlan.focusAreas.map((area) => <li key={area}>- {area}</li>)}
                  </ul>
                </div>
              </div>
            </section>
          </aside>
        </div>

        <section className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/20 backdrop-blur-xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-fuchsia-300">Session log</p>
              <h2 className="text-2xl font-semibold text-white">Recent sessions</h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm text-slate-400">{loading ? 'Loading...' : `${sessions.length} sessions`}</p>
              <Link to="/sessions/completed" className="rounded-full bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400">
                Review completed
              </Link>
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {sessions.length === 0 ? (
              <p className="text-slate-400">No sessions yet. Create one to start a practice run.</p>
            ) : (
              sessions.map((session) => (
                <div key={getSessionIdentity(session)} className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-slate-400">{session.sessionType} - {formatDate(session.scheduledAt)}</p>
                      <h3 className="mt-2 text-lg font-semibold text-white">{session.title}</h3>
                    </div>
                    <div className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs uppercase tracking-[0.28em] text-cyan-300">{session.status}</div>
                  </div>

                  <div className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
                    <span>Candidate: {session.candidateName}</span>
                    <span>Interviewer: {session.interviewerName || 'AI Coach'}</span>
                    <span>Role: {session.role || 'Software Engineer'}</span>
                    <span>Mode: {session.interviewMode || session.sessionType}</span>
                    <span>Difficulty: {session.difficulty || 'Intermediate'}</span>
                    <span>Score: {session.score ?? 0}%</span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {(session.topics || []).map((topic) => (
                      <span key={topic} className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">{topic}</span>
                    ))}
                    {session.aiVoice && <span className="rounded-full border border-cyan-400/20 px-3 py-1 text-xs text-cyan-200">Voice</span>}
                    {session.videoMode && <span className="rounded-full border border-fuchsia-400/20 px-3 py-1 text-xs text-fuchsia-200">Video</span>}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-slate-400">{session.questionCount || 5} questions / {session.durationMinutes || 30} min</p>
                    <Link to={`/practice/${getSessionIdentity(session)}`} className="rounded-full bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400">
                      Practice
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </Container>
  )
}
