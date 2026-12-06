'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Trophy,
  Flame,
  Search,
  RefreshCw,
  Award,
  TrendingUp,
  Users,
  ArrowUpRight,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/frontend/components/layout/dashboard-layout'
import { WorkspaceHeader } from '@/frontend/components/layout/WorkspacePrimitives'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { MentorAvatar } from '@/frontend/students/components/mentors/MentorAvatar'

interface LeaderboardRow {
  rank: number
  userId: string
  name: string
  xp: number
  totalXpEarned: number
  level: number
  streak: number
  bestStreak: number
  branch: string | null
  semester: number | null
  college: string | null
  equippedTitle: string | null
  equippedFrame?: string | null
  avatar: string | null
  isMe: boolean
}

interface MyStanding extends LeaderboardRow {
  nextLevelXp: number
  levelProgress: number
  xpToNextRank: number | null
}

type LeaderboardScope = 'global' | 'monthly' | 'branch'

const DEFAULT_BRANCHES = ['CSE', 'ISE', 'AIML', 'ECE', 'ME', 'CE']

export default function LeaderboardPage() {
  const { user, token } = useAuth()
  const router = useRouter()

  const [scope, setScope] = useState<LeaderboardScope>('global')
  const [branchFilter, setBranchFilter] = useState<string>('ALL')
  const [semesterFilter, setSemesterFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const [rows, setRows] = useState<LeaderboardRow[]>([])
  const [myStanding, setMyStanding] = useState<MyStanding | null>(null)
  const [availableBranches, setAvailableBranches] = useState<string[]>(DEFAULT_BRANCHES)
  const [totalScholars, setTotalScholars] = useState(0)
  const [sourceMode, setSourceMode] = useState<'snapshot' | 'live'>('live')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user?.branch && branchFilter === 'ALL') {
      // Keep ALL unless user switches to By Branch tab, where we can prefill gently if empty
    }
  }, [user?.branch, branchFilter])

  const fetchLeaderboard = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) setRefreshing(true)
      else setLoading(true)
      setError('')

      try {
        const params = new URLSearchParams({ type: scope })
        if (scope === 'branch' && branchFilter !== 'ALL') {
          params.set('branch', branchFilter)
        }
        if (semesterFilter !== 'all') {
          params.set('semester', semesterFilter)
        }

        const headers: Record<string, string> = {}
        if (token) headers.Authorization = `Bearer ${token}`

        const res = await fetch(`/api/gamification/leaderboard?${params.toString()}`, {
          headers,
          credentials: 'include',
        })

        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          throw new Error(data?.error || 'Could not load rankings.')
        }

        setRows(Array.isArray(data.leaderboard) ? data.leaderboard : [])
        setMyStanding(data.myStanding || null)
        setTotalScholars(Number(data.totalScholars || 0))
        setSourceMode(data.source === 'snapshot' ? 'snapshot' : 'live')
        if (Array.isArray(data.availableBranches) && data.availableBranches.length > 0) {
          const merged = Array.from(new Set([...DEFAULT_BRANCHES, ...data.availableBranches]))
          setAvailableBranches(merged)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to fetch leaderboard right now.')
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [scope, branchFilter, semesterFilter, token]
  )

  useEffect(() => {
    fetchLeaderboard(false)
  }, [fetchLeaderboard])

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((entry) => {
      const hay = [entry.name, entry.branch, entry.college, entry.equippedTitle]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [rows, searchQuery])

  const topThree = !searchQuery.trim() && filteredRows.length >= 3 ? filteredRows.slice(0, 3) : []
  const orderedSpotlight =
    topThree.length === 3 ? [topThree[1], topThree[0], topThree[2]] : []

  const handleScopeChange = (nextScope: LeaderboardScope) => {
    setScope(nextScope)
    if (nextScope === 'branch' && branchFilter === 'ALL' && user?.branch) {
      setBranchFilter(user.branch)
    }
  }

  const resetFilters = () => {
    setScope('global')
    setBranchFilter('ALL')
    setSemesterFilter('all')
    setSearchQuery('')
  }

  const hasActiveFilters =
    scope !== 'global' || branchFilter !== 'ALL' || semesterFilter !== 'all' || searchQuery.trim() !== ''

  return (
    <DashboardLayout userRole="STUDENT">
      <div className="space-y-6 pb-8">
        <WorkspaceHeader
          title="Leaderboard"
          description="Scholar rankings across earned XP, level progress, and daily study streaks"
          actions={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fetchLeaderboard(true)}
                disabled={refreshing}
                aria-label="Refresh leaderboard"
                className="h-9 px-3 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              <button
                type="button"
                onClick={() => router.push('/student/rewards')}
                className="h-9 px-3.5 rounded-full bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Award size={13} />
                <span>Reward Path</span>
                <ArrowUpRight size={12} />
              </button>
            </div>
          }
        />

        {/* Signed-In User Standing Card */}
        {myStanding && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-3"
          >
            <div className="rounded-2xl bg-[#FAFAFB] dark:bg-[#1F2229]/70 border border-[#ECEDEF] dark:border-white/10 p-4 space-y-1">
              <div className="text-[11px] font-semibold text-[#858585] flex items-center justify-between">
                <span>Your Standing</span>
                <Trophy size={13} className="text-[#2563EB]" />
              </div>
              <div className="text-xl font-extrabold text-[#151515] dark:text-white tabular-nums">
                {myStanding.rank > 0 ? `#${myStanding.rank}` : 'Unranked'}
              </div>
              <p className="text-[11px] text-[#858585] truncate">
                {myStanding.rank === 1
                  ? 'Leading the active cohort'
                  : myStanding.xpToNextRank !== null && myStanding.xpToNextRank > 0
                  ? `${myStanding.xpToNextRank.toLocaleString()} XP to next rank`
                  : `Among ${totalScholars} scholars`}
              </p>
            </div>

            <div className="rounded-2xl bg-[#FAFAFB] dark:bg-[#1F2229]/70 border border-[#ECEDEF] dark:border-white/10 p-4 space-y-1.5">
              <div className="text-[11px] font-semibold text-[#858585] flex items-center justify-between">
                <span>Total Experience</span>
                <Sparkles size={13} className="text-[#2563EB]" />
              </div>
              <div className="text-xl font-extrabold text-[#151515] dark:text-white tabular-nums">
                {myStanding.xp.toLocaleString()} XP
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#ECEDEF] dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2563EB] transition-all duration-500"
                  style={{ width: `${myStanding.levelProgress}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAFAFB] dark:bg-[#1F2229]/70 border border-[#ECEDEF] dark:border-white/10 p-4 space-y-1">
              <div className="text-[11px] font-semibold text-[#858585] flex items-center justify-between">
                <span>Scholar Level</span>
                <TrendingUp size={13} className="text-[#2563EB]" />
              </div>
              <div className="text-xl font-extrabold text-[#151515] dark:text-white tabular-nums">
                Level {myStanding.level}
              </div>
              <p className="text-[11px] text-[#858585] truncate">
                {myStanding.equippedTitle || myStanding.branch || 'Active Learner'}
              </p>
            </div>

            <div className="rounded-2xl bg-[#FAFAFB] dark:bg-[#1F2229]/70 border border-[#ECEDEF] dark:border-white/10 p-4 space-y-1">
              <div className="text-[11px] font-semibold text-[#858585] flex items-center justify-between">
                <span>Study Streak</span>
                <Flame size={13} className="text-[#F97316]" />
              </div>
              <div className="text-xl font-extrabold text-[#151515] dark:text-white tabular-nums">
                {myStanding.streak} {myStanding.streak === 1 ? 'day' : 'days'}
              </div>
              <p className="text-[11px] text-[#858585] tabular-nums">
                Best streak: {myStanding.bestStreak} {myStanding.bestStreak === 1 ? 'day' : 'days'}
              </p>
            </div>
          </motion.div>
        )}

        {/* Controls Bar: Scope Switcher + Branch + Semester + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Animated Segmented Scope Switcher */}
            <div className="relative inline-flex p-1 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 max-w-full overflow-x-auto whitespace-nowrap">
              {([
                { id: 'global', label: 'All Time' },
                { id: 'monthly', label: 'This Month' },
                { id: 'branch', label: 'By Branch' },
              ] as const).map((tab) => {
                const active = scope === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleScopeChange(tab.id)}
                    className={`relative z-10 px-3 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                      active ? 'text-[#151515] dark:text-white' : 'text-[#858585] hover:text-[#151515]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="lb-scope-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-white dark:bg-[#16181D] shadow-xs -z-10"
                      />
                    )}
                    {tab.label}
                  </button>
                )
              })}
            </div>

            {scope === 'branch' && (
              <select
                aria-label="Filter by branch"
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="h-9 px-3 rounded-full bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white outline-none focus:border-[#2563EB] cursor-pointer"
              >
                <option value="ALL">All Branches</option>
                {availableBranches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            )}

            <select
              aria-label="Filter by semester"
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
              className="h-9 px-3 rounded-full bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white outline-none focus:border-[#2563EB] cursor-pointer"
            >
              <option value="all">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={String(s)}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#858585]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find scholar by name or branch..."
              className="w-full h-9 pl-9 pr-3.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs text-[#151515] dark:text-white placeholder-[#858585] outline-none focus:border-[#2563EB] focus:bg-white dark:focus:bg-[#16181D] transition-colors"
            />
          </div>
        </div>

        {/* Main Content Switch with Clean Motion */}
        {loading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-44 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] animate-pulse" />
              ))}
            </div>
            <div className="h-72 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] animate-pulse" />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50/70 dark:bg-red-950/20 p-6 text-center space-y-3">
            <p className="text-sm font-semibold text-red-700 dark:text-red-300">{error}</p>
            <button
              type="button"
              onClick={() => fetchLeaderboard(false)}
              className="px-4 py-2 rounded-xl bg-white border border-red-200 text-xs font-semibold text-red-700 cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${scope}-${branchFilter}-${semesterFilter}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              {/* Top 3 Editorial Spotlight Cards */}
              {orderedSpotlight.length === 3 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  {orderedSpotlight.map((leader) => {
                    const isFirst = leader.rank === 1
                    const orderClass =
                      leader.rank === 1
                        ? 'order-1 md:order-2'
                        : leader.rank === 2
                        ? 'order-2 md:order-1'
                        : 'order-3'

                    return (
                      <div
                        key={leader.userId}
                        className={`${orderClass} rounded-2xl border transition-all p-5 flex flex-col justify-between gap-4 ${
                          isFirst
                            ? 'bg-white dark:bg-[#16181D] border-[#2563EB]/45 shadow-[0_10px_28px_rgba(37,99,235,0.08)] md:pb-6'
                            : 'bg-[#FAFAFB] dark:bg-[#1F2229]/70 border-[#ECEDEF] dark:border-white/10'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                              isFirst
                                ? 'bg-[#2563EB] text-white'
                                : leader.rank === 2
                                ? 'bg-[#151515] dark:bg-white text-white dark:text-[#151515]'
                                : 'bg-[#F5F5F6] dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-[#151515] dark:text-white'
                            }`}
                          >
                            #{leader.rank}
                            {isFirst && ' Leader'}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#858585] tabular-nums">
                            <Flame size={12} className="text-[#F97316]" />
                            {leader.streak}d
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <MentorAvatar
                            name={leader.name}
                            avatar={leader.avatar}
                            frameKey={leader.equippedFrame}
                            sizeClass={isFirst ? 'w-14 h-14 rounded-2xl' : 'w-12 h-12 rounded-2xl'}
                            textClass="text-base"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h3 className="text-sm font-bold text-[#151515] dark:text-white truncate">
                                {leader.name}
                              </h3>
                              {leader.isMe && (
                                <span className="px-1.5 py-0.5 rounded-md bg-[#EFF6FF] text-[#2563EB] text-[10px] font-bold">
                                  You
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#858585] truncate">
                              {[leader.branch || 'Engineering', leader.semester ? `Sem ${leader.semester}` : null]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-baseline justify-between pt-3 border-t border-[#ECEDEF] dark:border-white/10">
                          <div>
                            <span className="text-lg font-extrabold text-[#151515] dark:text-white tabular-nums">
                              {leader.xp.toLocaleString()}
                            </span>
                            <span className="text-[11px] font-semibold text-[#858585] ml-1">XP</span>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F5F5F6] dark:bg-[#16181D] text-[11px] font-semibold text-[#858585] tabular-nums">
                            Lvl {leader.level}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Standings Table */}
              <div className="rounded-2xl border border-[#ECEDEF] dark:border-white/10 bg-white dark:bg-[#16181D] overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Trophy size={15} className="text-[#2563EB]" />
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#151515] dark:text-white">
                      {scope === 'monthly'
                        ? sourceMode === 'snapshot'
                          ? 'Monthly Cohort Snapshot'
                          : 'Active Monthly Standings'
                        : scope === 'branch'
                        ? `${branchFilter === 'ALL' ? 'All Branches' : branchFilter} Standings`
                        : 'Global Standings'}
                    </h2>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#858585]">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Users size={13} />
                      {filteredRows.length} {filteredRows.length === 1 ? 'scholar' : 'scholars'}
                    </span>
                  </div>
                </div>

                {filteredRows.length === 0 ? (
                  <div className="py-14 px-6 text-center space-y-3">
                    <p className="text-sm font-bold text-[#151515] dark:text-white">
                      No scholars match these filters yet
                    </p>
                    <p className="text-xs text-[#858585] max-w-xs mx-auto">
                      Clear your branch, semester, or search query to inspect overall campus standings.
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] text-xs font-semibold text-[#151515] dark:text-white cursor-pointer"
                      >
                        <RotateCcw size={13} />
                        <span>Reset Filters</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#ECEDEF] dark:border-white/10 text-[11px] font-semibold uppercase tracking-wider text-[#858585]">
                          <th className="py-3 pl-3 sm:pl-5 pr-2 sm:pr-3 w-11 sm:w-16">Rank</th>
                          <th className="py-3 px-2 sm:px-3">Scholar</th>
                          <th className="py-3 px-3 hidden sm:table-cell">Cohort</th>
                          <th className="py-3 px-3 hidden md:table-cell text-right">Streak</th>
                          <th className="py-3 px-3 hidden sm:table-cell text-right">Level</th>
                          <th className="py-3 pl-2 sm:pl-3 pr-3 sm:pr-5 text-right">XP</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECEDEF] dark:divide-white/10 text-sm">
                        {filteredRows.map((entry) => (
                          <tr
                            key={entry.userId}
                            className={`transition-colors ${
                              entry.isMe
                                ? 'bg-[#EFF6FF]/65 dark:bg-[#2563EB]/10'
                                : 'hover:bg-[#FAFAFB] dark:hover:bg-[#1F2229]/50'
                            }`}
                          >
                            <td className="py-3 sm:py-3.5 pl-3 sm:pl-5 pr-2 sm:pr-3 tabular-nums">
                              <span
                                className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold ${
                                  entry.rank === 1
                                    ? 'bg-[#2563EB] text-white'
                                    : entry.rank <= 3
                                    ? 'bg-[#151515] dark:bg-white text-white dark:text-[#151515]'
                                    : 'text-[#858585]'
                                }`}
                              >
                                {entry.rank}
                              </span>
                            </td>

                            <td className="py-3 sm:py-3.5 px-2 sm:px-3">
                              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                                <MentorAvatar
                                  name={entry.name}
                                  avatar={entry.avatar}
                                  frameKey={entry.equippedFrame}
                                  sizeClass="w-9 h-9 rounded-xl"
                                  textClass="text-xs"
                                  compact
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs sm:text-sm font-bold text-[#151515] dark:text-white truncate">
                                      {entry.name}
                                    </span>
                                    {entry.isMe && (
                                      <span className="px-1.5 py-0.5 rounded-md bg-[#2563EB] text-white text-[10px] font-bold shrink-0">
                                        You
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-[#858585] truncate">
                                    {entry.equippedTitle || entry.college || 'LearnWave Scholar'}
                                    <span className="sm:hidden"> · Lvl {entry.level}</span>
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="py-3.5 px-3 hidden sm:table-cell text-xs text-[#858585]">
                              {[entry.branch || 'General', entry.semester ? `Sem ${entry.semester}` : null]
                                .filter(Boolean)
                                .join(' · ')}
                            </td>

                            <td className="py-3.5 px-3 hidden md:table-cell text-right tabular-nums">
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#151515] dark:text-slate-200">
                                <Flame size={12} className="text-[#F97316]" />
                                {entry.streak}d
                              </span>
                            </td>

                            <td className="py-3.5 px-3 hidden sm:table-cell text-right tabular-nums">
                              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] text-[11px] font-semibold text-[#151515] dark:text-slate-200">
                                Lvl {entry.level}
                              </span>
                            </td>

                            <td className="py-3 sm:py-3.5 pl-2 sm:pl-3 pr-3 sm:pr-5 text-right font-bold text-xs sm:text-sm text-[#151515] dark:text-white tabular-nums">
                              {entry.xp.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </DashboardLayout>
  )
}
