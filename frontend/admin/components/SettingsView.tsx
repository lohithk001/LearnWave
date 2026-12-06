'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { buildAdminHeaders } from '@/frontend/admin/lib/admin-fetch'

type SettingsSection = 'general' | 'features'

const TABS: Array<{ id: SettingsSection; label: string }> = [
  { id: 'general', label: 'General & Maintenance' },
  { id: 'features', label: 'Feature Controls' },
]

const inputCls =
  'w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#16181D] border border-[#E4E4E7] dark:border-white/15 text-[13px] text-[#151515] dark:text-white placeholder:text-[#A1A1AA] shadow-[0_1px_2px_rgba(0,0,0,0.02)] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all'

export function SettingsView() {
  const { user, token } = useAuth()
  const [activeTab, setActiveTab] = useState<SettingsSection>('general')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)

  const [general, setGeneral] = useState({
    platformName: 'LearnWave',
    platformDescription: 'AI-Powered Academic Platform for VTU Students',
    maintenanceMode: false,
    studentMaintenanceMode: false,
    mentorMaintenanceMode: false,
    adminMaintenanceMode: false,
  })

  const [features, setFeatures] = useState({
    aiAssistantEnabled: true,
    forumEnabled: true,
    resourcesEnabled: true,
    mentorshipEnabled: true,
    announcementsEnabled: true,
  })

  const fetchSettings = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/settings', {
        headers: buildAdminHeaders(token),
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Could not fetch settings.')
      const data = await res.json()
      if (data?.settings?.general) {
        setGeneral((prev) => ({ ...prev, ...data.settings.general }))
      }
      if (data?.settings?.features) {
        setFeatures((prev) => ({ ...prev, ...data.settings.features }))
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load settings')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (user) fetchSettings()
  }, [user, fetchSettings])

  const handleSaveCategory = async (category: SettingsSection) => {
    setSaving(category)
    try {
      const payload = category === 'general' ? general : features
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: buildAdminHeaders(token, true),
        credentials: 'include',
        body: JSON.stringify({ category, settings: payload }),
      })
      if (!res.ok) throw new Error('Could not save settings.')
      toast.success(
        category === 'general'
          ? 'Platform configuration saved'
          : 'Feature toggles updated cleanly'
      )
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(null)
    }
  }

  return (
    <div className="max-w-2xl mx-auto pb-8">
      {/* Header matching single-column Settings system */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#151515] dark:text-white">
            Platform Settings
          </h1>
          <p className="text-[13px] text-[#71717A] mt-0.5">
            Control global branding, maintenance locks, and active portal features
          </p>
        </div>

        <button
          type="button"
          onClick={fetchSettings}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[#71717A] hover:text-[#151515] dark:hover:text-white transition-colors cursor-pointer"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          <span>Reload</span>
        </button>
      </div>

      {/* Horizontal Underline Tabs */}
      <div className="flex items-center gap-5 sm:gap-6 border-b border-[#ECEDEF] dark:border-white/10 mb-6 overflow-x-auto whitespace-nowrap">
        {TABS.map((tab) => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative pb-3 text-[13px] transition-colors cursor-pointer shrink-0 ${
                active
                  ? 'font-semibold text-[#151515] dark:text-white'
                  : 'font-medium text-[#71717A] hover:text-[#151515] dark:hover:text-white'
              }`}
            >
              {tab.label}
              {active && (
                <motion.span
                  layoutId="admin-settings-underline"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute left-0 right-0 -bottom-px h-[2px] bg-[#151515] dark:bg-white rounded-full"
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Single-Column Body */}
      <AnimatePresence mode="wait">
        {activeTab === 'general' && (
          <motion.form
            key="admin-general"
            onSubmit={(e) => {
              e.preventDefault()
              handleSaveCategory('general')
            }}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="divide-y divide-[#ECEDEF] dark:divide-white/10"
          >
            <div className="pb-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#52525B] dark:text-slate-300">
                  Platform name
                </label>
                <input
                  type="text"
                  value={general.platformName}
                  onChange={(e) => setGeneral({ ...general, platformName: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#52525B] dark:text-slate-300">
                  Tagline / Description
                </label>
                <textarea
                  rows={2}
                  value={general.platformDescription}
                  onChange={(e) =>
                    setGeneral({ ...general, platformDescription: e.target.value })
                  }
                  className="w-full p-3 rounded-lg bg-white dark:bg-[#16181D] border border-[#E4E4E7] dark:border-white/15 text-[13px] text-[#151515] dark:text-white shadow-[0_1px_2px_rgba(0,0,0,0.02)] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 resize-none"
                />
              </div>
            </div>

            <div className="divide-y divide-[#ECEDEF] dark:divide-white/10">
              {[
                {
                  key: 'maintenanceMode' as const,
                  label: 'Global maintenance mode',
                  desc: 'Redirects all non-admin traffic to the scheduled maintenance page.',
                },
                {
                  key: 'studentMaintenanceMode' as const,
                  label: 'Student portal lock',
                  desc: 'Restrict student dashboard & tool routes temporarily.',
                },
                {
                  key: 'mentorMaintenanceMode' as const,
                  label: 'Mentor portal lock',
                  desc: 'Restrict mentor workspace & session schedule routes temporarily.',
                },
                {
                  key: 'adminMaintenanceMode' as const,
                  label: 'Admin portal protection',
                  desc: 'Requires emergency bypass token when toggled on.',
                },
              ].map((item) => {
                const on = general[item.key]
                return (
                  <div
                    key={item.key}
                    className="py-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-[13px] font-medium text-[#151515] dark:text-white">
                        {item.label}
                      </div>
                      <p className="text-xs text-[#71717A] mt-0.5">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-label={item.label}
                      onClick={() => setGeneral((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
                      className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                        on ? 'bg-[#2563EB]' : 'bg-[#D4D4D8] dark:bg-white/20'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform mt-0.5 ${
                          on ? 'translate-x-5.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                )
              })}
            </div>

            <div className="pt-5 flex justify-end">
              <button
                type="submit"
                disabled={saving === 'general'}
                className="w-full sm:w-auto justify-center h-10 sm:h-9 px-4 rounded-lg bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {saving === 'general' && <Loader2 size={13} className="animate-spin" />}
                <span>Save configuration</span>
              </button>
            </div>
          </motion.form>
        )}

        {activeTab === 'features' && (
          <motion.form
            key="admin-features"
            onSubmit={(e) => {
              e.preventDefault()
              handleSaveCategory('features')
            }}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="divide-y divide-[#ECEDEF] dark:divide-white/10"
          >
            {[
              {
                key: 'aiAssistantEnabled' as const,
                label: 'AI Study Assistant',
                desc: 'Enable RAG PDF Q&A, quizzes, and study summaries across portals.',
              },
              {
                key: 'forumEnabled' as const,
                label: 'Campus Community & Circles',
                desc: 'Allow student threads, tags, likes, and study groups.',
              },
              {
                key: 'resourcesEnabled' as const,
                label: 'VTU Resource Hub',
                desc: 'Enable syllabus notes, question papers, and library downloads.',
              },
              {
                key: 'mentorshipEnabled' as const,
                label: '1:1 Mentorship Booking',
                desc: 'Expose mentor listings, availability slots, and direct messages.',
              },
              {
                key: 'announcementsEnabled' as const,
                label: 'Live Announcements Banner',
                desc: 'Broadcast scheduled notices across student & mentor dashboards.',
              },
            ].map((item) => {
              const on = features[item.key]
              return (
                <div
                  key={item.key}
                  className="py-4 flex items-center justify-between gap-4 first:pt-0"
                >
                  <div>
                    <div className="text-[13px] font-medium text-[#151515] dark:text-white">
                      {item.label}
                    </div>
                    <p className="text-xs text-[#71717A] mt-0.5">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-label={item.label}
                    onClick={() =>
                      setFeatures((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                      on ? 'bg-[#2563EB]' : 'bg-[#D4D4D8] dark:bg-white/20'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform mt-0.5 ${
                        on ? 'translate-x-5.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              )
            })}

            <div className="pt-5 flex justify-end">
              <button
                type="submit"
                disabled={saving === 'features'}
                className="w-full sm:w-auto justify-center h-10 sm:h-9 px-4 rounded-lg bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {saving === 'features' && <Loader2 size={13} className="animate-spin" />}
                <span>Save feature toggles</span>
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}
