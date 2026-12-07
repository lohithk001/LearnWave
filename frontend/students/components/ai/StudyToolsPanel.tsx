'use client'

import React, { useState, useMemo } from 'react'
import {
  FileText,
  Lightbulb,
  Brain,
  ClipboardCheck,
  Sparkles,
  Copy,
  Check,
  Download,
  MessageSquarePlus,
  CheckCircle2,
  XCircle,
  RotateCcw,
  AlertCircle,
} from 'lucide-react'
import { getSubjectsForSemester } from '@/frontend/lib/vtu-scheme-2025'
import { MarkdownRenderer } from './MarkdownRenderer'
import { QuizQuestion, downloadMarkdownFile, postAIJson } from './types'

interface BaseToolProps {
  token?: string | null
  defaultSemester?: number
  onAskInChat?: (prompt: string) => void
}

export function NotesAndExplainerPanel({
  token,
  defaultSemester = 5,
  onAskInChat,
}: BaseToolProps) {
  const [subMode, setSubMode] = useState<'summarize' | 'explain'>('summarize')
  const [subject, setSubject] = useState('')
  const [sourceText, setSourceText] = useState('')
  const [summaryLength, setSummaryLength] = useState<'short' | 'medium' | 'long'>('medium')
  const [explainStyle, setExplainStyle] = useState<'simple' | 'step-by-step' | 'examples' | 'detailed'>('step-by-step')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const subjects = useMemo(() => getSubjectsForSemester(defaultSemester || 5), [defaultSemester])

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sourceText.trim() || loading) return

    setLoading(true)
    setError('')
    try {
      if (subMode === 'summarize') {
        const data = await postAIJson<{ summary: string }>('/api/ai/summarize', {
          token,
          body: {
            text: sourceText,
            length: summaryLength,
            ...(subject ? { subject } : {}),
          },
        })
        setOutput(data.summary)
      } else {
        const data = await postAIJson<{ explanation: string }>('/api/ai/explain', {
          token,
          body: {
            problem: sourceText,
            type: explainStyle,
            ...(subject ? { subject } : {}),
          },
        })
        setOutput(data.explanation)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate study notes.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Input Card */}
      <form
        onSubmit={handleGenerate}
        className="lg:col-span-5 bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-3.5 sm:space-y-4"
      >
        <div className="flex items-center gap-1 p-1 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10">
          <button
            type="button"
            onClick={() => {
              setSubMode('summarize')
              setError('')
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              subMode === 'summarize'
                ? 'bg-white dark:bg-[#16181D] text-[#151515] dark:text-white shadow-xs'
                : 'text-[#858585] hover:text-[#151515]'
            }`}
          >
            <FileText size={13} />
            <span>Summarize Notes</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSubMode('explain')
              setError('')
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              subMode === 'explain'
                ? 'bg-white dark:bg-[#16181D] text-[#151515] dark:text-white shadow-xs'
                : 'text-[#858585] hover:text-[#151515]'
            }`}
          >
            <Lightbulb size={13} />
            <span>Explain Concept</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#151515] dark:text-white">
            Subject (Optional)
          </label>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full h-9 px-3 rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
          >
            <option value="">General Engineering / Any VTU Subject</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#151515] dark:text-white">
            {subMode === 'summarize' ? 'Summary Format' : 'Explanation Style'}
          </label>
          {subMode === 'summarize' ? (
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { id: 'short', label: 'Cheat Sheet' },
                { id: 'medium', label: 'Balanced' },
                { id: 'long', label: 'Deep Review' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSummaryLength(opt.id)}
                  className={`py-2 px-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    summaryLength === opt.id
                      ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] font-semibold'
                      : 'border-[#ECEDEF] dark:border-white/10 text-[#858585] hover:text-[#151515]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              {([
                { id: 'simple', label: 'Simple & Intuitive' },
                { id: 'step-by-step', label: 'Step-by-Step' },
                { id: 'examples', label: 'With Examples' },
                { id: 'detailed', label: 'Full Exam Depth' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setExplainStyle(opt.id)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    explainStyle === opt.id
                      ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] font-semibold'
                      : 'border-[#ECEDEF] dark:border-white/10 text-[#858585] hover:text-[#151515]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#151515] dark:text-white">
            {subMode === 'summarize'
              ? 'Paste lecture notes, textbook excerpt, or syllabus unit'
              : 'Enter the concept, theorem, derivation, or numerical problem'}
          </label>
          <textarea
            rows={5}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder={
              subMode === 'summarize'
                ? 'Paste Module 3 notes on Paging & Virtual Memory here...'
                : 'e.g. Derive time complexity of Merge Sort using Master Theorem...'
            }
            className="w-full rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 p-3 text-xs sm:text-sm text-[#151515] dark:text-white placeholder-[#858585] outline-none focus:border-[#2563EB] resize-y"
          />
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 px-3 py-2 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!sourceText.trim() || loading}
          className="w-full py-2.5 px-4 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] dark:hover:bg-[#2563EB] dark:hover:text-white text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-45 cursor-pointer"
        >
          <Sparkles size={14} className={loading ? 'animate-spin' : ''} />
          <span>
            {loading
              ? 'Generating...'
              : subMode === 'summarize'
              ? 'Generate Study Summary'
              : 'Explain Step-by-Step'}
          </span>
        </button>
      </form>

      {/* Result Card */}
      <div className="lg:col-span-7 bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-4 sm:p-5 min-h-[220px] sm:min-h-[420px] flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#ECEDEF] dark:border-white/10">
          <div>
            <h3 className="text-sm font-bold text-[#151515] dark:text-white">
              {subMode === 'summarize' ? 'Structured Study Summary' : 'Guided Concept Breakdown'}
            </h3>
            <p className="text-[11px] text-[#858585]">
              Formatted for quick revision and export
            </p>
          </div>
          {output && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F5F5F6] dark:bg-[#1F2229] text-xs font-medium text-[#151515] dark:text-white hover:bg-[#ECEDEF] transition-colors cursor-pointer"
              >
                {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadMarkdownFile(`learnwave-${subMode}.md`, output)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F5F5F6] dark:bg-[#1F2229] text-xs font-medium text-[#151515] dark:text-white hover:bg-[#ECEDEF] transition-colors cursor-pointer"
              >
                <Download size={12} />
                <span>.md</span>
              </button>
              {onAskInChat && (
                <button
                  type="button"
                  onClick={() =>
                    onAskInChat(
                      `Based on these study notes, let's practice or clarify key questions:\n\n${output.slice(0, 1200)}`
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-xs font-semibold text-[#2563EB] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                >
                  <MessageSquarePlus size={12} />
                  <span>Discuss</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex-1 pt-4">
          {loading ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-4 w-1/3 rounded-md bg-[#F5F5F6] dark:bg-[#1F2229]" />
              <div className="h-3 w-full rounded-md bg-[#F5F5F6] dark:bg-[#1F2229]" />
              <div className="h-3 w-5/6 rounded-md bg-[#F5F5F6] dark:bg-[#1F2229]" />
              <div className="h-3 w-4/6 rounded-md bg-[#F5F5F6] dark:bg-[#1F2229]" />
            </div>
          ) : output ? (
            <MarkdownRenderer content={output} />
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center px-6">
              <div className="w-10 h-10 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] text-[#858585] flex items-center justify-center mb-3">
                {subMode === 'summarize' ? <FileText size={18} /> : <Lightbulb size={18} />}
              </div>
              <p className="text-xs font-semibold text-[#151515] dark:text-white">
                Ready when you are
              </p>
              <p className="text-xs text-[#858585] max-w-xs mt-1">
                Paste a module excerpt or topic on the left to generate structured exam notes or step-by-step intuition.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function QuizPracticePanel({ token, defaultSemester = 5 }: BaseToolProps) {
  const [topic, setTopic] = useState('')
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium')
  const [questionCount, setQuestionCount] = useState<number>(5)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [finished, setFinished] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const quickSubjects = useMemo(() => getSubjectsForSemester(defaultSemester || 5).slice(0, 4), [defaultSemester])

  const startQuiz = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!topic.trim() || loading) return

    setLoading(true)
    setError('')
    try {
      const data = await postAIJson<{ questions: QuizQuestion[] }>('/api/ai/generate-quiz', {
        token,
        body: { topic: topic.trim(), difficulty, questionCount },
      })
      setQuestions(Array.isArray(data.questions) ? data.questions : [])
      setCurrentIdx(0)
      setAnswers({})
      setFinished(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate quiz questions.')
    } finally {
      setLoading(false)
    }
  }

  const score = useMemo(
    () =>
      questions.reduce(
        (acc, q, idx) => (answers[idx] === q.correctAnswer ? acc + 1 : acc),
        0
      ),
    [questions, answers]
  )

  const currentQuestion = questions[currentIdx]
  const currentChoice = answers[currentIdx]
  const hasAnsweredCurrent = currentChoice !== undefined

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Setup Panel */}
      <form
        onSubmit={startQuiz}
        className="lg:col-span-4 bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-3.5 sm:space-y-4"
      >
        <div>
          <h3 className="text-sm font-bold text-[#151515] dark:text-white flex items-center gap-2">
            <Brain size={16} className="text-[#2563EB]" />
            <span>Practice Quiz Generator</span>
          </h3>
          <p className="text-xs text-[#858585] mt-1">
            Generate VTU-aligned MCQs with instant answer verification and explanations.
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#151515] dark:text-white">
            Topic or Module Concept
          </label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. CPU Scheduling, Red-Black Trees, TCP Congestion..."
            className="w-full h-10 px-3 rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs sm:text-sm text-[#151515] dark:text-white placeholder-[#858585] outline-none focus:border-[#2563EB]"
          />
          {quickSubjects.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {quickSubjects.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTopic(s)}
                  className="px-2.5 py-1 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] text-[11px] font-medium text-[#858585] hover:text-[#151515] dark:hover:text-white transition-colors cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#151515] dark:text-white">
            Difficulty
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(['easy', 'medium', 'hard'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficulty(lvl)}
                className={`py-2 rounded-xl text-xs font-medium capitalize border transition-colors cursor-pointer ${
                  difficulty === lvl
                    ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] font-semibold'
                    : 'border-[#ECEDEF] dark:border-white/10 text-[#858585]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#151515] dark:text-white">
            Question Count
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[3, 5, 10].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setQuestionCount(count)}
                className={`py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  questionCount === count
                    ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] font-semibold'
                    : 'border-[#ECEDEF] dark:border-white/10 text-[#858585]'
                }`}
              >
                {count} Qs
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 px-3 py-2 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!topic.trim() || loading}
          className="w-full py-2.5 px-4 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] dark:hover:bg-[#2563EB] dark:hover:text-white text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-45 cursor-pointer"
        >
          <Sparkles size={14} className={loading ? 'animate-spin' : ''} />
          <span>{loading ? 'Generating Quiz...' : 'Start Practice Quiz'}</span>
        </button>
      </form>

      {/* Runner / Review Panel */}
      <div className="lg:col-span-8 bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-4 sm:p-5 min-h-[220px] sm:min-h-[420px] flex flex-col">
        {questions.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
            <div className="w-11 h-11 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] text-[#858585] flex items-center justify-center mb-3">
              <Brain size={20} />
            </div>
            <h4 className="text-sm font-bold text-[#151515] dark:text-white">
              Test your retention in 2 minutes
            </h4>
            <p className="text-xs text-[#858585] max-w-sm mt-1">
              Enter any VTU topic or click a subject tag on the left to build a custom interactive practice quiz.
            </p>
          </div>
        ) : finished ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#F8F9FA] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
                  Quiz Completed
                </p>
                <h4 className="text-lg font-bold text-[#151515] dark:text-white mt-0.5">
                  Score: {score} / {questions.length} (
                  {Math.round((score / questions.length) * 100)}%)
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({})
                    setCurrentIdx(0)
                    setFinished(false)
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white cursor-pointer"
                >
                  <RotateCcw size={13} />
                  <span>Retake</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {questions.map((q, idx) => {
                const picked = answers[idx]
                const isCorrect = picked === q.correctAnswer
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#ECEDEF] dark:border-white/10 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-[#151515] dark:text-white">
                        {idx + 1}. {q.question}
                      </p>
                      {isCorrect ? (
                        <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle size={15} className="text-red-500 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#858585]">
                      Correct answer:{' '}
                      <span className="font-semibold text-[#151515] dark:text-white">
                        {q.options[q.correctAnswer]}
                      </span>
                    </p>
                    <p className="text-[11px] text-[#858585] leading-relaxed">{q.explanation}</p>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#858585]">
                <span className="font-semibold text-[#151515] dark:text-white">
                  Question {currentIdx + 1} of {questions.length}
                </span>
                <span className="capitalize px-2.5 py-0.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] text-[11px] font-medium">
                  {difficulty}
                </span>
              </div>

              <div className="w-full h-1.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] overflow-hidden">
                <div
                  className="h-full bg-[#2563EB] transition-all duration-300"
                  style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
                />
              </div>

              <h4 className="text-sm sm:text-base font-bold text-[#151515] dark:text-white leading-snug pt-1">
                {currentQuestion.question}
              </h4>

              <div className="space-y-2">
                {currentQuestion.options.map((opt, optIdx) => {
                  const isPicked = currentChoice === optIdx
                  const isRightOption = optIdx === currentQuestion.correctAnswer
                  let optionStyle =
                    'border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#1F2229]/60 hover:border-[#2563EB]/50 text-[#151515] dark:text-white'

                  if (hasAnsweredCurrent) {
                    if (isRightOption) {
                      optionStyle =
                        'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 font-semibold'
                    } else if (isPicked) {
                      optionStyle =
                        'border-red-400 bg-red-50 dark:bg-red-950/30 text-red-900 dark:text-red-200'
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={hasAnsweredCurrent}
                      onClick={() => setAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }))}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${optionStyle}`}
                    >
                      <span>
                        <strong className="mr-2 font-mono text-xs opacity-70">
                          {String.fromCharCode(65 + optIdx)}.
                        </strong>
                        {opt}
                      </span>
                      {hasAnsweredCurrent && isRightOption && (
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                      )}
                      {hasAnsweredCurrent && isPicked && !isRightOption && (
                        <XCircle size={16} className="text-red-500 shrink-0" />
                      )}
                    </button>
                  )
                })}
              </div>

              {hasAnsweredCurrent && (
                <div className="rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 p-3.5 text-xs text-[#151515] dark:text-slate-200 leading-relaxed">
                  <span className="font-semibold text-[#2563EB] mr-1.5">Explanation:</span>
                  {currentQuestion.explanation}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#ECEDEF] dark:border-white/10">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-3.5 py-2 rounded-xl border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#858585] hover:text-[#151515] disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  disabled={!hasAnsweredCurrent}
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="px-4 py-2 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold disabled:opacity-40 transition-colors cursor-pointer"
                >
                  Next Question
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!hasAnsweredCurrent}
                  onClick={() => setFinished(true)}
                  className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold disabled:opacity-40 transition-colors cursor-pointer"
                >
                  View Final Score
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function AssignmentCoachPanel({ token, defaultSemester = 5 }: BaseToolProps) {
  const [assignmentType, setAssignmentType] = useState('report')
  const [subject, setSubject] = useState('')
  const [topic, setTopic] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const subjects = useMemo(() => getSubjectsForSemester(defaultSemester || 5), [defaultSemester])

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!topic.trim() || loading) return

    setLoading(true)
    setError('')
    try {
      const data = await postAIJson<{ help: string }>('/api/ai/assignment-help', {
        token,
        body: {
          topic: topic.trim(),
          type: assignmentType,
          ...(subject ? { subject } : {}),
        },
      })
      setResult(data.help)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate assignment outline.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <form
        onSubmit={handleGenerate}
        className="lg:col-span-5 bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-3.5 sm:space-y-4"
      >
        <div>
          <h3 className="text-sm font-bold text-[#151515] dark:text-white flex items-center gap-2">
            <ClipboardCheck size={16} className="text-[#2563EB]" />
            <span>Assignment & Lab Coach</span>
          </h3>
          <p className="text-xs text-[#858585] mt-1">
            Build clean project proposals, technical reports, seminar decks, and viva checklists.
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#151515] dark:text-white">
            Deliverable Format
          </label>
          <select
            value={assignmentType}
            onChange={(e) => setAssignmentType(e.target.value)}
            className="w-full h-9 px-3 rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
          >
            <option value="report">Technical / Lab Report</option>
            <option value="proposal">Mini-Project Proposal</option>
            <option value="presentation">Seminar Presentation Deck</option>
            <option value="case-study">Engineering Case Study</option>
            <option value="research">Research Paper Outline</option>
            <option value="essay">Technical Essay</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#151515] dark:text-white">
            Subject (Optional)
          </label>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full h-9 px-3 rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
          >
            <option value="">General VTU Deliverable</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#151515] dark:text-white">
            Topic or Problem Statement
          </label>
          <textarea
            rows={5}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Design & implementation of an intelligent traffic signal controller using IoT..."
            className="w-full rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 p-3 text-xs sm:text-sm text-[#151515] dark:text-white placeholder-[#858585] outline-none focus:border-[#2563EB] resize-y"
          />
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 px-3 py-2 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!topic.trim() || loading}
          className="w-full py-2.5 px-4 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] dark:hover:bg-[#2563EB] dark:hover:text-white text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-45 cursor-pointer"
        >
          <Sparkles size={14} className={loading ? 'animate-spin' : ''} />
          <span>{loading ? 'Structuring Guide...' : 'Generate Structured Guide'}</span>
        </button>
      </form>

      <div className="lg:col-span-7 bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-4 sm:p-5 min-h-[220px] sm:min-h-[420px] flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#ECEDEF] dark:border-white/10">
          <div>
            <h3 className="text-sm font-bold text-[#151515] dark:text-white">
              Outline & Evaluation Checklist
            </h3>
            <p className="text-[11px] text-[#858585]">
              Structured starting point — add your original analysis & citations
            </p>
          </div>
          {result && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(result)
                    setCopied(true)
                    setTimeout(() => setCopied(false), 1800)
                  } catch {
                    // Ignore
                  }
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F5F5F6] dark:bg-[#1F2229] text-xs font-medium text-[#151515] dark:text-white cursor-pointer"
              >
                {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={() => downloadMarkdownFile(`assignment-${assignmentType}.md`, result)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F5F5F6] dark:bg-[#1F2229] text-xs font-medium text-[#151515] dark:text-white cursor-pointer"
              >
                <Download size={12} />
                <span>.md</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 pt-4">
          {loading ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-4 w-1/3 rounded-md bg-[#F5F5F6] dark:bg-[#1F2229]" />
              <div className="h-3 w-full rounded-md bg-[#F5F5F6] dark:bg-[#1F2229]" />
              <div className="h-3 w-5/6 rounded-md bg-[#F5F5F6] dark:bg-[#1F2229]" />
            </div>
          ) : result ? (
            <MarkdownRenderer content={result} />
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center px-6">
              <div className="w-10 h-10 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] text-[#858585] flex items-center justify-center mb-3">
                <ClipboardCheck size={18} />
              </div>
              <p className="text-xs font-semibold text-[#151515] dark:text-white">
                Plan your next deliverable cleanly
              </p>
              <p className="text-xs text-[#858585] max-w-xs mt-1">
                Pick a format and describe your prompt on the left for a complete section outline and viva preparation tips.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
