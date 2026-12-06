'use client'

import React from 'react'

interface WorkspaceHeaderProps {
  title: string
  description?: string
  actions?: React.ReactNode
}

export function WorkspaceHeader({
  title,
  description,
  actions,
}: WorkspaceHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-6">
      <div className="space-y-1 min-w-0">
        <h1 className="text-xl sm:text-[28px] font-bold tracking-[-0.025em] text-[#151515] dark:text-white leading-tight">
          {title}
        </h1>
        {description && (
          <p className="text-xs sm:text-sm text-[#858585] leading-snug">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {actions}
        </div>
      )}
    </div>
  )
}

interface WorkspaceCardProps {
  children: React.ReactNode
  className?: string
}

export function WorkspaceCard({ children, className = '' }: WorkspaceCardProps) {
  return (
    <div
      className={`bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl p-4 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)] ${className}`}
    >
      {children}
    </div>
  )
}

interface AttributeTileProps {
  label: string
  value: React.ReactNode
  badge?: string
}

export function AttributeTile({ label, value, badge }: AttributeTileProps) {
  return (
    <div className="bg-[#F5F5F6] dark:bg-[#1F2229] rounded-xl px-3.5 py-2.5 space-y-1 border border-transparent hover:border-[#ECEDEF] dark:hover:border-white/10 transition-colors">
      <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#858585]">
        <span className="truncate">{label}</span>
        {badge && <span className="shrink-0 text-[10px] font-semibold text-[#858585]">{badge}</span>}
      </div>
      <div className="text-[13px] font-semibold text-[#151515] dark:text-white truncate">
        {value}
      </div>
    </div>
  )
}
