'use client'

import React from 'react'
import { DockChatDotsIcon, DockSettingsHexIcon } from './DockIcons'
import { FramedAvatar } from '@/frontend/components/ui/FramedAvatar'
import { getAvatarFrameSpec } from '@/frontend/lib/avatar-frames'

export interface DockNavItem {
  id: string
  label: string
  icon: React.ReactNode
  inactiveAccent?: string
}

interface FloatingDockProps {
  expanded?: boolean
  primaryItems: DockNavItem[]
  secondaryItems?: DockNavItem[]
  activeId: string
  onSelect: (id: string) => void
  avatarUrl?: string | null
  frameKey?: string | null
  userName?: string
  initials: string
  profileActive?: boolean
  settingsActive?: boolean
  messagesActive?: boolean
  showMessages?: boolean
  onProfileClick: () => void
  onSettingsClick: () => void
  onMessagesClick?: () => void
}

function DockTileButton({
  item,
  isActive,
  expanded,
  onClick,
}: {
  item: DockNavItem
  isActive: boolean
  expanded?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={item.label}
      aria-current={isActive ? 'page' : undefined}
      className={`group relative flex items-center gap-3 rounded-[13px] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
        expanded ? 'w-full px-3 py-2.5' : 'w-[42px] h-[42px] justify-center'
      } ${
        isActive
          ? 'bg-[#2563EB] text-white border border-[#2563EB] shadow-[0_6px_14px_rgba(37,99,235,0.32)]'
          : `bg-[#FCFCFD] dark:bg-[#1F2229] border border-[#EFF0F2] dark:border-white/10 shadow-[0_2px_6px_rgba(0,0,0,0.045)] hover:bg-white hover:shadow-[0_4px_10px_rgba(0,0,0,0.07)] ${
              item.inactiveAccent || 'text-[#26282C] dark:text-slate-200'
            }`
      }`}
    >
      <span className="shrink-0 transition-transform duration-150 group-hover:scale-105 flex items-center justify-center">
        {item.icon}
      </span>
      {expanded ? (
        <span className="text-[13px] font-medium truncate">{item.label}</span>
      ) : (
        <span className="pointer-events-none hidden md:group-hover:flex items-center absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-[#151515] text-white text-[11px] font-medium whitespace-nowrap shadow-md z-50">
          {item.label}
        </span>
      )}
    </button>
  )
}

export function FloatingDock({
  expanded = false,
  primaryItems,
  secondaryItems = [],
  activeId,
  onSelect,
  avatarUrl,
  frameKey,
  userName,
  initials,
  profileActive = false,
  settingsActive = false,
  messagesActive = false,
  showMessages = true,
  onProfileClick,
  onSettingsClick,
  onMessagesClick,
}: FloatingDockProps) {
  return (
    <aside
      aria-label="Primary navigation"
      className={`flex fixed left-2.5 sm:left-4 top-3 sm:top-4 bottom-3 sm:bottom-4 z-50 flex-col justify-between items-center transition-all duration-200 ${
        expanded ? 'w-[220px]' : 'w-[58px]'
      }`}
    >
      {/* Top Navigation Floating Capsule */}
      <nav
        aria-label="Workspace sections"
        className="w-full bg-white dark:bg-[#16181D] border border-white/90 dark:border-white/10 rounded-[22px] p-2 shadow-[0_6px_24px_rgba(15,23,42,0.055)] flex flex-col items-center gap-2"
      >
        {primaryItems.map((item) => (
          <DockTileButton
            key={item.id}
            item={item}
            isActive={activeId === item.id}
            expanded={expanded}
            onClick={() => onSelect(item.id)}
          />
        ))}

        {secondaryItems.length > 0 && (
          <>
            <div className="w-6 h-px bg-[#ECEDEF] dark:bg-white/10 my-0.5" aria-hidden="true" />
            {secondaryItems.map((item) => (
              <DockTileButton
                key={item.id}
                item={item}
                isActive={activeId === item.id}
                expanded={expanded}
                onClick={() => onSelect(item.id)}
              />
            ))}
          </>
        )}
      </nav>

      {/* Bottom Utility Floating Capsule (Avatar + Settings + Messages) */}
      <div className="w-full bg-white dark:bg-[#16181D] border border-white/90 dark:border-white/10 rounded-[22px] p-2 shadow-[0_6px_24px_rgba(15,23,42,0.055)] flex flex-col items-center gap-2">
        {(() => {
          const frameSpec = getAvatarFrameSpec(frameKey)
          const isIllustrated = frameSpec.category === 'illustrated'
          const hasCustomFrame = Boolean(frameSpec.key)
          const activeRingRadius = isIllustrated ? 'rounded-full' : 'rounded-[13px]'
          return (
            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Profile"
              className={`group relative flex items-center gap-3 ${activeRingRadius} transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                expanded ? 'w-full px-2 py-1.5' : 'w-[42px] h-[42px] justify-center'
              } ${
                profileActive
                  ? hasCustomFrame
                    ? 'ring-2 ring-[#2563EB]/75 ring-offset-2 ring-offset-white dark:ring-offset-[#16181D]'
                    : 'ring-2 ring-[#2563EB]'
                  : 'hover:ring-2 hover:ring-[#ECEDEF] dark:hover:ring-white/20'
              }`}
            >
              <FramedAvatar
                name={userName || initials || 'Profile'}
                avatarUrl={avatarUrl}
                frameKey={frameKey}
                sizeClass={isIllustrated ? 'w-[46px] h-[46px]' : 'w-[42px] h-[42px]'}
                roundedClass="rounded-[13px]"
                textClass="text-xs font-bold"
                fallbackClass="bg-[#151515] text-white"
              />
              {expanded ? (
                <span className="text-[13px] font-medium text-[#151515] dark:text-white truncate">
                  {userName || 'Profile'}
                </span>
              ) : (
                <span className="pointer-events-none hidden md:group-hover:flex items-center absolute left-[calc(100%+12px)] top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-[#151515] text-white text-[11px] font-medium whitespace-nowrap shadow-md z-50">
                  {userName || 'Profile'}
                </span>
              )}
            </button>
          )
        })()}

        <div className="w-6 h-px bg-[#ECEDEF] dark:bg-white/10 my-0.5" aria-hidden="true" />

        <DockTileButton
          item={{
            id: 'settings',
            label: 'Settings',
            icon: <DockSettingsHexIcon size={19} />,
          }}
          isActive={settingsActive}
          expanded={expanded}
          onClick={onSettingsClick}
        />

        {showMessages && onMessagesClick && (
          <DockTileButton
            item={{
              id: 'messages',
              label: 'Messages',
              icon: <DockChatDotsIcon size={19} />,
            }}
            isActive={messagesActive}
            expanded={expanded}
            onClick={onMessagesClick}
          />
        )}
      </div>
    </aside>
  )
}
