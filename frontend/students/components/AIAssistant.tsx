'use client'

import React, { useState } from 'react'
import { MessageSquare, FileText, Brain, ClipboardCheck } from 'lucide-react'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { ChatTutorPanel } from './ai/ChatTutorPanel'
import {
  AssignmentCoachPanel,
  NotesAndExplainerPanel,
  QuizPracticePanel,
} from './ai/StudyToolsPanel'
import { WorkspaceMode } from './ai/types'

const WORKSPACE_TABS: Array<{
  id: WorkspaceMode
  label: string
  shortLabel: string
  icon: React.ComponentType<{ size?: number; className?: string }>
}> = [
  { id: 'chat', label: 'Tutor & PDF Q&A', shortLabel: 'Tutor', icon: MessageSquare },
  { id: 'notes', label: 'Notes & Explainer', shortLabel: 'Notes', icon: FileText },
  { id: 'quiz', label: 'Quiz Practice', shortLabel: 'Quiz', icon: Brain },
  { id: 'assignment', label: 'Assignment Coach', shortLabel: 'Coach', icon: ClipboardCheck },
]

export function AIAssistant() {
  const { user, token } = useAuth()
  const [activeMode, setActiveMode] = useState<WorkspaceMode>('chat')
  const [chatHandoffPrompt, setChatHandoffPrompt] = useState<string | null>(null)

  const branchLabel = user?.branch || 'VTU Engineering'
  const semesterNum = Number(user?.semester) || 5

  const handleAskInChat = (prompt: string) => {
    setChatHandoffPrompt(prompt)
    setActiveMode('chat')
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-2.5 sm:gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 pb-0.5 sm:pb-1">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-[26px] font-bold tracking-[-0.025em] text-[#151515] dark:text-white leading-tight">
            AI Assistant
          </h1>
          <p className="hidden sm:block text-xs sm:text-sm text-[#858585] leading-snug mt-0.5 truncate">
            {branchLabel} · Semester {semesterNum} · Tutor, Course PDFs RAG, Notes, Quizzes &amp; Assignments
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 overflow-x-auto max-w-full no-scrollbar">
          {WORKSPACE_TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = activeMode === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveMode(tab.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-white dark:bg-[#16181D] text-[#151515] dark:text-white shadow-xs'
                    : 'text-[#858585] hover:text-[#151515] dark:hover:text-white'
                }`}
              >
                <Icon size={13} className={isActive ? 'text-[#2563EB]' : ''} />
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {activeMode === 'chat' && (
        <ChatTutorPanel
          userId={user?.id}
          defaultSemester={semesterNum}
          token={token}
          initialPrompt={chatHandoffPrompt}
          onConsumedInitialPrompt={() => setChatHandoffPrompt(null)}
        />
      )}

      {activeMode !== 'chat' && (
        <div className="flex-1 min-h-0 overflow-y-auto pr-0.5">
          {activeMode === 'notes' && (
            <NotesAndExplainerPanel
              token={token}
              defaultSemester={semesterNum}
              onAskInChat={handleAskInChat}
            />
          )}

          {activeMode === 'quiz' && (
            <QuizPracticePanel token={token} defaultSemester={semesterNum} />
          )}

          {activeMode === 'assignment' && (
            <AssignmentCoachPanel token={token} defaultSemester={semesterNum} />
          )}
        </div>
      )}
    </div>
  )
}

export default AIAssistant
