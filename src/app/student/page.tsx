'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Sidebar } from '@/frontend/components/layout/Sidebar'
import { WorkspaceTopBar } from '@/frontend/components/layout/WorkspaceTopBar'
import { WelcomeCard } from '@/frontend/students/components/WelcomeCard'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { useUI } from '@/frontend/contexts/UIContext'
import { AnnouncementBanner } from '@/frontend/students/components/AnnouncementBanner'

const HomeContent = dynamic(() => import('@/frontend/students/components/HomeContent').then((mod) => mod.HomeContent))
const ResourceHub = dynamic(() => import('@/frontend/students/components/ResourceHub').then((mod) => mod.ResourceHub))
const AIAssistant = dynamic(() => import('@/frontend/students/components/AIAssistant').then((mod) => mod.AIAssistant))
const Announcements = dynamic(() => import('@/frontend/students/components/Announcements').then((mod) => mod.Announcements))
const Community = dynamic(() => import('@/frontend/students/components/Community').then((mod) => mod.Community))
const Mentors = dynamic(() => import('@/frontend/students/components/Mentors').then((mod) => mod.Mentors))
const BookedSessions = dynamic(() => import('@/frontend/students/components/BookedSessions').then((mod) => mod.BookedSessions))
const Settings = dynamic(() => import('@/frontend/students/components/Settings').then((mod) => mod.Settings))
const Profile = dynamic(() => import('@/frontend/students/components/Profile').then((mod) => mod.Profile))
const LevelPath = dynamic(() => import('@/frontend/students/components/LevelPath').then((mod) => mod.LevelPath))

const STUDENT_PAGE_ROUTES: Record<string, string> = {
  home: '/student',
  'ai-assistant': '/student/ai-assistant',
  mentors: '/student/mentors',
  community: '/student/community',
  'resource-hub': '/student/resources',
  leaderboard: '/student/leaderboard',
  profile: '/student/profile',
  customization: '/student/profile/customization',
  settings: '/student/settings',
  messages: '/student/messages',
  'level-path': '/student/rewards',
  'booked-sessions': '/student/sessions',
  announcements: '/student/announcements',
}

export default function StudentHome() {
  const router = useRouter()
  const { user, loading, isAuthenticated } = useAuth()
  const { isSideExpanded, setIsSideExpanded } = useUI()
  const [currentPage, setCurrentPage] = useState('home')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const pageParam = params.get('page')
    if (pageParam) {
      setCurrentPage(pageParam)
    }
  }, [])

  useEffect(() => {
    const url = new URL(window.location.href)
    if (currentPage === 'home') {
      url.searchParams.delete('page')
    } else {
      url.searchParams.set('page', currentPage)
    }
    window.history.pushState({}, '', url.toString())
  }, [currentPage])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#F1F2F4]">
        <div className="text-[#858585] text-sm font-medium">Loading your workspace...</div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#F1F2F4]">
        <div className="text-[#151515] text-base font-medium">Please log in to access your dashboard</div>
      </div>
    )
  }

  const renderContent = () => {
    switch (currentPage) {
      case 'home':
        return (
          <div className="space-y-6">
            <WelcomeCard />
            <HomeContent user={user} />
          </div>
        )
      case 'resource-hub':
        return <ResourceHub />
      case 'ai-assistant':
        return <AIAssistant />
      case 'announcements':
      case 'circulars':
        return <Announcements />
      case 'community':
        return <Community />
      case 'mentors':
        return <Mentors onMessage={() => router.push('/student/messages')} />
      case 'booked-sessions':
        return <BookedSessions />
      case 'settings':
        return <Settings />
      case 'profile':
        return <Profile />
      case 'level-path':
        return <LevelPath />
      default:
        return (
          <div className="space-y-6">
            <WelcomeCard />
            <div className="text-center text-[#858585] mt-12 text-sm">
              <p>Content for {currentPage} coming soon...</p>
            </div>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen bg-[#F1F2F4] dark:bg-[#0F1115] p-2 sm:p-4 pb-[5.25rem] md:pb-4 text-[#151515] dark:text-white">
      <Sidebar
        expanded={isSideExpanded}
        onToggle={() => setIsSideExpanded(!isSideExpanded)}
        currentPage={currentPage}
        onNavClick={(page) => {
          const targetRoute = STUDENT_PAGE_ROUTES[page]
          if (targetRoute) {
            router.push(targetRoute)
          } else {
            setCurrentPage(page)
          }
        }}
      />

      <div
        className={`transition-all duration-200 pl-0 ${
          isSideExpanded ? 'md:pl-[234px]' : 'md:pl-[76px]'
        }`}
      >
        <div
          className={`bg-white dark:bg-[#16181D] rounded-[20px] sm:rounded-[24px] border border-[#ECEDEF] dark:border-white/10 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col overflow-hidden ${
            currentPage === 'ai-assistant'
              ? 'h-[calc(100dvh-5.5rem)] md:h-[calc(100vh-2rem)]'
              : 'min-h-[calc(100dvh-5.75rem)] md:min-h-[calc(100vh-2rem)]'
          }`}
        >
          <AnnouncementBanner />

          <WorkspaceTopBar
            onNavigateTab={(tabId) => {
              const targetRoute = STUDENT_PAGE_ROUTES[tabId]
              if (targetRoute) {
                router.push(targetRoute)
              } else {
                setCurrentPage(tabId)
              }
            }}
          />

          <main
            className={
              currentPage === 'ai-assistant'
                ? 'flex-1 min-h-0 flex flex-col p-3 sm:p-5 lg:p-6 overflow-hidden'
                : 'flex-1 p-3.5 sm:p-6 lg:p-9'
            }
          >
            {renderContent()}
          </main>
        </div>
      </div>
    </div>
  )
}
