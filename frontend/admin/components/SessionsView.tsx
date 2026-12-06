'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  RefreshCw,
  Calendar,
  ExternalLink,
  Video,
  XCircle,
  Check,
  Loader2,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { WorkspaceHeader, AttributeTile } from '@/frontend/components/layout/WorkspacePrimitives'
import { MentorAvatar } from '@/frontend/students/components/mentors/MentorAvatar'
import { buildAdminHeaders } from '@/frontend/admin/lib/admin-fetch'

interface AdminSessionRow {
  id: string
  studentName: string
  studentAvatar?: string | null
  studentFrame?: string | null
  mentorName: string
  mentorAvatar?: string | null
  mentorFrame?: string | null
  topic: string
  scheduledAt: string
  status: string
  meetingLink: string | null
  price: number
}

const STATUS_TABS = ['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'] as const

const STATUS_BADGE: Record<string, string> = {
  PENDING: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  CONFIRMED: 'bg-[#EFF6FF] text-[#2563EB] dark:bg-[#2563EB]/20',
  COMPLETED: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  CANCELLED: 'bg-[#F5F5F6] text-[#71717A] dark:bg-[#1F2229] dark:text-slate-400',
  NO_SHOW: 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300',
}

export function SessionsView() {
  const { user, token } = useAuth()
  const [sessions, setSessions] = useState<AdminSessionRow[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [linkDrafts, setLinkDrafts] = useState<Record<string, string>>({})
  const [savingId, setSavingId] = useState<string | null>(null)
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null)

  const fetchSessions = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/sessions', {
        headers: buildAdminHeaders(token),
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Could not fetch platform sessions.')
      const data = await res.json()
      setSessions(Array.isArray(data.sessions) ? data.sessions : [])
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load sessions')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (user) fetchSessions()
  }, [user, fetchSessions])

  const handleSaveLink = async (sessionId: string) => {
    const meetingLink = (linkDrafts[sessionId] ?? '').trim()
    if (!meetingLink) return
    setSavingId(`link:${sessionId}`)
    try {
      const res = await fetch('/api/admin/sessions', {
        method: 'PATCH',
        headers: buildAdminHeaders(token, true),
        credentials: 'include',
        body: JSON.stringify({ sessionId, meetingLink }),
      })
      if (!res.ok) throw new Error('Could not update meeting link.')
      toast.success('Meeting link updated')
      setLinkDrafts((prev) => {
        const next = { ...prev }
        delete next[sessionId]
        return next
      })
      fetchSessions()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setSavingId(null)
    }
  }

  const handleCancelSession = async (sessionId: string) => {
    setSavingId(`cancel:${sessionId}`)
    try {
      const res = await fetch('/api/admin/sessions', {
        method: 'PATCH',
        headers: buildAdminHeaders(token, true),
        credentials: 'include',
        body: JSON.stringify({ sessionId, status: 'CANCELLED' }),
      })
      if (!res.ok) throw new Error('Could not cancel session.')
      toast.success('Session marked cancelled')
      setConfirmCancelId(null)
      fetchSessions()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Cancellation failed')
    } finally {
      setSavingId(null)
    }
  }

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return sessions.filter((s) => {
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter
      const matchesSearch =
        !q ||
        s.studentName.toLowerCase().includes(q) ||
        s.mentorName.toLowerCase().includes(q) ||
        s.topic.toLowerCase().includes(q)
      return matchesStatus && matchesSearch
    })
  }, [sessions, statusFilter, searchTerm])

  const grossVolume = sessions
    .filter((s) => s.status !== 'CANCELLED')
    .reduce((acc, s) => acc + Number(s.price || 0), 0)
  const platformFee = grossVolume * 0.1
  const completedCount = sessions.filter((s) => s.status === 'COMPLETED').length
  const pendingCount = sessions.filter((s) => s.status === 'PENDING').length

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Sessions & Revenue"
        description="Monitor live 1:1 bookings, assign Google Meet / Zoom links, and track commission revenue"
        actions={
          <button
            type="button"
            onClick={fetchSessions}
            disabled={loading}
            className="h-9 px-3.5 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <AttributeTile label="Total Bookings" value={String(sessions.length)} />
        <AttributeTile label="Pending Confirmation" value={String(pendingCount)} />
        <AttributeTile label="Completed Sessions" value={String(completedCount)} />
        <AttributeTile label="Platform Commission (10%)" value={`₹${platformFee.toFixed(0)}`} />
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 max-w-full overflow-x-auto whitespace-nowrap">
          {STATUS_TABS.map((status) => {
            const active = statusFilter === status
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  active
                    ? 'bg-white dark:bg-[#16181D] text-[#151515] dark:text-white shadow-xs'
                    : 'text-[#71717A] hover:text-[#151515] dark:hover:text-white'
                }`}
              >
                {status === 'ALL'
                  ? 'All'
                  : status.charAt(0) + status.slice(1).toLowerCase().replace('_', ' ')}
              </button>
            )
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#858585]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search student, mentor, or topic..."
            className="w-full h-9 pl-9 pr-3.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs text-[#151515] dark:text-white placeholder-[#858585] outline-none focus:border-[#2563EB] focus:bg-white dark:focus:bg-[#16181D] transition-colors"
          />
        </div>
      </div>

      {/* Sessions Cards (Mobile/Tablet) + Table (Desktop) */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
      >
        <div className="lg:hidden divide-y divide-[#ECEDEF] dark:divide-white/10">
          {loading && sessions.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#71717A]">Loading booked sessions...</div>
          ) : filtered.length === 0 ? (
            <div className="py-12 px-4 text-center space-y-2">
              <Calendar size={22} className="mx-auto text-[#858585]" />
              <p className="text-sm font-semibold text-[#151515] dark:text-white">
                No matching sessions
              </p>
            </div>
          ) : (
            filtered.map((s) => {
              const linkValue = linkDrafts[s.id] ?? s.meetingLink ?? ''
              const linkDirty =
                linkDrafts[s.id] !== undefined && linkDrafts[s.id] !== (s.meetingLink || '')
              return (
                <div key={s.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#151515] dark:text-white">{s.topic}</p>
                      <p className="text-[11px] text-[#71717A] tabular-nums mt-0.5">
                        {new Date(s.scheduledAt).toLocaleString([], {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          STATUS_BADGE[s.status] || 'bg-[#F5F5F6] text-[#151515]'
                        }`}
                      >
                        {s.status}
                      </span>
                      <div className="text-xs font-bold text-[#151515] dark:text-white tabular-nums">
                        ₹{Number(s.price || 0).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <MentorAvatar
                        name={s.studentName}
                        avatar={s.studentAvatar}
                        frameKey={s.studentFrame}
                        sizeClass="w-6 h-6 rounded-md"
                        textClass="text-[10px]"
                        compact
                      />
                      <span className="text-xs font-medium text-[#151515] dark:text-white truncate">
                        Student: {s.studentName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                      <MentorAvatar
                        name={s.mentorName}
                        avatar={s.mentorAvatar}
                        frameKey={s.mentorFrame}
                        sizeClass="w-6 h-6 rounded-md"
                        textClass="text-[10px]"
                        compact
                      />
                      <span className="text-xs text-[#71717A] truncate">
                        Mentor: {s.mentorName}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Video
                        size={12}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#858585]"
                      />
                      <input
                        type="url"
                        placeholder="https://meet.google.com/..."
                        value={linkValue}
                        onChange={(e) =>
                          setLinkDrafts((prev) => ({ ...prev, [s.id]: e.target.value }))
                        }
                        className="w-full h-9 pl-7 pr-2.5 rounded-lg bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB] focus:bg-white dark:focus:bg-[#16181D]"
                      />
                    </div>
                    {linkDirty ? (
                      <button
                        type="button"
                        disabled={savingId === `link:${s.id}`}
                        onClick={() => handleSaveLink(s.id)}
                        className="h-9 px-3 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        {savingId === `link:${s.id}` ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <Check size={12} />
                        )}
                        Save
                      </button>
                    ) : (
                      s.meetingLink && (
                        <a
                          href={s.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          title="Open meeting link"
                          className="h-9 w-9 rounded-lg border border-[#ECEDEF] dark:border-white/10 flex items-center justify-center text-[#71717A] hover:text-[#2563EB] shrink-0"
                        >
                          <ExternalLink size={13} />
                        </a>
                      )
                    )}
                  </div>

                  {(s.status === 'PENDING' || s.status === 'CONFIRMED') && (
                    <div className="flex items-center justify-end gap-2">
                      {confirmCancelId === s.id ? (
                        <>
                          <button
                            type="button"
                            disabled={savingId === `cancel:${s.id}`}
                            onClick={() => handleCancelSession(s.id)}
                            className="h-8 px-3 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                          >
                            Confirm Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="h-8 px-3 rounded-lg border border-[#ECEDEF] text-xs font-medium text-[#71717A] cursor-pointer"
                          >
                            Keep
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(s.id)}
                          className="h-8 px-3 rounded-lg border border-red-200 dark:border-red-900/50 text-xs font-semibold text-red-600 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle size={13} />
                          Cancel Session
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>

        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] text-[11px] font-semibold uppercase tracking-wider text-[#858585]">
                <th className="py-3 pl-5 pr-3">Session &amp; Topic</th>
                <th className="py-3 px-3">Student &amp; Mentor</th>
                <th className="py-3 px-3">Status &amp; Price</th>
                <th className="py-3 px-3 hidden lg:table-cell">Meeting Link</th>
                <th className="py-3 pl-3 pr-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEDEF] dark:divide-white/10 text-sm">
              {loading && sessions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs text-[#71717A]">
                    Loading booked sessions...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-14 text-center space-y-2">
                    <Calendar size={22} className="mx-auto text-[#858585]" />
                    <p className="text-sm font-semibold text-[#151515] dark:text-white">
                      No matching sessions
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((s) => {
                  const linkValue = linkDrafts[s.id] ?? s.meetingLink ?? ''
                  const linkDirty = linkDrafts[s.id] !== undefined && linkDrafts[s.id] !== (s.meetingLink || '')
                  return (
                    <tr
                      key={s.id}
                      className="hover:bg-[#FAFAFB] dark:hover:bg-[#1F2229]/45 transition-colors"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="font-bold text-xs sm:text-sm text-[#151515] dark:text-white">
                          {s.topic}
                        </div>
                        <div className="text-[11px] text-[#71717A] tabular-nums mt-0.5">
                          {new Date(s.scheduledAt).toLocaleString([], {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2">
                            <MentorAvatar
                              name={s.studentName}
                              avatar={s.studentAvatar}
                              frameKey={s.studentFrame}
                              sizeClass="w-6 h-6 rounded-md"
                              textClass="text-[10px]"
                              compact
                            />
                            <span className="text-xs font-medium text-[#151515] dark:text-white truncate">
                              {s.studentName}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MentorAvatar
                              name={s.mentorName}
                              avatar={s.mentorAvatar}
                              frameKey={s.mentorFrame}
                              sizeClass="w-6 h-6 rounded-md"
                              textClass="text-[10px]"
                              compact
                            />
                            <span className="text-[11px] text-[#71717A] truncate">
                              Mentor: {s.mentorName}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              STATUS_BADGE[s.status] || 'bg-[#F5F5F6] text-[#151515]'
                            }`}
                          >
                            {s.status}
                          </span>
                          <span className="text-xs font-bold text-[#151515] dark:text-white tabular-nums">
                            ₹{Number(s.price || 0).toLocaleString()}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 hidden lg:table-cell">
                        <div className="flex items-center gap-1.5 max-w-[260px]">
                          <div className="relative flex-1">
                            <Video
                              size={12}
                              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#858585]"
                            />
                            <input
                              type="url"
                              placeholder="https://meet.google.com/..."
                              value={linkValue}
                              onChange={(e) =>
                                setLinkDrafts((prev) => ({ ...prev, [s.id]: e.target.value }))
                              }
                              className="w-full h-8 pl-7 pr-2.5 rounded-lg bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB] focus:bg-white dark:focus:bg-[#16181D]"
                            />
                          </div>
                          {linkDirty ? (
                            <button
                              type="button"
                              disabled={savingId === `link:${s.id}`}
                              onClick={() => handleSaveLink(s.id)}
                              className="h-8 px-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                            >
                              {savingId === `link:${s.id}` ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                <Check size={12} />
                              )}
                              Save
                            </button>
                          ) : (
                            s.meetingLink && (
                              <a
                                href={s.meetingLink}
                                target="_blank"
                                rel="noreferrer"
                                title="Open meeting link"
                                className="h-8 w-8 rounded-lg border border-[#ECEDEF] dark:border-white/10 flex items-center justify-center text-[#71717A] hover:text-[#2563EB]"
                              >
                                <ExternalLink size={12} />
                              </a>
                            )
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right">
                        {s.status === 'PENDING' || s.status === 'CONFIRMED' ? (
                          confirmCancelId === s.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={savingId === `cancel:${s.id}`}
                                onClick={() => handleCancelSession(s.id)}
                                className="h-7 px-2.5 rounded-lg bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(null)}
                                className="h-7 px-2 rounded-lg border border-[#ECEDEF] text-[11px] font-medium text-[#71717A] cursor-pointer"
                              >
                                Keep
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(s.id)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                            >
                              <XCircle size={13} />
                              Cancel
                            </button>
                          )
                        ) : (
                          <span className="text-[11px] text-[#858585]">Archived</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}
