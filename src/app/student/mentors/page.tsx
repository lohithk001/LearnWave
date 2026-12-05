'use client'

import React from 'react'
import { DashboardLayout } from '@/frontend/components/layout/dashboard-layout'
import { Mentors } from '@/frontend/students/components/Mentors'
import { useAuth } from '@/frontend/contexts/AuthContext'

export default function StudentMentorsPage() {
  const { isAuthenticated, user, loading } = useAuth()

  if (loading) {
    return (
      <DashboardLayout userRole="STUDENT">
        <div className="space-y-5 animate-pulse">
          <div className="h-16 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!isAuthenticated || !user) {
    return (
      <DashboardLayout userRole="STUDENT">
        <div className="flex items-center justify-center min-h-[60vh] p-6">
          <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 p-6 text-center max-w-sm">
            <h2 className="text-base font-bold text-[#151515] dark:text-white">
              Sign in required
            </h2>
            <p className="text-xs text-[#858585] mt-1.5">
              Please sign in to browse mentor profiles, book sessions, and send direct messages.
            </p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userRole="STUDENT">
      <Mentors />
    </DashboardLayout>
  )
}
