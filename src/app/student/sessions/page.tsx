'use client'

import React from 'react'
import { Compass } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/frontend/components/layout/dashboard-layout'
import { WorkspaceHeader } from '@/frontend/components/layout/WorkspacePrimitives'
import { BookedSessions } from '@/frontend/students/components/BookedSessions'
import { useAuth } from '@/frontend/contexts/AuthContext'

export default function StudentSessionsPage() {
  const { isAuthenticated, user, loading } = useAuth()
  const router = useRouter()

  if (loading) {
    return (
      <DashboardLayout userRole="STUDENT">
        <div className="space-y-4 animate-pulse">
          <div className="h-14 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
          <div className="h-32 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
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
              Please sign in to manage your booked mentoring sessions.
            </p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userRole="STUDENT">
      <div className="space-y-6">
        <WorkspaceHeader
          title="My Sessions"
          description="Join confirmed video calls, message mentors, or reschedule upcoming slots"
          actions={
            <button
              type="button"
              onClick={() => router.push('/student/mentors')}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Compass size={13} />
              <span>Find a Mentor</span>
            </button>
          }
        />
        <BookedSessions />
      </div>
    </DashboardLayout>
  )
}
