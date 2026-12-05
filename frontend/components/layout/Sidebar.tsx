'use client'

import React from 'react'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { FloatingDock, DockNavItem } from './FloatingDock'
import {
  DockBarChartIcon,
  DockBentoIcon,
  DockCommunityIcon,
  DockDonutIcon,
  DockDualOrbsIcon,
  DockHomeIcon,
  DockTrophyIcon,
} from './DockIcons'

interface SidebarProps {
  expanded: boolean
  onToggle: () => void
  currentPage: string
  onNavClick: (page: string) => void
  forceBottomNav?: boolean
}

export function Sidebar({
  expanded,
  onToggle: _onToggle,
  currentPage,
  onNavClick,
}: SidebarProps) {
  const { user } = useAuth()
  const role = user?.role || 'STUDENT'

  const getDockGroups = (): { primary: DockNavItem[]; secondary: DockNavItem[] } => {
    switch (role) {
      case 'ADMIN':
      case 'COLLEGE_ADMIN':
      case 'SUPER_ADMIN':
        return {
          primary: [
            { id: 'dashboard', label: 'Overview', icon: <DockHomeIcon size={19} /> },
            { id: 'users', label: 'Users', icon: <DockDualOrbsIcon size={19} /> },
            { id: 'mentors', label: 'Mentors', icon: <DockDonutIcon size={19} /> },
          ],
          secondary: [
            { id: 'sessions', label: 'Sessions', icon: <DockTrophyIcon size={19} /> },
            { id: 'resources', label: 'Resources', icon: <DockBentoIcon size={19} /> },
            { id: 'announcements', label: 'Announcements', icon: <DockCommunityIcon size={19} /> },
            {
              id: 'analytics',
              label: 'Analytics',
              icon: <DockBarChartIcon size={19} />,
              inactiveAccent: 'text-[#F97316]',
            },
          ],
        }
      case 'MENTOR':
        return {
          primary: [
            { id: 'dashboard', label: 'Dashboard', icon: <DockHomeIcon size={19} /> },
            { id: 'students', label: 'Students', icon: <DockDualOrbsIcon size={19} /> },
            { id: 'sessions', label: 'Sessions', icon: <DockDonutIcon size={19} /> },
          ],
          secondary: [
            { id: 'earnings', label: 'Earnings', icon: <DockTrophyIcon size={19} /> },
            { id: 'resources', label: 'Resources', icon: <DockBentoIcon size={19} /> },
            {
              id: 'analytics',
              label: 'Performance',
              icon: <DockBarChartIcon size={19} />,
              inactiveAccent: 'text-[#F97316]',
            },
          ],
        }
      default:
        return {
          primary: [
            { id: 'home', label: 'Dashboard', icon: <DockHomeIcon size={19} /> },
            { id: 'ai-assistant', label: 'AI Assistant', icon: <DockDualOrbsIcon size={19} /> },
            { id: 'mentors', label: 'Mentors', icon: <DockDonutIcon size={19} /> },
          ],
          secondary: [
            { id: 'community', label: 'Community', icon: <DockCommunityIcon size={19} /> },
            { id: 'resource-hub', label: 'Resource Hub', icon: <DockBentoIcon size={19} /> },
            {
              id: 'leaderboard',
              label: 'Leaderboard',
              icon: <DockBarChartIcon size={19} />,
              inactiveAccent: 'text-[#F97316]',
            },
          ],
        }
    }
  }

  const { primary, secondary } = getDockGroups()

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'LW'

  return (
    <FloatingDock
      expanded={expanded}
      primaryItems={primary}
      secondaryItems={secondary}
      activeId={currentPage}
      onSelect={onNavClick}
      avatarUrl={user?.avatarUrl}
      frameKey={user?.equippedFrame}
      userName={user?.name}
      initials={initials}
      profileActive={currentPage === 'profile'}
      settingsActive={currentPage === 'settings'}
      messagesActive={currentPage === 'messages'}
      showMessages={role === 'STUDENT' || role === 'MENTOR'}
      onProfileClick={() => onNavClick('profile')}
      onSettingsClick={() => onNavClick('settings')}
      onMessagesClick={() => onNavClick('messages')}
    />
  )
}
