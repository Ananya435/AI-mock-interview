import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { Mic, MicOff, RotateCcw, Video, VideoOff, Volume2, VolumeX } from 'lucide-react'
import Container from '../components/common/Container'
import Button from '../components/ui/Button'
import { getSession, getSessionQuestions, updateSession } from '../services/sessionService'

const questionBanks = {
  DSA: [
    {
      id: 'q1',
      prompt: 'Explain the difference between arrays and linked lists.',
      hint: 'Mention memory layout, insertion, deletion, and access patterns.',
    },
    {
      id: 'q2',
      prompt: 'What is the time complexity of quicksort in average and worst cases?',
      hint: 'Discuss partitioning and input ordering.',
    },
    {
      id: 'q3',
      prompt: 'How would you find the middle element of a linked list in one pass?',
      hint: 'Think about two-pointer technique.',
    },
    {
      id: 'q4',
      prompt: 'Describe a stack and a queue. When would you use each?',
      hint: 'Compare LIFO vs FIFO and example use cases.',
    },
    {
      id: 'q5',
      prompt: 'How do you detect a cycle in a directed graph?',
      hint: 'Mention DFS, recursion stack, or topological sort.',
    },
  ],
  Frontend: [
    {
      id: 'q1',
      prompt: 'What is the virtual DOM and why is it useful?',
      hint: 'Explain diffing and UI updates in React-like frameworks.',
    },
    {
      id: 'q2',
      prompt: 'How do you improve page load performance on a web app?',
      hint: 'Talk about lazy loading, bundling, and caching.',
    },
    {
      id: 'q3',
      prompt: 'What is the difference between CSS Grid and Flexbox?',
      hint: 'Describe layout use cases and strengths.',
    },
    {
      id: 'q4',
      prompt: 'How do you manage component state in React?',
      hint: 'Discuss local state, context, and external state libraries.',
    },
    {
      id: 'q5',
      prompt: 'What is accessibility and why does it matter in frontend development?',
      hint: 'Mention screen readers, keyboard navigation, and ARIA.',
    },
  ],
  Backend: [
    {
      id: 'q1',
      prompt: 'Describe RESTful API design principles.',
      hint: 'Talk about resources, HTTP verbs, and statelessness.',
    },
    {
      id: 'q2',
      prompt: 'How do you handle authentication and authorization?',
      hint: 'Compare tokens, sessions, and role-based access.',
    },
    {
      id: 'q3',
      prompt: 'What is database normalization and why is it important?',
      hint: 'Explain schemas, redundancy, and update anomalies.',
    },
    {
      id: 'q4',
      prompt: 'How do you approach logging and monitoring in production?',
      hint: 'Mention error tracking, metrics, and alerting.',
    },
    {
      id: 'q5',
      prompt: 'What is caching and how does it improve backend performance?',
      hint: 'Talk about in-memory, distributed cache, and cache invalidation.',
    },
  ],
  Technical: [
    {
      id: 'q1',
      prompt: 'Explain the difference between arrays and linked lists.',
      hint: 'Mention memory layout, insertion, deletion, and access patterns.',
    },
    {
      id: 'q2',
      prompt: 'What is the virtual DOM and why is it useful?',
      hint: 'Explain diffing and UI updates in React-like frameworks.',
    },
    {
      id: 'q3',
      prompt: 'Describe RESTful API design principles.',
      hint: 'Talk about resources, HTTP verbs, and statelessness.',
    },
    {
      id: 'q4',
      prompt: 'How do you improve page load performance on a web app?',
      hint: 'Talk about lazy loading, bundling, and caching.',
    },
    {
      id: 'q5',
      prompt: 'How would you design a URL shortening service?',
      hint: 'Cover components, storage, and key generation.',
    },
  ],
  Design: [
    {
      id: 'q1',
      prompt: 'How would you design a URL shortening service?',
      hint: 'Cover components, storage, and key generation.',
    },
    {
      id: 'q2',
      prompt: 'What are the trade-offs between consistency and availability?',
      hint: 'Discuss CAP theorem and real-world systems.',
    },
    {
      id: 'q3',
      prompt: 'How do you scale a messaging queue system?',
      hint: 'Mention partitioning, brokers, and backpressure.',
    },
    {
      id: 'q4',
      prompt: 'What is load balancing and how does it work?',
      hint: 'Describe round-robin, least connections, and health checks.',
    },
    {
      id: 'q5',
      prompt: 'How would you build a notification delivery system?',
      hint: 'Talk about retries, fan-out, and delivery guarantees.',
    },
  ],
  OS: [
    {
      id: 'q1',
      prompt: 'What is a process and how does it differ from a thread?',
      hint: 'Explain isolation, memory, scheduling, and control flow.',
    },
    {
      id: 'q2',
      prompt: 'How does virtual memory work and why is it important?',
      hint: 'Discuss paging, swapping, and address translation.',
    },
    {
      id: 'q3',
      prompt: 'What is a deadlock and how can it be prevented?',
      hint: 'Mention resource allocation, ordering, and avoidance strategies.',
    },
    {
      id: 'q4',
      prompt: 'Describe the differences between preemptive and non-preemptive scheduling.',
      hint: 'Talk about fairness, prioritization, and typical algorithms.',
    },
    {
      id: 'q5',
      prompt: 'How do interrupts and system calls work in an operating system?',
      hint: 'Explain the transition between user mode and kernel mode.',
    },
  ],
  DBMS: [
    {
      id: 'q1',
      prompt: 'What is normalization and why is it important in a database?',
      hint: 'Explain the goals of reducing redundancy and preserving dependencies.',
    },
    {
      id: 'q2',
      prompt: 'What are ACID properties and how do they apply to transactions?',
      hint: 'Describe atomicity, consistency, isolation, and durability.',
    },
    {
      id: 'q3',
      prompt: 'How do indexes improve database performance and what is a downside?',
      hint: 'Mention seek speed, update cost, and storage overhead.',
    },
    {
      id: 'q4',
      prompt: 'Describe the difference between OLTP and OLAP systems.',
      hint: 'Talk about transaction processing vs analytics workloads.',
    },
    {
      id: 'q5',
      prompt: 'When would you choose a relational database over a NoSQL database?',
      hint: 'Discuss schema, relationships, consistency, and query patterns.',
    },
  ],
  Cloud: [
    {
      id: 'q1',
      prompt: 'What are the main benefits of using cloud infrastructure?',
      hint: 'Mention scalability, cost, and managed services.',
    },
    {
      id: 'q2',
      prompt: 'How do you decide between IaaS, PaaS, and SaaS?',
      hint: 'Talk about control, maintenance, and business needs.',
    },
    {
      id: 'q3',
      prompt: 'What is autoscaling and why is it useful in cloud applications?',
      hint: 'Explain workload adaptation and cost efficiency.',
    },
    {
      id: 'q4',
      prompt: 'How do you design a fault-tolerant cloud service?',
      hint: 'Mention redundancy, health checks, and failover.',
    },
    {
      id: 'q5',
      prompt: 'What are key cloud security considerations for production systems?',
      hint: 'Discuss identity, encryption, and network protections.',
    },
  ],
  DevOps: [
    {
      id: 'q1',
      prompt: 'What is CI/CD and why is it important for DevOps?',
      hint: 'Describe automated build, test, and deployment pipelines.',
    },
    {
      id: 'q2',
      prompt: 'How do you monitor application health in production?',
      hint: 'Talk about metrics, logs, alerts, and dashboards.',
    },
    {
      id: 'q3',
      prompt: 'What is infrastructure as code and why use it?',
      hint: 'Mention repeatability, versioning, and automation.',
    },
    {
      id: 'q4',
      prompt: 'How do containers and orchestration tools help deployments?',
      hint: 'Discuss portability, isolation, and scaling.',
    },
    {
      id: 'q5',
      prompt: 'What is the role of post-release feedback in DevOps?',
      hint: 'Explain continuous improvement and incident response.',
    },
  ],
  DataScience: [
    {
      id: 'q1',
      prompt: 'What is the difference between supervised and unsupervised learning?',
      hint: 'Discuss labeled data vs unlabeled patterns.',
    },
    {
      id: 'q2',
      prompt: 'How do you handle missing data in a dataset?',
      hint: 'Talk about imputation, removal, and modeling strategies.',
    },
    {
      id: 'q3',
      prompt: 'Explain precision and recall in model evaluation.',
      hint: 'Mention true positives, false positives, and use cases.',
    },
    {
      id: 'q4',
      prompt: 'What is feature engineering and why is it important?',
      hint: 'Describe transforming raw data into useful inputs.',
    },
    {
      id: 'q5',
      prompt: 'How do you avoid overfitting when training a model?',
      hint: 'Talk about validation, regularization, and simpler models.',
    },
  ],
  Cybersecurity: [
    {
      id: 'q1',
      prompt: 'What is the difference between authentication and authorization?',
      hint: 'Describe identity verification versus access control.',
    },
    {
      id: 'q2',
      prompt: 'How does encryption protect data at rest and in transit?',
      hint: 'Mention symmetric vs asymmetric encryption and TLS.',
    },
    {
      id: 'q3',
      prompt: 'What are common web application security risks?',
      hint: 'Talk about XSS, SQL injection, and CSRF.',
    },
    {
      id: 'q4',
      prompt: 'How do you secure an API endpoint?',
      hint: 'Mention authentication, rate limiting, and input validation.',
    },
    {
      id: 'q5',
      prompt: 'What is the principle of least privilege?',
      hint: 'Explain limiting access to only what is necessary.',
    },
  ],
  QA: [
    {
      id: 'q1',
      prompt: 'What is the role of QA in a software development lifecycle?',
      hint: 'Explain how QA helps prevent defects and ensures quality before release.',
    },
    {
      id: 'q2',
      prompt: 'How do you write a good test case?',
      hint: 'Discuss clear steps, expected results, and coverage of edge cases.',
    },
    {
      id: 'q3',
      prompt: 'What is the difference between functional and non-functional testing?',
      hint: 'Mention behavior verification versus performance/security/usability testing.',
    },
    {
      id: 'q4',
      prompt: 'How does automated testing fit into CI/CD pipelines?',
      hint: 'Talk about reliability, repeatability, and faster feedback loops.',
    },
    {
      id: 'q5',
      prompt: 'What is regression testing and when should it be performed?',
      hint: 'Describe why it is important after changes and deployments.',
    },
  ],
  Behavioral: [    {
      id: 'q1',
      prompt: 'Tell me about a time you solved a difficult problem with your team.',
      hint: 'Describe your role, the challenge, and the outcome.',
    },
    {
      id: 'q2',
      prompt: 'How do you prioritize work when deadlines conflict?',
      hint: 'Talk about communication, trade-offs, and planning.',
    },
    {
      id: 'q3',
      prompt: 'Describe a situation where you received critical feedback. What did you do?',
      hint: 'Focus on learning and improvement.',
    },
    {
      id: 'q4',
      prompt: 'How do you handle stress during a high-pressure project?',
      hint: 'Mention organization, support, and healthy habits.',
    },
    {
      id: 'q5',
      prompt: 'How do you communicate technical decisions to non-technical stakeholders?',
      hint: 'Discuss clarity, empathy, and examples.',
    },
  ],
  General: [
    {
      id: 'q1',
      prompt: 'Describe your most recent project and your role in it.',
      hint: 'Focus on impact, tech used, and your contributions.',
    },
    {
      id: 'q2',
      prompt: 'How do you approach debugging a production issue?',
      hint: 'Explain your process for isolating, reproducing, and solving the bug.',
    },
    {
      id: 'q3',
      prompt: 'What is the difference between REST and GraphQL?',
      hint: 'Mention request shape, flexibility, and use cases.',
    },
    {
      id: 'q4',
      prompt: 'What are the key principles of object-oriented programming (OOP)?',
      hint: 'Cover encapsulation, inheritance, polymorphism, and abstraction.',
    },
    {
      id: 'q5',
      prompt: 'How would you explain technical concepts to a non-technical stakeholder?',
      hint: 'Focus on clarity, analogies, and avoiding jargon.',
    },
  ],
}

