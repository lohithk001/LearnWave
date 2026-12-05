'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Send, Sparkles, BookOpen, ExternalLink, AlertCircle } from 'lucide-react'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { DashboardLayout } from '@/frontend/components/layout/dashboard-layout'
import { MarkdownRenderer } from '@/frontend/students/components/ai/MarkdownRenderer'
import { RagSource, postAIJson } from '@/frontend/students/components/ai/types'

interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  sources?: RagSource[]
}

interface RAGChatProps {
  embed?: boolean
}

export default function RAGChat({ embed = false }: RAGChatProps) {
  const { user, token } = useAuth()
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        'Ask any question about your uploaded VTU lecture notes and syllabus PDFs. Relevant document sections will be cited below each answer.',
      timestamp: new Date().toISOString(),
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length, isLoading])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const question = input.trim()
    if (!question || isLoading) return

    setInput('')
    setError('')
    setMessages((prev) => [
      ...prev,
      { role: 'user', content: question, timestamp: new Date().toISOString() },
    ])
    setIsLoading(true)

    try {
      const data = await postAIJson<{
        response: string
        sources?: RagSource[]
      }>('/api/ai/rag-chat', {
        token,
        body: {
          question,
          useInternalResources: true,
          ...(user?.semester ? { semester: Number(user.semester) } : {}),
        },
      })

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.response || 'No response generated.',
          timestamp: new Date().toISOString(),
          sources: Array.isArray(data.sources) ? data.sources : [],
        },
      ])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to query course documents.')
    } finally {
      setIsLoading(false)
    }
  }

  const chatContent = (
    <div className="flex flex-col h-[calc(100vh-11rem)] bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] flex items-center justify-center">
          <BookOpen size={16} />
        </div>
        <div>
          <h2 className="text-sm font-bold text-[#151515] dark:text-white">
            Course Materials Q&A (RAG)
          </h2>
          <p className="text-[11px] text-[#858585]">
            Answers grounded in processed VTU PDFs with page citations
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((message, idx) => (
            <div
              key={idx}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'items-start gap-3'}`}
            >
              {message.role === 'assistant' && (
                <div className="w-7 h-7 rounded-xl bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles size={14} />
                </div>
              )}

              <div
                className={`rounded-2xl px-4 py-3 max-w-[85%] ${
                  message.role === 'user'
                    ? 'bg-[#151515] dark:bg-[#2563EB] text-white rounded-tr-sm text-sm'
                    : 'bg-[#FAFAFB] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 rounded-tl-sm'
                }`}
              >
                {message.role === 'assistant' ? (
                  <MarkdownRenderer content={message.content} />
                ) : (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                )}

                {message.sources && message.sources.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-[#ECEDEF] dark:border-white/10 flex flex-wrap gap-2">
                    {message.sources.map((src) => {
                      const href = src.fileUrl?.startsWith('/uploads/')
                        ? `/api${src.fileUrl}`
                        : src.fileUrl
                      return (
                        <a
                          key={src.id}
                          href={href || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-[11px] font-medium text-[#2563EB] hover:underline"
                        >
                          <span>
                            {src.resourceTitle} (p.{src.pageNumber})
                          </span>
                          <ExternalLink size={10} />
                        </a>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-[#858585]">
              <Sparkles size={14} className="text-[#2563EB] animate-pulse" />
              <span>Searching course documents...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {error && (
        <div className="mx-4 mb-2 px-3.5 py-2 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="p-3 sm:p-4 border-t border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419]">
        <form
          onSubmit={handleSubmit}
          className="max-w-3xl mx-auto rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 focus-within:border-[#2563EB] p-2 flex items-center gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about your course materials..."
            disabled={isLoading}
            className="flex-1 bg-transparent px-3 py-1.5 text-sm text-[#151515] dark:text-white placeholder-[#858585] outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Send question"
            className="w-9 h-9 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  )

  if (embed) {
    return chatContent
  }

  return <DashboardLayout userRole="STUDENT">{chatContent}</DashboardLayout>
}
