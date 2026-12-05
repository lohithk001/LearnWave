'use client'

import React, { useState } from 'react'
import { MessageSquare, FileText, Brain, ClipboardCheck } from 'lucide-react'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { WorkspaceHeader } from '@/frontend/components/layout/WorkspacePrimitives'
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
  icon: React.ComponentType<{ size?: number; className?: string }>
}> = [
  { id: 'chat', label: 'Tutor & PDF Q&A', icon: MessageSquare },
  { id: 'notes', label: 'Notes & Explainer', icon: FileText },
  { id: 'quiz', label: 'Quiz Practice', icon: Brain },
  { id: 'assignment', label: 'Assignment Coach', icon: ClipboardCheck },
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
    <div className="flex-1 min-h-0 flex flex-col gap-4">
      <WorkspaceHeader
        title="AI Assistant"
        description={`${branchLabel} · Semester ${semesterNum} · Tutor, Course PDFs RAG, Notes, Quizzes & Assignments`}
        actions={
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 overflow-x-auto max-w-full no-scrollbar">
            {WORKSPACE_TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeMode === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveMode(tab.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-[#16181D] text-[#151515] dark:text-white shadow-xs'
                      : 'text-[#858585] hover:text-[#151515] dark:hover:text-white'
                  }`}
                >
                  <Icon size={13} className={isActive ? 'text-[#2563EB]' : ''} />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        }
      />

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