const buildQuestionBank = (sessionType, topics) => {
  const normalizedType = String(sessionType || '').trim().toLowerCase()
  const topicList = String(topics || '')
    .split(',')
    .map((topic) => topic.trim().toLowerCase())
    .filter(Boolean)

  const topicBank = () => {
    if (topicList.includes('dsa') || topicList.includes('algorithm') || topicList.includes('data structures')) return questionBanks.DSA
    if (topicList.includes('frontend') || topicList.includes('react') || topicList.includes('ui')) return questionBanks.Frontend
    if (topicList.includes('dbms') || topicList.includes('database') || topicList.includes('sql') || topicList.includes('normalization') || topicList.includes('transaction')) return questionBanks.DBMS
    if (topicList.includes('cloud') || topicList.includes('aws') || topicList.includes('azure') || topicList.includes('gcp') || topicList.includes('serverless')) return questionBanks.Cloud
    if (topicList.includes('devops') || topicList.includes('ci/cd') || topicList.includes('kubernetes') || topicList.includes('docker') || topicList.includes('infrastructure')) return questionBanks.DevOps
    if (topicList.includes('data science') || topicList.includes('datascience') || topicList.includes('machine learning') || topicList.includes('ml') || topicList.includes('statistics')) return questionBanks.DataScience
    if (topicList.includes('cybersecurity') || topicList.includes('security') || topicList.includes('authentication') || topicList.includes('encryption') || topicList.includes('owasp')) return questionBanks.Cybersecurity
    if (topicList.includes('qa') || topicList.includes('test') || topicList.includes('testing') || topicList.includes('quality assurance') || topicList.includes('quality')) return questionBanks.QA
    if (topicList.includes('backend') || topicList.includes('api') || topicList.includes('microservice')) return questionBanks.Backend
    if (topicList.includes('system design') || topicList.includes('design') || topicList.includes('scaling')) return questionBanks.Design
    if (topicList.includes('os') || topicList.includes('operating system') || topicList.includes('operatingsystem') || topicList.includes('operating')) return questionBanks.OS
    if (topicList.includes('behavioral') || topicList.includes('soft') || topicList.includes('communication')) return questionBanks.Behavioral
    return null
  }

  if (normalizedType === 'dsa' || normalizedType.includes('data structure') || normalizedType.includes('algorithm')) return questionBanks.DSA
  if (normalizedType === 'frontend' || normalizedType.includes('react') || normalizedType.includes('ui')) return questionBanks.Frontend
  if (normalizedType === 'dbms' || normalizedType.includes('dbms') || normalizedType.includes('database') || normalizedType.includes('sql') || normalizedType.includes('normalization') || normalizedType.includes('transaction')) return questionBanks.DBMS
  if (normalizedType === 'cloud' || normalizedType.includes('aws') || normalizedType.includes('azure') || normalizedType.includes('gcp') || normalizedType.includes('serverless')) return questionBanks.Cloud
  if (normalizedType === 'devops' || normalizedType.includes('devops') || normalizedType.includes('ci/cd') || normalizedType.includes('kubernetes') || normalizedType.includes('docker') || normalizedType.includes('infrastructure')) return questionBanks.DevOps
  if (normalizedType === 'data science' || normalizedType === 'datascience' || normalizedType.includes('machine learning') || normalizedType.includes('ml') || normalizedType.includes('statistics')) return questionBanks.DataScience
  if (normalizedType === 'cybersecurity' || normalizedType.includes('security') || normalizedType.includes('authentication') || normalizedType.includes('encryption') || normalizedType.includes('owasp')) return questionBanks.Cybersecurity
  if (normalizedType === 'qa/test' || normalizedType === 'qa' || normalizedType.includes('test') || normalizedType.includes('testing') || normalizedType.includes('quality assurance') || normalizedType.includes('quality')) return questionBanks.QA
  if (normalizedType === 'backend' || normalizedType.includes('api') || normalizedType.includes('microservice')) return questionBanks.Backend
  if (normalizedType === 'design' || normalizedType.includes('system design') || normalizedType.includes('system')) return questionBanks.Design
  if (normalizedType === 'os' || normalizedType === 'operating system' || normalizedType === 'operating systems' || normalizedType.includes('operating system') || normalizedType.includes('operating')) return questionBanks.OS
  if (normalizedType === 'behavioral' || normalizedType === 'soft' || normalizedType.includes('behavioral')) return questionBanks.Behavioral
  if (normalizedType === 'technical') return topicBank() || questionBanks.Technical

  return topicBank() || questionBanks.General
}

