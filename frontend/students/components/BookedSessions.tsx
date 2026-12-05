'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Clock, MessageCircle, User, Video, XCircle } from 'lucide-react'
import { format } from 'date-fns'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { useToast } from '@/frontend/hooks/use-toast'

interface BookedSessionItem {
  id: string
  mentor: string
  mentorUserId: string
  subject: string
  date: string
  time: string
  duration?: number
  status: string
  platform?: string
}

interface BookedSessionsProps {
  refreshTrigger?: number
  onMessageMentor?: (mentorUserId: string) => void
}

export function BookedSessions({ refreshTrigger = 0, onMessageMentor }: BookedSessionsProps) {
  const { token } = useAuth()
  const { toast } = useToast()
  const router = useRouter()
  const [sessions, setSessions] = useState<BookedSessionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  const fetchSessions = useCallback(async () => {
    try {
      const headers: Record<string, string> = {}
      if (token) headers.Authorization = `Bearer ${token}`
      const response = await fetch('/api/sessions', {
        headers,
        credentials: 'include',
      })
      if (response.ok) {
        const data = await response.json()
        setSessions(Array.isArray(data.sessions) ? data.sessions : [])
      }
    } catch (error) {
      console.error('Error fetching sessions:', error)
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    fetchSessions()
  }, [fetchSessions, refreshTrigger])

  const handleCancel = async (sessionId: string) => {
    setCancellingId(sessionId)
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (token) headers.Authorization = `Bearer ${token}`

      const res = await fetch('/api/sessions/cancel', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ sessionId }),
      })

      if (res.ok) {
        setSessions((prev) =>
          prev.map((s) => (s.id === sessionId ? { ...s, status: 'cancelled' } : s))
        )
        toast({ title: 'Session Cancelled', description: 'Your booking has been cancelled.' })
      } else {
        const data = await res.json().catch(() => ({}))
        toast({
          title: 'Could not cancel',
          description: data.error || 'Please try again.',
          variant: 'destructive',
        })
      }
    } catch {
      toast({ title: 'Error', description: 'Network error while cancelling.', variant: 'destructive' })
    } finally {
      setCancellingId(null)
    }
  }

  const handleOpenChat = async (mentorUserId: string) => {
    if (onMessageMentor) {
      onMessageMentor(mentorUserId)
      return
    }
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (token) headers.Authorization = `Bearer ${token}`
      await fetch('/api/messages/init', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ targetUserId: mentorUserId }),
      })
      localStorage.setItem('initialChatUserId', mentorUserId)
      router.push('/student/messages')
    } catch (e) {
      console.error(e)
    }
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((n) => (
          <div
            key={n}
            className="h-24 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] animate-pulse"
          />
        ))}
      </div>
    )
  }

  if (sessions.length === 0) {
    return (
      <div className="text-center py-14 bg-white dark:bg-[#16181D] border border-dashed border-[#ECEDEF] dark:border-white/10 rounded-2xl">
        <div className="w-12 h-12 bg-[#F5F5F6] dark:bg-[#1F2229] rounded-2xl flex items-center justify-center mx-auto mb-3 text-[#858585]">
          <Calendar size={20} />
        </div>
        <p className="text-sm font-bold text-[#151515] dark:text-white">No upcoming sessions</p>
        <p className="text-xs text-[#858585] mt-1">
          Pick a mentor and reserve a 1:1 slot to see your schedule here.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {sessions.map((session, idx) => {
        const statusColor =
          session.status === 'confirmed'
            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300'
            : session.status === 'pending'
            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300'
            : 'bg-[#F5F5F6] text-[#858585] dark:bg-[#1F2229]'

        const canCancel = session.status === 'pending' || session.status === 'confirmed'

        return (
          <motion.div
            key={session.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-4 sm:p-5 hover:border-[#2563EB]/30 transition-colors"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex flex-col items-center justify-center px-4 py-3 bg-[#EFF6FF] dark:bg-[#2563EB]/15 rounded-2xl min-w-[68px] text-center shrink-0">
                <span className="text-[10px] text-[#2563EB] uppercase font-bold tracking-wider">
                  {format(new Date(session.date), 'MMM')}
                </span>
                <span className="text-xl font-extrabold text-[#151515] dark:text-white leading-tight">
                  {format(new Date(session.date), 'dd')}
                </span>
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-bold text-[#151515] dark:text-white truncate">
                    {session.subject}
                  </h4>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${statusColor}`}>
                    {session.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs text-[#858585]">
                  <span className="inline-flex items-center gap-1.5">
                    <User size={12} />
                    {session.mentor}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={12} />
                    {format(new Date(session.time), 'hh:mm a')}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {session.status === 'confirmed' && session.platform && session.platform !== 'TBD' && (
                  <button
                    type="button"
                    onClick={() => window.open(session.platform, '_blank', 'noopener,noreferrer')}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Video size={13} />
                    <span>Join Call</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleOpenChat(session.mentorUserId)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] text-[#151515] dark:text-white border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <MessageCircle size={13} />
                  <span>Message</span>
                </button>

                {canCancel && (
                  <button
                    type="button"
                    disabled={cancellingId === session.id}
                    onClick={() => handleCancel(session.id)}
                    aria-label="Cancel session"
                    className="inline-flex items-center gap-1 h-9 px-3 rounded-xl text-xs font-semibold text-[#858585] hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <XCircle size={14} />
                    <span>Cancel</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
