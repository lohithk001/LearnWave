'use client'

import React, { useEffect, useState } from 'react'
import { Megaphone, Calendar } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { WorkspaceCard } from '@/frontend/components/layout/WorkspacePrimitives'

interface HomeContentProps {
  user: unknown
}

interface AnnouncementItem {
  id: string
  title: string
  content: string
  createdAt: string
}

interface SessionItem {
  id: string
  mentor: string
  subject: string
  date: string
  status: string
}

export function HomeContent({ user: _user }: HomeContentProps) {
  const { token } = useAuth()
  const router = useRouter()
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([])
  const [sessions, setSessions] = useState<SessionItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    const headers = { Authorization: `Bearer ${token}` }
    Promise.all([
      fetch('/api/student/announcements', { headers })
        .then((r) => (r.ok ? r.json() : { announcements: [] }))
        .catch(() => ({ announcements: [] })),
      fetch('/api/sessions', { headers })
        .then((r) => (r.ok ? r.json() : { bookings: [] }))
        .catch(() => ({ bookings: [] })),
    ])
      .then(([annData, sesData]) => {
        setAnnouncements(Array.isArray(annData?.announcements) ? annData.announcements : [])
        setSessions(Array.isArray(sesData?.bookings) ? sesData.bookings : [])
      })
      .finally(() => setLoading(false))
  }, [token])

  const latestAnnouncement = announcements[0]
  const latestSession = sessions[0]

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Recent'
    const d = new Date(dateStr)
    if (Number.isNaN(d.getTime())) return 'Recent'
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  }

  const navigatePage = (page: string) => {
    const routes: Record<string, string> = {
      announcements: '/student/announcements',
      'booked-sessions': '/student/sessions',
      mentors: '/student/mentors',
    }
    router.push(routes[page] || `/student/${page}`)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
      {/* Secondary Card 1: Campus Announcements */}
      <WorkspaceCard className="flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#858585]">
              {latestAnnouncement ? formatDate(latestAnnouncement.createdAt) : 'Campus Updates'}
            </span>
            <button
              type="button"
              onClick={() => navigatePage('announcements')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] text-xs font-medium text-[#151515] dark:text-white transition-colors cursor-pointer"
            >
              <Megaphone size={12} className="text-[#2563EB]" aria-hidden="true" />
              <span>Announcements</span>
            </button>
          </div>

          {loading ? (
            <div className="space-y-2 py-2">
              <div className="h-4 w-2/3 bg-[#F5F5F6] rounded animate-pulse" />
              <div className="h-3 w-full bg-[#F5F5F6] rounded animate-pulse" />
            </div>
          ) : latestAnnouncement ? (
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-[#151515] dark:text-white leading-snug">
                {latestAnnouncement.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#858585] leading-relaxed line-clamp-3">
                {latestAnnouncement.content}
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#151515] dark:text-white">
                All caught up
              </h3>
              <p className="text-xs sm:text-[13px] text-[#858585] leading-relaxed">
                No new campus announcements right now. Check back later for exam
                circulars and department updates.
              </p>
            </div>
          )}
        </div>
      </WorkspaceCard>

      {/* Secondary Card 2: Mentorship Sessions */}
      <WorkspaceCard className="flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#858585]">
              {latestSession ? formatDate(latestSession.date) : 'Mentorship'}
            </span>
            <button
              type="button"
              onClick={() => navigatePage(latestSession ? 'booked-sessions' : 'mentors')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] text-xs font-medium text-[#151515] dark:text-white transition-colors cursor-pointer"
            >
              <Calendar size={12} className="text-[#2563EB]" aria-hidden="true" />
              <span>{latestSession ? 'Sessions' : 'Find Mentor'}</span>
            </button>
          </div>

          {loading ? (
            <div className="space-y-2 py-2">
              <div className="h-4 w-2/3 bg-[#F5F5F6] rounded animate-pulse" />
              <div className="h-3 w-full bg-[#F5F5F6] rounded animate-pulse" />
            </div>
          ) : latestSession ? (
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-[#151515] dark:text-white leading-snug">
                {latestSession.subject}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#858585] leading-relaxed">
                Session with {latestSession.mentor} · Status:{' '}
                <span className="capitalize font-medium text-[#151515] dark:text-white">
                  {latestSession.status}
                </span>
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#151515] dark:text-white">
                No upcoming mentor sessions
              </h3>
              <p className="text-xs sm:text-[13px] text-[#858585] leading-relaxed">
                Browse verified seniors and mentors for 1-on-1 help with core VTU
                subjects, projects, or internship prep.
              </p>
            </div>
          )}
        </div>
      </WorkspaceCard>
    </div>
  )
}
