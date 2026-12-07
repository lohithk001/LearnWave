'use client'

import React from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { useUI } from '@/frontend/contexts/UIContext'
import { FloatingDock, DockNavItem } from './FloatingDock'
import { WorkspaceTopBar } from './WorkspaceTopBar'
import {
  DockBarChartIcon,
  DockBentoIcon,
  DockCommunityIcon,
  DockDonutIcon,
  DockDualOrbsIcon,
  DockHomeIcon,
  DockTrophyIcon,
} from './DockIcons'

interface DashboardLayoutProps {
  children: React.ReactNode
  userRole?: 'ADMIN' | 'MENTOR' | 'STUDENT' | 'COLLEGE_ADMIN' | 'SUPER_ADMIN'
}

export function DashboardLayout({ children, userRole }: DashboardLayoutProps) {
  const { user } = useAuth()
  const { isSideExpanded } = useUI()
  const router = useRouter()
  const pathname = usePathname()

  const role = userRole || user?.role || 'STUDENT'

  const getDockGroups = (): { primary: DockNavItem[]; secondary: DockNavItem[] } => {
    switch (role) {
      case 'ADMIN':
      case 'COLLEGE_ADMIN':
      case 'SUPER_ADMIN':
        return {
          primary: [
            { id: '/admin', label: 'Overview', icon: <DockHomeIcon size={19} /> },
            { id: '/admin/users', label: 'Users', icon: <DockDualOrbsIcon size={19} /> },
            { id: '/admin/mentors', label: 'Mentors', icon: <DockDonutIcon size={19} /> },
          ],
          secondary: [
            { id: '/admin/sessions', label: 'Sessions', icon: <DockTrophyIcon size={19} /> },
            { id: '/admin/resources', label: 'Resources', icon: <DockBentoIcon size={19} /> },
            { id: '/admin/announcements', label: 'Announcements', icon: <DockCommunityIcon size={19} /> },
            {
              id: '/admin/analytics',
              label: 'Analytics',
              icon: <DockBarChartIcon size={19} />,
              inactiveAccent: 'text-[#F97316]',
            },
          ],
        }
      case 'MENTOR':
        return {
          primary: [
            { id: '/mentor/dashboard', label: 'Dashboard', icon: <DockHomeIcon size={19} /> },
            { id: '/mentor/students', label: 'Students', icon: <DockDualOrbsIcon size={19} /> },
            { id: '/mentor/sessions', label: 'Sessions', icon: <DockDonutIcon size={19} /> },
          ],
          secondary: [
            { id: '/mentor/earnings', label: 'Earnings', icon: <DockTrophyIcon size={19} /> },
            { id: '/mentor/resources', label: 'Resources', icon: <DockBentoIcon size={19} /> },
            {
              id: '/mentor/performance',
              label: 'Performance',
              icon: <DockBarChartIcon size={19} />,
              inactiveAccent: 'text-[#F97316]',
            },
          ],
        }
      default:
        return {
          primary: [
            { id: '/student', label: 'Dashboard', icon: <DockHomeIcon size={19} /> },
            { id: '/student/ai-assistant', label: 'AI Assistant', icon: <DockDualOrbsIcon size={19} /> },
            { id: '/student/mentors', label: 'Mentors', icon: <DockDonutIcon size={19} /> },
          ],
          secondary: [
            { id: '/student/community', label: 'Community', icon: <DockCommunityIcon size={19} /> },
            { id: '/student/resources', label: 'Resource Hub', icon: <DockBentoIcon size={19} /> },
            {
              id: '/student/leaderboard',
              label: 'Leaderboard',
              icon: <DockBarChartIcon size={19} />,
              inactiveAccent: 'text-[#F97316]',
            },
          ],
        }
    }
  }

  const { primary, secondary } = getDockGroups()
  const profileHref = role === 'MENTOR' ? '/mentor/profile' : role === 'STUDENT' ? '/student/profile' : '/admin/profile'
  const settingsHref = role === 'MENTOR' ? '/mentor/settings' : role === 'STUDENT' ? '/student/settings' : '/admin/settings'
  const messagesHref = role === 'MENTOR' ? '/mentor/messages' : '/student/messages'
  const normalizedPath =
    pathname === '/student/forum'
      ? '/student/community'
      : pathname === '/mentor'
        ? '/mentor/dashboard'
        : pathname

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'LW'

  const isFullHeightWorkspace =
    pathname === '/student/ai-assistant' ||
    pathname === '/student/messages' ||
    pathname === '/mentor/messages'

  return (
    <div className="min-h-screen bg-[#F1F2F4] dark:bg-[#0F1115] p-2 sm:p-4 pb-[5.25rem] md:pb-4 text-[#151515] dark:text-white">
      <FloatingDock
        expanded={isSideExpanded}
        primaryItems={primary}
        secondaryItems={secondary}
        activeId={normalizedPath}
        onSelect={(href) => router.push(href)}
        avatarUrl={user?.avatarUrl}
        frameKey={user?.equippedFrame}
        userName={user?.name}
        initials={initials}
        profileActive={pathname === profileHref || pathname.startsWith('/student/profile/')}
        settingsActive={pathname === settingsHref}
        messagesActive={pathname === messagesHref}
        showMessages={role === 'STUDENT' || role === 'MENTOR'}
        onProfileClick={() => router.push(profileHref)}
        onSettingsClick={() => router.push(settingsHref)}
        onMessagesClick={() => router.push(messagesHref)}
      />

      {/* Main White Rounded Workspace */}
      <div
        className={`transition-all duration-200 pl-0 ${
          isSideExpanded ? 'md:pl-[234px]' : 'md:pl-[76px]'
        }`}
      >
        <div
          className={`bg-white dark:bg-[#16181D] rounded-[20px] sm:rounded-[24px] border border-[#ECEDEF] dark:border-white/10 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col overflow-hidden ${
            isFullHeightWorkspace
              ? 'h-[calc(100dvh-5.5rem)] md:h-[calc(100vh-2rem)]'
              : 'min-h-[calc(100dvh-5.75rem)] md:min-h-[calc(100vh-2rem)]'
          }`}
        >
          <WorkspaceTopBar showBell={role === 'STUDENT'} portalRole={role} />
          <main
            className={
              isFullHeightWorkspace
                ? 'flex-1 min-h-0 flex flex-col p-3 sm:p-5 lg:p-6 overflow-hidden'
                : 'flex-1 p-3.5 sm:p-6 lg:p-9'
            }
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
