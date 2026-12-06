'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Megaphone, Plus, Calendar, Users, RefreshCw, Trash2, X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { WorkspaceHeader } from '@/frontend/components/layout/WorkspacePrimitives'
import { buildAdminHeaders } from '@/frontend/admin/lib/admin-fetch'

interface AnnouncementRow {
  id: string
  title: string
  content: string
  target_roles?: string[]
  priority?: string
  is_active?: boolean
  created_at: string
}

const AUDIENCE_FILTERS = ['ALL', 'STUDENTS', 'MENTORS'] as const

export function AnnouncementsView() {
  const { user, token } = useAuth()
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<(typeof AUDIENCE_FILTERS)[number]>('ALL')
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [target, setTarget] = useState<'ALL' | 'STUDENTS' | 'MENTORS'>('ALL')
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM')
  const [creating, setCreating] = useState(false)

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/announcements?type=${filter}&limit=50`, {
        headers: buildAdminHeaders(token),
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Could not fetch announcements.')
      const data = await res.json()
      setAnnouncements(Array.isArray(data.announcements) ? data.announcements : [])
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load announcements')
    } finally {
      setLoading(false)
    }
  }, [filter, token])

  useEffect(() => {
    if (user) fetchAnnouncements()
  }, [user, fetchAnnouncements])

  const handleCreate = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error('Please enter both a title and message body.')
      return
    }

    setCreating(true)
    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: buildAdminHeaders(token, true),
        credentials: 'include',
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          type: target,
          priority,
        }),
      })
      if (!res.ok) throw new Error('Could not publish announcement.')
      toast.success('Announcement broadcast live')
      setCreateDialogOpen(false)
      setTitle('')
      setContent('')
      setTarget('ALL')
      setPriority('MEDIUM')
      fetchAnnouncements()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Publish failed')
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/admin/announcements?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: buildAdminHeaders(token),
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Could not remove announcement.')
      toast.success('Announcement removed')
      setConfirmDeleteId(null)
      fetchAnnouncements()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed')
    } finally {
      setDeletingId(null)
    }
  }

  const audienceLabel = (roles: string[] = []) => {
    const hasStudent = roles.includes('STUDENT')
    const hasMentor = roles.includes('MENTOR')
    if (hasStudent && !hasMentor) return 'Students'
    if (hasMentor && !hasStudent) return 'Mentors'
    return 'Everyone'
  }

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Announcements & Circulars"
        description="Broadcast platform-wide alerts, academic updates, and scheduled maintenance windows"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchAnnouncements}
              disabled={loading}
              className="h-9 px-3.5 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setCreateDialogOpen(true)}
              className="h-9 px-4 rounded-full bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus size={14} />
              <span>New Notice</span>
            </button>
          </div>
        }
      />

      {/* Audience Filter Pills */}
      <div className="inline-flex items-center p-1 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 max-w-full overflow-x-auto whitespace-nowrap">
        {AUDIENCE_FILTERS.map((f) => {
          const active = filter === f
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                active
                  ? 'bg-white dark:bg-[#16181D] text-[#151515] dark:text-white shadow-xs'
                  : 'text-[#71717A] hover:text-[#151515] dark:hover:text-white'
              }`}
            >
              {f === 'ALL' ? 'All Audiences' : f === 'STUDENTS' ? 'Students' : 'Mentors'}
            </button>
          )
        })}
      </div>

      {/* Notices Grid */}
      {loading && announcements.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] animate-pulse" />
          ))}
        </div>
      ) : announcements.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#ECEDEF] dark:border-white/10 py-14 text-center space-y-2">
          <Megaphone size={22} className="mx-auto text-[#858585]" />
          <p className="text-sm font-semibold text-[#151515] dark:text-white">
            No notices published
          </p>
          <p className="text-xs text-[#71717A]">
            Create a notice above to display it inside user workspaces.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {announcements.map((notice, idx) => (
            <motion.article
              key={notice.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, delay: Math.min(idx * 0.03, 0.2) }}
              className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 p-5 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] flex items-center justify-center">
                      <Megaphone size={15} />
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        notice.priority === 'HIGH'
                          ? 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300'
                          : 'bg-[#F5F5F6] text-[#71717A] dark:bg-[#1F2229] dark:text-slate-300'
                      }`}
                    >
                      {notice.priority || 'MEDIUM'}
                    </span>
                  </div>

                  {confirmDeleteId === notice.id ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        disabled={deletingId === notice.id}
                        onClick={() => handleDelete(notice.id)}
                        className="h-7 px-2 rounded-lg bg-red-600 text-white text-[10px] font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="h-7 px-2 rounded-lg border border-[#ECEDEF] text-[10px] text-[#71717A] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(notice.id)}
                      aria-label={`Delete notice ${notice.title}`}
                      className="p-1.5 rounded-lg text-[#858585] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[#151515] dark:text-white line-clamp-1">
                    {notice.title}
                  </h3>
                  <p className="text-xs text-[#71717A] leading-relaxed mt-1 line-clamp-3">
                    {notice.content}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#ECEDEF] dark:border-white/10 flex items-center justify-between text-[11px] text-[#71717A]">
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Calendar size={12} />
                  {new Date(notice.created_at).toLocaleDateString()}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#151515] dark:text-white">
                  <Users size={12} />
                  {audienceLabel(notice.target_roles)}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Centered / Bottom-Sheet Spring Create Modal */}
      <AnimatePresence>
        {createDialogOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCreateDialogOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-[3px]"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="relative z-10 w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 shadow-2xl p-4 sm:p-6 space-y-4 max-h-[90dvh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-[#151515] dark:text-white">
                    Broadcast Notice
                  </h3>
                  <p className="text-xs text-[#71717A] mt-0.5">
                    Displayed prominently in active dashboards for 7 days.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCreateDialogOpen(false)}
                  className="p-1.5 rounded-lg text-[#858585] hover:text-[#151515] dark:hover:text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#52525B]">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., VTU Exam Prep Live Clinics Open"
                    className="w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#1F2229] border border-[#E4E4E7] dark:border-white/15 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#52525B]">Audience</label>
                    <select
                      value={target}
                      onChange={(e) => setTarget(e.target.value as any)}
                      className="w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#1F2229] border border-[#E4E4E7] dark:border-white/15 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
                    >
                      <option value="ALL">Everyone</option>
                      <option value="STUDENTS">Students Only</option>
                      <option value="MENTORS">Mentors Only</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#52525B]">Priority</label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as any)}
                      className="w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#1F2229] border border-[#E4E4E7] dark:border-white/15 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#52525B]">Message</label>
                  <textarea
                    rows={4}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write clear instructions or announcement details..."
                    className="w-full p-3 rounded-lg bg-white dark:bg-[#1F2229] border border-[#E4E4E7] dark:border-white/15 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB] resize-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#ECEDEF] dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setCreateDialogOpen(false)}
                  className="h-9 px-4 rounded-xl border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={creating || !title.trim() || !content.trim()}
                  onClick={handleCreate}
                  className="h-9 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {creating && <Loader2 size={13} className="animate-spin" />}
                  <span>{creating ? 'Publishing...' : 'Broadcast Notice'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
