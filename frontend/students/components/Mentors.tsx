'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Star,
  Calendar,
  MessageCircle,
  BadgeCheck,
  GraduationCap,
  Users,
  ArrowUpRight,
  Clock,
} from 'lucide-react'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { WorkspaceHeader } from '@/frontend/components/layout/WorkspacePrimitives'
import { BookSessionModal } from './BookSessionModal'
import { BookedSessions } from './BookedSessions'
import { MentorAvatar } from './mentors/MentorAvatar'
import { MentorProfileDrawer } from './mentors/MentorProfileDrawer'
import { MentorItem, MentorSessionTrack } from './mentors/types'

interface MentorsProps {
  onMessage?: () => void
}

export function Mentors({ onMessage: _onMessage }: MentorsProps) {
  const { user, token } = useAuth()
  const [mentors, setMentors] = useState<MentorItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeView, setActiveView] = useState<'discover' | 'sessions'>('discover')

  const [search, setSearch] = useState('')
  const [selectedTopic, setSelectedTopic] = useState<string>('ALL')
  const [onlyAvailable, setOnlyAvailable] = useState(false)

  // Profile & Direct Chat Drawer state
  const [drawerMentor, setDrawerMentor] = useState<MentorItem | null>(null)
  const [drawerTab, setDrawerTab] = useState<'profile' | 'chat'>('profile')

  // Session Booking Modal state
  const [bookingMentor, setBookingMentor] = useState<MentorItem | null>(null)
  const [bookingTrack, setBookingTrack] = useState<MentorSessionTrack | null>(null)
  const [isBookOpen, setIsBookOpen] = useState(false)
  const [sessionsRefreshKey, setSessionsRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    const fetchMentors = async () => {
      try {
        const res = await fetch('/api/mentors')
        if (!cancelled && res.ok) {
          const data = await res.json()
          setMentors(Array.isArray(data.mentors) ? data.mentors : [])
        }
      } catch (err) {
        console.error('Error fetching mentors:', err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchMentors()
    return () => {
      cancelled = true
    }
  }, [])

  const allTopics = useMemo(() => {
    const counts = new Map<string, number>()
    mentors.forEach((m) => {
      m.expertise.forEach((tag) => {
        counts.set(tag, (counts.get(tag) || 0) + 1)
      })
    })
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag]) => tag)
  }, [mentors])

  const filteredMentors = useMemo(() => {
    const q = search.trim().toLowerCase()
    return mentors.filter((m) => {
      if (onlyAvailable && !m.isOnline) return false
      if (selectedTopic !== 'ALL' && !m.expertise.includes(selectedTopic)) return false
      if (q) {
        const hay = [m.name, m.title, m.bio, m.branch, m.college, ...m.expertise]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [mentors, search, selectedTopic, onlyAvailable])

  const openProfileDrawer = (mentor: MentorItem, tab: 'profile' | 'chat' = 'profile') => {
    setDrawerTab(tab)
    setDrawerMentor(mentor)
  }

  const handleOpenBooking = (mentor: MentorItem, track?: MentorSessionTrack) => {
    setDrawerMentor(null)
    setBookingMentor(mentor)
    setBookingTrack(track || null)
    setIsBookOpen(true)
  }

  const handleMessageByUserId = (mentorUserId: string) => {
    const found = mentors.find((m) => m.id === mentorUserId)
    if (found) {
      openProfileDrawer(found, 'chat')
    }
  }

  return (
    <div className="space-y-6 pb-8">
      <WorkspaceHeader
        title="Mentors"
        description="Inspect verified mentor profiles, message 1:1 directly, or schedule guided sessions"
        actions={
          <div className="relative inline-flex items-center gap-1 p-1 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10">
            {([
              { id: 'discover', label: `Discover (${mentors.length})` },
              { id: 'sessions', label: 'My Sessions' },
            ] as const).map((tab) => {
              const active = activeView === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveView(tab.id)}
                  className={`relative z-10 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    active ? 'text-[#151515] dark:text-white' : 'text-[#858585] hover:text-[#151515]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mentors-workspace-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white dark:bg-[#16181D] shadow-xs -z-10"
                    />
                  )}
                  {tab.label}
                </button>
              )
            })}
          </div>
        }
      />

      <AnimatePresence mode="wait">
        {activeView === 'discover' ? (
          <motion.div
            key="discover-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5"
          >
            {/* Search & Filter Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#858585]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search mentors by name, skill, branch, or college..."
                  className="w-full h-10 pl-10 pr-4 rounded-xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-xs sm:text-sm text-[#151515] dark:text-white placeholder-[#858585] outline-none focus:border-[#2563EB] transition-colors"
                />
              </div>

              <button
                type="button"
                onClick={() => setOnlyAvailable((prev) => !prev)}
                className={`inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl border text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  onlyAvailable
                    ? 'bg-[#EFF6FF] dark:bg-[#2563EB]/15 border-[#2563EB] text-[#2563EB]'
                    : 'bg-white dark:bg-[#16181D] border-[#ECEDEF] dark:border-white/10 text-[#858585] hover:text-[#151515]'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    onlyAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-400'
                  }`}
                />
                <span>Available Today</span>
              </button>
            </div>

            {/* Topic Pills */}
            {allTopics.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setSelectedTopic('ALL')}
                  className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedTopic === 'ALL'
                      ? 'bg-[#151515] dark:bg-white text-white dark:text-[#151515] border-[#151515] dark:border-white'
                      : 'bg-white dark:bg-[#16181D] border-[#ECEDEF] dark:border-white/10 text-[#858585] hover:text-[#151515]'
                  }`}
                >
                  All Topics
                </button>
                {allTopics.map((topic) => {
                  const active = selectedTopic === topic
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setSelectedTopic(topic)}
                      className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#151515] dark:bg-white text-white dark:text-[#151515] border-[#151515] dark:border-white'
                          : 'bg-white dark:bg-[#16181D] border-[#ECEDEF] dark:border-white/10 text-[#858585] hover:text-[#151515]'
                      }`}
                    >
                      {topic}
                    </button>
                  )
                })}
              </div>
            )}

            {/* Cards Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="h-64 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] animate-pulse"
                  />
                ))}
              </div>
            ) : filteredMentors.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-[#16181D] rounded-2xl border border-dashed border-[#ECEDEF] dark:border-white/10 px-6">
                <div className="w-12 h-12 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] text-[#858585] flex items-center justify-center mx-auto mb-3">
                  <Users size={20} />
                </div>
                <h4 className="text-sm font-bold text-[#151515] dark:text-white">
                  No matching mentors found
                </h4>
                <p className="text-xs text-[#858585] max-w-xs mx-auto mt-1">
                  Try clearing your search filter or switching back to all expertise topics.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredMentors.map((mentor, idx) => (
                  <motion.article
                    key={mentor.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -3 }}
                    transition={{
                      duration: 0.24,
                      delay: Math.min(idx * 0.04, 0.25),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    onClick={() => openProfileDrawer(mentor, 'profile')}
                    className="group bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 hover:border-[#2563EB]/45 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] hover:shadow-[0_10px_28px_rgba(15,23,42,0.06)] transition-shadow cursor-pointer"
                  >
                    <div className="space-y-3.5">
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <MentorAvatar
                            name={mentor.name}
                            avatar={mentor.avatar}
                            frameKey={mentor.equippedFrame}
                            sizeClass="w-12 h-12 rounded-2xl"
                            textClass="text-base"
                            showStatus
                            isOnline={mentor.isOnline}
                          />

                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <h4 className="text-sm font-bold text-[#151515] dark:text-white group-hover:text-[#2563EB] transition-colors truncate">
                                {mentor.name}
                              </h4>
                              <BadgeCheck size={14} className="text-[#2563EB] shrink-0" />
                            </div>
                            <p className="text-xs text-[#858585] truncate">{mentor.title}</p>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] text-[11px] font-bold text-[#151515] dark:text-white shrink-0">
                          <Star size={11} className="fill-amber-400 text-amber-400" />
                          {mentor.rating > 0 ? mentor.rating.toFixed(1) : 'New'}
                        </span>
                      </div>

                      {/* Expertise Chips */}
                      <div className="flex flex-wrap gap-1.5">
                        {mentor.expertise.slice(0, 3).map((exp) => (
                          <span
                            key={exp}
                            className="px-2.5 py-0.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] text-[11px] font-medium text-[#151515]/85 dark:text-slate-200"
                          >
                            {exp}
                          </span>
                        ))}
                        {mentor.expertise.length > 3 && (
                          <span className="px-2 py-0.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] text-[11px] font-medium text-[#858585]">
                            +{mentor.expertise.length - 3}
                          </span>
                        )}
                      </div>

                      {/* Bio */}
                      <p className="text-xs text-[#858585] leading-relaxed line-clamp-2">
                        {mentor.bio}
                      </p>
                    </div>

                    {/* Meta & Actions */}
                    <div className="space-y-3 pt-2 border-t border-[#ECEDEF] dark:border-white/10">
                      <div className="flex items-center justify-between text-[11px] text-[#858585]">
                        <span className="inline-flex items-center gap-1 truncate max-w-[60%]">
                          <GraduationCap size={12} className="shrink-0" />
                          <span className="truncate">
                            {mentor.college || mentor.branch || `${mentor.completedSessions} sessions`}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#151515] dark:text-white shrink-0">
                          <Clock size={11} className="text-[#858585]" />
                          {mentor.hourlyRate > 0 ? `₹${mentor.hourlyRate}/hr` : 'Free'}
                        </span>
                      </div>

                      <div
                        className="flex items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => openProfileDrawer(mentor, 'profile')}
                          className="inline-flex items-center justify-center gap-1 h-9 px-3 rounded-xl bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] text-xs font-semibold text-[#151515] dark:text-white transition-colors cursor-pointer"
                        >
                          <span>Profile</span>
                          <ArrowUpRight size={12} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openProfileDrawer(mentor, 'chat')}
                          aria-label={`Message ${mentor.name}`}
                          className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] dark:bg-[#2563EB]/15 text-xs font-semibold text-[#2563EB] transition-colors cursor-pointer"
                        >
                          <MessageCircle size={13} />
                          <span>Message</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenBooking(mentor)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] dark:hover:bg-[#2563EB] dark:hover:text-white text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Calendar size={13} />
                          <span>Book</span>
                        </button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="sessions-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <BookedSessions
              refreshTrigger={sessionsRefreshKey}
              onMessageMentor={handleMessageByUserId}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <MentorProfileDrawer
        mentor={drawerMentor}
        initialTab={drawerTab}
        currentUserId={user?.id}
        token={token}
        onClose={() => setDrawerMentor(null)}
        onBookSession={handleOpenBooking}
      />

      <BookSessionModal
        isOpen={isBookOpen}
        onClose={() => setIsBookOpen(false)}
        onBooked={() => setSessionsRefreshKey((k) => k + 1)}
        selectedTrack={bookingTrack}
        mentor={bookingMentor}
      />
    </div>
  )
}
