'use client'

import React, { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { MentorPageShell } from '@/frontend/mentors/components/MentorPageShell'
import { MentorDashboard } from '@/frontend/mentors/components/MentorDashboard'

const LEGACY_PAGE_ROUTES: Record<string, string> = {
  dashboard: '/mentor/dashboard',
  students: '/mentor/students',
  sessions: '/mentor/sessions',
  earnings: '/mentor/earnings',
  resources: '/mentor/resources',
  analytics: '/mentor/performance',
  performance: '/mentor/performance',
  messages: '/mentor/messages',
  profile: '/mentor/profile',
  settings: '/mentor/settings',
}

export default function MentorHomePage() {
  const router = useRouter()

  useEffect(() => {
    const pageParam = new URLSearchParams(window.location.search).get('page')
    if (pageParam && LEGACY_PAGE_ROUTES[pageParam]) {
      router.replace(LEGACY_PAGE_ROUTES[pageParam])
    }
  }, [router])

  return (
    <MentorPageShell>
      <MentorDashboard />
    </MentorPageShell>
  )
}
