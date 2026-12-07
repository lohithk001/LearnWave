'use client'

import React, { useState, useRef, useEffect, useMemo } from 'react'
import {
  Send,
  Sparkles,
  Plus,
  Copy,
  Check,
  RotateCcw,
  BookOpen,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ExternalLink,
  Trash2,
  MessageSquare,
  AlertCircle,
  PanelLeft,
  ChevronDown,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { getSubjectsForSemester } from '@/frontend/lib/vtu-scheme-2025'
import { MarkdownRenderer } from './MarkdownRenderer'
import { ChatMessage, ChatSession, RagSource, TutorFeature, postAIJson } from './types'

interface ChatTutorPanelProps {
  userId?: string
  defaultSemester?: number
  token?: string | null
  initialPrompt?: string | null
  onConsumedInitialPrompt?: () => void
}

const STARTER_PROMPTS: Array<{
  tag: string
  title: string
  prompt: string
  feature: TutorFeature
}> = [
  {
    tag: 'DSA · Core',
    title: 'AVL Tree Rotations Explained',
    prompt: 'Explain LL, RR, LR, and RL rotations in AVL trees with a worked insertion example.',
    feature: 'smart-tutor',
  },
  {
    tag: 'OS · Exam 10M',
    title: "Banker's Algorithm & Deadlocks",
    prompt: "Structure a 10-mark VTU exam answer on Banker's Algorithm with safe-sequence steps.",
    feature: 'exam-prep',
  },
  {
    tag: 'DBMS · SQL',
    title: 'BCNF vs 3NF with Schema',
    prompt: 'Differentiate between 3NF and BCNF with a clear relation decomposition example.',
    feature: 'qa-assistant',
  },
  {
    tag: 'Lab · Python / C',
    title: "Dijkstra's Shortest Path Trace",
    prompt: "Write clean commented C/Python code for Dijkstra's algorithm and explain time complexity.",
    feature: 'code-debugger',
  },
]

function createEmptySession(): ChatSession {
  return {
    id: `session_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: 'New study chat',
    updatedAt: new Date().toISOString(),
    messages: [],
  }
}

export function ChatTutorPanel({
  userId,
  defaultSemester = 5,
  token,
  initialPrompt,
  onConsumedInitialPrompt,
}: ChatTutorPanelProps) {
  const storageKey = `learnwave_ai_sessions_${userId || 'student'}`

  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [activeSessionId, setActiveSessionId] = useState<string>('')
  const [feature, setFeature] = useState<TutorFeature>('smart-tutor')
  const [useRag, setUseRag] = useState(false)
  const [ragSemester, setRagSemester] = useState<number>(defaultSemester || 5)
  const [ragSubject, setRagSubject] = useState<string>('')
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const [listening, setListening] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)
  const [ttsSupported, setTtsSupported] = useState(false)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const recognitionRef = useRef<any>(null)

  const semesterSubjects = useMemo(() => getSubjectsForSemester(ragSemester), [ragSemester])

  // Restore user sessions cleanly from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      if (raw) {
        const parsed = JSON.parse(raw) as ChatSession[]
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSessions(parsed)
          setActiveSessionId(parsed[0].id)
          return
        }
      }
    } catch {
      // Ignore corrupt storage
    }
    const fresh = createEmptySession()
    setSessions([fresh])
    setActiveSessionId(fresh.id)
  }, [storageKey])

  // Persist sessions cleanly (cap at 12 recent threads)
  useEffect(() => {
    if (sessions.length === 0) return
    try {
      localStorage.setItem(storageKey, JSON.stringify(sessions.slice(0, 12)))
    } catch {
      // Storage quota ignored gracefully
    }
  }, [sessions, storageKey])

  // Setup Web Speech API only when browser supports it
  useEffect(() => {
    if (typeof window === 'undefined') return
    if ('speechSynthesis' in window) {
      setTtsSupported(true)
    }
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRec) return
    setSpeechSupported(true)
    const recognition = new SpeechRec()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'en-US'
    recognition.onresult = (event: any) => {
      const transcript = event?.results?.[0]?.[0]?.transcript
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript))
      }
      setListening(false)
    }
    recognition.onerror = () => setListening(false)
    recognition.onend = () => setListening(false)
    recognitionRef.current = recognition
  }, [])

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) || sessions[0] || null,
    [sessions, activeSessionId]
  )

  const messages = activeSession?.messages || []

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, loading])

  // Allow Study Tools tab to hand off a summary/note into a fresh Tutor thread
  useEffect(() => {
    if (!initialPrompt) return
    const handoffSession = createEmptySession()
    handoffSession.title = 'Follow-up study chat'
    setSessions((prev) => [handoffSession, ...prev].slice(0, 12))
    setActiveSessionId(handoffSession.id)
    setInput(initialPrompt)
    onConsumedInitialPrompt?.()
    setTimeout(() => textareaRef.current?.focus(), 60)
  }, [initialPrompt, onConsumedInitialPrompt])

  const handleNewChat = () => {
    const existingEmpty = sessions.find((s) => s.messages.length === 0)
    if (existingEmpty) {
      setActiveSessionId(existingEmpty.id)
    } else {
      const fresh = createEmptySession()
      setSessions((prev) => [fresh, ...prev].slice(0, 12))
      setActiveSessionId(fresh.id)
    }
    setError('')
  }

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id)
      if (remaining.length === 0) {
        const fresh = createEmptySession()
        setActiveSessionId(fresh.id)
        return [fresh]
      }
      if (activeSessionId === id) {
        setActiveSessionId(remaining[0].id)
      }
      return remaining
    })
  }

  const sendPrompt = async (
    rawText: string,
    overrideFeature?: TutorFeature,
    baseHistory?: ChatMessage[]
  ) => {
    const trimmed = rawText.trim()
    if (!trimmed || loading || !activeSession) return

    const targetFeature = overrideFeature || feature
    const targetSessionId = activeSession.id
    const currentMessages = baseHistory ?? activeSession.messages

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    }

    const updatedMessages = [...currentMessages, userMsg]
    const nextTitle =
      currentMessages.length === 0
        ? trimmed.length > 42
          ? `${trimmed.slice(0, 42)}...`
          : trimmed
        : activeSession.title

    setSessions((prev) =>
      prev.map((s) =>
        s.id === targetSessionId
          ? { ...s, title: nextTitle, updatedAt: new Date().toISOString(), messages: updatedMessages }
          : s
      )
    )
    setInput('')
    setError('')
    setLoading(true)

    try {
      let assistantMsg: ChatMessage

      if (useRag) {
        const data = await postAIJson<{
          response: string
          sources?: RagSource[]
          usedInternalResources?: boolean
        }>('/api/ai/rag-chat', {
          token,
          body: {
            question: trimmed,
            useInternalResources: true,
            semester: ragSemester,
            ...(ragSubject ? { subject: ragSubject } : {}),
          },
        })

        assistantMsg = {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: data.response,
          timestamp: new Date().toISOString(),
          feature: 'rag-chat',
          sources: Array.isArray(data.sources) ? data.sources : [],
          usedInternalResources: Boolean(data.usedInternalResources),
        }
      } else {
        const data = await postAIJson<{ response: string }>('/api/ai/chat', {
          token,
          body: {
            feature: targetFeature,
            semester: ragSemester,
            ...(ragSubject ? { subject: ragSubject } : {}),
            messages: updatedMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          },
        })

        assistantMsg = {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: data.response,
          timestamp: new Date().toISOString(),
          feature: targetFeature,
        }
      }

      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? {
                ...s,
                updatedAt: new Date().toISOString(),
                messages: [...updatedMessages, assistantMsg],
              }
            : s
        )
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Tutor right now.')
    } finally {
      setLoading(false)
    }
  }

  const handleRegenerateLast = () => {
    if (!activeSession || loading) return
    const lastUserIndex = [...activeSession.messages].reverse().findIndex((m) => m.role === 'user')
    if (lastUserIndex === -1) return
    const actualIndex = activeSession.messages.length - 1 - lastUserIndex
    const userPrompt = activeSession.messages[actualIndex].content
    const truncatedHistory = activeSession.messages.slice(0, actualIndex)
    sendPrompt(userPrompt, feature, truncatedHistory)
  }

  const toggleDictation = () => {
    if (!recognitionRef.current) return
    if (listening) {
      recognitionRef.current.stop()
      setListening(false)
    } else {
      setListening(true)
      recognitionRef.current.start()
    }
  }

  const toggleSpeak = (msg: ChatMessage) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    if (speakingId === msg.id) {
      window.speechSynthesis.cancel()
      setSpeakingId(null)
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(msg.content.replace(/[#*`]/g, ''))
    utterance.onend = () => setSpeakingId(null)
    utterance.onerror = () => setSpeakingId(null)
    setSpeakingId(msg.id)
    window.speechSynthesis.speak(utterance)
  }

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 1800)
    } catch {
      // Ignore clipboard failures
    }
  }

  const resolveFileHref = (url?: string) => {
    if (!url) return ''
    return url.startsWith('/uploads/') ? `/api${url}` : url
  }

  const renderSidebarControls = (isMobile = false) => (
    <>
      <button
        type="button"
        onClick={() => {
          handleNewChat()
          if (isMobile) setMobileDrawerOpen(false)
        }}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] dark:hover:bg-[#2563EB] dark:hover:text-white text-white text-xs font-semibold transition-colors cursor-pointer"
      >
        <Plus size={14} />
        <span>New Study Chat</span>
      </button>

      {/* Grounding Mode Card */}
      <div className="rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] p-3 border border-[#ECEDEF] dark:border-white/10 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <BookOpen size={14} className={useRag ? 'text-[#2563EB]' : 'text-[#858585]'} />
            <span className="text-xs font-semibold text-[#151515] dark:text-white">
              Course PDFs (RAG)
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={useRag}
            aria-label="Toggle Course PDFs RAG grounding"
            onClick={() => setUseRag((prev) => !prev)}
            className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
              useRag ? 'bg-[#2563EB]' : 'bg-[#D1D5DB] dark:bg-white/20'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform mt-0.5 ${
                useRag ? 'translate-x-4.5 ml-0.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
        <p className="text-[11px] leading-snug text-[#858585]">
          {useRag
            ? 'Answers search uploaded VTU PDFs and cite page numbers.'
            : 'General Gemini academic tutor with syllabus context.'}
        </p>

        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
          <select
            aria-label="VTU Semester context"
            value={ragSemester}
            onChange={(e) => {
              setRagSemester(Number(e.target.value))
              setRagSubject('')
            }}
            className="h-8 px-2 rounded-lg bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-[11px] font-medium text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={s}>
                Sem {s}
              </option>
            ))}
          </select>
          <select
            aria-label="VTU Subject context"
            value={ragSubject}
            onChange={(e) => setRagSubject(e.target.value)}
            className="h-8 px-2 rounded-lg bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-[11px] font-medium text-[#151515] dark:text-white outline-none focus:border-[#2563EB] truncate"
          >
            <option value="">All Subjects</option>
            {semesterSubjects.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Recent Threads List */}
      <div className="flex-1 min-h-0 flex flex-col gap-1 overflow-y-auto max-h-[240px] lg:max-h-none">
        <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-[#858585]">
          Recent Threads
        </p>
        {sessions.map((session) => {
          const isActive = session.id === activeSession?.id
          return (
            <div
              key={session.id}
              className={`group flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs transition-colors ${
                isActive
                  ? 'bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] font-semibold'
                  : 'text-[#151515]/80 dark:text-slate-300 hover:bg-[#F5F5F6] dark:hover:bg-[#1F2229]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setActiveSessionId(session.id)
                  setError('')
                  if (isMobile) setMobileDrawerOpen(false)
                }}
                className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
              >
                <MessageSquare size={13} className="shrink-0 opacity-75" />
                <span className="truncate">{session.title}</span>
              </button>
              {sessions.length > 1 && (
                <button
                  type="button"
                  aria-label="Delete thread"
                  onClick={() => handleDeleteSession(session.id)}
                  className="lg:opacity-0 lg:group-hover:opacity-100 text-[#858585] hover:text-red-500 transition-opacity cursor-pointer p-1"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          )
        })}
      </div>
    </>
  )

  return (
    <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      {/* Desktop Thread History & RAG Rail */}
      <aside className="hidden lg:flex lg:col-span-3 flex-col min-h-0 bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-3.5 gap-3">
        {renderSidebarControls(false)}
      </aside>

      {/* Mobile Bottom Sheet for Threads & RAG Context */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex items-end justify-center p-0">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Study threads and PDF context"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              className="relative z-10 w-full max-w-lg rounded-t-3xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 shadow-2xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] flex flex-col gap-3 max-h-[82dvh]"
            >
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs font-bold text-[#151515] dark:text-white">
                  Threads &amp; VTU PDF Context
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close chat panel"
                  className="p-1.5 rounded-lg text-[#858585] hover:text-[#151515] dark:hover:text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              {renderSidebarControls(true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Conversation Stage */}
      <section className="lg:col-span-9 flex flex-col min-h-0 bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl overflow-hidden">
        {/* Compact Single-Line Mobile Toolbar (frees full chat viewport below) */}
        <div className="lg:hidden px-3 py-2 border-b border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 min-w-0 h-8 px-2.5 rounded-xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white cursor-pointer"
          >
            <PanelLeft size={13} className="text-[#2563EB] shrink-0" />
            <span className="truncate max-w-[120px]">
              {activeSession?.title || 'Study chat'}
            </span>
            <ChevronDown size={12} className="text-[#858585] shrink-0" />
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setUseRag((prev) => !prev)}
              aria-pressed={useRag}
              className={`h-8 px-2.5 rounded-xl border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                useRag
                  ? 'bg-[#EFF6FF] dark:bg-[#2563EB]/20 border-[#2563EB]/40 text-[#2563EB]'
                  : 'bg-white dark:bg-[#16181D] border-[#ECEDEF] dark:border-white/10 text-[#71717A]'
              }`}
            >
              <BookOpen size={12} />
              <span>PDF RAG</span>
            </button>
            <button
              type="button"
              onClick={handleNewChat}
              aria-label="New Study Chat"
              className="h-8 px-2.5 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus size={12} />
              <span>New</span>
            </button>
          </div>
        </div>

        {useRag && (
          <div className="px-3 sm:px-4 py-1.5 sm:py-2 border-b border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] text-[11px] font-semibold truncate max-w-full">
              <BookOpen size={12} className="shrink-0" />
              <span className="truncate">
                Searching VTU PDFs · Sem {ragSemester}
                {ragSubject ? ` · ${ragSubject}` : ''}
              </span>
            </span>
          </div>
        )}

        {/* Scrollable Transcript or Welcome State */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 space-y-3.5 sm:space-y-4">
          {messages.length === 0 ? (
            <div className="min-h-full flex flex-col justify-center max-w-2xl mx-auto py-1 sm:py-3 space-y-3.5 sm:space-y-5">
              <div className="space-y-1 text-center">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] flex items-center justify-center mx-auto">
                  <Sparkles size={17} />
                </div>
                <h2 className="text-base sm:text-xl font-bold text-[#151515] dark:text-white tracking-tight">
                  What are we mastering today?
                </h2>
                <p className="text-[11px] sm:text-xs text-[#858585] max-w-md mx-auto">
                  Ask doubts, debug lab code, or toggle{' '}
                  <strong className="font-semibold text-[#151515] dark:text-white">
                    PDF RAG
                  </strong>{' '}
                  to query uploaded VTU study materials.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                {STARTER_PROMPTS.map((starter) => (
                  <button
                    key={starter.title}
                    type="button"
                    onClick={() => {
                      setFeature(starter.feature)
                      setUseRag(false)
                      sendPrompt(starter.prompt, starter.feature)
                    }}
                    className="group text-left p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-[#F8F9FA] hover:bg-[#F5F5F6] dark:bg-[#1F2229]/70 dark:hover:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 hover:border-[#2563EB]/40 transition-all cursor-pointer"
                  >
                    <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-[#2563EB] mb-0.5">
                      {starter.tag}
                    </span>
                    <div className="text-xs font-bold text-[#151515] dark:text-white group-hover:text-[#2563EB] transition-colors">
                      {starter.title}
                    </div>
                    <p className="text-[11px] text-[#858585] mt-0.5 sm:mt-1 line-clamp-2">
                      {starter.prompt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-4 sm:space-y-5">
              {messages.map((msg, idx) => {
                const isUser = msg.role === 'user'
                const isLastAssistant = !isUser && idx === messages.length - 1

                if (isUser) {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[88%] sm:max-w-[82%] rounded-2xl rounded-tr-sm bg-[#151515] dark:bg-[#2563EB] text-white px-3.5 sm:px-4 py-2.5 sm:py-3 text-[13px] sm:text-sm leading-relaxed">
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </div>
                  )
                }

                return (
                  <div key={msg.id} className="flex items-start gap-2 sm:gap-3">
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles size={13} />
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="rounded-2xl rounded-tl-sm bg-[#FAFAFB] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 px-3 sm:px-4 py-2.5 sm:py-3.5">
                        <MarkdownRenderer content={msg.content} />

                        {msg.sources && msg.sources.length > 0 && (
                          <div className="mt-4 pt-3 border-t border-[#ECEDEF] dark:border-white/10 space-y-2">
                            <p className="text-[11px] font-semibold text-[#858585] uppercase tracking-wider">
                              Cited Course Materials ({msg.sources.length})
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {msg.sources.map((src) => (
                                <div
                                  key={src.id}
                                  className="rounded-xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 p-2.5 text-xs"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-[#151515] dark:text-white truncate">
                                      {src.resourceTitle}
                                    </span>
                                    <span className="shrink-0 px-1.5 py-0.5 rounded-md bg-[#F5F5F6] dark:bg-[#1F2229] text-[10px] font-mono text-[#858585]">
                                      p.{src.pageNumber}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-[#858585] mt-1 line-clamp-2">
                                    {src.preview}
                                  </p>
                                  {src.fileUrl && (
                                    <a
                                      href={resolveFileHref(src.fileUrl)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-medium text-[#2563EB] hover:underline"
                                    >
                                      <span>Open PDF</span>
                                      <ExternalLink size={10} />
                                    </a>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Subtle Action Row */}
                      <div className="flex items-center gap-3 px-1">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#858585] hover:text-[#151515] dark:hover:text-white transition-colors cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <Check size={12} className="text-emerald-600" />
                          ) : (
                            <Copy size={12} />
                          )}
                          <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                        </button>

                        {ttsSupported && (
                          <button
                            type="button"
                            onClick={() => toggleSpeak(msg)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#858585] hover:text-[#151515] dark:hover:text-white transition-colors cursor-pointer"
                          >
                            {speakingId === msg.id ? <VolumeX size={12} /> : <Volume2 size={12} />}
                            <span>{speakingId === msg.id ? 'Stop' : 'Listen'}</span>
                          </button>
                        )}

                        {isLastAssistant && (
                          <button
                            type="button"
                            onClick={handleRegenerateLast}
                            disabled={loading}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#858585] hover:text-[#2563EB] transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <RotateCcw size={12} />
                            <span>Regenerate</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}

              {loading && (
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] flex items-center justify-center shrink-0">
                    <Sparkles size={14} className="animate-pulse" />
                  </div>
                  <div className="rounded-2xl bg-[#FAFAFB] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 px-4 py-3 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#858585] animate-bounce [animation-delay:0ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#858585] animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#858585] animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Inline Error Alert */}
        {error && (
          <div className="mx-4 sm:mx-6 mb-2 px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
              <AlertCircle size={14} className="shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => setError('')}
              className="text-[11px] font-semibold text-red-700 dark:text-red-300 hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Composer */}
        <div className="p-2.5 sm:p-4 border-t border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendPrompt(input)
            }}
            className="max-w-3xl mx-auto rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 focus-within:border-[#2563EB] transition-colors p-2 sm:p-2.5 flex items-end gap-1.5 sm:gap-2"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  sendPrompt(input)
                }
              }}
              placeholder={
                useRag
                  ? 'Ask across VTU course PDFs...'
                  : 'Ask a VTU doubt or debug code...'
              }
              disabled={loading}
              className="flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-[#151515] dark:text-white placeholder-[#858585] outline-none max-h-32 leading-relaxed"
            />

            {speechSupported && (
              <button
                type="button"
                onClick={toggleDictation}
                aria-label={listening ? 'Stop voice input' : 'Start voice input'}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                  listening
                    ? 'bg-red-500 text-white'
                    : 'bg-[#F5F5F6] dark:bg-[#1F2229] text-[#858585] hover:text-[#151515] dark:hover:text-white'
                }`}
              >
                {listening ? <MicOff size={15} /> : <Mic size={15} />}
              </button>
            )}

            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send prompt"
              className="w-9 h-9 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] dark:hover:bg-[#2563EB] dark:hover:text-white text-white flex items-center justify-center transition-colors shrink-0 disabled:opacity-40 cursor-pointer"
            >
              <Send size={15} />
            </button>
          </form>
          <p className="hidden sm:block text-[11px] text-center text-[#858585] mt-2">
            Press <kbd className="font-mono">Enter</kbd> to send · <kbd className="font-mono">Shift+Enter</kbd> for a new line · Verify formulas against your VTU syllabus
          </p>
        </div>
      </section>
    </div>
  )
}
