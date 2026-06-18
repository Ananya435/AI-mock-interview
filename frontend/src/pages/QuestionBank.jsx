import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import Container from '../components/common/Container'
import DailyChallenge from '../components/questionbank/DailyChallenge'
import QuestionCard from '../components/questionbank/QuestionCard'
import QuestionFilters from '../components/questionbank/QuestionFilters'
import { createSession } from '../services/sessionService'
import { getQuestions, markQuestionPractice, saveQuestion } from '../services/questionService'

const initialFilters = {
  topic: '',
  difficulty: '',
  type: '',
  company: '',
  search: '',
}

const useDebouncedValue = (value, delay = 300) => {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timeout)
  }, [delay, value])

  return debounced
}

const updateQuestionState = (questions, questionId, patch) =>
  questions.map((question) => question._id === questionId
    ? { ...question, savedState: { ...(question.savedState || {}), ...patch } }
    : question)

export default function QuestionBank() {
  const navigate = useNavigate()
  const [filters, setFilters] = useState(initialFilters)
  const [questions, setQuestions] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 10 })
  const [loading, setLoading] = useState(true)
  const debouncedSearch = useDebouncedValue(filters.search)

  const query = useMemo(() => ({
    ...filters,
    search: debouncedSearch,
    page: pagination.page,
    limit: 10,
  }), [debouncedSearch, filters, pagination.page])

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const data = await getQuestions(query)
        setQuestions(data.questions || [])
        setPagination(data.pagination || { page: 1, pages: 1, total: 0, limit: 10 })
      } catch (err) {
        toast.error(err?.message || 'Unable to load question bank')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [query])

  const handleFilterChange = (patch) => {
    setFilters((current) => ({ ...current, ...patch }))
    setPagination((current) => ({ ...current, page: 1 }))
  }

  const handleClearFilters = () => {
    setFilters(initialFilters)
    setPagination((current) => ({ ...current, page: 1 }))
  }

  const handleRemoveFilter = (key) => {
    setFilters((current) => ({ ...current, [key]: '' }))
    setPagination((current) => ({ ...current, page: 1 }))
  }

  const handleBookmark = async (question, isBookmarked) => {
    setQuestions((current) => updateQuestionState(current, question._id, { isBookmarked }))
    try {
      await saveQuestion({ questionId: question._id, isBookmarked })
      toast.success(isBookmarked ? 'Question bookmarked' : 'Bookmark removed')
    } catch (err) {
      setQuestions((current) => updateQuestionState(current, question._id, { isBookmarked: !isBookmarked }))
      toast.error(err?.message || 'Unable to update bookmark')
    }
  }

  const handlePracticeMark = async (question, needsPractice) => {
    setQuestions((current) => updateQuestionState(current, question._id, { needsPractice }))
    try {
      await markQuestionPractice({ questionId: question._id, needsPractice })
      toast.success(needsPractice ? 'Added to practice list' : 'Removed from practice list')
    } catch (err) {
      setQuestions((current) => updateQuestionState(current, question._id, { needsPractice: !needsPractice }))
      toast.error(err?.message || 'Unable to update practice list')
    }
  }

  const handlePractice = async (question) => {
    try {
      const data = await createSession({
        title: `Question practice: ${question.topic}`,
        candidateName: 'Question Bank Practice',
        interviewerName: question.company || 'AI Coach',
        sessionType: question.topic,
        role: 'Software Engineer',
        difficulty: question.difficulty === 'easy' ? 'Beginner' : question.difficulty === 'hard' ? 'Advanced' : 'Intermediate',
        interviewMode: question.type === 'behavioral' ? 'Behavioral' : 'Technical',
        durationMinutes: 10,
        questionCount: 3,
        topics: question.tags?.length ? question.tags.join(', ') : question.topic,
        resumeSummary: `Practice this question: ${question.questionText}`,
        jobDescription: question.modelAnswer,
        aiVoice: true,
        videoMode: false,
      })
      toast.success('Practice session created')
      navigate(`/practice/${data.session?._id || data.session?.id}`)
    } catch (err) {
      toast.error(err?.message || 'Unable to start practice')
    }
  }

  return (
    <Container>
      <div className="space-y-8">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">Question bank</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">Browse interview questions</h1>
          <p className="mt-2 max-w-2xl text-slate-400">Search, filter, bookmark, and build a practice list from curated technical and behavioral questions.</p>
        </div>

        <DailyChallenge />

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <QuestionFilters
            filters={filters}
            onChange={handleFilterChange}
            onClear={handleClearFilters}
            onRemove={handleRemoveFilter}
          />

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-[2rem] border border-white/10 bg-slate-900/80 px-5 py-4">
              <p className="text-sm text-slate-300">{loading ? 'Loading questions...' : `${pagination.total} questions found`}</p>
              <p className="text-sm text-slate-500">Page {pagination.page} of {pagination.pages}</p>
            </div>

            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-48 animate-pulse rounded-[2rem] bg-white/10" />
              ))
            ) : questions.length ? (
              questions.map((question) => (
                <QuestionCard
                  key={question._id}
                  question={question}
                  onBookmark={handleBookmark}
                  onPracticeMark={handlePracticeMark}
                  onPractice={handlePractice}
                />
              ))
            ) : (
              <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-8 text-center text-slate-400">
                No questions match these filters.
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPagination((current) => ({ ...current, page: current.page - 1 }))}
                className="rounded-full border border-white/10 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.pages}
                onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))}
                className="rounded-full bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </section>
        </div>
      </div>
    </Container>
  )
}
