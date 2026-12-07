'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/frontend/components/layout/dashboard-layout'
import { AnnouncementBanner } from '@/frontend/students/components/AnnouncementBanner'
import { useAuth } from '@/frontend/contexts/AuthContext'

export function MentorPageShell({
  children,
  fullHeight = false,
}: {
  children: React.ReactNode
  fullHeight?: boolean
}) {
  const { isAuthenticated, user, loading } = useAuth()
  const router = useRouter()

  if (loading) {
    return (
      <DashboardLayout userRole="MENTOR">
        <div className="space-y-6 animate-pulse">
          <div className="h-14 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
          <div className="h-44 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="h-48 md:col-span-2 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
            <div className="h-48 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!isAuthenticated || !user) {
    return (
      <DashboardLayout userRole="MENTOR">
        <div className="flex items-center justify-center min-h-[60vh] p-6">
          <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 p-6 text-center max-w-sm space-y-3">
            <h2 className="text-base font-bold text-[#151515] dark:text-white">
              Mentor sign-in required
            </h2>
            <p className="text-xs text-[#858585]">
              Please sign in with an approved mentor account to access this workspace.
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
      </DashboardLayout>
    )
  }

  if (fullHeight) {
    return (
      <DashboardLayout userRole="MENTOR">
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {children}
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userRole="MENTOR">
      <div className="space-y-4">
        <AnnouncementBanner />
        {children}
      </div>
    </DashboardLayout>
  )
}
