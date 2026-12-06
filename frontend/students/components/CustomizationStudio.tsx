'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Camera,
  Check,
  Lock,
  Sparkles,
  Trash2,
  Award,
  Loader2,
  ArrowUpRight,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { WorkspaceHeader } from '@/frontend/components/layout/WorkspacePrimitives'
import { FramedAvatar } from '@/frontend/components/ui/FramedAvatar'
import {
  AVATAR_FRAMES,
  ILLUSTRATED_AVATAR_FRAMES,
  RING_AVATAR_FRAMES,
  getAvatarFrameSpec,
} from '@/frontend/lib/avatar-frames'
import { LEVEL_REWARDS } from '@/frontend/lib/level-rewards'
import { xpForLevel } from '@/frontend/lib/xp-config'

interface CollectibleAvatar {
  id: string
  name: string
  image_url: string
  rarity: string
  isUnlocked: boolean
  isEquipped: boolean
}

export function CustomizationStudio() {
  const { user, token, updateUser } = useAuth()
  const router = useRouter()

  const [selectedTitle, setSelectedTitle] = useState(user?.equippedTitle || 'Newcomer')
  const [selectedFrame, setSelectedFrame] = useState(user?.equippedFrame || '')
  const [unlockedFrameKeys, setUnlockedFrameKeys] = useState<Set<string>>(
    () => new Set(AVATAR_FRAMES.filter((f) => f.levelRequired <= 1).map((f) => f.key))
  )
  const [avatars, setAvatars] = useState<CollectibleAvatar[]>([])
  const [uploading, setUploading] = useState(false)
  const [savingKey, setSavingKey] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      setSelectedTitle(user.equippedTitle || 'Newcomer')
      setSelectedFrame(user.equippedFrame || '')
    }
  }, [user])

  const authHeaders = useCallback(
    (json = true): Record<string, string> => {
      const h: Record<string, string> = {}
      if (json) h['Content-Type'] = 'application/json'
      if (token) h.Authorization = `Bearer ${token}`
      return h
    },
    [token]
  )

  useEffect(() => {
    fetch('/api/student/profile/frame', { headers: authHeaders(false), credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.frames)) {
          const keys = new Set<string>([''])
          d.frames.forEach((f: any) => {
            if (f?.cosmetics?.key) keys.add(f.cosmetics.key)
          })
          setUnlockedFrameKeys(keys)
        }
      })
      .catch(() => {})

    fetch('/api/gamification/avatars', { headers: authHeaders(false), credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.avatars)) setAvatars(d.avatars)
      })
      .catch(() => {})
  }, [authHeaders])

  const activeFrameSpec = getAvatarFrameSpec(selectedFrame)
  const currentLevel = user?.level || 1
  const currentXp = user?.xp || 0
  const nextLevelXp = xpForLevel(currentLevel + 1)
  const levelPct = nextLevelXp > 0 ? Math.min(100, Math.round((currentXp / nextLevelXp) * 100)) : 100

  const handleEquipTitle = async (title: string) => {
    setSavingKey(`title:${title}`)
    try {
      const res = await fetch('/api/student/profile/title', {
        method: 'PATCH',
        headers: authHeaders(true),
        credentials: 'include',
        body: JSON.stringify({ title }),
      })
      if (!res.ok) throw new Error('Could not equip title.')
      setSelectedTitle(title)
      updateUser({ equippedTitle: title })
      toast.success(`Equipped "${title}"`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setSavingKey(null)
    }
  }

  const handleEquipFrame = async (frameKey: string) => {
    setSavingKey(`frame:${frameKey}`)
    try {
      const res = await fetch('/api/student/profile/frame', {
        method: 'PATCH',
        headers: authHeaders(true),
        credentials: 'include',
        body: JSON.stringify({ frameKey }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Could not equip frame.')
      setSelectedFrame(frameKey)
      updateUser({ equippedFrame: frameKey || null })
      toast.success(frameKey ? 'Avatar frame equipped' : 'Frame reset to default')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Frame update failed')
    } finally {
      setSavingKey(null)
    }
  }

  const handleEquipCollectibleAvatar = async (av: CollectibleAvatar) => {
    setSavingKey(`avatar:${av.id}`)
    try {
      const res = await fetch('/api/gamification/avatars', {
        method: 'POST',
        headers: authHeaders(true),
        credentials: 'include',
        body: JSON.stringify({ avatarId: av.id }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Could not equip avatar.')
      setAvatars((prev) =>
        prev.map((item) => ({ ...item, isEquipped: item.id === av.id }))
      )
      updateUser({ avatarUrl: av.image_url })
      toast.success(`Equipped ${av.name}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not equip avatar')
    } finally {
      setSavingKey(null)
    }
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be smaller than 2MB.')
      return
    }
    setUploading(true)
    const body = new FormData()
    body.append('file', file)
    try {
      const res = await fetch('/api/student/profile/avatar', {
        method: 'POST',
        headers: authHeaders(false),
        credentials: 'include',
        body,
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Upload failed.')
      updateUser({ avatarUrl: data.avatarUrl })
      toast.success('Custom profile photo updated')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handlePhotoRemove = async () => {
    setUploading(true)
    try {
      const res = await fetch('/api/student/profile/avatar', {
        method: 'DELETE',
        headers: authHeaders(false),
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Could not remove photo.')
      updateUser({ avatarUrl: undefined })
      toast.success('Photo removed')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Remove failed')
    } finally {
      setUploading(false)
    }
  }

  const allTitleTiers = [
    { level: 1, title: 'Newcomer', bonusMessage: 'Default scholar title' },
    ...LEVEL_REWARDS.filter((r) => r.title !== 'Newcomer'),
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-8">
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => router.push('/student/profile')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#71717A] hover:text-[#151515] dark:hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Back to Profile</span>
        </button>

        <WorkspaceHeader
          title="Profile Customization"
          description="Preview and equip your avatar photo, cosmetic frames, and milestone scholar titles"
          actions={
            <button
              type="button"
              onClick={() => router.push('/student/rewards')}
              className="h-9 px-3.5 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles size={13} className="text-[#2563EB]" />
              <span>Reward Roadmap</span>
              <ArrowUpRight size={12} />
            </button>
          }
        />
      </div>

      {/* Live Preview Stage */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] p-4 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6"
      >
        <div className="flex items-center gap-4 sm:gap-5 min-w-0">
          <FramedAvatar
            name={user?.name || 'Student'}
            avatarUrl={user?.avatarUrl}
            frameKey={selectedFrame}
            sizeClass="w-20 h-20 sm:w-24 sm:h-24"
            textClass="text-xl sm:text-2xl"
          />

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB] text-[11px] font-semibold">
                <Award size={12} />
                <span>{selectedTitle}</span>
              </div>
              {activeFrameSpec.key && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#F5F5F6] dark:bg-white/10 text-[11px] font-medium text-[#71717A] dark:text-slate-300">
                  {activeFrameSpec.name}
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-[#151515] dark:text-white truncate">
              {user?.name || 'Student'}
            </h2>
            <p className="text-xs text-[#71717A] truncate">
              {user?.branch || 'Engineering'} · Semester {user?.semester || 5} · Level {currentLevel}
            </p>
          </div>
        </div>

        <div className="w-full md:w-64 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-[#71717A] tabular-nums">
            <span>Level {currentLevel} progress</span>
            <span className="font-semibold text-[#151515] dark:text-white">
              {currentXp.toLocaleString()} / {nextLevelXp.toLocaleString()} XP
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#ECEDEF] dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2563EB] transition-all duration-500"
              style={{ width: `${levelPct}%` }}
            />
          </div>
        </div>
      </motion.section>

      {/* Section 1: Custom Photo & Collectible Avatars */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECEDEF] dark:border-white/10 pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#151515] dark:text-white">
              Profile Photo & Collectible Avatars
            </h3>
            <p className="text-xs text-[#71717A]">
              Upload a personal photo or equip an unlocked scholar avatar
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="file"
              accept="image/*"
              id="custom-avatar-upload"
              className="hidden"
              onChange={handlePhotoUpload}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => document.getElementById('custom-avatar-upload')?.click()}
              className="h-8 px-3.5 rounded-lg bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {uploading ? <Loader2 size={13} className="animate-spin" /> : <Camera size={13} />}
              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
            </button>
            {user?.avatarUrl && (
              <button
                type="button"
                disabled={uploading}
                onClick={handlePhotoRemove}
                className="h-8 px-3 rounded-lg border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={12} />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>

        {avatars.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {avatars.map((av) => {
              const busy = savingKey === `avatar:${av.id}`
              return (
                <button
                  key={av.id}
                  type="button"
                  disabled={!av.isUnlocked || busy}
                  onClick={() => av.isUnlocked && handleEquipCollectibleAvatar(av)}
                  className={`p-3 rounded-2xl border text-center space-y-2 transition-all cursor-pointer disabled:cursor-not-allowed ${
                    av.isEquipped
                      ? 'border-[#2563EB] bg-[#EFF6FF]/60 dark:bg-[#2563EB]/15'
                      : av.isUnlocked
                      ? 'border-[#ECEDEF] dark:border-white/10 bg-white dark:bg-[#16181D] hover:border-[#2563EB]/40'
                      : 'border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#1F2229]/40 opacity-60'
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden mx-auto bg-[#F5F5F6] flex items-center justify-center">
                    <img src={av.image_url} alt={av.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-xs font-semibold text-[#151515] dark:text-white truncate">
                    {av.name}
                  </div>
                  <span className="inline-block text-[10px] font-semibold uppercase text-[#71717A]">
                    {av.isEquipped ? 'Equipped' : av.isUnlocked ? av.rarity : 'Locked'}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* Section 2: Avatar Frames (Illustrated Collection & Milestone Rings) */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECEDEF] dark:border-white/10 pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#151515] dark:text-white">
              Illustrated Collector Frames
            </h3>
            <p className="text-xs text-[#71717A]">
              Ornate circular avatar borders ready to equip on your profile
            </p>
          </div>
          {selectedFrame !== '' && (
            <button
              type="button"
              disabled={savingKey === 'frame:'}
              onClick={() => handleEquipFrame('')}
              className="h-8 px-3 rounded-lg border border-[#ECEDEF] dark:border-white/10 text-xs font-medium text-[#71717A] hover:text-[#151515] dark:hover:text-white transition-colors cursor-pointer"
            >
              Clear Frame
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {ILLUSTRATED_AVATAR_FRAMES.map((frame) => {
            const isUnlocked =
              unlockedFrameKeys.has(frame.key) || currentLevel >= frame.levelRequired
            const isEquipped = selectedFrame === frame.key
            const busy = savingKey === `frame:${frame.key}`

            return (
              <button
                key={frame.key}
                type="button"
                disabled={!isUnlocked || busy}
                onClick={() => isUnlocked && handleEquipFrame(frame.key)}
                className={`p-4 rounded-2xl border text-left flex items-center gap-4 transition-all cursor-pointer disabled:cursor-not-allowed ${
                  isEquipped
                    ? 'border-[#2563EB] bg-[#EFF6FF]/60 dark:bg-[#2563EB]/15 shadow-xs'
                    : isUnlocked
                    ? 'border-[#ECEDEF] dark:border-white/10 bg-white dark:bg-[#16181D] hover:border-[#2563EB]/45'
                    : 'border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#1F2229]/40 opacity-65'
                }`}
              >
                <FramedAvatar
                  name={user?.name || 'Student'}
                  avatarUrl={user?.avatarUrl}
                  frameKey={frame.key}
                  sizeClass="w-16 h-16"
                  textClass="text-sm"
                />

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#151515] dark:text-white truncate">
                      {frame.name}
                    </span>
                    {isEquipped ? (
                      <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-semibold">
                        <Check size={10} />
                        Active
                      </span>
                    ) : !isUnlocked ? (
                      <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-medium text-[#71717A]">
                        <Lock size={11} />
                        Lvl {frame.levelRequired}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[11px] text-[#71717A] line-clamp-2">{frame.description}</p>
                  <span className="inline-block text-[10px] font-semibold uppercase tracking-wide text-[#2563EB]">
                    {frame.rarity}
                  </span>
                </div>
              </button>
            )
          })}
        </div>

        <div className="pt-2 space-y-4">
          <div className="border-b border-[#ECEDEF] dark:border-white/10 pb-3">
            <h3 className="text-sm font-bold text-[#151515] dark:text-white">
              Milestone Ring Frames
            </h3>
            <p className="text-xs text-[#71717A]">
              Metallic profile borders earned automatically as you level up
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {RING_AVATAR_FRAMES.map((frame) => {
              const isUnlocked =
                frame.key === '' ||
                unlockedFrameKeys.has(frame.key) ||
                currentLevel >= frame.levelRequired
              const isEquipped = selectedFrame === frame.key
              const busy = savingKey === `frame:${frame.key}`

              return (
                <button
                  key={frame.key || 'default'}
                  type="button"
                  disabled={!isUnlocked || busy}
                  onClick={() => isUnlocked && handleEquipFrame(frame.key)}
                  className={`p-4 rounded-2xl border text-left space-y-3 transition-all cursor-pointer disabled:cursor-not-allowed ${
                    isEquipped
                      ? 'border-[#2563EB] bg-[#EFF6FF]/50 dark:bg-[#2563EB]/15'
                      : isUnlocked
                      ? 'border-[#ECEDEF] dark:border-white/10 bg-white dark:bg-[#16181D] hover:border-[#2563EB]/40'
                      : 'border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#1F2229]/40 opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <FramedAvatar
                      name={user?.name || 'Student'}
                      avatarUrl={user?.avatarUrl}
                      frameKey={frame.key}
                      sizeClass="w-11 h-11"
                      roundedClass="rounded-xl"
                      textClass="text-xs"
                    />
                    {isEquipped ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-semibold">
                        <Check size={10} />
                        Active
                      </span>
                    ) : !isUnlocked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#71717A]">
                        <Lock size={11} />
                        Lvl {frame.levelRequired}
                      </span>
                    ) : null}
                  </div>

                  <div>
                    <div className="text-xs font-bold text-[#151515] dark:text-white">
                      {frame.name}
                    </div>
                    <div className="text-[11px] text-[#71717A]">{frame.rarity}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Milestone Scholar Titles */}
      <section className="space-y-4">
        <div className="border-b border-[#ECEDEF] dark:border-white/10 pb-3">
          <h3 className="text-sm font-bold text-[#151515] dark:text-white">Scholar Titles</h3>
          <p className="text-xs text-[#71717A]">
            Equip any unlocked title earned from your XP level milestones
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {allTitleTiers.map((tier) => {
            const unlocked = currentLevel >= tier.level
            const equipped = selectedTitle === tier.title
            const busy = savingKey === `title:${tier.title}`

            return (
              <button
                key={`${tier.level}-${tier.title}`}
                type="button"
                disabled={!unlocked || busy}
                onClick={() => unlocked && handleEquipTitle(tier.title)}
                className={`p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer disabled:cursor-not-allowed ${
                  equipped
                    ? 'border-[#2563EB] bg-[#EFF6FF]/50 dark:bg-[#2563EB]/15'
                    : unlocked
                    ? 'border-[#ECEDEF] dark:border-white/10 bg-white dark:bg-[#16181D] hover:border-[#2563EB]/40'
                    : 'border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#1F2229]/40 opacity-65'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#151515] dark:text-white truncate">
                    {tier.title}
                  </div>
                  <div className="text-[11px] text-[#71717A] truncate mt-0.5">
                    Level {tier.level} milestone
                  </div>
                </div>

                {equipped ? (
                  <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-semibold">
                    <Check size={10} />
                    Equipped
                  </span>
                ) : !unlocked ? (
                  <Lock size={13} className="shrink-0 text-[#71717A]" />
                ) : (
                  <span className="shrink-0 text-xs font-semibold text-[#2563EB]">Equip</span>
                )}
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
