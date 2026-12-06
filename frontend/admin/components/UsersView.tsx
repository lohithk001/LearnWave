'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, RefreshCw, Trash2, Star, ChevronLeft, ChevronRight, Users } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { WorkspaceHeader } from '@/frontend/components/layout/WorkspacePrimitives'
import { MentorAvatar } from '@/frontend/students/components/mentors/MentorAvatar'
import { buildAdminHeaders } from '@/frontend/admin/lib/admin-fetch'

interface AdminUserRow {
  id: string
  email: string
  name: string
  role: string
  usn?: string | null
  branch?: string | null
  semester?: number | null
  avatar?: string | null
  equippedFrame?: string | null
  xp?: number
  level?: number
  createdAt: string
  mentorProfile?: {
    approved: boolean
    rating: number
  } | null
}

const ROLE_TABS = [
  { id: 'ALL', label: 'All Accounts' },
  { id: 'STUDENT', label: 'Students' },
  { id: 'MENTOR', label: 'Mentors' },
  { id: 'ADMIN', label: 'Admins' },
]

export function UsersView() {
  const { user: currentUser, token } = useAuth()
  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalUsers, setTotalUsers] = useState(0)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: '12',
        ...(searchTerm.trim() && { search: searchTerm.trim() }),
        ...(roleFilter !== 'ALL' && { role: roleFilter }),
      })

      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        headers: buildAdminHeaders(token),
        credentials: 'include',
      })

      if (!res.ok) throw new Error('Could not fetch user directory.')
      const data = await res.json()
      setUsers(Array.isArray(data.users) ? data.users : [])
      setTotalPages(data.pagination?.pages || 1)
      setTotalUsers(data.pagination?.total || 0)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [currentPage, searchTerm, roleFilter, token])

  useEffect(() => {
    if (currentUser) fetchUsers()
  }, [currentUser, fetchUsers])

  const handleDeleteUser = async (userId: string) => {
    setDeletingId(userId)
    try {
      const res = await fetch(`/api/admin/users?userId=${encodeURIComponent(userId)}`, {
        method: 'DELETE',
        headers: buildAdminHeaders(token),
        credentials: 'include',
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Could not remove user.')
      toast.success('User deleted cleanly')
      setConfirmDeleteId(null)
      fetchUsers()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="User Directory"
        description={`${totalUsers.toLocaleString()} registered accounts across students, verified mentors, and admins`}
        actions={
          <button
            type="button"
            onClick={fetchUsers}
            disabled={loading}
            className="h-9 px-3.5 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        }
      />

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 max-w-full overflow-x-auto whitespace-nowrap">
          {ROLE_TABS.map((tab) => {
            const active = roleFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setRoleFilter(tab.id)
                  setCurrentPage(1)
                }}
                className={`px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  active
                    ? 'bg-white dark:bg-[#16181D] text-[#151515] dark:text-white shadow-xs'
                    : 'text-[#71717A] hover:text-[#151515] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#858585]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
            placeholder="Search name, email, or USN..."
            className="w-full h-9 pl-9 pr-3.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs text-[#151515] dark:text-white placeholder-[#858585] outline-none focus:border-[#2563EB] focus:bg-white dark:focus:bg-[#16181D] transition-colors"
          />
        </div>
      </div>

      {/* Directory Cards (Mobile) + Table (Desktop) */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
      >
        <div className="sm:hidden divide-y divide-[#ECEDEF] dark:divide-white/10">
          {loading && users.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#71717A]">Loading directory...</div>
          ) : users.length === 0 ? (
            <div className="py-12 px-4 text-center space-y-2">
              <Users size={22} className="mx-auto text-[#858585]" />
              <p className="text-sm font-semibold text-[#151515] dark:text-white">
                No matching users
              </p>
              <p className="text-xs text-[#71717A]">Try adjusting your role filter or search query.</p>
            </div>
          ) : (
            users.map((u) => {
              const isSelf = u.id === currentUser?.id
              const isConfirming = confirmDeleteId === u.id
              return (
                <div key={u.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <MentorAvatar
                        name={u.name}
                        avatar={u.avatar}
                        frameKey={u.equippedFrame}
                        sizeClass="w-9 h-9 rounded-xl"
                        textClass="text-xs"
                        compact
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#151515] dark:text-white truncate">
                          {u.name}
                          {isSelf && (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] text-[10px] font-semibold">
                              You
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-[#71717A] truncate">{u.email}</p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        u.role === 'ADMIN'
                          ? 'bg-[#151515] text-white dark:bg-white dark:text-[#151515]'
                          : u.role === 'MENTOR'
                            ? 'bg-[#EFF6FF] text-[#2563EB] dark:bg-[#2563EB]/20'
                            : 'bg-[#F5F5F6] text-[#151515] dark:bg-[#1F2229] dark:text-slate-200'
                      }`}
                    >
                      {u.role}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#71717A]">
                    <span>
                      {u.role === 'STUDENT'
                        ? [u.branch || 'VTU', u.semester ? `Sem ${u.semester}` : null, `Lvl ${u.level || 1}`]
                            .filter(Boolean)
                            .join(' · ')
                        : u.role === 'MENTOR'
                          ? `${u.mentorProfile?.approved ? 'Verified Mentor' : 'Pending Mentor'} · ★ ${u.mentorProfile?.rating ? u.mentorProfile.rating.toFixed(1) : 'New'}`
                          : 'System Administrator'}
                    </span>
                    <span className="tabular-nums">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                    </span>
                  </div>

                  {!isSelf && (
                    <div className="flex items-center justify-end gap-2 pt-0.5">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            disabled={deletingId === u.id}
                            onClick={() => handleDeleteUser(u.id)}
                            className="h-8 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            {deletingId === u.id ? 'Removing...' : 'Confirm Delete'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-8 px-3 rounded-lg border border-[#ECEDEF] dark:border-white/10 text-xs font-medium text-[#71717A] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(u.id)}
                          className="h-8 px-3 rounded-lg border border-[#ECEDEF] dark:border-white/10 text-xs font-medium text-red-600 hover:bg-red-50 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 size={13} />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>

        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] text-[11px] font-semibold uppercase tracking-wider text-[#858585]">
                <th className="py-3 pl-5 pr-3">Account</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 px-3 hidden md:table-cell">Cohort / Standing</th>
                <th className="py-3 px-3 hidden sm:table-cell">Joined</th>
                <th className="py-3 pl-3 pr-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEDEF] dark:divide-white/10 text-sm">
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs text-[#71717A]">
                    Loading directory...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-14 text-center space-y-2">
                    <Users size={22} className="mx-auto text-[#858585]" />
                    <p className="text-sm font-semibold text-[#151515] dark:text-white">
                      No matching users
                    </p>
                    <p className="text-xs text-[#71717A]">Try adjusting your role filter or search query.</p>
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isSelf = u.id === currentUser?.id
                  const isConfirming = confirmDeleteId === u.id
                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-[#FAFAFB] dark:hover:bg-[#1F2229]/45 transition-colors"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <MentorAvatar
                            name={u.name}
                            avatar={u.avatar}
                            frameKey={u.equippedFrame}
                            sizeClass="w-9 h-9 rounded-xl"
                            textClass="text-xs"
                            compact
                          />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-[#151515] dark:text-white truncate">
                              {u.name}
                              {isSelf && (
                                <span className="ml-1.5 px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] text-[10px] font-semibold">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-[#71717A] truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            u.role === 'ADMIN'
                              ? 'bg-[#151515] text-white dark:bg-white dark:text-[#151515]'
                              : u.role === 'MENTOR'
                              ? 'bg-[#EFF6FF] text-[#2563EB] dark:bg-[#2563EB]/20'
                              : 'bg-[#F5F5F6] text-[#151515] dark:bg-[#1F2229] dark:text-slate-200'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 hidden md:table-cell text-xs text-[#71717A]">
                        {u.role === 'STUDENT' ? (
                          <span>
                            {[u.branch || 'VTU', u.semester ? `Sem ${u.semester}` : null, `Lvl ${u.level || 1}`]
                              .filter(Boolean)
                              .join(' · ')}
                          </span>
                        ) : u.role === 'MENTOR' ? (
                          <span className="inline-flex items-center gap-1 font-medium text-[#151515] dark:text-white">
                            <Star size={12} className="text-[#F59E0B] fill-[#F59E0B]" />
                            {u.mentorProfile?.rating ? u.mentorProfile.rating.toFixed(1) : 'New'}
                            <span className="text-[#71717A] font-normal">
                              · {u.mentorProfile?.approved ? 'Verified' : 'Pending'}
                            </span>
                          </span>
                        ) : (
                          <span>System Administrator</span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 hidden sm:table-cell text-xs text-[#71717A] tabular-nums">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right">
                        {isSelf ? (
                          <span className="text-[11px] text-[#858585]">Protected</span>
                        ) : isConfirming ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={deletingId === u.id}
                              onClick={() => handleDeleteUser(u.id)}
                              className="h-7 px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              {deletingId === u.id ? 'Removing...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="h-7 px-2 rounded-lg border border-[#ECEDEF] text-[11px] font-medium text-[#71717A] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(u.id)}
                            aria-label={`Delete ${u.name}`}
                            className="p-1.5 rounded-lg text-[#858585] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-4 sm:px-5 py-3 border-t border-[#ECEDEF] dark:border-white/10 flex items-center justify-between text-xs text-[#71717A]">
            <span className="tabular-nums">
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="h-8 px-2.5 rounded-lg border border-[#ECEDEF] dark:border-white/10 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft size={13} />
                Prev
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="h-8 px-2.5 rounded-lg border border-[#ECEDEF] dark:border-white/10 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                Next
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