const mapGeneratedQuestion = (question, index) => ({
  id: question.id || `ai-${index + 1}`,
  prompt: question.question,
  hint: Array.isArray(question.hint_keywords) && question.hint_keywords.length
    ? question.hint_keywords.join(', ')
    : `${question.topic || 'Interview'} / ${question.difficulty || 'medium'}`,
  type: question.type,
  topic: question.topic,
  difficulty: question.difficulty,
  hint_keywords: question.hint_keywords || [],
})

const generateTechnicalFeedback = (answers, questions) => {
  const feedback = []
  const minAnswerLength = 50

  questions.forEach((question) => {
    const answer = (answers[question.id] || '').trim()
    const answerLength = answer.length

    if (!answer) {
      feedback.push({
        question: question.prompt,
        status: 'unanswered',
        suggestion: 'This question was not answered. Make sure to provide a complete response next time.',
      })
    } else if (answerLength < minAnswerLength) {
      feedback.push({
        question: question.prompt,
        status: 'brief',
        suggestion: `Your answer was quite brief (${answerLength} chars). Try to provide more details and examples to strengthen your response.`,
      })
    } else {
      const hasExample = /example|project|time|experience/i.test(answer)
      const hasTechnical = /code|function|class|data|structure|algorithm|pattern/i.test(answer)
      const hasMetrics = /\d+|percent|score|performance/i.test(answer)

      if (hasExample && hasTechnical && hasMetrics) {
        feedback.push({
          question: question.prompt,
          status: 'strong',
          suggestion: 'Strong answer! You included specific examples, technical depth, and quantifiable results.',
        })
      } else if (hasExample && hasTechnical) {
        feedback.push({
          question: question.prompt,
          status: 'good',
          suggestion: 'Good answer with examples and technical content. Consider adding metrics or outcomes to strengthen it further.',
        })
      } else if (hasExample) {
        feedback.push({
          question: question.prompt,
          status: 'fair',
          suggestion: 'You provided examples, but could add more technical depth. Explain the "why" and "how" behind your solution.',
        })
      } else {
        feedback.push({
          question: question.prompt,
          status: 'fair',
          suggestion: 'Consider supporting your answer with concrete examples from your experience or project work.',
        })
      }
    }
  })

  return feedback
}

