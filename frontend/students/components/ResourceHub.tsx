'use client'

import React, { useState, useEffect, useMemo } from 'react'
import {
  BookOpen,
  FileText,
  Download,
  Search,
  ArrowLeft,
  Video,
  Book,
  FileQuestion,
  Eye,
  ThumbsUp,
  ThumbsDown,
  X,
  FolderOpen,
  Layers,
} from 'lucide-react'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { VTU_SCHEME_2025, getSubjectsForSemester } from '@/frontend/lib/vtu-scheme-2025'
import { WorkspaceHeader, WorkspaceCard } from '@/frontend/components/layout/WorkspacePrimitives'

interface ResourceItem {
  id: string
  title: string
  type?: string
  fileSize?: number
  fileUrl: string
  uploadedBy?: string
  upvotes?: number
  downvotes?: number
  subject?: string
  module_number?: number
}

const BRANCH_OPTIONS = [
  { code: 'CSE', label: 'CSE' },
  { code: 'ISE', label: 'ISE' },
  { code: 'AIML', label: 'AI & ML' },
  { code: 'ECE', label: 'ECE' },
  { code: 'ME', label: 'ME' },
  { code: 'CE', label: 'CE' },
]

function mapProfileBranchToCode(branch?: string): string {
  if (!branch) return 'CSE'
  const upper = branch.toUpperCase()
  if (upper.includes('INFORMATION')) return 'ISE'
  if (upper.includes('ELECTRONICS')) return 'ECE'
  if (upper.includes('MECHANICAL')) return 'ME'
  if (upper.includes('CIVIL')) return 'CE'
  if (upper.includes('ARTIFICIAL') || upper.includes('AIML')) return 'AIML'
  return 'CSE'
}

