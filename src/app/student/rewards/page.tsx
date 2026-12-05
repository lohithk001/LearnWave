'use client'

import React from 'react'
import { DashboardLayout } from '@/frontend/components/layout/dashboard-layout'
import { LevelPath } from '@/frontend/students/components/LevelPath'
import { useAuth } from '@/frontend/contexts/AuthContext'

export default function StudentRewardsPage() {
  const { isAuthenticated, user, loading } = useAuth()

  if (loading) {
    return (
      <DashboardLayout userRole="STUDENT">
        <div className="space-y-5 max-w-3xl mx-auto animate-pulse">
          <div className="h-32 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
          <div className="h-72 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
        </div>
      </DashboardLayout>
    )
  }

  if (!isAuthenticated || !user) {
    return (
      <DashboardLayout userRole="STUDENT">
        <div className="flex items-center justify-center min-h-[60vh] p-6">
          <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 p-6 text-center max-w-sm">
            <h2 className="text-base font-bold text-[#151515] dark:text-white">Sign in required</h2>
            <p className="text-xs text-[#858585] mt-1.5">
              Please sign in to inspect your XP milestones and unlocked rewards.
            </p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout userRole="STUDENT">
      <LevelPath />
    </DashboardLayout>
  )
}
