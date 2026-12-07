'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import {
  Search,
  ChevronDown,
  UserCircle,
  Settings as SettingsIcon,
  LogOut,
  Trophy,
  Sparkles,
  BookOpen,
  Users,
  MessageCircle,
  Home,
  Award,
  CornerDownLeft,
  X,
  ShieldCheck,
  Calendar,
  FileText,
  Megaphone,
  BarChart3,
} from 'lucide-react'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { NotificationBell } from '@/frontend/students/components/NotificationBell'
import { MentorAvatar } from '@/frontend/students/components/mentors/MentorAvatar'
import { getSubjectsForSemester } from '@/frontend/lib/vtu-scheme-2025'

interface WorkspaceTopBarProps {
  /** Optional handler when running inside single-page tab shell */
  onNavigateTab?: (tabId: string) => void
  showBell?: boolean
  portalRole?: string
}

interface QuickJumpItem {
  id: string
  label: string
  category: 'Workspace' | 'Subject'
  subtitle: string
  tabId?: string
  href: string
  icon: React.ReactNode
}

export function WorkspaceTopBar({ onNavigateTab, showBell = true, portalRole }: WorkspaceTopBarProps) {
  const { user, logout } = useAuth()
  const router = useRouter()

  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [activeIdx, setActiveIdx] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)

  const searchContainerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const semesterNum = Number(user?.semester) || 5
  const role = portalRole || user?.role || 'STUDENT'
  const isAdmin = role === 'ADMIN' || role === 'COLLEGE_ADMIN' || role === 'SUPER_ADMIN'
  const isMentor = role === 'MENTOR'

  const quickItems = useMemo<QuickJumpItem[]>(() => {
    if (isAdmin) {
      return [
        {
          id: 'dashboard',
          label: 'Admin Overview',
          category: 'Workspace',
          subtitle: 'Platform health, user growth & approvals queue',
          tabId: 'dashboard',
          href: '/admin',
          icon: <Home size={14} className="text-[#2563EB]" />,
        },
        {
          id: 'users',
          label: 'User Directory',
          category: 'Workspace',
          subtitle: 'Search students, mentors & account access',
          tabId: 'users',
          href: '/admin/users',
          icon: <Users size={14} className="text-[#2563EB]" />,
        },
        {
          id: 'mentors',
          label: 'Mentor Approvals',
          category: 'Workspace',
          subtitle: 'Review pending applications & verified faculty',
          tabId: 'mentors',
          href: '/admin/mentors',
          icon: <ShieldCheck size={14} className="text-[#2563EB]" />,
        },
        {
          id: 'sessions',
          label: 'Sessions & Revenue',
          category: 'Workspace',
          subtitle: 'Live bookings, meeting links & platform earnings',
          tabId: 'sessions',
          href: '/admin/sessions',
          icon: <Calendar size={14} className="text-[#2563EB]" />,
        },
        {
          id: 'resources',
          label: 'Resource Library',
          category: 'Workspace',
          subtitle: 'VTU notes approvals, uploads & question papers',
          tabId: 'resources',
          href: '/admin/resources',
          icon: <FileText size={14} className="text-[#2563EB]" />,
        },
        {
          id: 'announcements',
          label: 'Announcements',
          category: 'Workspace',
          subtitle: 'Broadcast circulars to students & mentors',
          tabId: 'announcements',
          href: '/admin/announcements',
          icon: <Megaphone size={14} className="text-[#2563EB]" />,
        },
        {
          id: 'analytics',
          label: 'Analytics & Reports',
          category: 'Workspace',
          subtitle: 'Growth trends, top mentors & exportable CSV',
          tabId: 'analytics',
          href: '/admin/analytics',
          icon: <BarChart3 size={14} className="text-[#F97316]" />,
        },
        {
          id: 'settings',
          label: 'Platform Settings',
          category: 'Workspace',
          subtitle: 'Maintenance windows, portal toggles & security',
          tabId: 'settings',
          href: '/admin/settings',
          icon: <SettingsIcon size={14} className="text-[#2563EB]" />,
        },
        {
          id: 'profile',
          label: 'Admin Profile',
          category: 'Workspace',
          subtitle: 'Account identity & notification summary',
          tabId: 'profile',
          href: '/admin/profile',
          icon: <UserCircle size={14} className="text-[#2563EB]" />,
        },
      ]
    }
    if (isMentor) {
      return [
        {
          id: 'dashboard',
          label: 'Mentor Dashboard',
          category: 'Workspace',
          subtitle: 'Earnings, active mentees & session schedule',
          href: '/mentor/dashboard',
          icon: <Home size={14} className="text-[#2563EB]" />,
        },
        {
          id: 'students',
          label: 'Students',
          category: 'Workspace',
          subtitle: 'Assigned mentees & session history',
          href: '/mentor/students',
          icon: <Users size={14} className="text-[#2563EB]" />,
        },
        {
          id: 'sessions',
          label: 'Sessions',
          category: 'Workspace',
          subtitle: 'Upcoming 1:1 bookings & meeting links',
          href: '/mentor/sessions',
          icon: <Calendar size={14} className="text-[#2563EB]" />,
        },
        {
          id: 'earnings',
          label: 'Earnings',
          category: 'Workspace',
          subtitle: 'Payout ledger & completed session revenue',
          href: '/mentor/earnings',
          icon: <BarChart3 size={14} className="text-[#2563EB]" />,
        },
        {
          id: 'resources',
          label: 'Resources',
          category: 'Workspace',
          subtitle: 'Upload VTU syllabus notes & study materials',
          href: '/mentor/resources',
          icon: <BookOpen size={14} className="text-[#2563EB]" />,
        },
        {
          id: 'performance',
          label: 'Performance',
          category: 'Workspace',
          subtitle: 'Mentoring impact metrics & feedback ratings',
          href: '/mentor/performance',
          icon: <BarChart3 size={14} className="text-[#F97316]" />,
        },
        {
          id: 'messages',
          label: 'Messages',
          category: 'Workspace',
          subtitle: 'Direct student chats & replies',
          href: '/mentor/messages',
          icon: <MessageCircle size={14} className="text-[#2563EB]" />,
        },
        {
          id: 'profile',
          label: 'Mentor Profile',
          category: 'Workspace',
          subtitle: 'Expertise tags, hourly rate & bio',
          href: '/mentor/profile',
          icon: <UserCircle size={14} className="text-[#2563EB]" />,
        },
        {
          id: 'settings',
          label: 'Settings',
          category: 'Workspace',
          subtitle: 'Notification & availability preferences',
          href: '/mentor/settings',
          icon: <SettingsIcon size={14} className="text-[#2563EB]" />,
        },
      ]
    }
    const baseRoutes: QuickJumpItem[] = [
      {
        id: 'home',
        label: 'Dashboard',
        category: 'Workspace',
        subtitle: 'Academic home & overview',
        tabId: 'home',
        href: '/student',
        icon: <Home size={14} className="text-[#2563EB]" />,
      },
      {
        id: 'ai-assistant',
        label: 'AI Assistant',
        category: 'Workspace',
        subtitle: 'Tutor, PDF Q&A, quizzes & study notes',
        tabId: 'ai-assistant',
        href: '/student/ai-assistant',
        icon: <Sparkles size={14} className="text-[#2563EB]" />,
      },
      {
        id: 'resource-hub',
        label: 'Resource Hub',
        category: 'Workspace',
        subtitle: `VTU Semester ${semesterNum} notes & question papers`,
        tabId: 'resource-hub',
        href: '/student/resources',
        icon: <BookOpen size={14} className="text-[#2563EB]" />,
      },
      {
        id: 'mentors',
        label: 'Mentors',
        category: 'Workspace',
        subtitle: 'Browse profiles, direct message & book 1:1 slots',
        tabId: 'mentors',
        href: '/student/mentors',
        icon: <Users size={14} className="text-[#2563EB]" />,
      },
      {
        id: 'leaderboard',
        label: 'Leaderboard',
        category: 'Workspace',
        subtitle: 'Global & branch scholar standings',
        href: '/student/leaderboard',
        icon: <Trophy size={14} className="text-[#F97316]" />,
      },
      {
        id: 'community',
        label: 'Community',
        category: 'Workspace',
        subtitle: 'Campus feed, study circles & college rankings',
        tabId: 'community',
        href: '/student/community',
        icon: <Users size={14} className="text-[#2563EB]" />,
      },
      {
        id: 'customization',
        label: 'Profile Customization',
        category: 'Workspace',
        subtitle: 'Avatar frames, scholar titles & profile photo',
        href: '/student/profile/customization',
        icon: <Sparkles size={14} className="text-[#2563EB]" />,
      },
      {
        id: 'level-path',
        label: 'Rewards & XP Path',
        category: 'Workspace',
        subtitle: 'Unlocked titles, milestones & progress',
        tabId: 'level-path',
        href: '/student/rewards',
        icon: <Award size={14} className="text-[#2563EB]" />,
      },
      {
        id: 'messages',
        label: 'Messages',
        category: 'Workspace',
        subtitle: 'Direct mentor inbox',
        href: '/student/messages',
        icon: <MessageCircle size={14} className="text-[#2563EB]" />,
      },
    ]

    const subjects = getSubjectsForSemester(semesterNum).map<QuickJumpItem>((subj) => ({
      id: `subj_${subj}`,
      label: subj,
      category: 'Subject',
      subtitle: `VTU Semester ${semesterNum} · Open in Resource Hub`,
      tabId: 'resource-hub',
      href: '/student/resources',
      icon: <BookOpen size={14} className="text-[#858585]" />,
    }))

    return [...baseRoutes, ...subjects]
  }, [semesterNum, isAdmin, isMentor])

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return quickItems.slice(0, 7)
    return quickItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q)
      )
      .slice(0, 8)
  }, [quickItems, query])

  useEffect(() => {
    setActiveIdx(0)
  }, [query])

  // Global Cmd/Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Close popovers on outside click
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchOpen(false)
      }
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [])

  const navigateItem = (item: QuickJumpItem) => {
    setSearchOpen(false)
    setQuery('')
    if (onNavigateTab && item.tabId) {
      onNavigateTab(item.tabId)
    } else {
      router.push(item.href)
    }
  }

  const handleProfileNav = () => {
    setMenuOpen(false)
    if (onNavigateTab) {
      onNavigateTab('profile')
    } else if (isAdmin) {
      router.push('/admin/profile')
    } else if (role === 'STUDENT') {
      router.push('/student/profile')
    } else {
      router.push('/mentor/profile')
    }
  }

  const handleSettingsNav = () => {
    setMenuOpen(false)
    if (onNavigateTab) {
      onNavigateTab('settings')
    } else if (isAdmin) {
      router.push('/admin/settings')
    } else if (role === 'STUDENT') {
      router.push('/student/settings')
    } else {
      router.push('/mentor/settings')
    }
  }

  const handleRewardNav = () => {
    setMenuOpen(false)
    if (onNavigateTab) {
      onNavigateTab('level-path')
    } else {
      router.push('/student/rewards')
    }
  }

  return (
    <header className="px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3 border-b border-[#ECEDEF]/80 dark:border-white/10 bg-white/95 dark:bg-[#16181D]/95 backdrop-blur-xs z-30">
      {/* Left: Interactive Quick-Jump Command Search */}
      <div ref={searchContainerRef} className="relative flex-1 min-w-0 max-w-[420px]">
        <div
          className={`flex items-center gap-2 sm:gap-2.5 h-9 sm:h-10 px-3 sm:px-3.5 rounded-xl border transition-all duration-150 ${
            searchOpen
              ? 'bg-white dark:bg-[#1F2229] border-[#2563EB]/45 shadow-[0_2px_12px_rgba(37,99,235,0.08)]'
              : 'bg-[#F5F5F6] dark:bg-[#1F2229] border-transparent hover:border-[#ECEDEF] dark:hover:border-white/10'
          }`}
        >
          <Search size={15} className={searchOpen ? 'text-[#2563EB]' : 'text-[#858585]'} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value)
              setSearchOpen(true)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActiveIdx((prev) =>
                  filteredItems.length > 0 ? (prev + 1) % filteredItems.length : 0
                )
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActiveIdx((prev) =>
                  filteredItems.length > 0
                    ? (prev - 1 + filteredItems.length) % filteredItems.length
                    : 0
                )
              } else if (e.key === 'Enter' && filteredItems[activeIdx]) {
                e.preventDefault()
                navigateItem(filteredItems[activeIdx])
              } else if (e.key === 'Escape') {
                setSearchOpen(false)
                inputRef.current?.blur()
              }
            }}
            placeholder={
              isAdmin
                ? 'Search admin tools, users...'
                : isMentor
                  ? 'Search mentor tools, sessions...'
                  : 'Search subjects, mentors...'
            }
            className="w-full min-w-0 bg-transparent text-[13px] font-medium text-[#151515] dark:text-white placeholder:text-[#858585] placeholder:font-normal outline-none"
          />

          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="text-[#858585] hover:text-[#151515] dark:hover:text-white cursor-pointer"
            >
              <X size={14} />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-[10px] font-mono font-medium text-[#858585] shrink-0">
              Ctrl K
            </kbd>
          )}
        </div>

        {/* Animated Quick-Jump Popover */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.99 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="fixed inset-x-3 top-[62px] sm:inset-x-auto sm:absolute sm:left-0 sm:right-0 sm:top-full sm:mt-2 bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl shadow-xl overflow-hidden z-50"
            >
              <div className="px-3 py-2 border-b border-[#ECEDEF] dark:border-white/10 flex items-center justify-between text-[11px] font-semibold text-[#858585]">
                <span>{query ? 'Matching Results' : 'Quick Navigation'}</span>
                <span>Enter to open</span>
              </div>
              <div className="max-h-72 overflow-y-auto p-1.5 space-y-0.5">
                {filteredItems.length === 0 ? (
                  <p className="px-3 py-5 text-center text-xs text-[#858585]">
                    No matching pages or semester subjects found.
                  </p>
                ) : (
                  filteredItems.map((item, idx) => {
                    const selected = idx === activeIdx
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => navigateItem(item)}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#EFF6FF] dark:bg-[#2563EB]/15'
                            : 'hover:bg-[#F5F5F6] dark:hover:bg-[#1F2229]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-[#F5F5F6] dark:bg-[#1F2229] flex items-center justify-center shrink-0">
                            {item.icon}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-[#151515] dark:text-white truncate">
                              {item.label}
                            </p>
                            <p className="text-[11px] text-[#858585] truncate">{item.subtitle}</p>
                          </div>
                        </div>
                        {selected && (
                          <CornerDownLeft size={13} className="text-[#2563EB] shrink-0" />
                        )}
                      </button>
                    )
                  })
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right: Standing/Console Pill + Notification Bell + User Menu */}
      <div className="flex items-center gap-2 shrink-0">
        {user && (
          isAdmin ? (
            <button
              type="button"
              onClick={() =>
                onNavigateTab ? onNavigateTab('analytics') : router.push('/admin/analytics')
              }
              className="hidden md:inline-flex items-center gap-2 h-9 px-3 rounded-xl bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF]/80 dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white transition-colors cursor-pointer"
            >
              <ShieldCheck size={13} className="text-[#2563EB]" />
              <span>Admin Console</span>
            </button>
          ) : isMentor ? (
            <button
              type="button"
              onClick={() =>
                onNavigateTab ? onNavigateTab('earnings') : router.push('/mentor/earnings')
              }
              className="hidden md:inline-flex items-center gap-2 h-9 px-3 rounded-xl bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF]/80 dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white transition-colors cursor-pointer"
            >
              <ShieldCheck size={13} className="text-[#2563EB]" />
              <span>Mentor Workspace</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => router.push('/student/leaderboard')}
              className="hidden md:inline-flex items-center gap-2 h-9 px-3 rounded-xl bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF]/80 dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white transition-colors cursor-pointer tabular-nums"
            >
              <Trophy size={13} className="text-[#F97316]" />
              <span>Lvl {user.level || 1}</span>
              <span className="text-[#858585]">·</span>
              <span className="text-[#2563EB]">{(user.xp || 0).toLocaleString()} XP</span>
            </button>
          )
        )}

        {showBell && (
          <div className="w-9 h-9 rounded-xl bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF]/80 dark:border-white/10 flex items-center justify-center transition-colors">
            <NotificationBell />
          </div>
        )}

        {user && (
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 h-9 pl-1.5 pr-2.5 rounded-xl bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF]/80 dark:border-white/10 transition-colors cursor-pointer"
            >
              <MentorAvatar
                name={user.name || 'Student'}
                avatar={user.avatarUrl}
                frameKey={user.equippedFrame}
                sizeClass="w-6 h-6 rounded-lg"
                textClass="text-[10px]"
                compact
              />
              <span className="hidden sm:inline text-[13px] font-semibold text-[#151515] dark:text-white tracking-tight">
                {user.name}
              </span>
              <ChevronDown
                size={13}
                className={`text-[#858585] transition-transform duration-150 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.14, ease: 'easeOut' }}
                  className="absolute right-0 top-full mt-2 w-52 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl shadow-xl py-1.5 z-50"
                >
                  <div className="px-3.5 py-2 border-b border-[#ECEDEF] dark:border-white/10">
                    <p className="text-xs font-bold text-[#151515] dark:text-white truncate">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-[#858585] truncate">
                      {isAdmin || isMentor
                        ? user.email
                        : `${user.branch || 'VTU'} · Sem ${semesterNum}`}
                    </p>
                  </div>

                  <div className="p-1">
                    <button
                      type="button"
                      onClick={handleProfileNav}
                      className="w-full px-2.5 py-2 rounded-xl text-left hover:bg-[#F5F5F6] dark:hover:bg-[#1F2229] transition-colors flex items-center gap-2.5 text-xs font-medium text-[#151515] dark:text-white cursor-pointer"
                    >
                      <UserCircle size={14} className="text-[#858585]" />
                      <span>My Profile</span>
                    </button>
                    {!isAdmin && !isMentor && (
                      <button
                        type="button"
                        onClick={handleRewardNav}
                        className="w-full px-2.5 py-2 rounded-xl text-left hover:bg-[#F5F5F6] dark:hover:bg-[#1F2229] transition-colors flex items-center gap-2.5 text-xs font-medium text-[#151515] dark:text-white cursor-pointer"
                      >
                        <Award size={14} className="text-[#858585]" />
                        <span>Rewards &amp; XP Path</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleSettingsNav}
                      className="w-full px-2.5 py-2 rounded-xl text-left hover:bg-[#F5F5F6] dark:hover:bg-[#1F2229] transition-colors flex items-center gap-2.5 text-xs font-medium text-[#151515] dark:text-white cursor-pointer"
                    >
                      <SettingsIcon size={14} className="text-[#858585]" />
                      <span>Settings</span>
                    </button>
                  </div>

                  <div className="my-0.5 border-t border-[#ECEDEF] dark:border-white/10" />
                  <div className="p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false)
                        logout()
                      }}
                      className="w-full px-2.5 py-2 rounded-xl text-left hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors flex items-center gap-2.5 text-red-600 text-xs font-medium cursor-pointer"
                    >
                      <LogOut size={14} />
                      <span>Sign out</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </header>
  )
}