export default function PracticeInterview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const recognitionRef = useRef(null)
  const [session, setSession] = useState(null)
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [finished, setFinished] = useState(false)
  const [remainingSeconds, setRemainingSeconds] = useState(600)
  const [timeExpired, setTimeExpired] = useState(false)
  const [technicalFeedback, setTechnicalFeedback] = useState([])
  const [cameraError, setCameraError] = useState('')
  const [voiceStatus, setVoiceStatus] = useState('idle')
  const [answerVoiceStatus, setAnswerVoiceStatus] = useState('idle')
  const [answerVoiceError, setAnswerVoiceError] = useState('')
  const [interimAnswer, setInterimAnswer] = useState('')

  const currentQuestion = questions[current]
  const isVoiceEnabled = Boolean(session?.aiVoice)
  const isVideoEnabled = Boolean(session?.videoMode)
  const SpeechRecognitionApi = typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null
  const canDictateAnswer = Boolean(SpeechRecognitionApi)

  const currentScore = useMemo(() => {
    if (!questions.length) return 0
    const answeredCount = questions.filter((question) => (answers[question.id] || '').trim().length > 0).length
    return Math.round((answeredCount / questions.length) * 100)
  }, [answers, questions])

  const questionBankLabel = useMemo(() => {
    const selected = buildQuestionBank(session?.interviewMode || session?.sessionType, session?.topics)
    const bankName = Object.entries(questionBanks).find(([, bank]) => bank === selected)?.[0]
    return bankName || 'General'
  }, [session?.interviewMode, session?.sessionType, session?.topics])

  const formattedTime = useMemo(() => {
    const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0')
    const seconds = String(remainingSeconds % 60).padStart(2, '0')
    return `${minutes}:${seconds}`
  }, [remainingSeconds])

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }, [])

  const speakQuestion = useCallback((question) => {
    if (!question?.prompt || !isVoiceEnabled || !('speechSynthesis' in window)) return

    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(question.prompt)
    utterance.rate = 0.92
    utterance.pitch = 1
    utterance.onstart = () => setVoiceStatus('speaking')
    utterance.onend = () => setVoiceStatus('idle')
    utterance.onerror = () => {
      setVoiceStatus('unavailable')
      toast.error('Voice playback is not available in this browser')
    }
    window.speechSynthesis.speak(utterance)
  }, [isVoiceEnabled])

  const stopAnswerRecording = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
  }, [])

  const startAnswerRecording = useCallback(() => {
    if (!currentQuestion?.id || timeExpired || finished) return

    if (!SpeechRecognitionApi) {
      setAnswerVoiceStatus('unavailable')
      setAnswerVoiceError('Voice answer input is not supported in this browser. Try Chrome or Edge.')
      return
    }

    if (answerVoiceStatus === 'listening') {
      stopAnswerRecording()
      return
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }

    const recognition = new SpeechRecognitionApi()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onstart = () => {
      setAnswerVoiceError('')
      setInterimAnswer('')
      setAnswerVoiceStatus('listening')
    }

    recognition.onresult = (event) => {
      let finalTranscript = ''
      let interimTranscript = ''

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const transcript = event.results[index][0]?.transcript || ''
        if (event.results[index].isFinal) {
          finalTranscript += transcript
        } else {
          interimTranscript += transcript
        }
      }

      if (finalTranscript.trim()) {
        setAnswers((currentAnswers) => {
          const previous = currentAnswers[currentQuestion.id] || ''
          const spacer = previous.trim() ? ' ' : ''
          return {
            ...currentAnswers,
            [currentQuestion.id]: `${previous}${spacer}${finalTranscript.trim()}`,
          }
        })
      }

      setInterimAnswer(interimTranscript.trim())
    }

    recognition.onerror = (event) => {
      const message = event.error === 'not-allowed'
        ? 'Microphone permission was blocked. Allow microphone access in the browser and try again.'
        : event.error === 'no-speech'
          ? 'No speech was detected. Try speaking a little closer to the mic.'
          : 'Voice answer input stopped unexpectedly.'

      setAnswerVoiceError(message)
      setAnswerVoiceStatus('idle')
      setInterimAnswer('')
    }

    recognition.onend = () => {
      setAnswerVoiceStatus((status) => (status === 'unavailable' ? status : 'idle'))
      setInterimAnswer('')
      recognitionRef.current = null
    }

    recognitionRef.current = recognition
    recognition.start()
  }, [SpeechRecognitionApi, answerVoiceStatus, currentQuestion?.id, finished, stopAnswerRecording, timeExpired])

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getSession(id)
        setSession(data.session)
        const selectedQuestions = buildQuestionBank(data.session?.interviewMode || data.session?.sessionType, data.session?.topics)
        const questionLimit = Math.min(Math.max(Number(data.session?.questionCount) || 5, 3), selectedQuestions.length)

        try {
          const generated = await getSessionQuestions(id)
          const aiQuestions = Array.isArray(generated.questions)
            ? generated.questions
                .filter((question) => question?.question)
                .map(mapGeneratedQuestion)
            : []

          setQuestions(aiQuestions.length ? aiQuestions : selectedQuestions.slice(0, questionLimit))
        } catch (questionError) {
          setQuestions(selectedQuestions.slice(0, questionLimit))
          toast.error(questionError?.message || 'Using fallback question bank')
        }

        setRemainingSeconds(Math.min(Math.max(Number(data.session?.durationMinutes) || 10, 5), 180) * 60)
      } catch (err) {
        toast.error(err?.message || 'Unable to load session')
        navigate('/sessions')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, navigate])

  useEffect(() => {
    if (!isVideoEnabled || finished) {
      stopCamera()
      return
    }

    let cancelled = false

    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera access is not supported in this browser.')
        return
      }

      try {
        setCameraError('')
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
      } catch (err) {
        setCameraError(err?.name === 'NotAllowedError'
          ? 'Camera permission was blocked. Allow camera access in the browser and reload practice.'
          : 'Unable to start the webcam.')
      }
    }

    startCamera()

    return () => {
      cancelled = true
      stopCamera()
    }
  }, [finished, isVideoEnabled, stopCamera])

  useEffect(() => {
    if (!isVoiceEnabled) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
      setVoiceStatus('idle')
      return
    }

    if (!('speechSynthesis' in window)) {
      setVoiceStatus('unavailable')
      return
    }

    if (!loading && !finished && currentQuestion) {
      speakQuestion(currentQuestion)
    }

    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [currentQuestion, finished, isVoiceEnabled, loading, speakQuestion])

  useEffect(() => {
    stopAnswerRecording()
    setInterimAnswer('')
    setAnswerVoiceError('')
  }, [current, stopAnswerRecording])

  useEffect(() => {
    return () => {
      stopAnswerRecording()
    }
  }, [stopAnswerRecording])

  useEffect(() => {
    if (loading || finished) return

    if (remainingSeconds <= 0) {
      setTimeExpired(true)
      return
    }

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          setTimeExpired(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [loading, finished, remainingSeconds])

  const handleChange = (event) => {
    const { value } = event.target
    if (!currentQuestion?.id) return
    setAnswers((currentAnswers) => ({ ...currentAnswers, [currentQuestion.id]: value }))
  }

  const handleNext = () => {
    setCurrent((prev) => Math.min(prev + 1, questions.length - 1))
  }

  const handleBack = () => {
    setCurrent((prev) => Math.max(prev - 1, 0))
  }

  const reviewAnswers = useMemo(() => {
    return questions.map((question) => ({
      ...question,
      answer: answers[question.id] || '',
    }))
  }, [answers])

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const answeredCount = questions.filter((question) => (answers[question.id] || '').trim().length > 0).length
      const score = Math.round((answeredCount / questions.length) * 100)

      const detailedFeedback = generateTechnicalFeedback(answers, questions)
      setTechnicalFeedback(detailedFeedback)

      const feedbackParts = []
      if (answeredCount === questions.length) {
        feedbackParts.push('Excellent work! You completed all questions.')
      } else {
        feedbackParts.push(`You answered ${answeredCount} of ${questions.length} questions.`)
      }

      const strongAnswers = detailedFeedback.filter((f) => f.status === 'strong').length
      const goodAnswers = detailedFeedback.filter((f) => f.status === 'good').length

      if (strongAnswers > 0) {
        feedbackParts.push(`${strongAnswers} answer(s) showed strong technical depth with examples and metrics.`)
      }
      if (goodAnswers > 0) {
        feedbackParts.push(`${goodAnswers} answer(s) were well-structured; consider adding more quantifiable outcomes.`)
      }

      if (session?.topics?.length) {
        feedbackParts.push(`Focus on: ${session.topics.join(', ')}`)
      }

      if (timeExpired) {
        feedbackParts.push('Note: The timer expired; your score reflects answers completed before time ran out.')
      }

      const feedback = feedbackParts.join(' ')

      const updated = await updateSession(id, { score, feedback, status: 'completed' })
      const updatedSession = updated?.session
      if (updatedSession) {
        setSession(updatedSession)
      }
      stopCamera()
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
      stopAnswerRecording()
      setFinished(true)
      toast.success('Interview practice completed!')
    } catch (err) {
      toast.error(err?.message || 'Unable to complete practice')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Container>
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 text-center text-white shadow-2xl shadow-slate-950/20 backdrop-blur-xl">
          Loading session...
        </div>
      </Container>
    )
  }

  return (
    <Container>
      <div className="space-y-8 rounded-[2rem] border border-white/10 bg-slate-950/90 p-8 shadow-2xl shadow-slate-950/20 backdrop-blur-xl">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] lg:flex lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">Practice interview</p>
            <p className="text-3xl font-semibold text-white">{session?.title || 'Interview session'}</p>
            <p className="text-slate-400">Candidate: {session?.candidateName}</p>
            <p className="text-sm text-slate-400">Session type: {session?.sessionType || 'Technical'}</p>
            <p className="text-sm text-slate-400">Mode: {session?.interviewMode || session?.sessionType || 'Technical'} / {session?.difficulty || 'Intermediate'}</p>
            <p className="text-sm text-slate-400">Question bank: {questionBankLabel}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${
                isVoiceEnabled ? 'border-cyan-400/30 bg-cyan-500/10 text-cyan-200' : 'border-white/10 bg-white/5 text-slate-400'
              }`}>
                {isVoiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                Voice {isVoiceEnabled ? (voiceStatus === 'speaking' ? 'speaking' : 'enabled') : 'off'}
              </span>
              <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${
                isVideoEnabled ? 'border-fuchsia-400/30 bg-fuchsia-500/10 text-fuchsia-200' : 'border-white/10 bg-white/5 text-slate-400'
              }`}>
                {isVideoEnabled ? <Video size={14} /> : <VideoOff size={14} />}
                Webcam {isVideoEnabled ? 'enabled' : 'off'}
              </span>
            </div>
          </div>

          <div className="space-y-3 text-right">
            <div className="rounded-3xl bg-slate-900/80 px-4 py-3 text-sm text-slate-200">
              <div className="flex items-center justify-between gap-3">
                <span>Time remaining: <span className="font-semibold text-white">{formattedTime}</span></span>
                <span>Current score: <span className="font-semibold text-cyan-300">{currentScore}%</span></span>
              </div>
            </div>
            <Button onClick={() => navigate('/sessions')}>Back to sessions</Button>
          </div>
        </div>

        {timeExpired && !finished && (
          <div className="rounded-[2rem] border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-100">
            Time is up! Please submit your answers to finish the practice, or you can review what you wrote.
          </div>
        )}

        {finished ? (
          <div className="space-y-6">
            <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-8">
              <h2 className="text-2xl font-semibold text-white">Practice complete</h2>
              <div className="mt-4 flex items-end gap-3">
                <div className="text-4xl font-bold text-cyan-300">{session?.score ?? 0}%</div>
                <p className="text-slate-400">Final score</p>
              </div>
              <p className="mt-4 text-slate-300">{session?.feedback || 'Great work — review your technical feedback below.'}</p>
            </div>

            {technicalFeedback.length > 0 && (
              <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-8">
                <h3 className="text-xl font-semibold text-white">Technical feedback per question</h3>
                <div className="mt-6 space-y-4">
                  {technicalFeedback.map((item, idx) => (
                    <div
                      key={idx}
                      className={`rounded-3xl border p-4 ${
                        item.status === 'strong'
                          ? 'border-cyan-500/30 bg-cyan-500/10'
                          : item.status === 'good'
                            ? 'border-fuchsia-500/30 bg-fuchsia-500/10'
                            : item.status === 'brief'
                              ? 'border-amber-500/30 bg-amber-500/10'
                              : 'border-white/5 bg-slate-950/80'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`mt-1 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.35em] ${
                            item.status === 'strong'
                              ? 'bg-cyan-500/20 text-cyan-200'
                              : item.status === 'good'
                                ? 'bg-fuchsia-500/20 text-fuchsia-200'
                                : item.status === 'brief'
                                  ? 'bg-amber-500/20 text-amber-200'
                                  : item.status === 'unanswered'
                                    ? 'bg-red-500/20 text-red-200'
                                    : 'bg-slate-600/20 text-slate-300'
                          }`}
                        >
                          {item.status === 'unanswered' ? 'Not answered' : item.status}
                        </div>
                      </div>
                      <p className="mt-3 text-sm font-medium text-white">{item.question}</p>
                      <p className="mt-2 text-sm text-slate-300">{item.suggestion}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Button onClick={() => navigate('/sessions')} className="w-full">Return to sessions</Button>
          </div>
        ) : (
          <div className="space-y-6">
            {isVideoEnabled && (
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
                <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-5 text-slate-300">
                  <p className="flex items-center gap-2 text-sm font-semibold text-white"><Mic size={16} /> Live practice setup</p>
                  <p className="mt-2 text-sm text-slate-400">Your webcam preview stays on during practice so you can rehearse eye contact and posture.</p>
                  {cameraError && <p className="mt-3 text-sm text-amber-200">{cameraError}</p>}
                </div>
                <div className="overflow-hidden rounded-[2rem] border border-fuchsia-400/20 bg-slate-900">
                  {cameraError ? (
                    <div className="flex aspect-video items-center justify-center p-4 text-center text-sm text-slate-400">
                      Webcam unavailable
                    </div>
                  ) : (
                    <video ref={videoRef} autoPlay muted playsInline className="aspect-video w-full bg-black object-cover" />
                  )}
                </div>
              </div>
            )}

            <p className="text-sm uppercase tracking-[0.35em] text-fuchsia-300">Question {current + 1} of {questions.length}</p>
            <h2 className="mt-3 text-xl font-semibold text-white">{currentQuestion?.prompt || 'Session question bank is loading...'}</h2>
            <p className="mt-2 text-sm text-slate-400">Hint: {currentQuestion?.hint || 'Loading question details...'}</p>
            {isVoiceEnabled && (
              <button
                type="button"
                onClick={() => speakQuestion(currentQuestion)}
                disabled={!currentQuestion || voiceStatus === 'unavailable'}
                className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RotateCcw size={16} />
                Replay question
              </button>
            )}
            <textarea
              value={answers[currentQuestion?.id] || ''}
              onChange={handleChange}
              rows={6}
              disabled={timeExpired || finished}
              className="mt-5 w-full rounded-3xl border border-white/10 bg-slate-950/90 p-4 text-sm text-white outline-none transition focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
              placeholder="Type your answer here..."
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={startAnswerRecording}
                disabled={!currentQuestion || timeExpired || finished || answerVoiceStatus === 'unavailable'}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  answerVoiceStatus === 'listening'
                    ? 'border-red-400/30 bg-red-500/15 text-red-100 hover:bg-red-500/25'
                    : 'border-fuchsia-400/20 bg-fuchsia-500/10 text-fuchsia-100 hover:bg-fuchsia-500/20'
                }`}
              >
                {answerVoiceStatus === 'listening' ? <MicOff size={16} /> : <Mic size={16} />}
                {answerVoiceStatus === 'listening' ? 'Stop voice answer' : 'Answer by mic'}
              </button>
              <span className="text-sm text-slate-400">
                {answerVoiceStatus === 'listening'
                  ? 'Listening... speak your answer now.'
                  : canDictateAnswer
                    ? 'Use your microphone to fill the answer box.'
                    : 'Voice answer input is unavailable in this browser.'}
              </span>
            </div>
            {(interimAnswer || answerVoiceError) && (
              <div className={`rounded-3xl border p-4 text-sm ${
                answerVoiceError
                  ? 'border-amber-500/20 bg-amber-500/10 text-amber-100'
                  : 'border-fuchsia-400/20 bg-fuchsia-500/10 text-fuchsia-100'
              }`}>
                {answerVoiceError || `Heard: ${interimAnswer}`}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Button type="button" onClick={handleBack} disabled={current === 0 || finished}>Back</Button>
              {current < questions.length - 1 ? (
                <Button type="button" onClick={handleNext} disabled={finished}>Next question</Button>
              ) : (
                <Button type="button" onClick={handleSubmit} disabled={submitting || finished}>{submitting ? 'Submitting...' : 'Finish practice'}</Button>
              )}
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 text-slate-300">
              <h3 className="text-lg font-semibold text-white">Quick review</h3>
              <ul className="mt-4 space-y-3">
                {reviewAnswers.map((item, index) => (
                  <li key={item.id} className="rounded-3xl border border-white/5 bg-slate-950/80 p-4">
                    <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Question {index + 1}</p>
                    <p className="mt-2 text-sm text-slate-200">{item.prompt}</p>
                    <p className="mt-3 text-sm text-slate-300">Answer: {item.answer || 'Not answered'}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </Container>
  )
}
