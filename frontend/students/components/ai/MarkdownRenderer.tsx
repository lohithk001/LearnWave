'use client'

import React, { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { Check, Copy } from 'lucide-react'

function CodeBlock({ language, code }: { language?: string; code: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard blocked in restricted context
    }
  }

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-[#ECEDEF] dark:border-white/10 bg-[#F8F9FA] dark:bg-[#0F1115]">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#ECEDEF] dark:border-white/10 bg-[#F5F5F6] dark:bg-[#16181D]">
        <span className="text-[11px] font-mono font-semibold uppercase tracking-wide text-[#858585]">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#858585] hover:text-[#151515] dark:hover:text-white transition-colors cursor-pointer"
        >
          {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 text-xs font-mono leading-relaxed text-[#151515] dark:text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  )
}

export function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div className="text-sm leading-relaxed text-[#151515] dark:text-slate-100 space-y-2.5 break-words">
      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <h1 className="text-base font-bold text-[#151515] dark:text-white mt-3 mb-1.5 tracking-tight">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-sm font-bold text-[#151515] dark:text-white mt-3 mb-1 tracking-tight">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm font-semibold text-[#151515] dark:text-white mt-2.5 mb-1">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="leading-relaxed text-[#151515]/90 dark:text-slate-200">{children}</p>,
          ul: ({ children }) => <ul className="list-disc pl-5 space-y-1 text-[#151515]/90 dark:text-slate-200">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1 text-[#151515]/90 dark:text-slate-200">{children}</ol>,
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          strong: ({ children }) => <strong className="font-semibold text-[#151515] dark:text-white">{children}</strong>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-[#2563EB] bg-[#F5F5F6] dark:bg-[#1F2229] px-3.5 py-2 rounded-r-lg text-xs text-[#151515]/80 dark:text-slate-300">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-3 border-[#ECEDEF] dark:border-white/10" />,
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2563EB] underline underline-offset-2 hover:text-[#1D4ED8]"
            >
              {children}
            </a>
          ),
          code: ({ className, children }) => {
            const raw = String(children).replace(/\n$/, '')
            const match = /language-(\w+)/.exec(className || '')
            const isBlock = Boolean(match) || raw.includes('\n')
            if (isBlock) {
              return <CodeBlock language={match?.[1]} code={raw} />
            }
            return (
              <code className="px-1.5 py-0.5 rounded-md bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-mono text-[#2563EB] dark:text-blue-400">
                {children}
              </code>
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
