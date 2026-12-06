'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import {
  Users,
  IndianRupee,
  Clock,
  GraduationCap,
  RefreshCw,
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
  Calendar,
  BookOpen,
  Megaphone,
  TrendingUp,
} from 'lucide-react'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { WorkspaceHeader, WorkspaceCard, AttributeTile } from '@/frontend/components/layout/WorkspacePrimitives'
import { MentorAvatar } from '@/frontend/students/components/mentors/MentorAvatar'
import { buildAdminHeaders } from '@/frontend/admin/lib/admin-fetch'

interface PendingMentorItem {
  id: string
  name: string
  email: string
  branch: string
  avatar?: string | null
  equippedFrame?: string | null
  createdAt: string
  mentorProfile?: {
    approved: boolean
    expertise: string[]
  } | null
}

interface AdminAnalyticsSnapshot {
  overview: {
    totalUsers: number
    totalStudents: number
    totalMentors: number
    pendingMentors: number
    approvedMentors: number
    totalResources?: number
    totalDownloads?: number
  }
  sessions: {
    totalSessions: number
    completedSessions: number
    pendingSessions: number
    confirmedSessions: number
    totalRevenue: number
  }
  growth: Array<{ month: string; count: number }>
}

const ROUTE_MAP: Record<string, string> = {
  users: '/admin/users',
  mentors: '/admin/mentors',
  sessions: '/admin/sessions',
  resources: '/admin/resources',
  announcements: '/admin/announcements',
  analytics: '/admin/analytics',
  settings: '/admin/settings',
}

