'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Heart,
  Plus,
  Users,
  Hash,
  Search,
  Building2,
  Send,
  BookOpen,
  Check,
  ArrowUpRight,
  X,
  AlertCircle,
  Loader2,
  Sparkles,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { WorkspaceHeader } from '@/frontend/components/layout/WorkspacePrimitives'
import { MentorAvatar } from '@/frontend/students/components/mentors/MentorAvatar'
import { getSubjectsForSemester } from '@/frontend/lib/vtu-scheme-2025'
import { showXPToast, showLevelUpToast } from '@/frontend/lib/gamification-client'

interface CommunityPost {
  id: string
  author: string
  authorRole?: string
  role: string
  college?: string | null
  avatar?: string | null
  equippedTitle?: string | null
  equippedFrame?: string | null
  content: string
  likes: number
  comments: number
  time: string
  tags: string[]
  isMine?: boolean
}

interface StudyGroupItem {
  id: string
  subject: string
  semester: number
  members: number
  description: string
}

interface CollegeRankingItem {
  rank?: number
  college: string
  studentCount: number
  averageXP: number
  totalXP: number
}

const SUGGESTED_TAGS = ['DSA', 'VTU2025', 'ExamPrep', 'LabViva', 'Placements', 'Projects']

export function Community() {
  const { user, token } = useAuth()
  const router = useRouter()

  const [activeTab, setActiveTab] = useState<'feed' | 'groups' | 'colleges'>('feed')

  // Feed State
  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [postsLoading, setPostsLoading] = useState(true)
  const [feedError, setFeedError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set())

  // Composer State
  const [draftContent, setDraftContent] = useState('')
  const [draftTags, setDraftTags] = useState<string[]>([])
  const [customTagInput, setCustomTagInput] = useState('')
  const [posting, setPosting] = useState(false)

  // Study Groups State
  const [groups, setGroups] = useState<StudyGroupItem[]>([])
  const [groupsLoading, setGroupsLoading] = useState(false)
  const [groupSemFilter, setGroupSemFilter] = useState<string>('all')
  const [joinedGroupIds, setJoinedGroupIds] = useState<Set<string>>(new Set())
  const [showNewGroupForm, setShowNewGroupForm] = useState(false)
  const [newGroupSubject, setNewGroupSubject] = useState('')
  const [newGroupSem, setNewGroupSem] = useState<number>(Number(user?.semester) || 5)
  const [newGroupDesc, setNewGroupDesc] = useState('')
  const [creatingGroup, setCreatingGroup] = useState(false)

  // College Rankings State
  const [colleges, setColleges] = useState<CollegeRankingItem[]>([])
  const [collegesLoading, setCollegesLoading] = useState(false)

  const authHeaders = useCallback((): Record<string, string> => {
    const h: Record<string, string> = {}
    if (token) h.Authorization = `Bearer ${token}`
    return h
  }, [token])

  const fetchPosts = useCallback(async () => {
    setPostsLoading(true)
    setFeedError('')
    try {
      const url = selectedTag
        ? `/api/student/community?tag=${encodeURIComponent(selectedTag)}`
        : '/api/student/community'
      const res = await fetch(url, { headers: authHeaders(), credentials: 'include' })
      if (!res.ok) throw new Error('Unable to load community discussions.')
      const data = await res.json()
      setPosts(Array.isArray(data.posts) ? data.posts : [])
    } catch (err) {
      setFeedError(err instanceof Error ? err.message : 'Could not fetch posts.')
    } finally {
      setPostsLoading(false)
    }
  }, [selectedTag, authHeaders])

  const fetchGroups = useCallback(async () => {
    setGroupsLoading(true)
    try {
      const url =
        groupSemFilter !== 'all'
          ? `/api/student/community/groups?semester=${encodeURIComponent(groupSemFilter)}`
          : '/api/student/community/groups'
      const res = await fetch(url, { headers: authHeaders(), credentials: 'include' })
      if (res.ok) {
        const data = await res.json()
        setGroups(Array.isArray(data.groups) ? data.groups : [])
      }
    } catch (err) {
      console.error('Failed to fetch study groups:', err)
    } finally {
      setGroupsLoading(false)
    }
  }, [groupSemFilter, authHeaders])

  const fetchColleges = useCallback(async () => {
    setCollegesLoading(true)
    try {
      const res = await fetch('/api/community/college-rankings', {
        headers: authHeaders(),
        credentials: 'include',
      })
      if (res.ok) {
        const data = await res.json()
        setColleges(Array.isArray(data.rankings) ? data.rankings : [])
      }
    } catch (err) {
      console.error('Failed to fetch college rankings:', err)
    } finally {
      setCollegesLoading(false)
    }
  }, [authHeaders])

  useEffect(() => {
    if (activeTab === 'feed') fetchPosts()
    else if (activeTab === 'groups') fetchGroups()
    else if (activeTab === 'colleges') fetchColleges()
  }, [activeTab, fetchPosts, fetchGroups, fetchColleges])

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!draftContent.trim() || posting) return

    setPosting(true)
    setFeedError('')
    try {
      const extraTags = customTagInput
        .split(',')
        .map((t) => t.replace(/^#/, '').trim())
        .filter(Boolean)
      const tags = Array.from(new Set([...draftTags, ...extraTags]))

      const res = await fetch('/api/student/community/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        credentials: 'include',
        body: JSON.stringify({
          title: draftContent.trim(),
          tags,
          category: 'General',
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data?.error || 'Could not publish post.')
      }

      if (data.xpGained) showXPToast(data.xpGained, 'FORUM_POST')
      if (data.leveledUp) showLevelUpToast(data.level)

      setDraftContent('')
      setDraftTags([])
      setCustomTagInput('')
      await fetchPosts()
    } catch (err) {
      setFeedError(err instanceof Error ? err.message : 'Unable to publish post.')
    } finally {
      setPosting(false)
    }
  }

  const handleToggleLike = async (post: CommunityPost) => {
    const alreadyLiked = likedIds.has(post.id)
    const action = alreadyLiked ? 'unlike' : 'like'

    setLikedIds((prev) => {
      const next = new Set(prev)
      if (alreadyLiked) next.delete(post.id)
      else next.add(post.id)
      return next
    })
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? { ...p, likes: Math.max(0, p.likes + (alreadyLiked ? -1 : 1)) }
          : p
      )
    )

    try {
      await fetch('/api/student/community', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        credentials: 'include',
        body: JSON.stringify({ postId: post.id, action }),
      })
    } catch {
      // Non-fatal UI sync failure
    }
  }

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newGroupSubject.trim() || !newGroupDesc.trim() || creatingGroup) return

    setCreatingGroup(true)
    try {
      const res = await fetch('/api/student/community/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        credentials: 'include',
        body: JSON.stringify({
          subject: newGroupSubject.trim(),
          semester: newGroupSem,
          description: newGroupDesc.trim(),
        }),
      })
      if (res.ok) {
        const data = await res.json()
        if (data?.group) {
          setGroups((prev) => [data.group, ...prev])
          setJoinedGroupIds((prev) => new Set(prev).add(data.group.id))
        }
        setNewGroupSubject('')
        setNewGroupDesc('')
        setShowNewGroupForm(false)
        showXPToast(15, 'STUDY_GROUP_CREATED')
      }
    } catch (err) {
      console.error('Failed to create study group:', err)
    } finally {
      setCreatingGroup(false)
    }
  }

  const handleJoinToggle = async (group: StudyGroupItem) => {
    const joined = joinedGroupIds.has(group.id)
    const action = joined ? 'leave' : 'join'

    setJoinedGroupIds((prev) => {
      const next = new Set(prev)
      if (joined) next.delete(group.id)
      else next.add(group.id)
      return next
    })

    setGroups((prev) =>
      prev.map((g) =>
        g.id === group.id
          ? { ...g, members: Math.max(1, g.members + (joined ? -1 : 1)) }
          : g
      )
    )

    try {
      await fetch('/api/student/community/groups', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        credentials: 'include',
        body: JSON.stringify({ groupId: group.id, action }),
      })
    } catch {
      // Keep graceful UI fallback
    }
  }

  const semesterSubjects = useMemo(
    () => getSubjectsForSemester(newGroupSem),
    [newGroupSem]
  )

  const extractedTags = useMemo(() => {
    const map = new Map<string, number>()
    posts.forEach((p) => {
      (p.tags || []).forEach((t) => {
        map.set(t, (map.get(t) || 0) + 1)
      })
    })
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag]) => tag)
  }, [posts])

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return posts
    return posts.filter((p) => {
      const hay = [p.author, p.content, p.role, ...(p.tags || [])].join(' ').toLowerCase()
      return hay.includes(q)
    })
  }, [posts, searchQuery])

  return (
    <div className="space-y-6 pb-8">
      <WorkspaceHeader
        title="Community"
        description="Ask VTU peer questions, form semester study circles, and track college standings"
        actions={
          <div className="relative inline-flex items-center gap-1 p-1 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10">
            {([
              { id: 'feed', label: 'Campus Feed' },
              { id: 'groups', label: 'Study Circles' },
              { id: 'colleges', label: 'Colleges' },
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
                      layoutId="community-tab-pill"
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
        {activeTab === 'feed' && (
          <motion.div
            key="community-feed"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
          >
            {/* Left Main Stream */}
            <div className="lg:col-span-8 space-y-4">
              {/* Inline Discussion Composer */}
              <form
                onSubmit={handlePublishPost}
                className="bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <MentorAvatar
                    name={user?.name || 'You'}
                    avatar={user?.avatarUrl}
                    frameKey={user?.equippedFrame}
                    sizeClass="w-10 h-10 rounded-xl"
                    textClass="text-xs"
                    compact
                  />
                  <textarea
                    rows={2}
                    value={draftContent}
                    onChange={(e) => setDraftContent(e.target.value)}
                    placeholder="Share a VTU study tip, exam doubt, or project resource..."
                    className="flex-1 resize-none bg-[#F5F5F6] dark:bg-[#1F2229] border border-transparent focus:border-[#2563EB]/40 focus:bg-white dark:focus:bg-[#16181D] rounded-xl p-3 text-sm text-[#151515] dark:text-white placeholder-[#858585] outline-none transition-colors"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {SUGGESTED_TAGS.map((tag) => {
                      const picked = draftTags.includes(tag)
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() =>
                            setDraftTags((prev) =>
                              picked ? prev.filter((t) => t !== tag) : [...prev, tag]
                            )
                          }
                          className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                            picked
                              ? 'bg-[#EFF6FF] dark:bg-[#2563EB]/15 border-[#2563EB] text-[#2563EB] font-semibold'
                              : 'bg-[#F5F5F6] dark:bg-[#1F2229] border-transparent text-[#858585] hover:text-[#151515]'
                          }`}
                        >
                          #{tag}
                        </button>
                      )
                    })}
                    <input
                      type="text"
                      value={customTagInput}
                      onChange={(e) => setCustomTagInput(e.target.value)}
                      placeholder="+ custom tag"
                      className="w-24 h-7 px-2.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] text-[11px] text-[#151515] dark:text-white placeholder-[#858585] outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!draftContent.trim() || posting}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] dark:hover:bg-[#2563EB] dark:hover:text-white text-white text-xs font-semibold transition-colors disabled:opacity-45 cursor-pointer"
                  >
                    {posting ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                    <span>Publish Post</span>
                  </button>
                </div>
              </form>

              {feedError && (
                <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 px-4 py-2.5 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                  <AlertCircle size={14} />
                  <span>{feedError}</span>
                </div>
              )}

              {/* Search & Active Tag Filter */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#858585]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search discussions..."
                    className="w-full h-9 pl-9 pr-3.5 rounded-full bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-xs text-[#151515] dark:text-white placeholder-[#858585] outline-none focus:border-[#2563EB]"
                  />
                </div>

                {selectedTag && (
                  <button
                    type="button"
                    onClick={() => setSelectedTag(null)}
                    className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] text-xs font-semibold cursor-pointer"
                  >
                    <span>Filtered by #{selectedTag}</span>
                    <X size={12} />
                  </button>
                )}
              </div>

              {/* Posts Feed */}
              {postsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-36 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] animate-pulse"
                    />
                  ))}
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="text-center py-14 bg-white dark:bg-[#16181D] border border-dashed border-[#ECEDEF] dark:border-white/10 rounded-2xl px-6">
                  <Sparkles size={22} className="mx-auto text-[#858585] mb-2" />
                  <p className="text-sm font-bold text-[#151515] dark:text-white">
                    No discussions yet
                  </p>
                  <p className="text-xs text-[#858585] mt-1">
                    Start the first conversation above to earn XP and connect with VTU peers.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredPosts.map((post, idx) => {
                    const liked = likedIds.has(post.id)
                    return (
                      <motion.article
                        key={post.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.2,
                          delay: Math.min(idx * 0.03, 0.2),
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-5 space-y-3.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <MentorAvatar
                              name={post.author}
                              avatar={post.avatar}
                              frameKey={post.equippedFrame}
                              sizeClass="w-10 h-10 rounded-xl"
                              textClass="text-xs"
                              compact
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-[#151515] dark:text-white truncate">
                                  {post.author}
                                </span>
                                {post.authorRole === 'MENTOR' && (
                                  <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[10px] font-bold">
                                    Mentor
                                  </span>
                                )}
                                {post.equippedTitle && post.equippedTitle !== 'Newcomer' && (
                                  <span className="px-2 py-0.5 rounded-full bg-[#F5F5F6] dark:bg-[#1F2229] text-[#71717A] dark:text-slate-300 text-[10px] font-semibold">
                                    {post.equippedTitle}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-[#858585] truncate">
                                {post.role} · {post.time}
                              </p>
                            </div>
                          </div>
                        </div>

                        <p className="text-sm leading-relaxed text-[#151515]/90 dark:text-slate-200 whitespace-pre-wrap">
                          {post.content}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#ECEDEF] dark:border-white/10">
                          <div className="flex flex-wrap gap-1.5">
                            {(post.tags || []).map((tag) => (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => setSelectedTag(tag)}
                                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] text-[11px] font-medium text-[#858585] hover:text-[#151515] transition-colors cursor-pointer"
                              >
                                <Hash size={10} />
                                {tag}
                              </button>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleLike(post)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                              liked
                                ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 text-rose-600'
                                : 'bg-[#F5F5F6] dark:bg-[#1F2229] border-transparent text-[#858585] hover:text-[#151515]'
                            }`}
                          >
                            <Heart size={13} className={liked ? 'fill-rose-500 text-rose-500' : ''} />
                            <span>{post.likes}</span>
                          </button>
                        </div>
                      </motion.article>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Right Helpful Rail */}
            <aside className="lg:col-span-4 space-y-4">
              <div className="bg-[#FAFAFB] dark:bg-[#1F2229]/70 border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#858585]">
                  Trending Topics
                </h3>
                {extractedTags.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {extractedTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                          selectedTag === tag
                            ? 'bg-[#151515] dark:bg-white text-white dark:text-[#151515] border-[#151515]'
                            : 'bg-white dark:bg-[#16181D] border-[#ECEDEF] dark:border-white/10 text-[#151515] dark:text-slate-200 hover:border-[#2563EB]/40'
                        }`}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#858585]">
                    Post with hashtags like #DSA or #VTU2025 to start topic threads.
                  </p>
                )}
              </div>

              <div className="bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#151515] dark:text-white">
                  Explore Scholar Standings
                </h3>
                <p className="text-xs text-[#858585] leading-relaxed">
                  See top VTU learners across branches, track streaks, and inspect your XP rank.
                </p>
                <button
                  type="button"
                  onClick={() => router.push('/student/leaderboard')}
                  className="w-full h-9 rounded-xl bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] text-xs font-semibold text-[#151515] dark:text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Open Leaderboard</span>
                  <ArrowUpRight size={13} />
                </button>
              </div>
            </aside>
          </motion.div>
        )}

        {activeTab === 'groups' && (
          <motion.div
            key="community-groups"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <select
                  aria-label="Filter groups by semester"
                  value={groupSemFilter}
                  onChange={(e) => setGroupSemFilter(e.target.value)}
                  className="h-9 px-3.5 rounded-full bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white outline-none focus:border-[#2563EB] cursor-pointer"
                >
                  <option value="all">All Semesters</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={String(s)}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setShowNewGroupForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Plus size={14} />
                <span>{showNewGroupForm ? 'Close' : 'New Study Circle'}</span>
              </button>
            </div>

            {showNewGroupForm && (
              <form
                onSubmit={handleCreateGroup}
                className="bg-[#FAFAFB] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-5 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-semibold text-[#151515] dark:text-white">
                      Subject or Study Focus
                    </label>
                    <input
                      type="text"
                      list="vtu-sem-subjects"
                      value={newGroupSubject}
                      onChange={(e) => setNewGroupSubject(e.target.value)}
                      placeholder="e.g. Computer Networks Module 3 Prep"
                      className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-xs sm:text-sm text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
                    />
                    <datalist id="vtu-sem-subjects">
                      {semesterSubjects.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#151515] dark:text-white">
                      Semester
                    </label>
                    <select
                      value={newGroupSem}
                      onChange={(e) => setNewGroupSem(Number(e.target.value))}
                      className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white outline-none"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>
                          Semester {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#151515] dark:text-white">
                    Study Circle Goal
                  </label>
                  <textarea
                    rows={2}
                    value={newGroupDesc}
                    onChange={(e) => setNewGroupDesc(e.target.value)}
                    placeholder="What topics, lab programs, or past papers will this group tackle?"
                    className="w-full rounded-xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 p-3 text-xs sm:text-sm text-[#151515] dark:text-white outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!newGroupSubject.trim() || !newGroupDesc.trim() || creatingGroup}
                    className="inline-flex items-center gap-1.5 h-9 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors disabled:opacity-45 cursor-pointer"
                  >
                    {creatingGroup ? <Loader2 size={13} className="animate-spin" /> : null}
                    <span>Create Study Circle (+15 XP)</span>
                  </button>
                </div>
              </form>
            )}

            {groupsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-44 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] animate-pulse"
                  />
                ))}
              </div>
            ) : groups.length === 0 ? (
              <div className="text-center py-14 bg-white dark:bg-[#16181D] border border-dashed border-[#ECEDEF] dark:border-white/10 rounded-2xl px-6">
                <BookOpen size={24} className="mx-auto text-[#858585] mb-2" />
                <p className="text-sm font-bold text-[#151515] dark:text-white">
                  No study circles found
                </p>
                <p className="text-xs text-[#858585] mt-1">
                  Create a study circle for your semester subjects to collaborate with peers.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {groups.map((group) => {
                  const joined = joinedGroupIds.has(group.id)
                  return (
                    <div
                      key={group.id}
                      className="bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] text-[11px] font-semibold">
                            Semester {group.semester}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#858585] tabular-nums">
                            <Users size={12} />
                            {group.members} {group.members === 1 ? 'member' : 'members'}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-[#151515] dark:text-white">
                          {group.subject}
                        </h4>
                        <p className="text-xs text-[#858585] leading-relaxed line-clamp-3">
                          {group.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleJoinToggle(group)}
                        className={`w-full h-9 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          joined
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50'
                            : 'bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white'
                        }`}
                      >
                        {joined ? (
                          <>
                            <Check size={13} />
                            <span>Joined Circle</span>
                          </>
                        ) : (
                          <span>Join Circle</span>
                        )}
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'colleges' && (
          <motion.div
            key="community-colleges"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-[#ECEDEF] dark:border-white/10 bg-white dark:bg-[#16181D] overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Building2 size={15} className="text-[#2563EB]" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#151515] dark:text-white">
                  Campus & Institution Standings
                </h2>
              </div>
              <button
                type="button"
                onClick={() => router.push('/student/leaderboard')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                <span>Individual Standings</span>
                <ArrowUpRight size={12} />
              </button>
            </div>

            {collegesLoading ? (
              <div className="p-6 space-y-3 animate-pulse">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-12 rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
                ))}
              </div>
            ) : colleges.length === 0 ? (
              <div className="py-12 px-6 text-center text-xs text-[#858585]">
                No institution rankings available yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#ECEDEF] dark:border-white/10 text-[11px] font-semibold uppercase tracking-wider text-[#858585]">
                      <th className="py-3 pl-5 pr-3 w-16">Rank</th>
                      <th className="py-3 px-3">Institution</th>
                      <th className="py-3 px-3 text-right">Scholars</th>
                      <th className="py-3 px-3 hidden sm:table-cell text-right">Avg XP</th>
                      <th className="py-3 pl-3 pr-5 text-right">Total XP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEDEF] dark:divide-white/10 text-sm">
                    {colleges.map((c, idx) => (
                      <tr
                        key={c.college}
                        className="hover:bg-[#FAFAFB] dark:hover:bg-[#1F2229]/50 transition-colors"
                      >
                        <td className="py-3.5 pl-5 pr-3 font-bold text-xs tabular-nums text-[#858585]">
                          {c.rank || idx + 1}
                        </td>
                        <td className="py-3.5 px-3 font-bold text-xs sm:text-sm text-[#151515] dark:text-white">
                          {c.college}
                        </td>
                        <td className="py-3.5 px-3 text-right text-xs font-medium text-[#858585] tabular-nums">
                          {c.studentCount}
                        </td>
                        <td className="py-3.5 px-3 hidden sm:table-cell text-right text-xs font-semibold text-[#151515] dark:text-slate-200 tabular-nums">
                          {c.averageXP.toLocaleString()}
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-right text-xs sm:text-sm font-bold text-[#2563EB] tabular-nums">
                          {c.totalXP.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
