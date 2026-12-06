'use client'

import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LayoutGrid, X } from 'lucide-react'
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
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false)

  const frameSpec = getAvatarFrameSpec(frameKey)
  const isIllustrated = frameSpec.category === 'illustrated'
  const hasCustomFrame = Boolean(frameSpec.key)
  const activeRingRadius = isIllustrated ? 'rounded-full' : 'rounded-[13px]'

  const mobilePrimary = primaryItems.slice(0, 3)
  const mobileDrawerHasActive =
    secondaryItems.some((item) => item.id === activeId) || settingsActive || messagesActive

  const handleMobileSelect = (fn: () => void) => {
    setMobileMoreOpen(false)
    fn()
  }

  return (
    <>
      {/* Desktop & Tablet Vertical Floating Capsule Rail */}
      <aside
        aria-label="Primary navigation"
        className={`hidden md:flex fixed left-4 top-4 bottom-4 z-50 flex-col justify-between items-center transition-all duration-200 ${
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

      {/* Mobile Bottom Sheet Drawer for Secondary Sections & Utilities */}
      <AnimatePresence>
        {mobileMoreOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMoreOpen(false)}
              className="md:hidden fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="More workspace navigation"
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="md:hidden fixed inset-x-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] max-w-md mx-auto z-50 rounded-[22px] bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 shadow-[0_20px_50px_rgba(15,23,42,0.22)] p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#858585]">
                  Workspace Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMoreOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 rounded-lg text-[#71717A] hover:text-[#151515] dark:hover:text-white cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {secondaryItems.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {secondaryItems.map((item) => {
                    const active = activeId === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleMobileSelect(() => onSelect(item.id))}
                        className={`flex items-center gap-2.5 min-h-[44px] px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2563EB] text-white shadow-sm'
                            : 'bg-[#F5F5F6] dark:bg-[#1F2229] text-[#151515] dark:text-white hover:bg-[#ECEDEF]'
                        }`}
                      >
                        <span
                          className={`shrink-0 flex items-center justify-center ${
                            active ? 'text-white' : item.inactiveAccent || 'text-[#26282C] dark:text-slate-200'
                          }`}
                        >
                          {item.icon}
                        </span>
                        <span className="text-xs font-semibold truncate">{item.label}</span>
                      </button>
                    )
                  })}
                </div>
              )}

              <div className="pt-2 border-t border-[#ECEDEF] dark:border-white/10 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleMobileSelect(onSettingsClick)}
                  className={`flex items-center gap-2.5 min-h-[44px] px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                    settingsActive
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#F5F5F6] dark:bg-[#1F2229] text-[#151515] dark:text-white'
                  }`}
                >
                  <DockSettingsHexIcon size={18} />
                  <span className="text-xs font-semibold">Settings</span>
                </button>

                {showMessages && onMessagesClick ? (
                  <button
                    type="button"
                    onClick={() => handleMobileSelect(onMessagesClick)}
                    className={`flex items-center gap-2.5 min-h-[44px] px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                      messagesActive
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F5F5F6] dark:bg-[#1F2229] text-[#151515] dark:text-white'
                    }`}
                  >
                    <DockChatDotsIcon size={18} />
                    <span className="text-xs font-semibold">Messages</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleMobileSelect(onProfileClick)}
                    className={`flex items-center gap-2.5 min-h-[44px] px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                      profileActive
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F5F5F6] dark:bg-[#1F2229] text-[#151515] dark:text-white'
                    }`}
                  >
                    <FramedAvatar
                      name={userName || initials || 'Profile'}
                      avatarUrl={avatarUrl}
                      frameKey={frameKey}
                      sizeClass="w-6 h-6"
                      roundedClass="rounded-lg"
                      textClass="text-[10px] font-bold"
                      fallbackClass="bg-[#151515] text-white"
                    />
                    <span className="text-xs font-semibold truncate">Profile</span>
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Floating Bottom Navigation Capsule */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-2.5 inset-x-2.5 z-50 pb-[env(safe-area-inset-bottom)] pointer-events-none"
      >
        <div className="pointer-events-auto max-w-md mx-auto bg-white/95 dark:bg-[#16181D]/95 backdrop-blur-xl border border-[#ECEDEF] dark:border-white/10 rounded-[22px] px-2 py-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.12)] grid grid-cols-5 items-center gap-1">
          {mobilePrimary.map((item) => {
            const isActive = activeId === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleMobileSelect(() => onSelect(item.id))}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 min-h-[48px] px-1 py-1 rounded-[14px] transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-[0_4px_12px_rgba(37,99,235,0.28)]'
                    : `${item.inactiveAccent || 'text-[#52525B] dark:text-slate-300'} hover:bg-[#F5F5F6] dark:hover:bg-[#1F2229]`
                }`}
              >
                <span className="shrink-0 flex items-center justify-center">{item.icon}</span>
                <span className="text-[10px] font-semibold leading-none truncate max-w-full">
                  {item.label}
                </span>
              </button>
            )
          })}

          <button
            type="button"
            onClick={() => setMobileMoreOpen((prev) => !prev)}
            aria-label="More sections"
            aria-expanded={mobileMoreOpen}
            className={`relative flex flex-col items-center justify-center gap-1 min-h-[48px] px-1 py-1 rounded-[14px] transition-all cursor-pointer ${
              mobileMoreOpen || mobileDrawerHasActive
                ? 'bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#2563EB]'
                : 'text-[#52525B] dark:text-slate-300 hover:bg-[#F5F5F6] dark:hover:bg-[#1F2229]'
            }`}
          >
            <LayoutGrid size={18} />
            <span className="text-[10px] font-semibold leading-none">More</span>
          </button>

          <button
            type="button"
            onClick={() => handleMobileSelect(onProfileClick)}
            aria-label="Profile"
            aria-current={profileActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 min-h-[48px] px-1 py-1 rounded-[14px] transition-all cursor-pointer ${
              profileActive
                ? 'bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#2563EB]'
                : 'text-[#52525B] dark:text-slate-300 hover:bg-[#F5F5F6] dark:hover:bg-[#1F2229]'
            }`}
          >
            <FramedAvatar
              name={userName || initials || 'Profile'}
              avatarUrl={avatarUrl}
              frameKey={frameKey}
              sizeClass={isIllustrated ? 'w-6 h-6' : 'w-6 h-6'}
              roundedClass="rounded-lg"
              textClass="text-[10px] font-bold"
              fallbackClass="bg-[#151515] text-white"
            />
            <span className="text-[10px] font-semibold leading-none truncate max-w-full">
              Profile
            </span>
          </button>
        </div>
      </nav>
    </>
  )
}
