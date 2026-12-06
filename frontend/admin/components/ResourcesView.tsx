'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Plus,
  FileText,
  Download,
  Trash2,
  RefreshCw,
  UploadCloud,
  Check,
  GraduationCap,
  BookOpen,
  X,
  Loader2,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { WorkspaceHeader, AttributeTile } from '@/frontend/components/layout/WorkspacePrimitives'
import { getSubjectsForSemester } from '@/frontend/lib/vtu-scheme-2025'
import { buildAdminHeaders } from '@/frontend/admin/lib/admin-fetch'

interface AdminResourceRow {
  id: string
  title: string
  subject: string
  type: string
  semester: number
  branch?: string | null
  scheme?: string | null
  fileUrl: string
  fileSize: number
  is_library?: boolean
  is_approved?: boolean
  downloadCount?: number
  download_count?: number
  created_at: string
  uploadedBy?: string
}

const BRANCH_OPTIONS = ['CSE', 'ECE', 'ISE', 'ME', 'CE', 'AIML']

export function ResourcesView() {
  const { user, token } = useAuth()
  const [resources, setResources] = useState<AdminResourceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'APPROVED' | 'PENDING'>('ALL')
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  // Upload Form
  const [isLibrary, setIsLibrary] = useState(false)
  const [uploadTitle, setUploadTitle] = useState('')
  const [uploadScheme, setUploadScheme] = useState('2025')
  const [uploadBranch, setUploadBranch] = useState('CSE')
  const [uploadSemester, setUploadSemester] = useState('3')
  const [uploadSubject, setUploadSubject] = useState('')
  const [uploadTargetSection, setUploadTargetSection] = useState('1')
  const [isCustomSubject, setIsCustomSubject] = useState(false)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  const fetchResources = useCallback(async () => {
    setLoading(true)
    try {
      const url = new URL('/api/admin/resources', window.location.origin)
      if (searchTerm.trim()) url.searchParams.set('search', searchTerm.trim())

      const res = await fetch(url.toString(), {
        headers: buildAdminHeaders(token),
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Could not load resources.')
      const data = await res.json()
      setResources(Array.isArray(data.resources) ? data.resources : [])
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load resources')
    } finally {
      setLoading(false)
    }
  }, [searchTerm, token])

  useEffect(() => {
    if (user) fetchResources()
  }, [user, fetchResources])

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/resources?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: buildAdminHeaders(token),
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Could not delete resource.')
      toast.success('Resource removed')
      setConfirmDeleteId(null)
      fetchResources()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  const handleApprove = async (resourceId: string) => {
    try {
      const res = await fetch('/api/admin/resources', {
        method: 'PATCH',
        headers: buildAdminHeaders(token, true),
        credentials: 'include',
        body: JSON.stringify({ resourceId, approved: true }),
      })
      if (!res.ok) throw new Error('Could not approve resource.')
      toast.success('Resource approved for students')
      fetchResources()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Approval failed')
    }
  }

  const handleUpload = async () => {
    if (!uploadTitle.trim() || !uploadFile) {
      toast.error('Title and file are required.')
      return
    }
    if (!isLibrary && !uploadSubject.trim()) {
      toast.error('Please select or enter a subject.')
      return
    }

    setUploading(true)
    const formData = new FormData()
    formData.append('title', uploadTitle.trim())
    formData.append('description', '')
    formData.append('is_library', String(isLibrary))
    formData.append('file', uploadFile)

    if (!isLibrary) {
      const isModelPaper = uploadTargetSection === 'papers'
      const isSyllabus = uploadTargetSection === 'syllabus'
      const type = isModelPaper ? 'QUESTION_PAPER' : isSyllabus ? 'SYLLABUS' : 'NOTES'
      const moduleNumber = !isModelPaper && !isSyllabus ? uploadTargetSection : ''

      formData.append('semester', uploadSemester)
      formData.append('subject', uploadSubject.trim())
      formData.append('scheme', uploadScheme)
      formData.append('branch', uploadBranch)
      formData.append('module_number', moduleNumber)
      formData.append('is_model_paper', String(isModelPaper))
      formData.append('type', type)
    } else {
      formData.append('semester', '0')
      formData.append('subject', 'Library Book')
      formData.append('type', uploadFile.name.split('.').pop()?.toUpperCase() || 'PDF')
    }

    try {
      const res = await fetch('/api/admin/resources', {
        method: 'POST',
        headers: buildAdminHeaders(token),
        credentials: 'include',
        body: formData,
      })
      if (!res.ok) throw new Error('Failed to upload resource.')
      toast.success('Resource published cleanly')
      setUploadDialogOpen(false)
      setUploadTitle('')
      setUploadSubject('')
      setUploadFile(null)
      setIsCustomSubject(false)
      fetchResources()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const formatSize = (bytes: number) => {
    if (!bytes) return '0 B'
    const units = ['B', 'KB', 'MB', 'GB']
    const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`
  }

  const getDownloadUrl = (url: string) =>
    url?.startsWith('/uploads/') ? `/api${url}` : url || '#'

  const filtered = useMemo(() => {
    return resources.filter((r) => {
      if (statusFilter === 'APPROVED') return Boolean(r.is_approved)
      if (statusFilter === 'PENDING') return !r.is_approved
      return true
    })
  }, [resources, statusFilter])

  const pendingCount = resources.filter((r) => !r.is_approved).length
  const totalDownloads = resources.reduce(
    (acc, r) => acc + Number(r.downloadCount ?? r.download_count ?? 0),
    0
  )

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Resource Library"
        description="Manage VTU syllabus notes, question papers, virtual library books, and community submissions"
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchResources}
              disabled={loading}
              className="h-9 px-3.5 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setUploadDialogOpen(true)}
              className="h-9 px-4 rounded-full bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus size={14} />
              <span>Upload Resource</span>
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <AttributeTile label="Total Resources" value={String(resources.length)} />
        <AttributeTile label="Approved Live" value={String(resources.length - pendingCount)} />
        <AttributeTile label="Pending Review" value={String(pendingCount)} />
        <AttributeTile label="Total Downloads" value={totalDownloads.toLocaleString()} />
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 max-w-full overflow-x-auto whitespace-nowrap">
          {(['ALL', 'APPROVED', 'PENDING'] as const).map((tab) => {
            const active = statusFilter === tab
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  active
                    ? 'bg-white dark:bg-[#16181D] text-[#151515] dark:text-white shadow-xs'
                    : 'text-[#71717A] hover:text-[#151515] dark:hover:text-white'
                }`}
              >
                {tab === 'ALL' ? 'All Files' : tab === 'APPROVED' ? 'Approved' : 'Pending Review'}
              </button>
            )
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#858585]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search resource title..."
            className="w-full h-9 pl-9 pr-3.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs text-[#151515] dark:text-white placeholder-[#858585] outline-none focus:border-[#2563EB] focus:bg-white dark:focus:bg-[#16181D] transition-colors"
          />
        </div>
      </div>

      {/* Resource Cards (Mobile) + Table (Desktop) */}
      <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <div className="sm:hidden divide-y divide-[#ECEDEF] dark:divide-white/10">
          {loading && filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#71717A]">Loading library...</div>
          ) : filtered.length === 0 ? (
            <div className="py-12 px-4 text-center space-y-2">
              <FileText size={22} className="mx-auto text-[#858585]" />
              <p className="text-sm font-semibold text-[#151515] dark:text-white">
                No matching resources
              </p>
            </div>
          ) : (
            filtered.map((res) => (
              <div key={res.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] flex items-center justify-center text-[#151515] dark:text-white shrink-0">
                      <FileText size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#151515] dark:text-white truncate">
                        {res.title}
                      </p>
                      <p className="text-[11px] text-[#71717A] truncate">
                        {res.subject} ·{' '}
                        {res.is_library
                          ? 'Virtual Library'
                          : [res.branch || 'VTU', res.semester ? `Sem ${res.semester}` : null]
                              .filter(Boolean)
                              .join(' · ')}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                      res.is_approved
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                    }`}
                  >
                    {res.is_approved ? 'Approved' : 'Pending'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#71717A] tabular-nums">
                  <span>
                    <span className="px-1.5 py-0.5 rounded bg-[#F5F5F6] dark:bg-[#1F2229] font-semibold text-[#151515] dark:text-white mr-1.5">
                      {res.type}
                    </span>
                    {formatSize(res.fileSize)}
                  </span>
                  <span>{new Date(res.created_at).toLocaleDateString()}</span>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2">
                  {confirmDeleteId === res.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDelete(res.id)}
                        className="h-8 px-3 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="h-8 px-3 rounded-lg border border-[#ECEDEF] text-xs font-medium text-[#71717A] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      {!res.is_approved && (
                        <button
                          type="button"
                          onClick={() => handleApprove(res.id)}
                          className="h-8 px-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Check size={13} />
                          <span>Approve</span>
                        </button>
                      )}
                      <a
                        href={getDownloadUrl(res.fileUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="h-8 px-3 rounded-lg border border-[#ECEDEF] dark:border-white/10 text-xs font-medium text-[#151515] dark:text-white inline-flex items-center gap-1"
                      >
                        <Download size={13} />
                        <span>Download</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(res.id)}
                        className="h-8 px-3 rounded-lg border border-red-200 dark:border-red-900/50 text-xs font-medium text-red-600 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={13} />
                        <span>Delete</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] text-[11px] font-semibold uppercase tracking-wider text-[#858585]">
                <th className="py-3 pl-5 pr-3">Material</th>
                <th className="py-3 px-3 hidden md:table-cell">Subject &amp; Branch</th>
                <th className="py-3 px-3 hidden sm:table-cell">Type &amp; Size</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEDEF] dark:divide-white/10 text-sm">
              {loading && filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-xs text-[#71717A]">
                    Loading library...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-14 text-center space-y-2">
                    <FileText size={22} className="mx-auto text-[#858585]" />
                    <p className="text-sm font-semibold text-[#151515] dark:text-white">
                      No matching resources
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((res) => (
                  <tr
                    key={res.id}
                    className="hover:bg-[#FAFAFB] dark:hover:bg-[#1F2229]/45 transition-colors"
                  >
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] flex items-center justify-center text-[#151515] dark:text-white shrink-0">
                          <FileText size={16} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-[#151515] dark:text-white truncate">
                            {res.title}
                          </p>
                          <p className="text-[11px] text-[#71717A] truncate">
                            {res.uploadedBy ? `By ${res.uploadedBy} · ` : ''}
                            {new Date(res.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 hidden md:table-cell text-xs text-[#71717A]">
                      <div className="font-medium text-[#151515] dark:text-white">
                        {res.subject}
                      </div>
                      <div className="text-[11px]">
                        {res.is_library
                          ? 'Virtual Library'
                          : [res.branch || 'VTU', res.semester ? `Sem ${res.semester}` : null]
                              .filter(Boolean)
                              .join(' · ')}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 hidden sm:table-cell text-xs text-[#71717A] tabular-nums">
                      <span className="px-2 py-0.5 rounded bg-[#F5F5F6] dark:bg-[#1F2229] text-[10px] font-semibold text-[#151515] dark:text-white mr-1.5">
                        {res.type}
                      </span>
                      {formatSize(res.fileSize)}
                    </td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          res.is_approved
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                        }`}
                      >
                        {res.is_approved ? 'Approved' : 'Pending'}
                      </span>
                    </td>

                    <td className="py-3.5 pl-3 pr-5 text-right">
                      {confirmDeleteId === res.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDelete(res.id)}
                            className="h-7 px-2.5 rounded-lg bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            Delete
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
                        <div className="inline-flex items-center gap-1">
                          {!res.is_approved && (
                            <button
                              type="button"
                              onClick={() => handleApprove(res.id)}
                              title="Approve upload"
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 cursor-pointer"
                            >
                              <Check size={15} />
                            </button>
                          )}
                          <a
                            href={getDownloadUrl(res.fileUrl)}
                            target="_blank"
                            rel="noreferrer"
                            title="Download file"
                            className="p-1.5 rounded-lg text-[#71717A] hover:text-[#151515] dark:hover:text-white hover:bg-[#F5F5F6] dark:hover:bg-[#1F2229]"
                          >
                            <Download size={15} />
                          </a>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(res.id)}
                            title="Delete resource"
                            className="p-1.5 rounded-lg text-[#858585] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Centered Spring Upload Modal */}
      <AnimatePresence>
        {uploadDialogOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setUploadDialogOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-[3px]"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="relative z-10 w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 shadow-2xl p-4 sm:p-6 space-y-4 max-h-[92dvh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-[#151515] dark:text-white">
                    Upload Study Resource
                  </h3>
                  <p className="text-xs text-[#71717A] mt-0.5">
                    Admin uploads publish directly as verified student materials.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setUploadDialogOpen(false)}
                  className="p-1.5 rounded-lg text-[#858585] hover:text-[#151515] dark:hover:text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#52525B] dark:text-slate-300">
                    Title
                  </label>
                  <input
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="e.g., Operating Systems Module 3 Notes"
                    className="w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#1F2229] border border-[#E4E4E7] dark:border-white/15 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsLibrary(false)}
                    className={`h-9 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      !isLibrary
                        ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB]'
                        : 'border-[#ECEDEF] dark:border-white/10 text-[#71717A]'
                    }`}
                  >
                    <GraduationCap size={14} />
                    <span>Syllabus Notes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsLibrary(true)}
                    className={`h-9 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isLibrary
                        ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB]'
                        : 'border-[#ECEDEF] dark:border-white/10 text-[#71717A]'
                    }`}
                  >
                    <BookOpen size={14} />
                    <span>Virtual Library</span>
                  </button>
                </div>

                {!isLibrary && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-[#52525B]">VTU Scheme</label>
                        <select
                          value={uploadScheme}
                          onChange={(e) => setUploadScheme(e.target.value)}
                          className="w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#1F2229] border border-[#E4E4E7] dark:border-white/15 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
                        >
                          <option value="2025">2025 NEP</option>
                          <option value="2022">2022 Scheme</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-[#52525B]">Branch</label>
                        <select
                          value={uploadBranch}
                          onChange={(e) => setUploadBranch(e.target.value)}
                          className="w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#1F2229] border border-[#E4E4E7] dark:border-white/15 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
                        >
                          {BRANCH_OPTIONS.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-[#52525B]">Semester</label>
                        <select
                          value={uploadSemester}
                          onChange={(e) => {
                            setUploadSemester(e.target.value)
                            setUploadSubject('')
                            setIsCustomSubject(false)
                          }}
                          className="w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#1F2229] border border-[#E4E4E7] dark:border-white/15 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                            <option key={s} value={String(s)}>
                              Semester {s}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-[#52525B]">Section</label>
                        <select
                          value={uploadTargetSection}
                          onChange={(e) => setUploadTargetSection(e.target.value)}
                          className="w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#1F2229] border border-[#E4E4E7] dark:border-white/15 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
                        >
                          <option value="1">Module 1 Notes</option>
                          <option value="2">Module 2 Notes</option>
                          <option value="3">Module 3 Notes</option>
                          <option value="4">Module 4 Notes</option>
                          <option value="5">Module 5 Notes</option>
                          <option value="papers">Question Papers</option>
                          <option value="syllabus">Syllabus Copy</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-[#52525B]">Subject</label>
                      <select
                        value={isCustomSubject ? '__custom__' : uploadSubject}
                        onChange={(e) => {
                          if (e.target.value === '__custom__') {
                            setIsCustomSubject(true)
                            setUploadSubject('')
                          } else {
                            setIsCustomSubject(false)
                            setUploadSubject(e.target.value)
                          }
                        }}
                        className="w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#1F2229] border border-[#E4E4E7] dark:border-white/15 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
                      >
                        <option value="">Select Subject</option>
                        {getSubjectsForSemester(parseInt(uploadSemester, 10)).map((sub) => (
                          <option key={sub} value={sub}>
                            {sub}
                          </option>
                        ))}
                        <option value="__custom__">Other (Custom Subject)</option>
                      </select>

                      {isCustomSubject && (
                        <input
                          type="text"
                          value={uploadSubject}
                          onChange={(e) => setUploadSubject(e.target.value)}
                          placeholder="Enter custom subject name..."
                          className="mt-2 w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#1F2229] border border-[#E4E4E7] dark:border-white/15 text-xs text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
                        />
                      )}
                    </div>
                  </>
                )}

                <label className="block border-2 border-dashed border-[#E4E4E7] dark:border-white/15 rounded-xl p-6 text-center bg-[#FAFAFB] dark:bg-[#121419] hover:border-[#2563EB]/50 transition-colors cursor-pointer">
                  <input
                    type="file"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    className="sr-only"
                  />
                  <UploadCloud size={24} className="mx-auto text-[#71717A] mb-2" />
                  <p className="text-xs font-semibold text-[#151515] dark:text-white">
                    {uploadFile ? uploadFile.name : 'Click to attach PDF, DOCX, or PPTX'}
                  </p>
                  <p className="text-[11px] text-[#71717A] mt-0.5">Up to 50MB</p>
                </label>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#ECEDEF] dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setUploadDialogOpen(false)}
                  className="h-9 px-4 rounded-xl border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={uploading || !uploadFile || !uploadTitle.trim()}
                  onClick={handleUpload}
                  className="h-9 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  {uploading && <Loader2 size={13} className="animate-spin" />}
                  <span>{uploading ? 'Uploading...' : 'Publish Resource'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
