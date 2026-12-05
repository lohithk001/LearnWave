'use client'

import React, { useEffect, useState } from 'react'
import { getAvatarFrameSpec } from '@/frontend/lib/avatar-frames'

export interface FramedAvatarProps {
  name: string
  avatarUrl?: string | null
  frameKey?: string | null
  /** Tailwind width/height classes such as "w-12 h-12" or "h-32 w-32" */
  sizeClass?: string
  /** Border radius class applied in ring/default mode */
  roundedClass?: string
  /** Font size class for initials fallback */
  textClass?: string
  /** Background & text classes for initials container */
  fallbackClass?: string
  /** Adds subtle status indicator dot (for mentor lists) */
  showStatus?: boolean
  isOnline?: boolean
  /** Scales illustrated frame outward around compact avatars (e.g. topbar / table rows) */
  compact?: boolean
  className?: string
}

export function FramedAvatar({
  name,
  avatarUrl,
  frameKey,
  sizeClass = 'w-12 h-12',
  roundedClass = 'rounded-2xl',
  textClass = 'text-base',
  fallbackClass = 'bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[#2563EB]',
  showStatus = false,
  isOnline = false,
  compact = false,
  className = '',
}: FramedAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false)

  useEffect(() => {
    setImgFailed(false)
  }, [avatarUrl])

  const initials =
    name
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'LW'

  const frameSpec = getAvatarFrameSpec(frameKey)
  const isIllustrated = frameSpec.category === 'illustrated' && Boolean(frameSpec.imageUrl)

  const avatarContent =
    avatarUrl && !imgFailed ? (
      <img
        src={avatarUrl}
        alt={name}
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover"
      />
    ) : (
      <span>{initials}</span>
    )

  if (isIllustrated && frameSpec.imageUrl) {
    const innerPct = `${frameSpec.avatarScalePct ?? 73}%`
    return (
      <div
        className={`relative ${sizeClass} shrink-0 select-none flex items-center justify-center ${className}`}
      >
        <div
          style={compact ? undefined : { width: innerPct, height: innerPct }}
          className={`${
            compact ? 'w-full h-full' : ''
          } rounded-full overflow-hidden flex items-center justify-center font-bold ${textClass} ${fallbackClass}`}
        >
          {avatarContent}
        </div>

        <img
          src={frameSpec.imageUrl}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 w-full h-full object-contain z-10 select-none ${
            compact ? 'scale-[1.36]' : ''
          }`}
        />

        {showStatus && (
          <span
            title={isOnline ? 'Available Today' : 'By Schedule'}
            className={`absolute bottom-0.5 right-0.5 z-20 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-[#16181D] ${
              isOnline ? 'bg-emerald-500' : 'bg-zinc-400'
            }`}
          />
        )}
      </div>
    )
  }

  const borderClass =
    frameSpec.key && frameSpec.ringStyle
      ? frameSpec.ringStyle
      : 'border border-[#ECEDEF] dark:border-white/10'

  return (
    <div
      className={`relative ${sizeClass} ${roundedClass} ${borderClass} overflow-hidden flex items-center justify-center font-bold ${textClass} ${fallbackClass} shrink-0 select-none ${className}`}
    >
      {avatarContent}

      {showStatus && (
        <span
          title={isOnline ? 'Available Today' : 'By Schedule'}
          className={`absolute bottom-0.5 right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-[#16181D] ${
            isOnline ? 'bg-emerald-500' : 'bg-zinc-400'
          }`}
        />
      )}
    </div>
  )
}
