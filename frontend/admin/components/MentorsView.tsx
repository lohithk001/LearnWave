'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Eye,
  Star,
  UserCheck,
  Clock,
  Users,
  X,
  FileText,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { WorkspaceHeader, AttributeTile } from '@/frontend/components/layout/WorkspacePrimitives'
import { MentorAvatar } from '@/frontend/students/components/mentors/MentorAvatar'
import { buildAdminHeaders } from '@/frontend/admin/lib/admin-fetch'

interface AdminMentorRecord {
  id: string
  name: string
  email: string
  usn?: string | null
  branch: string
  college?: string | null
  semester?: number | null
  avatar?: string | null
  equippedFrame?: string | null
  createdAt: string
  mentorProfile: {
    id: string
    bio: string
    expertise: string[]
    resume?: string | null
    approved: boolean
    rating: number
    hourlyRate: number
    totalSessions?: number
    createdAt: string
  }
}

const BRANCH_OPTIONS = [
  'ALL',
  'Computer Science',
  'Information Science',
  'Electronics',
  'Electrical',
  'Mechanical',
  'Civil',
  'AI & ML',
]

export function MentorsView() {
  const { user, token } = useAuth()
  const [mentors, setMentors] = useState<AdminMentorRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [selectedMentor, setSelectedMentor] = useState<AdminMentorRecord | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED'>('ALL')
  const [branchFilter, setBranchFilter] = useState('ALL')

  const fetchMentors = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        ...(searchTerm.trim() && { search: searchTerm.trim() }),
        ...(statusFilter !== 'ALL' && { status: statusFilter }),
        ...(branchFilter !== 'ALL' && { branch: branchFilter }),
      })

      const res = await fetch(`/api/admin/mentors?${params.toString()}`, {
        headers: buildAdminHeaders(token),
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Could not load mentors.')
      const data = await res.json()
      setMentors(Array.isArray(data.mentors) ? data.mentors : [])
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load mentors')
    } finally {
      setLoading(false)
    }
  }, [searchTerm, statusFilter, branchFilter, token])

  useEffect(() => {
    if (user) fetchMentors()
  }, [user, fetchMentors])

  const handleMentorAction = async (mentorId: string, action: 'approve' | 'reject') => {
    setActionLoading(mentorId)
    try {
      const res = await fetch('/api/admin/mentors/approve', {
        method: 'POST',
        headers: buildAdminHeaders(token, true),
        credentials: 'include',
        body: JSON.stringify({ mentorId, action }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Could not update mentor status.')
      toast.success(data.message || `Mentor ${action}d`)
      if (selectedMentor?.id === mentorId) setSelectedMentor(null)
      fetchMentors()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Action failed')
    } finally {
      setActionLoading(null)
    }
  }

  const pendingCount = mentors.filter((m) => !m.mentorProfile.approved).length
  const approvedCount = mentors.filter((m) => m.mentorProfile.approved).length
  const avgRating =
    mentors.length > 0
      ? (mentors.reduce((acc, m) => acc + (m.mentorProfile.rating || 0), 0) / mentors.length).toFixed(1)
      : '0.0'

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Mentor Approvals"
        description="Verify incoming mentor applications, audit expertise profiles, and approve active educators"
        actions={
          <button
            type="button"
            onClick={fetchMentors}
            disabled={loading}
            className="h-9 px-3.5 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        }
      />

      {/* Metric Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <AttributeTile label="Shown Mentors" value={String(mentors.length)} />
        <AttributeTile label="Pending Review" value={String(pendingCount)} />
        <AttributeTile label="Verified Active" value={String(approvedCount)} />
        <AttributeTile label="Avg. Rating" value={`${avgRating} ★`} />
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-1 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10">
            {(['ALL', 'PENDING', 'APPROVED'] as const).map((status) => {
              const active = statusFilter === status
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#16181D] text-[#151515] dark:text-white shadow-xs'
                      : 'text-[#71717A] hover:text-[#151515] dark:hover:text-white'
                  }`}
                >
                  {status === 'ALL' ? 'All Status' : status === 'PENDING' ? 'Pending' : 'Approved'}
                </button>
              )
            })}
          </div>

          <select
            aria-label="Filter mentors by branch"
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="h-9 px-3 rounded-full bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white outline-none focus:border-[#2563EB] cursor-pointer"
          >
            {BRANCH_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b === 'ALL' ? 'All Branches' : b}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#858585]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search mentor name or email..."
            className="w-full h-9 pl-9 pr-3.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs text-[#151515] dark:text-white placeholder-[#858585] outline-none focus:border-[#2563EB] focus:bg-white dark:focus:bg-[#16181D] transition-colors"
          />
        </div>
      </div>

      {/* Applications Table */}
      <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] text-[11px] font-semibold uppercase tracking-wider text-[#858585]">
                <th className="py-3 pl-5 pr-3">Mentor</th>
                <th className="py-3 px-3 hidden md:table-cell">Expertise</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 hidden sm:table-cell">Applied</th>
                <th className="py-3 pl-3 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEDEF] dark:divide-white/10 text-sm">
              {loading && mentors.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs text-[#71717A]">
                    Loading mentor applications...
                  </td>
                </tr>
              ) : mentors.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-14 text-center space-y-2">
                    <UserCheck size={22} className="mx-auto text-[#858585]" />
                    <p className="text-sm font-semibold text-[#151515] dark:text-white">
                      No mentor records match these filters
                    </p>
                  </td>
                </tr>
              ) : (
                mentors.map((mentor) => {
                  const isBusy = actionLoading === mentor.id
                  return (
                    <tr
                      key={mentor.id}
                      className="hover:bg-[#FAFAFB] dark:hover:bg-[#1F2229]/45 transition-colors"
                    >
                      <td className="py-3.5 pl-5 pr-3">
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
                            <p className="text-xs sm:text-sm font-bold text-[#151515] dark:text-white truncate">
                              {mentor.name}
                            </p>
                            <p className="text-[11px] text-[#71717A] truncate">{mentor.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 hidden md:table-cell">
                        <div className="flex flex-wrap gap-1.5">
                          {(mentor.mentorProfile.expertise || []).slice(0, 2).map((skill) => (
                            <span
                              key={skill}
                              className="px-2 py-0.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] text-[11px] font-medium text-[#151515] dark:text-slate-200"
                            >
                              {skill}
                            </span>
                          ))}
                          {(mentor.mentorProfile.expertise || []).length === 0 && (
                            <span className="text-xs text-[#858585]">{mentor.branch}</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            mentor.mentorProfile.approved
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                          }`}
                        >
                          {mentor.mentorProfile.approved ? (
                            <CheckCircle2 size={11} />
                          ) : (
                            <Clock size={11} />
                          )}
                          {mentor.mentorProfile.approved ? 'Approved' : 'Pending'}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 hidden sm:table-cell text-xs text-[#71717A] tabular-nums">
                        {new Date(mentor.mentorProfile.createdAt).toLocaleDateString()}
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedMentor(mentor)}
                            aria-label={`Inspect ${mentor.name}`}
                            className="p-1.5 rounded-lg text-[#71717A] hover:text-[#151515] dark:hover:text-white hover:bg-[#F5F5F6] dark:hover:bg-[#1F2229] transition-colors cursor-pointer"
                          >
                            <Eye size={15} />
                          </button>

                          {!mentor.mentorProfile.approved ? (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleMentorAction(mentor.id, 'approve')}
                                aria-label={`Approve ${mentor.name}`}
                                className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors disabled:opacity-40 cursor-pointer"
                              >
                                <CheckCircle2 size={16} />
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleMentorAction(mentor.id, 'reject')}
                                aria-label={`Reject ${mentor.name}`}
                                className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors disabled:opacity-40 cursor-pointer"
                              >
                                <XCircle size={16} />
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleMentorAction(mentor.id, 'reject')}
                              className="h-7 px-2.5 rounded-lg border border-[#ECEDEF] dark:border-white/10 text-[11px] font-medium text-[#71717A] hover:text-red-600 transition-colors disabled:opacity-40 cursor-pointer"
                            >
                              Revoke
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Centered Spring Review Modal (Matching BookSessionModal) */}
      <AnimatePresence>
        {selectedMentor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMentor(null)}
              className="fixed inset-0 bg-black/40 backdrop-blur-[3px]"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="relative z-10 w-full max-w-lg rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 shadow-2xl p-6 space-y-5 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <MentorAvatar
                    name={selectedMentor.name}
                    avatar={selectedMentor.avatar}
                    frameKey={selectedMentor.equippedFrame}
                    sizeClass="w-12 h-12 rounded-2xl"
                    textClass="text-sm"
                  />
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#151515] dark:text-white truncate">
                      {selectedMentor.name}
                    </h3>
                    <p className="text-xs text-[#71717A] truncate">{selectedMentor.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMentor(null)}
                  className="p-1.5 rounded-lg text-[#858585] hover:text-[#151515] dark:hover:text-white hover:bg-[#F5F5F6] cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <AttributeTile label="Branch" value={selectedMentor.branch || 'VTU'} />
                <AttributeTile
                  label="Hourly Rate"
                  value={`₹${selectedMentor.mentorProfile.hourlyRate || 0}`}
                />
              </div>

              {selectedMentor.mentorProfile.expertise?.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#71717A]">Expertise Areas</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMentor.mentorProfile.expertise.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] text-xs font-semibold"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#71717A]">Bio &amp; Credentials</div>
                <p className="text-xs sm:text-sm text-[#151515] dark:text-slate-200 leading-relaxed rounded-xl bg-[#FAFAFB] dark:bg-[#121419] border border-[#ECEDEF] dark:border-white/10 p-3.5">
                  {selectedMentor.mentorProfile.bio || 'No bio provided by candidate.'}
                </p>
              </div>

              {selectedMentor.mentorProfile.resume && (
                <a
                  href={selectedMentor.mentorProfile.resume}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  <FileText size={13} />
                  <span>View Submitted Resume</span>
                </a>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#ECEDEF] dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setSelectedMentor(null)}
                  className="h-9 px-4 rounded-xl border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white cursor-pointer"
                >
                  Close
                </button>
                {!selectedMentor.mentorProfile.approved ? (
                  <>
                    <button
                      type="button"
                      disabled={actionLoading === selectedMentor.id}
                      onClick={() => handleMentorAction(selectedMentor.id, 'reject')}
                      className="h-9 px-4 rounded-xl border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      disabled={actionLoading === selectedMentor.id}
                      onClick={() => handleMentorAction(selectedMentor.id, 'approve')}
                      className="h-9 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                    >
                      Approve Mentor
                    </button>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                    <Star size={13} />
                    Already Verified
                  </span>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
