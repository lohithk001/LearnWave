'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import { ShieldCheck, Mail, Settings, LogOut, ArrowUpRight, KeyRound } from 'lucide-react'
import { DashboardLayout } from '@/frontend/components/layout/dashboard-layout'
import { WorkspaceHeader, AttributeTile } from '@/frontend/components/layout/WorkspacePrimitives'
import { FramedAvatar } from '@/frontend/components/ui/FramedAvatar'
import { useAuth } from '@/frontend/contexts/AuthContext'

export default function AdminProfilePage() {
  const { user, loading, logout } = useAuth()
  const router = useRouter()

  return (
    <DashboardLayout userRole="ADMIN">
      {loading ? (
        <div className="max-w-3xl mx-auto space-y-5 animate-pulse">
          <div className="h-16 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
          <div className="h-44 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
        </div>
      ) : !user ? (
        <div className="flex items-center justify-center min-h-[55vh]">
          <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 p-6 text-center max-w-sm">
            <h2 className="text-base font-bold text-[#151515] dark:text-white">Sign in required</h2>
            <p className="text-xs text-[#71717A] mt-1">
              Please sign in with an administrator account to view this profile.
            </p>
          </div>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto space-y-6 pb-8">
          <WorkspaceHeader
            title="Admin Profile"
            description="Platform administrator identity, role permissions, and console links"
            actions={
              <button
                type="button"
                onClick={() => router.push('/admin/settings')}
                className="h-9 px-3.5 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-xs font-semibold text-[#151515] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Settings size={13} />
                <span>Platform Settings</span>
              </button>
            }
          />

          {/* Clean Hero Summary Card */}
          <div className="rounded-2xl border border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-5">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 w-full sm:w-auto">
              <FramedAvatar
                name={user.name || 'LearnWave Admin'}
                avatarUrl={user.avatarUrl}
                frameKey={user.equippedFrame}
                sizeClass="w-16 h-16 sm:w-20 sm:h-20"
                roundedClass="rounded-2xl"
                textClass="text-xl"
              />
              <div className="min-w-0 space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#151515] text-white dark:bg-white dark:text-[#151515] text-[10px] font-bold uppercase tracking-wider">
                  <ShieldCheck size={11} />
                  <span>{user.role}</span>
                </div>
                <h2 className="text-lg font-bold text-[#151515] dark:text-white truncate">
                  {user.name || 'LearnWave Admin'}
                </h2>
                <p className="text-xs text-[#71717A] inline-flex items-center gap-1.5 truncate">
                  <Mail size={12} />
                  <span>{user.email}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="w-full sm:w-auto justify-center h-9 px-3.5 rounded-xl border border-red-200 dark:border-red-900/50 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <LogOut size={13} />
              <span>Sign out</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <AttributeTile label="Access Scope" value="Full Platform Console" />
            <AttributeTile label="Environment" value="VTU Production Workspace" />
            <AttributeTile label="Session Protection" value="Verified Token & Role Guard" />
          </div>

          {/* Quick Jump Row */}
          <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 divide-y divide-[#ECEDEF] dark:divide-white/10">
            {[
              {
                title: 'Platform Settings & Maintenance',
                desc: 'Manage maintenance locks and global portal feature switches',
                href: '/admin/settings',
              },
              {
                title: 'Mentor Approvals & Verification',
                desc: 'Review incoming educator applications and grant verified status',
                href: '/admin/mentors',
              },
              {
                title: 'Analytics & CSV Export',
                desc: 'Inspect real-time registration growth and mentoring payouts',
                href: '/admin/analytics',
              },
            ].map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => router.push(item.href)}
                className="w-full px-4 sm:px-5 py-4 flex items-center justify-between gap-3 sm:gap-4 hover:bg-[#FAFAFB] dark:hover:bg-[#1F2229]/45 transition-colors text-left cursor-pointer"
              >
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-[#151515] dark:text-white flex items-center gap-2">
                    <KeyRound size={13} className="text-[#2563EB]" />
                    <span>{item.title}</span>
                  </div>
                  <p className="text-xs text-[#71717A] mt-0.5">{item.desc}</p>
                </div>
                <ArrowUpRight size={15} className="text-[#858585] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
