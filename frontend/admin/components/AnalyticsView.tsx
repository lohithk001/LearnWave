'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Download, RefreshCw, Star, BookOpen } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { WorkspaceHeader, WorkspaceCard, AttributeTile } from '@/frontend/components/layout/WorkspacePrimitives'
import { MentorAvatar } from '@/frontend/students/components/mentors/MentorAvatar'
import { buildAdminHeaders } from '@/frontend/admin/lib/admin-fetch'

interface LiveAnalyticsPayload {
  overview: {
    totalUsers: number
    totalStudents: number
    totalMentors: number
    totalAdmins: number
    pendingMentors: number
    approvedMentors: number
    totalResources: number
    totalDownloads: number
  }
  sessions: {
    totalSessions: number
    completedSessions: number
    pendingSessions: number
    confirmedSessions: number
    totalRevenue: number
  }
  growth: Array<{ month: string; count: number }>
  popularTopics: Array<{ topic: string; count: number }>
  topMentors: Array<{
    id: string
    name: string
    rating: number
    sessions: number
    avatar?: string | null
    equippedFrame?: string | null
  }>
  topResources: Array<{
    id: string
    title: string
    subject: string
    type: string
    downloads: number
  }>
}

export function AnalyticsView() {
  const { user, token } = useAuth()
  const [data, setData] = useState<LiveAnalyticsPayload | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchAnalytics = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/analytics', {
        headers: buildAdminHeaders(token),
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Could not fetch analytics.')
      const json = await res.json()
      if (json?.analytics) setData(json.analytics)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Analytics fetch failed')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (user) fetchAnalytics()
  }, [user, fetchAnalytics])

  const handleExportCsv = () => {
    if (!data) return
    const rows = [
      ['Metric', 'Value'],
      ['Total Users', String(data.overview.totalUsers)],
      ['Students', String(data.overview.totalStudents)],
      ['Verified Mentors', String(data.overview.approvedMentors)],
      ['Pending Mentors', String(data.overview.pendingMentors)],
      ['Total Sessions', String(data.sessions.totalSessions)],
      ['Completed Sessions', String(data.sessions.completedSessions)],
      ['Completed Revenue (INR)', String(data.sessions.totalRevenue)],
      ['Total Resources', String(data.overview.totalResources)],
      ['Total Downloads', String(data.overview.totalDownloads)],
    ]
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `learnwave-analytics-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    toast.success('Analytics report exported')
  }

  const maxGrowth = Math.max(...(data?.growth || []).map((g) => g.count), 1)
  const maxTopicCount = Math.max(...(data?.popularTopics || []).map((t) => t.count), 1)

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Platform Analytics"
        description="Real-time growth trajectories, completed mentoring revenue, top educators, and VTU content demand"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchAnalytics}
              disabled={loading}
              className="h-9 px-3.5 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              disabled={!data}
              onClick={handleExportCsv}
              className="h-9 px-4 rounded-full bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer"
            >
              <Download size={13} />
              <span>Export CSV</span>
            </button>
          </div>
        }
      />

      {loading && !data ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <AttributeTile
              label="Total Registered Accounts"
              value={(data?.overview.totalUsers || 0).toLocaleString()}
            />
            <AttributeTile
              label="Verified Mentors"
              value={(data?.overview.approvedMentors || 0).toLocaleString()}
            />
            <AttributeTile
              label="Completed Session Revenue"
              value={`₹${(data?.sessions.totalRevenue || 0).toLocaleString()}`}
            />
            <AttributeTile
              label="Resource Downloads"
              value={(data?.overview.totalDownloads || 0).toLocaleString()}
            />
          </div>

          {/* Growth + Session Funnel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <WorkspaceCard className="lg:col-span-7 p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                <div>
                  <h2 className="text-sm font-bold text-[#151515] dark:text-white">
                    Monthly Account Growth
                  </h2>
                  <p className="text-xs text-[#71717A]">
                    New sign-ups over the trailing 6 months
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#2563EB] tabular-nums">
                  {data?.overview.totalStudents || 0} students active
                </span>
              </div>

              <div className="grid grid-cols-6 gap-1.5 sm:gap-3 items-end h-44 sm:h-48 pt-2">
                {(data?.growth || []).map((pt, i) => {
                  const pct = Math.max(10, Math.round((pt.count / maxGrowth) * 100))
                  return (
                    <div
                      key={pt.month}
                      className="flex flex-col items-center justify-end gap-1.5 sm:gap-2 h-full"
                    >
                      <span className="text-[11px] sm:text-xs font-bold text-[#151515] dark:text-white tabular-nums">
                        {pt.count}
                      </span>
                      <div className="w-full max-w-[36px] sm:max-w-[44px] flex-1 bg-[#F5F5F6] dark:bg-[#1F2229] rounded-xl p-1 flex items-end overflow-hidden">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${pct}%` }}
                          transition={{
                            duration: 0.45,
                            delay: i * 0.05,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="w-full rounded-lg bg-[#2563EB]"
                        />
                      </div>
                      <span className="text-[10px] sm:text-xs font-medium text-[#71717A]">
                        {pt.month}
                      </span>
                    </div>
                  )
                })}
              </div>
            </WorkspaceCard>

            <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 p-4 sm:p-6 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-[#151515] dark:text-white">
                  Popular Mentoring Tracks
                </h2>
                <p className="text-xs text-[#71717A]">
                  Highest-demand tags across listed mentor sessions
                </p>
              </div>

              {!data?.popularTopics?.length ? (
                <p className="text-xs text-[#71717A] py-8 text-center">
                  No session topic tags recorded yet.
                </p>
              ) : (
                <div className="space-y-3.5 pt-1">
                  {data.popularTopics.map((item) => {
                    const widthPct = Math.max(12, Math.round((item.count / maxTopicCount) * 100))
                    return (
                      <div key={item.topic} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#151515] dark:text-white">
                            {item.topic}
                          </span>
                          <span className="text-[#71717A] tabular-nums">{item.count} tracks</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#151515] dark:bg-[#2563EB]"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Top Mentors + Most Downloaded Resources */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 p-4 sm:p-6 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-[#151515] dark:text-white">
                  Top Rated Mentors
                </h2>
                <p className="text-xs text-[#71717A]">Highest student ratings on the platform</p>
              </div>

              {!data?.topMentors?.length ? (
                <p className="text-xs text-[#71717A] py-8 text-center">
                  No approved mentors available yet.
                </p>
              ) : (
                <div className="divide-y divide-[#ECEDEF] dark:divide-white/10">
                  {data.topMentors.map((mentor) => (
                    <div
                      key={mentor.id}
                      className="py-3 flex items-center justify-between gap-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <MentorAvatar
                          name={mentor.name}
                          avatar={mentor.avatar}
                          frameKey={mentor.equippedFrame}
                          sizeClass="w-9 h-9 rounded-xl"
                          textClass="text-xs"
                          compact
                        />
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-[#151515] dark:text-white truncate">
                            {mentor.name}
                          </p>
                          <p className="text-[11px] text-[#71717A] tabular-nums">
                            {mentor.sessions} completed sessions
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAFAFB] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-bold text-[#151515] dark:text-white tabular-nums">
                        <Star size={12} className="text-[#F59E0B] fill-[#F59E0B]" />
                        {mentor.rating.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 p-4 sm:p-6 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-[#151515] dark:text-white">
                  Most Downloaded Materials
                </h2>
                <p className="text-xs text-[#71717A]">Top VTU study notes by download volume</p>
              </div>

              {!data?.topResources?.length ? (
                <p className="text-xs text-[#71717A] py-8 text-center">
                  No resource downloads tracked yet.
                </p>
              ) : (
                <div className="divide-y divide-[#ECEDEF] dark:divide-white/10">
                  {data.topResources.map((res) => (
                    <div
                      key={res.id}
                      className="py-3 flex items-center justify-between gap-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] flex items-center justify-center text-[#151515] dark:text-white shrink-0">
                          <BookOpen size={15} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-[#151515] dark:text-white truncate">
                            {res.title}
                          </p>
                          <p className="text-[11px] text-[#71717A] truncate">
                            {res.subject} · {res.type}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#2563EB] tabular-nums shrink-0">
                        {res.downloads.toLocaleString()} DLs
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