export function DashboardView({ setView }: { setView?: (view: string) => void }) {
  const { user, token } = useAuth()
  const router = useRouter()
  const [analytics, setAnalytics] = useState<AdminAnalyticsSnapshot | null>(null)
  const [pendingMentors, setPendingMentors] = useState<PendingMentorItem[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const navigateTarget = (target: string) => {
    if (setView) {
      setView(target)
    } else if (ROUTE_MAP[target]) {
      router.push(ROUTE_MAP[target])
    }
  }

  const fetchData = useCallback(
    async (manual = false) => {
      if (manual) setRefreshing(true)
      else setLoading(true)
      try {
        const headers = buildAdminHeaders(token)
        const [analRes, mentorsRes] = await Promise.all([
          fetch('/api/admin/analytics', { headers, credentials: 'include' }),
          fetch('/api/admin/mentors?status=PENDING', { headers, credentials: 'include' }),
        ])

        if (analRes.ok) {
          const data = await analRes.json()
          if (data?.analytics) setAnalytics(data.analytics)
        }
        if (mentorsRes.ok) {
          const data = await mentorsRes.json()
          if (Array.isArray(data?.mentors)) setPendingMentors(data.mentors)
        }
      } catch (err) {
        console.error('Admin dashboard fetch error:', err)
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [token]
  )

  useEffect(() => {
    if (user) fetchData(false)
  }, [user, fetchData])

  const kpis = [
    {
      label: 'Total Scholars & Users',
      value: analytics?.overview.totalUsers?.toLocaleString() ?? '0',
      sub: `${analytics?.overview.totalStudents ?? 0} students · ${analytics?.overview.approvedMentors ?? 0} mentors`,
      icon: Users,
      target: 'users',
    },
    {
      label: 'Completed Revenue',
      value: `₹${(analytics?.sessions.totalRevenue ?? 0).toLocaleString()}`,
      sub: `${analytics?.sessions.completedSessions ?? 0} completed 1:1 sessions`,
      icon: IndianRupee,
      target: 'sessions',
    },
    {
      label: 'Pending Mentor Queue',
      value: String(analytics?.overview.pendingMentors ?? pendingMentors.length),
      sub:
        (analytics?.overview.pendingMentors ?? pendingMentors.length) > 0
          ? 'Applications ready for review'
          : 'All mentor applications processed',
      icon: Clock,
      target: 'mentors',
      highlight: (analytics?.overview.pendingMentors ?? pendingMentors.length) > 0,
    },
    {
      label: 'Resource Downloads',
      value: (analytics?.overview.totalDownloads ?? 0).toLocaleString(),
      sub: `${analytics?.overview.totalResources ?? 0} VTU study resources published`,
      icon: GraduationCap,
      target: 'resources',
    },
  ]

  const growthPoints = analytics?.growth || []
  const maxGrowth = Math.max(...growthPoints.map((g) => g.count), 1)

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'Admin'}`}
        description="Executive platform operations across VTU scholars, verified mentors, sessions, and resource moderation"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchData(true)}
              disabled={refreshing}
              className="h-9 px-3.5 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTarget('analytics')}
              className="h-9 px-4 rounded-full bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <TrendingUp size={13} />
              <span>Open Analytics</span>
              <ArrowUpRight size={12} />
            </button>
          </div>
        }
      />

      {/* KPI Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] animate-pulse" />
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {kpis.map((item) => {
            const Icon = item.icon
            return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => navigateTarget(item.target)}
                  className="group text-left rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 hover:border-[#2563EB]/45 p-4 sm:p-5 transition-all shadow-[0_1px_2px_rgba(0,0,0,0.02)] hover:shadow-[0_10px_28px_rgba(15,23,42,0.05)] cursor-pointer space-y-2.5 sm:space-y-3"
                >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#71717A]">{item.label}</span>
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                      item.highlight
                        ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/40'
                        : 'bg-[#F5F5F6] dark:bg-[#1F2229] text-[#151515] dark:text-white group-hover:bg-[#EFF6FF] group-hover:text-[#2563EB]'
                    }`}
                  >
                    <Icon size={15} />
                  </span>
                </div>
                <div>
                  <div className="text-2xl font-bold tracking-tight text-[#151515] dark:text-white tabular-nums">
                    {item.value}
                  </div>
                  <p className="text-[11px] text-[#858585] mt-1 truncate">{item.sub}</p>
                </div>
              </button>
            )
          })}
        </motion.div>
      )}

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 8 Cols: Mentor Approval Queue + Monthly Registration Snapshot */}
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#151515] dark:text-white">
                  Mentor Approval Queue
                </h2>
                <p className="text-xs text-[#71717A]">
                  Pending applications awaiting credential review
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateTarget('mentors')}
                className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Manage all</span>
                <ArrowUpRight size={13} />
              </button>
            </div>

            {pendingMentors.length === 0 ? (
              <div className="py-12 px-6 text-center space-y-2">
                <CheckCircle2 size={24} className="mx-auto text-emerald-500" />
                <p className="text-sm font-semibold text-[#151515] dark:text-white">
                  Queue is clear
                </p>
                <p className="text-xs text-[#71717A]">
                  No unreviewed mentor applications right now.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#ECEDEF] dark:divide-white/10">
                {pendingMentors.slice(0, 5).map((mentor) => (
                  <div
                    key={mentor.id}
                    className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 sm:gap-4 hover:bg-[#FAFAFB] dark:hover:bg-[#1F2229]/40 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <MentorAvatar
                        name={mentor.name}
                        avatar={mentor.avatar}
                        frameKey={mentor.equippedFrame}
                        sizeClass="w-10 h-10 rounded-xl"
                        textClass="text-xs"
                        compact
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#151515] dark:text-white truncate">
                          {mentor.name}
                        </p>
                        <p className="text-xs text-[#71717A] truncate">
                          {mentor.branch || 'VTU'} · Applied{' '}
                          {new Date(mentor.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigateTarget('mentors')}
                      className="h-8 px-3.5 rounded-lg bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                    >
                      Review
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Registration Growth Card */}
          <WorkspaceCard className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4 gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#151515] dark:text-white">
                  6-Month Sign-Up Velocity
                </h2>
                <p className="text-xs text-[#71717A]">New accounts registered by month</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[11px] font-semibold text-[#2563EB]">
                Live DB
              </span>
            </div>

            {growthPoints.length === 0 ? (
              <p className="text-xs text-[#71717A] py-6 text-center">No registration data yet.</p>
            ) : (
              <div className="grid grid-cols-6 gap-1.5 sm:gap-3 items-end pt-3 h-36">
                {growthPoints.map((pt) => {
                  const pct = Math.max(12, Math.round((pt.count / maxGrowth) * 100))
                  return (
                    <div key={pt.month} className="flex flex-col items-center gap-1.5 sm:gap-2 h-full justify-end">
                      <span className="text-[11px] font-semibold text-[#151515] dark:text-white tabular-nums">
                        {pt.count}
                      </span>
                      <div className="w-full max-w-[34px] sm:max-w-[38px] flex-1 bg-[#F5F5F6] dark:bg-[#1F2229] rounded-xl flex items-end overflow-hidden p-1">
                        <div
                          className="w-full rounded-lg bg-[#2563EB] transition-all duration-500"
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] sm:text-[11px] font-medium text-[#71717A]">{pt.month}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </WorkspaceCard>
        </div>

        {/* Right 4 Cols: Platform Health & Quick Actions */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#151515] dark:text-white">System Health</h2>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Operational
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <AttributeTile
                label="Sessions"
                value={String(analytics?.sessions.totalSessions ?? 0)}
              />
              <AttributeTile
                label="Confirmed"
                value={String(analytics?.sessions.confirmedSessions ?? 0)}
              />
              <AttributeTile
                label="Pending Bookings"
                value={String(analytics?.sessions.pendingSessions ?? 0)}
              />
              <AttributeTile
                label="Active Mentors"
                value={String(analytics?.overview.approvedMentors ?? 0)}
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAFAFB] dark:bg-[#121419] border border-[#ECEDEF] dark:border-white/10 p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#151515] dark:text-white">
              Quick Operations
            </h2>
            <div className="space-y-2">
              {[
                {
                  label: 'Publish Circular / Notice',
                  desc: 'Broadcast alerts to students or mentors',
                  target: 'announcements',
                  icon: Megaphone,
                },
                {
                  label: 'Upload Syllabus Resource',
                  desc: 'Add VTU notes or question papers',
                  target: 'resources',
                  icon: BookOpen,
                },
                {
                  label: 'Monitor Live Bookings',
                  desc: 'Manage meeting URLs & payouts',
                  target: 'sessions',
                  icon: Calendar,
                },
                {
                  label: 'Maintenance & Portal Flags',
                  desc: 'Control portal access & feature gates',
                  target: 'settings',
                  icon: ShieldCheck,
                },
              ].map((op) => {
                const Icon = op.icon
                return (
                  <button
                    key={op.label}
                    type="button"
                    onClick={() => navigateTarget(op.target)}
                    className="w-full p-3 rounded-xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 hover:border-[#2563EB]/45 transition-all text-left flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-[#F5F5F6] dark:bg-[#1F2229] flex items-center justify-center text-[#151515] dark:text-white group-hover:bg-[#EFF6FF] group-hover:text-[#2563EB] transition-colors shrink-0">
                        <Icon size={14} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#151515] dark:text-white truncate">
                          {op.label}
                        </div>
                        <div className="text-[11px] text-[#71717A] truncate">{op.desc}</div>
                      </div>
                    </div>
                    <ArrowUpRight
                      size={14}
                      className="text-[#858585] group-hover:text-[#2563EB] shrink-0"
                    />
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
