'use client'

import React, { useEffect, useState } from 'react'
import { ExternalLink, Copy, Check, Sparkles } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { xpForLevel } from '@/frontend/lib/xp-config'
import { getSubjectsForSemester } from '@/frontend/lib/vtu-scheme-2025'
import { WorkspaceHeader, WorkspaceCard, AttributeTile } from '@/frontend/components/layout/WorkspacePrimitives'
import { FramedAvatar } from '@/frontend/components/ui/FramedAvatar'

interface GamificationProgress {
  xp?: number
  level?: number
  streak?: number
}

interface DashboardStats {
  completedQuizzes?: number
  enrolledSubjects?: number
}

export function WelcomeCard() {
  const { user, token } = useAuth()
  const router = useRouter()
  const [progressData, setProgressData] = useState<GamificationProgress>({})
  const [dashStats, setDashStats] = useState<DashboardStats>({})
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!user) return
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined

    fetch('/api/gamification/progress', { headers, credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setProgressData({
            xp: d.xp ?? d.progress?.xp,
            level: d.level ?? d.progress?.level,
            streak: d.streak?.current_streak ?? d.currentStreak,
          })
        }
      })
      .catch(() => {})

    fetch('/api/student/dashboard', { headers, credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.stats) {
          setDashStats(d.stats)
        }
      })
      .catch(() => {})
  }, [token, user])

  if (!user) return null

  const currentLevel = progressData.level ?? user.level ?? 1
  const currentXp = progressData.xp ?? user.xp ?? 0
  const nextLevelXp = xpForLevel(currentLevel + 1)
  const xpPercent =
    nextLevelXp > 0
      ? Math.min(100, Math.max(8, Math.round((currentXp / nextLevelXp) * 100)))
      : 100

  const semesterNum = user.semester || 5
  const subjects = getSubjectsForSemester(semesterNum).slice(0, 4)

  const handleCopyUsn = () => {
    const textToCopy = user.usn || user.email
    navigator.clipboard?.writeText(textToCopy)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const navigatePage = (page: string) => {
    const routes: Record<string, string> = {
      'ai-assistant': '/student/ai-assistant',
      'resource-hub': '/student/resources',
    }
    router.push(routes[page] || `/student/${page}`)
  }

  return (
    <div>
      <WorkspaceHeader
        title="Student Dashboard"
        description="Keep track of your semester, study resources, and academic progress"
        actions={
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-3.5 py-2 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-medium text-[#151515] dark:text-white">
              Semester {semesterNum}
            </span>
          </div>
        }
      />

      {/* Featured Two-Column Card */}
      <WorkspaceCard>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-stretch">
          {/* Left Column: Identity, Metrics, Actions & Attributes */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-5 sm:space-y-6">
            <div className="space-y-4 sm:space-y-6">
              {/* Student Identity */}
              <div className="flex items-center gap-3">
                <FramedAvatar
                  name={user.name || 'Student'}
                  avatarUrl={user.avatarUrl}
                  frameKey={user.equippedFrame}
                  sizeClass="w-11 h-11"
                  roundedClass="rounded-full"
                  textClass="text-xs font-bold"
                  fallbackClass="bg-[#151515] text-white"
                />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#151515] dark:text-white truncate">
                    {user.name}
                  </div>
                  <div className="text-xs text-[#858585] truncate">
                    {user.college || 'VTU Affiliated Institution'}
                  </div>
                </div>
              </div>

              {/* Primary Metrics + Actions */}
              <div className="grid grid-cols-2 gap-4 sm:gap-6 items-start">
                <div className="space-y-1">
                  <div className="text-xl sm:text-2xl font-bold tracking-tight text-[#151515] dark:text-white">
                    Level {currentLevel}
                  </div>
                  <div className="text-xs text-[#858585]">Academic standing</div>
                  <div className="text-xs text-[#858585] pt-1 sm:pt-2 tabular-nums">
                    {currentXp} / {nextLevelXp} XP
                  </div>
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="text-lg sm:text-xl font-bold tracking-tight text-[#151515] dark:text-white truncate">
                    {user.usn || `Sem ${semesterNum}`}
                  </div>
                  <div className="text-xs text-[#858585]">
                    {user.usn ? `Semester ${semesterNum} ID` : 'Student Profile'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigatePage('resource-hub')}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <ExternalLink size={13} aria-hidden="true" />
                  <span>Open Library</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyUsn}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] text-[#151515] dark:text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check size={13} aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} aria-hidden="true" />
                      <span>{user.usn ? 'Copy USN' : 'Copy Email'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Attributes Grid */}
            <div className="pt-4 sm:pt-5 border-t border-[#ECEDEF] dark:border-white/10 space-y-3">
              <h2 className="text-xs font-semibold text-[#151515] dark:text-white">
                Attributes
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
                <AttributeTile
                  label="Branch"
                  value={user.branch ? user.branch.split(' ')[0] : 'CSE'}
                />
                <AttributeTile
                  label="Semester"
                  value={`Sem ${semesterNum}`}
                />
                <AttributeTile
                  label="Title"
                  value={user.equippedTitle || 'Newcomer'}
                />
                <AttributeTile
                  label="Scheme"
                  value="VTU 2025"
                />
                <AttributeTile
                  label="Streak"
                  value={`${progressData.streak ?? 0} days`}
                />
                <AttributeTile
                  label="Subjects"
                  value={dashStats.enrolledSubjects ?? subjects.length}
                />
                <AttributeTile
                  label="Quizzes"
                  value={dashStats.completedQuizzes ?? 0}
                />
                <AttributeTile
                  label="Role"
                  value={user.role}
                />
              </div>
            </div>
          </div>

          {/* Right Column: Visual Academic Overview Panel */}
          <div className="lg:col-span-5 bg-[#F1F2F4] dark:bg-[#1F2229] rounded-2xl p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-[#858585]">
                  Semester {semesterNum} Focus
                </div>
                <div className="text-base font-bold text-[#151515] dark:text-white mt-0.5">
                  Core Syllabus Subjects
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigatePage('ai-assistant')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white hover:border-[#2563EB] transition-colors cursor-pointer"
              >
                <Sparkles size={13} className="text-[#2563EB]" aria-hidden="true" />
                <span>AI Study</span>
              </button>
            </div>

            <div className="space-y-2">
              {subjects.length > 0 ? (
                subjects.map((subjectName, idx) => (
                  <button
                    key={subjectName}
                    type="button"
                    onClick={() => navigatePage('resource-hub')}
                    className="w-full text-left bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 hover:border-[#2563EB] rounded-xl px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#151515] dark:text-white truncate">
                        {subjectName}
                      </div>
                      <div className="text-[11px] text-[#858585]">
                        Sem {semesterNum} · Module 0{idx + 1}
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-[#858585] shrink-0">
                      Notes
                    </span>
                  </button>
                ))
              ) : (
                <div className="bg-white dark:bg-[#16181D] rounded-xl p-4 text-xs text-[#858585]">
                  Open Resource Hub to select your branch and semester subjects.
                </div>
              )}
            </div>

            {/* Level XP Progress Bar */}
            <div className="space-y-1.5 pt-2">
              <div className="flex items-center justify-between text-[11px] font-medium text-[#858585]">
                <span>Level {currentLevel} Progress</span>
                <span>{xpPercent}%</span>
              </div>
              <div className="h-1.5 w-full bg-white dark:bg-[#16181D] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#2563EB] rounded-full transition-all duration-500"
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </WorkspaceCard>
    </div>
  )
}
