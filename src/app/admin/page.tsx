'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Sidebar } from '@/frontend/components/layout/Sidebar'
import { WorkspaceTopBar } from '@/frontend/components/layout/WorkspaceTopBar'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { useUI } from '@/frontend/contexts/UIContext'

const DashboardView = dynamic(() =>
  import('@/frontend/admin/components/DashboardView').then((mod) => mod.DashboardView)
)
const UsersView = dynamic(() =>
  import('@/frontend/admin/components/UsersView').then((mod) => mod.UsersView)
)
const MentorsView = dynamic(() =>
  import('@/frontend/admin/components/MentorsView').then((mod) => mod.MentorsView)
)
const SessionsView = dynamic(() =>
  import('@/frontend/admin/components/SessionsView').then((mod) => mod.SessionsView)
)
const ResourcesView = dynamic(() =>
  import('@/frontend/admin/components/ResourcesView').then((mod) => mod.ResourcesView)
)
const AnalyticsView = dynamic(() =>
  import('@/frontend/admin/components/AnalyticsView').then((mod) => mod.AnalyticsView)
)
const AnnouncementsView = dynamic(() =>
  import('@/frontend/admin/components/AnnouncementsView').then((mod) => mod.AnnouncementsView)
)
const SettingsView = dynamic(() =>
  import('@/frontend/admin/components/SettingsView').then((mod) => mod.SettingsView)
)

const ADMIN_PAGE_ROUTES: Record<string, string> = {
  dashboard: '/admin',
  users: '/admin/users',
  mentors: '/admin/mentors',
  sessions: '/admin/sessions',
  resources: '/admin/resources',
  announcements: '/admin/announcements',
  analytics: '/admin/analytics',
  settings: '/admin/settings',
  profile: '/admin/profile',
}

export default function AdminPortal() {
  const router = useRouter()
  const { user, loading, isAuthenticated } = useAuth()
  const { isSideExpanded, setIsSideExpanded } = useUI()
  const [currentPage, setCurrentPage] = useState('dashboard')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const pageParam = params.get('page')
    if (pageParam && ADMIN_PAGE_ROUTES[pageParam] && pageParam !== 'dashboard') {
      router.replace(ADMIN_PAGE_ROUTES[pageParam])
    } else if (pageParam) {
      setCurrentPage(pageParam)
    }
  }, [router])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#F1F2F4] dark:bg-[#0F1115]">
        <div className="text-[#858585] text-sm font-medium">Loading admin console...</div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#F1F2F4] dark:bg-[#0F1115]">
        <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 p-6 text-center max-w-sm space-y-3">
          <h2 className="text-base font-bold text-[#151515] dark:text-white">
            Admin sign-in required
          </h2>
          <p className="text-xs text-[#858585]">
            Please sign in with an administrator account to continue.
          </p>
          <button
            type="button"
            onClick={() => router.push('/auth/login')}
            className="h-9 px-4 rounded-full bg-[#151515] hover:bg-[#2563EB] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Go to Sign in
          </button>
        </div>
      </div>
    )
  }

  const handleAdminNav = (page: string) => {
    const route = ADMIN_PAGE_ROUTES[page]
    if (route && route !== '/admin') {
      router.push(route)
    } else {
      setCurrentPage(page)
    }
  }

  const renderContent = () => {
    switch (currentPage) {
      case 'users':
        return <UsersView />
      case 'mentors':
        return <MentorsView />
      case 'sessions':
        return <SessionsView />
      case 'resources':
        return <ResourcesView />
      case 'analytics':
        return <AnalyticsView />
      case 'announcements':
        return <AnnouncementsView />
      case 'settings':
        return <SettingsView />
      default:
        return <DashboardView setView={handleAdminNav} />
    }
  }

  return (
    <div className="min-h-screen bg-[#F1F2F4] dark:bg-[#0F1115] p-2.5 sm:p-4 text-[#151515] dark:text-white">
      <Sidebar
        expanded={isSideExpanded}
        onToggle={() => setIsSideExpanded(!isSideExpanded)}
        currentPage={currentPage}
        onNavClick={handleAdminNav}
      />

      <div
        className={`transition-all duration-200 ${
          isSideExpanded ? 'pl-[234px]' : 'pl-[70px] sm:pl-[76px]'
        }`}
      >
        <div className="bg-white dark:bg-[#16181D] rounded-[24px] border border-[#ECEDEF] dark:border-white/10 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col overflow-hidden min-h-[calc(100vh-2rem)]">
          <WorkspaceTopBar
            showBell={false}
            portalRole="ADMIN"
            onNavigateTab={handleAdminNav}
          />
          <main className="flex-1 p-5 sm:p-7 lg:p-9">{renderContent()}</main>
        </div>
      </div>
    </div>
  )
}