export function ResourceHub() {
  const { user, token } = useAuth()

  const [selectedScheme, setSelectedScheme] = useState<'2025' | '2022'>('2025')
  const [selectedBranch, setSelectedBranch] = useState<string>('CSE')
  const [selectedSemester, setSelectedSemester] = useState<string>('5')
  const [searchQuery, setSearchQuery] = useState('')

  const [selectedSubject, setSelectedSubject] = useState<string | null>(null)
  const [selectedModule, setSelectedModule] = useState<number | 'papers' | 'syllabus' | 'library'>(1)
  const [resources, setResources] = useState<ResourceItem[]>([])
  const [loading, setLoading] = useState(false)
  const [actionError, setActionError] = useState('')

  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [previewTitle, setPreviewTitle] = useState('')

  useEffect(() => {
    const savedScheme = localStorage.getItem('vtu_scheme')
    const savedBranch = localStorage.getItem('vtu_branch')
    if (savedScheme === '2022' || savedScheme === '2025') {
      setSelectedScheme(savedScheme)
    }
    if (savedBranch) {
      setSelectedBranch(savedBranch)
    } else if (user?.branch) {
      setSelectedBranch(mapProfileBranchToCode(user.branch))
    }
    if (user?.semester) {
      setSelectedSemester(String(user.semester))
    }
  }, [user?.branch, user?.semester])

  const handleSchemeChange = (scheme: '2025' | '2022') => {
    setSelectedScheme(scheme)
    localStorage.setItem('vtu_scheme', scheme)
  }

  const handleBranchChange = (branch: string) => {
    setSelectedBranch(branch)
    localStorage.setItem('vtu_branch', branch)
  }

  const getCorrectFileUrl = (url: string) => {
    if (!url) return ''
    if (url.startsWith('/uploads/')) return `/api${url}`
    return url
  }

  const semesterNumber = parseInt(selectedSemester, 10) || 1
  const semesterInfo = VTU_SCHEME_2025[semesterNumber as keyof typeof VTU_SCHEME_2025]

  const subjectsWithMeta = useMemo(() => {
    const all = getSubjectsForSemester(semesterNumber)
    const theorySet = new Set(semesterInfo?.subjects || [])
    const labSet = new Set(semesterInfo?.labs || [])

    return all
      .filter((name) => name.toLowerCase().includes(searchQuery.toLowerCase()))
      .map((name) => ({
        name,
        category: labSet.has(name)
          ? 'Lab'
          : theorySet.has(name)
          ? 'Core'
          : 'Elective / Audit',
      }))
  }, [semesterNumber, semesterInfo, searchQuery])

  useEffect(() => {
    if (!selectedSubject) return

    let cancelled = false
    const fetchResources = async () => {
      setLoading(true)
      setActionError('')
      try {
        let url = `/api/resources?semester=${selectedSemester}&subject=${encodeURIComponent(selectedSubject)}`
        if (typeof selectedModule === 'number') {
          url += `&module_number=${selectedModule}`
        } else if (selectedModule === 'papers') {
          url += `&type=QUESTION_PAPER`
        } else if (selectedModule === 'syllabus') {
          url += `&type=SYLLABUS`
        } else if (selectedModule === 'library') {
          url = `/api/resources?is_library=true`
        }

        const headers: Record<string, string> = {}
        if (token) headers.Authorization = `Bearer ${token}`

        const res = await fetch(url, { headers })
        if (!cancelled) {
          if (res.ok) {
            const data = await res.json()
            setResources(Array.isArray(data.resources) ? data.resources : [])
          } else {
            setResources([])
          }
        }
      } catch (err) {
        console.error('Failed to fetch resources:', err)
        if (!cancelled) setActionError('Could not load resources. Please try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchResources()
    return () => {
      cancelled = true
    }
  }, [selectedSubject, selectedModule, selectedSemester, token])

  const formatSize = (bytes?: number) => {
    if (!bytes) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
  }

  const getIconForType = (type?: string) => {
    switch (type?.toUpperCase()) {
      case 'VIDEO':
        return <Video size={18} className="text-[#2563EB]" />
      case 'QUESTION_PAPER':
        return <FileQuestion size={18} className="text-[#2563EB]" />
      case 'SYLLABUS':
        return <Book size={18} className="text-[#2563EB]" />
      default:
        return <FileText size={18} className="text-[#151515] dark:text-white" />
    }
  }

  const handleVote = async (resourceId: string, voteType: 'upvote' | 'downvote') => {
    setActionError('')
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (token) headers.Authorization = `Bearer ${token}`

      const res = await fetch('/api/resources/rate', {
        method: 'POST',
        headers,
        body: JSON.stringify({ resourceId, voteType }),
      })

      if (res.ok) {
        const data = await res.json()
        setResources((prev) =>
          prev.map((r) =>
            r.id === resourceId
              ? { ...r, upvotes: data.upvotes, downvotes: data.downvotes }
              : r
          )
        )
      } else {
        const err = await res.json().catch(() => ({}))
        setActionError(err.error || 'Could not register your vote.')
      }
    } catch {
      setActionError('Network error while registering vote.')
    }
  }

  // Subject Module Explorer View
  if (selectedSubject) {
    const moduleTabs: { key: number | 'papers' | 'syllabus' | 'library'; label: string }[] = [
      { key: 1, label: 'Module 1' },
      { key: 2, label: 'Module 2' },
      { key: 3, label: 'Module 3' },
      { key: 4, label: 'Module 4' },
      { key: 5, label: 'Module 5' },
      { key: 'papers', label: 'Question Papers' },
      { key: 'syllabus', label: 'Syllabus' },
      { key: 'library', label: 'Books' },
    ]

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => {
            setSelectedSubject(null)
            setResources([])
            setActionError('')
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#858585] hover:text-[#151515] dark:hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Back to Semester {selectedSemester} Subjects</span>
        </button>

        <WorkspaceHeader
          title={selectedSubject}
          description={`VTU ${selectedScheme} Scheme · ${selectedBranch} · Semester ${selectedSemester}`}
          actions={
            <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-medium text-[#151515] dark:text-white">
              {resources.length} {resources.length === 1 ? 'item' : 'items'}
            </span>
          }
        />

        {/* Module & Category Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar border-b border-[#ECEDEF] dark:border-white/10">
          {moduleTabs.map((tab) => {
            const active = selectedModule === tab.key
            return (
              <button
                key={String(tab.key)}
                type="button"
                onClick={() => setSelectedModule(tab.key)}
                className={`whitespace-nowrap px-3.5 py-2 rounded-t-xl text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#2563EB] text-[#2563EB] bg-[#EFF6FF]/60 dark:bg-[#2563EB]/10'
                    : 'border-transparent text-[#858585] hover:text-[#151515] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {actionError && (
          <div
            role="alert"
            className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5"
          >
            {actionError}
          </div>
        )}

        {/* Resource List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-20 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] animate-pulse"
              />
            ))}
          </div>
        ) : resources.length === 0 ? (
          <WorkspaceCard className="py-14 text-center space-y-2">
            <div className="w-11 h-11 rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] flex items-center justify-center mx-auto text-[#858585]">
              <FolderOpen size={20} aria-hidden="true" />
            </div>
            <h3 className="text-sm font-bold text-[#151515] dark:text-white">
              No files uploaded for this module yet
            </h3>
            <p className="text-xs text-[#858585] max-w-sm mx-auto">
              Switch between Module 1–5, Question Papers, or Syllabus above to check other sections.
            </p>
          </WorkspaceCard>
        ) : (
          <div className="space-y-3">
            {resources.map((resource) => {
              const score = (resource.upvotes || 0) - (resource.downvotes || 0)
              return (
                <WorkspaceCard
                  key={resource.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#2563EB]/40 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] flex items-center justify-center shrink-0">
                      {getIconForType(resource.type)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-[#151515] dark:text-white truncate">
                        {resource.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#858585] mt-0.5">
                        <span className="px-2 py-0.5 rounded-md bg-[#F5F5F6] dark:bg-[#1F2229] font-medium text-[#151515] dark:text-white">
                          {resource.type || 'NOTE'}
                        </span>
                        <span>{formatSize(resource.fileSize)}</span>
                        {resource.uploadedBy && <span>By {resource.uploadedBy}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <div className="inline-flex items-center gap-1 bg-[#F5F5F6] dark:bg-[#1F2229] rounded-full px-2.5 py-1 border border-[#ECEDEF] dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => handleVote(resource.id, 'upvote')}
                        aria-label="Upvote helpful resource"
                        className="p-1 text-[#858585] hover:text-[#2563EB] transition-colors cursor-pointer"
                      >
                        <ThumbsUp size={13} />
                      </button>
                      <span className="text-xs font-semibold min-w-[18px] text-center text-[#151515] dark:text-white">
                        {score}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleVote(resource.id, 'downvote')}
                        aria-label="Downvote resource"
                        className="p-1 text-[#858585] hover:text-red-500 transition-colors cursor-pointer"
                      >
                        <ThumbsDown size={13} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setPreviewUrl(getCorrectFileUrl(resource.fileUrl))
                        setPreviewTitle(resource.title)
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] text-xs font-semibold text-[#151515] dark:text-white transition-colors cursor-pointer"
                    >
                      <Eye size={13} aria-hidden="true" />
                      <span>Preview</span>
                    </button>

                    <a
                      href={getCorrectFileUrl(resource.fileUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                    >
                      <Download size={13} aria-hidden="true" />
                      <span>Download</span>
                    </a>
                  </div>
                </WorkspaceCard>
              )
            })}
          </div>
        )}

        {/* PDF Preview Modal */}
        {previewUrl && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#16181D] rounded-2xl border border-[#ECEDEF] dark:border-white/10 overflow-hidden shadow-2xl max-w-5xl w-full h-[85vh] flex flex-col">
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#ECEDEF] dark:border-white/10">
                <div className="min-w-0 pr-4">
                  <h4 className="text-sm font-bold text-[#151515] dark:text-white truncate">
                    {previewTitle}
                  </h4>
                  <p className="text-[11px] text-[#858585]">Document Preview</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewUrl(null)
                    setPreviewTitle('')
                  }}
                  aria-label="Close preview"
                  className="w-8 h-8 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] text-[#151515] dark:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="flex-1 bg-[#F1F2F4] dark:bg-[#0F1115] p-3 sm:p-4">
                {previewUrl.toLowerCase().includes('.pdf') ? (
                  <iframe
                    src={`${previewUrl}#toolbar=0`}
                    className="w-full h-full rounded-xl border border-[#ECEDEF] dark:border-white/10 bg-white"
                    title={previewTitle}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 bg-white dark:bg-[#16181D] rounded-xl">
                    <FileText size={36} className="text-[#858585] mb-3" />
                    <h5 className="font-bold text-sm text-[#151515] dark:text-white">
                      Browser Preview Unavailable
                    </h5>
                    <p className="text-xs text-[#858585] max-w-sm mt-1.5">
                      Download this file to view it locally.
                    </p>
                    <a
                      href={previewUrl}
                      download
                      className="mt-5 px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                    >
                      Download File
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // Main Resource Hub Directory
  return (
    <div className="space-y-6">
      <WorkspaceHeader
        title="Resource Hub"
        description={`VTU ${selectedScheme} Scheme · ${selectedBranch} · Organized by semester and module`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative w-52 sm:w-60">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#858585]" />
              <input
                type="text"
                placeholder="Filter subjects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs text-[#151515] dark:text-white placeholder-[#858585] outline-none focus:border-[#2563EB]"
              />
            </div>

            {/* Scheme Toggle Pill */}
            <div className="inline-flex items-center bg-[#F5F5F6] dark:bg-[#1F2229] p-0.5 rounded-full border border-[#ECEDEF] dark:border-white/10">
              {(['2025', '2022'] as const).map((scheme) => (
                <button
                  key={scheme}
                  type="button"
                  onClick={() => handleSchemeChange(scheme)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    selectedScheme === scheme
                      ? 'bg-white dark:bg-[#16181D] text-[#151515] dark:text-white shadow-xs'
                      : 'text-[#858585] hover:text-[#151515]'
                  }`}
                >
                  {scheme}
                </button>
              ))}
            </div>

            {/* Branch Selector */}
            <select
              aria-label="Select branch"
              value={selectedBranch}
              onChange={(e) => handleBranchChange(e.target.value)}
              className="h-9 px-3 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white outline-none focus:border-[#2563EB] cursor-pointer"
            >
              {BRANCH_OPTIONS.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
        }
      />

      {/* Semester Pill Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => {
          const active = selectedSemester === String(sem)
          return (
            <button
              key={sem}
              type="button"
              onClick={() => setSelectedSemester(String(sem))}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[#F5F5F6] dark:bg-[#1F2229] text-[#858585] hover:text-[#151515] dark:hover:text-white'
              }`}
            >
              Sem {sem}
            </button>
          )
        })}
      </div>

      {/* Subject Grid */}
      {subjectsWithMeta.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {subjectsWithMeta.map((sub) => (
            <button
              key={sub.name}
              type="button"
              onClick={() => {
                setSelectedSubject(sub.name)
                setSelectedModule(1)
              }}
              className="text-left bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 hover:border-[#2563EB] rounded-2xl p-5 flex flex-col justify-between gap-5 transition-all group cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <span className="inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] text-[#858585]">
                    {sub.category}
                  </span>
                  <h3 className="text-sm font-bold text-[#151515] dark:text-white leading-snug pt-1">
                    {sub.name}
                  </h3>
                </div>
                <div className="w-9 h-9 rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] group-hover:bg-[#EFF6FF] flex items-center justify-center shrink-0 transition-colors">
                  <BookOpen
                    size={16}
                    className="text-[#151515] dark:text-white group-hover:text-[#2563EB] transition-colors"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#ECEDEF] dark:border-white/10 text-xs text-[#858585]">
                <span className="inline-flex items-center gap-1.5">
                  <Layers size={13} aria-hidden="true" />
                  5 Modules · PYQs
                </span>
                <span className="font-semibold text-[#2563EB]">Open</span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <WorkspaceCard className="py-12 text-center space-y-1.5">
          <p className="text-sm font-semibold text-[#151515] dark:text-white">
            No matching subjects
          </p>
          <p className="text-xs text-[#858585]">
            Clear your search filter or switch semester above.
          </p>
        </WorkspaceCard>
      )}
    </div>
  )
}
