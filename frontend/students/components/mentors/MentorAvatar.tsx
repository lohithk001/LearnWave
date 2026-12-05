'use client'

import React from 'react'
import { FramedAvatar } from '@/frontend/components/ui/FramedAvatar'

interface MentorAvatarProps {
  name: string
  avatar?: string | null
  frameKey?: string | null
  sizeClass?: string
  textClass?: string
  showStatus?: boolean
  isOnline?: boolean
  compact?: boolean
}

export function MentorAvatar({
  name,
  avatar,
  frameKey,
  sizeClass = 'w-12 h-12 rounded-2xl',
  textClass = 'text-base',
  showStatus = false,
  isOnline = false,
  compact = false,
}: MentorAvatarProps) {
  return (
    <FramedAvatar
      name={name}
      avatarUrl={avatar}
      frameKey={frameKey}
      sizeClass={sizeClass}
      roundedClass=""
      textClass={textClass}
      showStatus={showStatus}
      isOnline={isOnline}
      compact={compact}
    />
  )
}
