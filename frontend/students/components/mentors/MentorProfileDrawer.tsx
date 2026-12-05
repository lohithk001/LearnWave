'use client'

import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Star,
  Calendar,
  MessageCircle,
  BadgeCheck,
  Clock,
  GraduationCap,
  Send,
  ExternalLink,
  ArrowUpRight,
  Sparkles,
  FileText,
  AlertCircle,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { MentorAvatar } from './MentorAvatar'
import { DirectMessage, MentorItem, MentorSessionTrack } from './types'

interface MentorProfileDrawerProps {
  mentor: MentorItem | null
  initialTab?: 'profile' | 'chat'
  currentUserId?: string
  token?: string | null
  onClose: () => void
  onBookSession: (mentor: MentorItem, track?: MentorSessionTrack) => void
}

const CHAT_STARTERS = [
  'Hi! Could you guide me on VTU exam prep & key concepts?',
  'I would love to book a 1:1 code/project review session with you.',
  'What timings work best for a quick mentoring session this week?',
]

export function MentorProfileDrawer({
  mentor,
  initialTab = 'profile',
  currentUserId,
  token,
  onClose,
  onBookSession,
}: MentorProfileDrawerProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'profile' | 'chat'>(initialTab)
  const [roomId, setRoomId] = useState<string | null>(null)
  const [messages, setMessages] = useState<DirectMessage[]>([])
  const [draft, setDraft] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [chatError, setChatError] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  // Reset state whenever mentor changes or drawer opens cleanly
  useEffect(() => {
    if (!mentor) return
    setActiveTab(initialTab)
    setRoomId(null)
    setMessages([])
    setDraft('')
    setChatError('')
  }, [mentor, initialTab])

  // Escape key closes drawer
  useEffect(() => {
    if (!mentor) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mentor, onClose])

  // Initialize chat room & fetch thread when Direct Chat tab is opened
  useEffect(() => {
    if (!mentor || activeTab !== 'chat') return
    let cancelled = false

    const buildHeaders = (): Record<string, string> => {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (token) headers.Authorization = `Bearer ${token}`
      return headers
    }

    const loadChat = async (showSpinner: boolean) => {
      if (showSpinner) setChatLoading(true)
      setChatError('')
      try {
        let targetRoomId = roomId
        if (!targetRoomId) {
          const initRes = await fetch('/api/messages/init', {
            method: 'POST',
            headers: buildHeaders(),
            credentials: 'include',
            body: JSON.stringify({ targetUserId: mentor.id }),
          })
          const initData = await initRes.json().catch(() => ({}))
          if (!initRes.ok || !initData?.roomId) {
            throw new Error(initData?.error || 'Could not start conversation with this mentor.')
          }
          targetRoomId = initData.roomId
          if (!cancelled) setRoomId(targetRoomId)
        }

        const msgRes = await fetch(`/api/messages/rooms/${targetRoomId}`, {
          headers: buildHeaders(),
          credentials: 'include',
        })
        const msgData = await msgRes.json().catch(() => ({}))
        if (!msgRes.ok) {
          throw new Error(msgData?.error || 'Could not load conversation messages.')
        }
        if (!cancelled && Array.isArray(msgData.messages)) {
          setMessages(msgData.messages)
        }
      } catch (err) {
        if (!cancelled) {
          setChatError(err instanceof Error ? err.message : 'Unable to connect to messaging.')
        }
      } finally {
        if (!cancelled && showSpinner) setChatLoading(false)
      }
    }

    loadChat(true)
    const interval = setInterval(() => loadChat(false), 5000)

    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [mentor, activeTab, token, roomId])

  useEffect(() => {
    if (activeTab === 'chat' && messages.length > 0) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages.length, activeTab])

  const sendMessage = async (content: string) => {
    const trimmed = content.trim()
    if (!trimmed || !mentor || sending) return

    setSending(true)
    setChatError('')
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (token) headers.Authorization = `Bearer ${token}`

      let activeRoom = roomId
      if (!activeRoom) {
        const initRes = await fetch('/api/messages/init', {
          method: 'POST',
          headers,
          credentials: 'include',
          body: JSON.stringify({ targetUserId: mentor.id }),
        })
        const initData = await initRes.json().catch(() => ({}))
        if (!initRes.ok || !initData?.roomId) {
          throw new Error(initData?.error || 'Unable to start chat.')
        }
        activeRoom = initData.roomId
        setRoomId(activeRoom)
      }

      const res = await fetch('/api/messages/send', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ roomId: activeRoom, content: trimmed }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.message) {
        throw new Error(data?.error || 'Failed to send message.')
      }

      setMessages((prev) => [...prev, data.message])
      setDraft('')
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Message failed to send.')
    } finally {
      setSending(false)
    }
  }

  const handleOpenFullInbox = () => {
    if (mentor) {
      try {
        localStorage.setItem('initialChatUserId', mentor.id)
      } catch {
        // Ignore storage restriction
      }
    }
    onClose()
    router.push('/student/messages')
  }

  return (
    <AnimatePresence>
      {mentor && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Smooth Blurred Backdrop */}
          <motion.div
            key="mentor-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={onClose}
            className="fixed inset-0 bg-black/35 backdrop-blur-[3px]"
          />

          {/* Spring Slide-Over Panel */}
          <motion.aside
            key={`mentor-drawer-${mentor.id}`}
            role="dialog"
            aria-modal="true"
            aria-label={`${mentor.name} profile`}
            initial={{ x: '100%', opacity: 0.96 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 36, mass: 0.85 }}
            className="relative z-10 w-full sm:max-w-[520px] h-full bg-white dark:bg-[#16181D] border-l border-[#ECEDEF] dark:border-white/10 shadow-2xl flex flex-col overflow-hidden sm:rounded-l-[24px]"
          >
            {/* Top Drawer Header */}
            <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-[#ECEDEF] dark:border-white/10 space-y-4 bg-[#FAFAFB] dark:bg-[#121419]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <MentorAvatar
                    name={mentor.name}
                    avatar={mentor.avatar}
                    frameKey={mentor.equippedFrame}
                    sizeClass="w-14 h-14 rounded-2xl"
                    textClass="text-lg"
                    showStatus
                    isOnline={mentor.isOnline}
                  />

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-base font-bold text-[#151515] dark:text-white truncate">
                        {mentor.name}
                      </h2>
                      <BadgeCheck size={16} className="text-[#2563EB] shrink-0" />
                    </div>
                    <p className="text-xs text-[#858585] truncate">{mentor.title}</p>
                    {(mentor.college || mentor.branch) && (
                      <p className="text-[11px] text-[#858585] flex items-center gap-1 mt-0.5 truncate">
                        <GraduationCap size={12} className="shrink-0" />
                        <span className="truncate">
                          {[mentor.branch, mentor.college || mentor.university].filter(Boolean).join(' · ')}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close mentor profile"
                  className="w-8 h-8 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] text-[#151515] dark:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Sliding Tab Switcher (Profile | Direct Chat) */}
              <div className="flex items-center justify-between gap-2">
                <div className="relative inline-flex p-1 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10">
                  {([
                    { id: 'profile', label: 'Profile & Tracks' },
                    { id: 'chat', label: 'Direct Message' },
                  ] as const).map((tab) => {
                    const active = activeTab === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`relative z-10 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          active ? 'text-[#151515] dark:text-white' : 'text-[#858585] hover:text-[#151515]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="mentor-drawer-tab-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-white dark:bg-[#16181D] shadow-xs -z-10"
                          />
                        )}
                        {tab.label}
                      </button>
                    )
                  })}
                </div>

                {activeTab === 'chat' && (
                  <button
                    type="button"
                    onClick={handleOpenFullInbox}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    <span>Full Inbox</span>
                    <ArrowUpRight size={12} />
                  </button>
                )}
              </div>
            </div>

            {/* Smooth Animated Content Body */}
            <AnimatePresence mode="wait">
              {activeTab === 'profile' ? (
                <motion.div
                  key="profile-content"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6"
                >
                  {/* 4 Key Stats */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] p-3 border border-[#ECEDEF] dark:border-white/10">
                      <div className="text-[11px] font-medium text-[#858585]">Rating</div>
                      <div className="mt-1 flex items-center gap-1 text-sm font-bold text-[#151515] dark:text-white">
                        <Star size={13} className="fill-amber-400 text-amber-400" />
                        <span>{mentor.rating > 0 ? mentor.rating.toFixed(1) : 'New'}</span>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] p-3 border border-[#ECEDEF] dark:border-white/10">
                      <div className="text-[11px] font-medium text-[#858585]">Sessions</div>
                      <div className="mt-1 text-sm font-bold text-[#151515] dark:text-white">
                        {mentor.completedSessions}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] p-3 border border-[#ECEDEF] dark:border-white/10">
                      <div className="text-[11px] font-medium text-[#858585]">Session Rate</div>
                      <div className="mt-1 text-sm font-bold text-[#151515] dark:text-white">
                        {mentor.hourlyRate > 0 ? `₹${mentor.hourlyRate}/hr` : 'Free'}
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] p-3 border border-[#ECEDEF] dark:border-white/10">
                      <div className="text-[11px] font-medium text-[#858585]">Status</div>
                      <div
                        className={`mt-1 text-xs font-bold ${
                          mentor.isOnline ? 'text-emerald-600' : 'text-[#858585]'
                        }`}
                      >
                        {mentor.isOnline ? 'Available' : 'Scheduled'}
                      </div>
                    </div>
                  </div>

                  {/* Bio & Credentials */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#858585]">
                      About Mentor
                    </h3>
                    <p className="text-sm leading-relaxed text-[#151515]/85 dark:text-slate-200">
                      {mentor.bio}
                    </p>
                    {mentor.resumeUrl && (
                      <a
                        href={
                          mentor.resumeUrl.startsWith('/uploads/')
                            ? `/api${mentor.resumeUrl}`
                            : mentor.resumeUrl
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 mt-1 text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        <FileText size={13} />
                        <span>View Mentor Resume / Credentials</span>
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </div>

                  {/* Expertise Tags */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#858585]">
                      Areas of Expertise
                    </h3>
                    {mentor.expertise.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {mentor.expertise.map((skill) => (
                          <span
                            key={skill}
                            className="px-3 py-1 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-medium text-[#151515] dark:text-slate-200"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#858585]">VTU Academic Mentoring</p>
                    )}
                  </div>

                  {/* Active Session Offerings */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#858585]">
                      Available Session Tracks
                    </h3>
                    {mentor.sessions.length > 0 ? (
                      <div className="space-y-2.5">
                        {mentor.sessions.map((track) => (
                          <div
                            key={track.id}
                            className="rounded-2xl border border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#1F2229]/60 p-4 flex items-start justify-between gap-3 hover:border-[#2563EB]/40 transition-colors"
                          >
                            <div className="min-w-0 space-y-1">
                              <div className="text-sm font-bold text-[#151515] dark:text-white">
                                {track.title}
                              </div>
                              <p className="text-xs text-[#858585] line-clamp-2">
                                {track.description}
                              </p>
                              <div className="flex items-center gap-3 text-[11px] font-medium text-[#858585] pt-1">
                                <span className="inline-flex items-center gap-1">
                                  <Clock size={12} />
                                  {track.durationMinutes} min
                                </span>
                                <span>{track.price > 0 ? `₹${track.price}` : 'Free'}</span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onBookSession(mentor, track)}
                              className="shrink-0 px-3 py-1.5 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              Select
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#1F2229]/60 p-4 flex items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-bold text-[#151515] dark:text-white">
                            1:1 Mentorship Session
                          </div>
                          <p className="text-xs text-[#858585] mt-0.5">
                            60-minute guided discussion on subjects, projects, or placements.
                          </p>
                        </div>
                        <span className="text-xs font-bold text-[#151515] dark:text-white shrink-0">
                          {mentor.hourlyRate > 0 ? `₹${mentor.hourlyRate}` : 'Free'}
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="chat-content"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="flex-1 flex flex-col min-h-0 overflow-hidden"
                >
                  {/* Chat Transcript */}
                  <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    {chatLoading ? (
                      <div className="space-y-3 animate-pulse pt-4">
                        <div className="h-10 w-2/3 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
                        <div className="h-10 w-1/2 ml-auto rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
                        <div className="h-10 w-3/4 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="py-6 space-y-4 text-center">
                        <div className="w-11 h-11 rounded-2xl bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] flex items-center justify-center mx-auto">
                          <Sparkles size={18} />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-[#151515] dark:text-white">
                            Start a conversation with {mentor.name}
                          </h4>
                          <p className="text-xs text-[#858585] max-w-xs mx-auto">
                            Send a quick message about your syllabus goals or preferred session slot.
                          </p>
                        </div>
                        <div className="space-y-2 text-left max-w-sm mx-auto pt-2">
                          {CHAT_STARTERS.map((starter) => (
                            <button
                              key={starter}
                              type="button"
                              onClick={() => sendMessage(starter)}
                              className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[#F5F5F6] hover:bg-[#EFF6FF] dark:bg-[#1F2229] dark:hover:bg-[#2563EB]/15 border border-[#ECEDEF] dark:border-white/10 text-xs text-[#151515] dark:text-white transition-colors cursor-pointer"
                            >
                              {starter}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {messages.map((msg) => {
                          const mine = msg.sender.id === currentUserId
                          return (
                            <motion.div
                              key={msg.id}
                              initial={{ opacity: 0, y: 6, scale: 0.98 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              transition={{ duration: 0.16, ease: 'easeOut' }}
                              className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                            >
                              <div
                                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm ${
                                  mine
                                    ? 'bg-[#151515] dark:bg-[#2563EB] text-white rounded-tr-sm'
                                    : 'bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-[#151515] dark:text-white rounded-tl-sm'
                                }`}
                              >
                                <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                <div
                                  className={`text-[10px] mt-1 ${
                                    mine ? 'text-white/70 text-right' : 'text-[#858585]'
                                  }`}
                                >
                                  {new Date(msg.timestamp).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </div>
                              </div>
                            </motion.div>
                          )
                        })}
                        <div ref={endRef} />
                      </div>
                    )}
                  </div>

                  {chatError && (
                    <div className="mx-4 mb-2 px-3 py-2 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                      <AlertCircle size={13} className="shrink-0" />
                      <span>{chatError}</span>
                    </div>
                  )}

                  {/* Chat Composer */}
                  <div className="p-3.5 border-t border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419]">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        sendMessage(draft)
                      }}
                      className="flex items-center gap-2 rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 focus-within:border-[#2563EB] px-3 py-1.5 transition-colors"
                    >
                      <input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder={`Message ${mentor.name.split(' ')[0]}...`}
                        disabled={sending || chatLoading}
                        className="flex-1 bg-transparent py-1.5 text-sm text-[#151515] dark:text-white placeholder-[#858585] outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!draft.trim() || sending || chatLoading}
                        aria-label="Send message"
                        className="w-8 h-8 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer shrink-0"
                      >
                        <Send size={14} />
                      </button>
                    </form>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Footer CTA Strip when viewing Profile */}
            {activeTab === 'profile' && (
              <div className="p-4 sm:px-6 border-t border-[#ECEDEF] dark:border-white/10 bg-white dark:bg-[#16181D] flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('chat')}
                  className="flex-1 h-10 rounded-xl bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] dark:hover:bg-white/10 border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MessageCircle size={14} />
                  <span>Message Mentor</span>
                </button>
                <button
                  type="button"
                  onClick={() => onBookSession(mentor)}
                  className="flex-1 h-10 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] dark:hover:bg-[#2563EB] dark:hover:text-white text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Calendar size={14} />
                  <span>Book 1:1 Session</span>
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
