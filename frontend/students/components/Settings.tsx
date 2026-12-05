'use client'

import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, ArrowUpRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { MentorAvatar } from '@/frontend/students/components/mentors/MentorAvatar'
import { VTU_BRANCHES, VTU_COLLEGES } from '@/frontend/lib/vtu-colleges'

type SettingsTab = 'general' | 'notifications' | 'security'

const TABS: Array<{ id: SettingsTab; label: string }> = [
  { id: 'general', label: 'General' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'security', label: 'Security' },
]

const inputCls =
  'w-full h-9.5 px-3 rounded-lg bg-white dark:bg-[#16181D] border border-[#E4E4E7] dark:border-white/15 text-[13px] text-[#151515] dark:text-white placeholder:text-[#A1A1AA] shadow-[0_1px_2px_rgba(0,0,0,0.02)] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all'

export function Settings() {
  const { user, token, updateUser } = useAuth()
  const router = useRouter()

  const [activeTab, setActiveTab] = useState<SettingsTab>('general')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    usn: '',
    branch: 'Computer Science & Engineering',
    semester: '5',
    university: 'VTU',
    college: '',
  })

  const [notifications, setNotifications] = useState({
    emailNotifs: true,
    pushNotifs: false,
    announcementNotifs: true,
    assignmentNotifs: true,
  })

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  useEffect(() => {
    if (!user) return
    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      usn: user.usn || '',
      branch: user.branch || 'Computer Science & Engineering',
      semester: user.semester ? String(user.semester) : '5',
      university: user.university || 'VTU',
      college: user.college || '',
    })
  }, [user])

  useEffect(() => {
    const headers: Record<string, string> = {}
    if (token) headers.Authorization = `Bearer ${token}`

    fetch('/api/student/settings/notifications', { headers, credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) {
          setNotifications({
            emailNotifs: Boolean(d.settings.emailNotifs),
            pushNotifs: Boolean(d.settings.pushNotifs),
            announcementNotifs: Boolean(d.settings.announcementNotifs),
            assignmentNotifs: Boolean(d.settings.assignmentNotifs),
          })
        }
      })
      .catch(() => {})
  }, [token])

  const authHeaders = (json = true): Record<string, string> => {
    const h: Record<string, string> = {}
    if (json) h['Content-Type'] = 'application/json'
    if (token) h.Authorization = `Bearer ${token}`
    return h
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2MB.')
      return
    }

    setUploading(true)
    const body = new FormData()
    body.append('file', file)
    try {
      const res = await fetch('/api/student/profile/avatar', {
        method: 'POST',
        headers: authHeaders(false),
        credentials: 'include',
        body,
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Could not upload photo.')
      updateUser({ avatarUrl: data.avatarUrl })
      toast.success('Photo updated')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleAvatarRemove = async () => {
    setUploading(true)
    try {
      const res = await fetch('/api/student/profile/avatar', {
        method: 'DELETE',
        headers: authHeaders(false),
        credentials: 'include',
      })
      if (!res.ok) throw new Error('Could not remove photo.')
      updateUser({ avatarUrl: undefined })
      toast.success('Photo removed')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to remove photo')
    } finally {
      setUploading(false)
    }
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      toast.error('Name is required.')
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/student/profile', {
        method: 'PUT',
        headers: authHeaders(true),
        credentials: 'include',
        body: JSON.stringify(formData),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Failed to save changes.')
      if (data.user) updateUser(data.user)
      toast.success('Settings saved')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveNotifications = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/student/settings/notifications', {
        method: 'PUT',
        headers: authHeaders(true),
        credentials: 'include',
        body: JSON.stringify(notifications),
      })
      if (!res.ok) throw new Error('Could not save preferences.')
      toast.success('Preferences saved')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      toast.error('Enter your current and new password.')
      return
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.')
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/student/settings/password', {
        method: 'PUT',
        headers: authHeaders(true),
        credentials: 'include',
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Could not update password.')
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      toast.success('Password updated')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Password change failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header & Top Horizontal Underline Tabs (Single Column) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#151515] dark:text-white">
            Settings
          </h1>
          <p className="text-[13px] text-[#71717A] mt-0.5">
            Manage your account, academic cohort, notifications, and password
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.push('/student/profile/customization')}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
        >
          <span>Customize Badges & Frames</span>
          <ArrowUpRight size={13} />
        </button>
      </div>

      <div className="flex items-center gap-6 border-b border-[#ECEDEF] dark:border-white/10 mb-6">
        {TABS.map((tab) => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative pb-3 text-[13px] transition-colors cursor-pointer ${
                active
                  ? 'font-semibold text-[#151515] dark:text-white'
                  : 'font-medium text-[#71717A] hover:text-[#151515] dark:hover:text-white'
              }`}
            >
              {tab.label}
              {active && (
                <motion.span
                  layoutId="settings-tab-underline"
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
            key="settings-general"
            onSubmit={handleSaveProfile}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="divide-y divide-[#ECEDEF] dark:divide-white/10"
          >
            {/* Avatar Row */}
            <div className="pb-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <MentorAvatar
                  name={formData.name || user?.name || 'Student'}
                  avatar={user?.avatarUrl}
                  frameKey={user?.equippedFrame}
                  sizeClass="w-12 h-12 rounded-2xl"
                  textClass="text-base"
                  compact
                />
                <div>
                  <div className="text-[13px] font-semibold text-[#151515] dark:text-white">
                    Profile photo
                  </div>
                  <p className="text-xs text-[#71717A]">PNG or JPG, up to 2MB</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  id="settings-avatar-upload"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => document.getElementById('settings-avatar-upload')?.click()}
                  className="h-8 px-3 rounded-lg border border-[#E4E4E7] dark:border-white/15 bg-white dark:bg-[#1F2229] hover:bg-[#F4F4F5] text-xs font-medium text-[#151515] dark:text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  {uploading ? 'Uploading...' : 'Change'}
                </button>
                {user?.avatarUrl && (
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={handleAvatarRemove}
                    className="h-8 px-2.5 rounded-lg text-xs font-medium text-[#71717A] hover:text-red-600 transition-colors cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            {/* Identity */}
            <div className="py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="s-name" className="block text-xs font-medium text-[#52525B] dark:text-slate-300">
                  Full name
                </label>
                <input
                  id="s-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="s-email" className="block text-xs font-medium text-[#52525B] dark:text-slate-300">
                  Email
                </label>
                <input
                  id="s-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="s-phone" className="block text-xs font-medium text-[#52525B] dark:text-slate-300">
                  Phone
                </label>
                <input
                  id="s-phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className={inputCls}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="s-usn" className="block text-xs font-medium text-[#52525B] dark:text-slate-300">
                  USN
                </label>
                <input
                  id="s-usn"
                  type="text"
                  value={formData.usn || 'Not assigned'}
                  disabled
                  className={`${inputCls} bg-[#F9FAFB] dark:bg-white/5 text-[#71717A] cursor-not-allowed`}
                />
              </div>
            </div>

            {/* Academic Cohort */}
            <div className="py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="s-branch" className="block text-xs font-medium text-[#52525B] dark:text-slate-300">
                  Branch
                </label>
                <select
                  id="s-branch"
                  value={formData.branch}
                  onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                  className={`${inputCls} cursor-pointer`}
                >
                  {VTU_BRANCHES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="s-semester" className="block text-xs font-medium text-[#52525B] dark:text-slate-300">
                  Semester
                </label>
                <select
                  id="s-semester"
                  value={formData.semester}
                  onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                  className={`${inputCls} cursor-pointer`}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={String(s)}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="s-college" className="block text-xs font-medium text-[#52525B] dark:text-slate-300">
                  College
                </label>
                <select
                  id="s-college"
                  value={formData.college}
                  onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                  className={`${inputCls} cursor-pointer`}
                >
                  <option value="">Select VTU institution</option>
                  {VTU_COLLEGES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-5 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="h-9 px-4 rounded-lg bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {saving && <Loader2 size={13} className="animate-spin" />}
                <span>Save changes</span>
              </button>
            </div>
          </motion.form>
        )}

        {activeTab === 'notifications' && (
          <motion.form
            key="settings-notifications"
            onSubmit={handleSaveNotifications}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="divide-y divide-[#ECEDEF] dark:divide-white/10"
          >
            {[
              {
                key: 'emailNotifs' as const,
                label: 'Email summaries',
                desc: 'Weekly study summary and mentoring confirmations.',
              },
              {
                key: 'pushNotifs' as const,
                label: 'Session reminders',
                desc: 'Browser reminders before live mentor sessions.',
              },
              {
                key: 'announcementNotifs' as const,
                label: 'VTU circulars',
                desc: 'Exam schedules, timetables, and campus announcements.',
              },
              {
                key: 'assignmentNotifs' as const,
                label: 'Study streak nudges',
                desc: 'Daily check-ins to protect your learning streak.',
              },
            ].map((item) => {
              const on = notifications[item.key]
              return (
                <div
                  key={item.key}
                  className="py-4 first:pt-0 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-[13px] font-semibold text-[#151515] dark:text-white">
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
                      setNotifications((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                    }
                    className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                      on ? 'bg-[#2563EB]' : 'bg-[#D4D4D8] dark:bg-white/20'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform mt-0.5 ${
                        on ? 'translate-x-4.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              )
            })}

            <div className="pt-5 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="h-9 px-4 rounded-lg bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {saving && <Loader2 size={13} className="animate-spin" />}
                <span>Save preferences</span>
              </button>
            </div>
          </motion.form>
        )}

        {activeTab === 'security' && (
          <motion.div
            key="settings-security"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="divide-y divide-[#ECEDEF] dark:divide-white/10"
          >
            <form onSubmit={handleChangePassword} className="pb-6 space-y-4">
              <div>
                <h3 className="text-[13px] font-semibold text-[#151515] dark:text-white">
                  Change password
                </h3>
                <p className="text-xs text-[#71717A] mt-0.5">
                  Update credentials for email sign-in accounts.
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label htmlFor="sec-cur" className="block text-xs font-medium text-[#52525B] dark:text-slate-300">
                    Current password
                  </label>
                  <input
                    id="sec-cur"
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                    }
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="sec-new" className="block text-xs font-medium text-[#52525B] dark:text-slate-300">
                      New password
                    </label>
                    <input
                      id="sec-new"
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="sec-cnf" className="block text-xs font-medium text-[#52525B] dark:text-slate-300">
                      Confirm password
                    </label>
                    <input
                      id="sec-cnf"
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                      }
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-1 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="h-9 px-4 rounded-lg bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {saving && <Loader2 size={13} className="animate-spin" />}
                  <span>Update password</span>
                </button>
              </div>
            </form>

            <div className="pt-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-[13px] font-semibold text-[#151515] dark:text-white">
                  Delete account
                </h3>
                <p className="text-xs text-[#71717A] mt-0.5">
                  Permanently remove your student account and saved progress.
                </p>
              </div>
              <button
                type="button"
                onClick={() => router.push('/student/profile')}
                className="h-8 px-3 rounded-lg border border-red-200 dark:border-red-900/50 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer shrink-0"
              >
                Manage in Profile
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
