'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useUser } from '@clerk/nextjs'
import {
  GraduationCap,
  Users,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Building2,
  BookOpen,
  Hash,
  Sparkles,
} from 'lucide-react'
import logoImg from '@/frontend/assets/logo.png'
import { AuthIllustration } from '@/frontend/users/components/auth/AuthIllustration'
import { AuthInput } from '@/frontend/users/components/auth/AuthInput'
import { useAuth } from '@/frontend/contexts/AuthContext'

const BRANCHES = [
  'Computer Science & Engineering',
  'Information Science & Engineering',
  'Electronics & Communication Engineering',
  'Electrical & Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
]

const COLLEGES = [
  'ACHARYA INSTITUTE OF TECHNOLOGY',
  'ACS COLLEGE OF ENGINEERING',
  'APS COLLEGE OF ENGINEERING',
  'BANGALORE INSTITUTE OF TECHNOLOGY',
  'BGS COLLEGE OF ENGINEERING AND TECHNOLOGY (BGSCET)',
  'BMS COLLEGE OF ENGINEERING',
  'BMS INSTITUTE OF TECHNOLOGY & MANAGEMENT',
  'CAMBRIDGE INSTITUTE OF TECHNOLOGY',
  'CITY ENGINEERING COLLEGE',
  'CMR INSTITUTE OF TECHNOLOGY',
  'DAYANANDA SAGAR COLLEGE OF ENGINEERING',
  'DR. AMBEDKAR INSTITUTE OF TECHNOLOGY',
  'EAST WEST INSTITUTE OF TECHNOLOGY',
  'GLOBAL ACADEMY OF TECHNOLOGY',
  'HKBK COLLEGE OF ENGINEERING',
  'JSS ACADEMY OF TECHNICAL EDUCATION, BANGALORE',
  'JYOTHY INSTITUTE OF TECHNOLOGY',
  'K S INSTITUTE OF TECHNOLOGY',
  'M S RAMAIAH INSTITUTE OF TECHNOLOGY',
  'NEW HORIZON COLLEGE OF ENGINEERING',
  'NITTE MEENAKSHI INSTITUTE OF TECHNOLOGY',
  'PES UNIVERSITY / PESIT',
  'R V COLLEGE OF ENGINEERING',
  'RNS INSTITUTE OF TECHNOLOGY',
  'RV INSTITUTE OF TECHNOLOGY AND MANAGEMENT',
  'SAI VIDYA INSTITUTE OF TECHNOLOGY',
  'SAPTHAGIRI COLLEGE OF ENGINEERING',
  'SIR M. VISVESVARAYA INSTITUTE OF TECHNOLOGY',
  'SJB INSTITUTE OF TECHNOLOGY',
  'SRI VENKATESHWARA COLLEGE OF ENGINEERING',
  'THE OXFORD COLLEGE OF ENGINEERING',
  'VEMANA INSTITUTE OF TECHNOLOGY',
  'OTHER VTU AFFILIATED COLLEGE',
]

export function OnboardingFlow() {
  const { isLoaded, isSignedIn, user: clerkUser } = useUser()
  const { login } = useAuth()
  const router = useRouter()
  const shouldReduceMotion = useReducedMotion()

  const [step, setStep] = useState<1 | 2>(1)
  const [role, setRole] = useState<'STUDENT' | 'MENTOR'>('STUDENT')
  const [name, setName] = useState('')
  const [college, setCollege] = useState('')
  const [branch, setBranch] = useState(BRANCHES[0])
  const [semester, setSemester] = useState('5')
  const [usn, setUsn] = useState('')
  const [expertise, setExpertise] = useState('')
  const [bio, setBio] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.replace('/auth/login')
      return
    }
    if (clerkUser) {
      const full = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ')
      if (full && !name) setName(full)
    }

    const raw = sessionStorage.getItem('learnwave_onboarding')
    if (raw) {
      try {
        const saved = JSON.parse(raw)
        if (saved.name) setName(saved.name)
        if (saved.requestedRole === 'MENTOR') setRole('MENTOR')
        if (saved.branch) setBranch(saved.branch)
        if (saved.semester) setSemester(String(saved.semester))
        if (Array.isArray(saved.expertise) && saved.expertise.length > 0) {
          setExpertise(saved.expertise.join(', '))
        }
      } catch {
        // ignore malformed draft
      }
    }
  }, [isLoaded, isSignedIn, clerkUser, router])

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (role === 'STUDENT' && !college) {
      setError('Please select your VTU affiliated college.')
      return
    }
    if (role === 'MENTOR' && !expertise.trim()) {
      setError('Please enter at least one area of expertise.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || undefined,
          requestedRole: role,
          university: 'VTU',
          ...(role === 'STUDENT'
            ? {
                college,
                branch,
                semester: parseInt(semester, 10),
                usn: usn.trim() || undefined,
              }
            : {
                expertise: expertise
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
                bio: bio.trim() || undefined,
              }),
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not save your profile. Please try again.')
        setLoading(false)
        return
      }

      sessionStorage.removeItem('learnwave_onboarding')
      if (data.token && data.user) {
        login(data.token, data.user)
      }

      if (role === 'MENTOR' || data.user?.mentorPending) {
        router.replace('/auth/mentor-success')
      } else {
        router.replace('/student')
      }
    } catch {
      setError('Network error. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F3F0] flex items-center justify-center p-3 sm:p-6 md:p-8 text-[#0B1220]">
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[1140px] lg:min-h-[660px] bg-white rounded-2xl sm:rounded-[28px] p-2.5 sm:p-4 shadow-[0_24px_64px_rgba(11,18,32,0.06)] border border-black/[0.04] grid grid-cols-1 lg:grid-cols-12 gap-4"
      >
        {/* Left Warm-Grey Illustration Panel */}
        <div className="hidden lg:flex lg:col-span-5 bg-[#F0EFEA] rounded-[20px] p-6 flex-col justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5 w-fit rounded-lg">
            <img
              src={logoImg.src}
              alt="LearnWave"
              className="w-9 h-9 object-cover rounded-lg mix-blend-multiply"
            />
            <span className="text-base font-bold tracking-tight text-[#0B162C]">
              LearnWave
            </span>
          </Link>

          <AuthIllustration />

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  step >= 1 ? 'bg-[#0052CC]' : 'bg-slate-300'
                }`}
              />
              <span
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  step >= 2 ? 'bg-[#0052CC]' : 'bg-slate-300'
                }`}
              />
            </div>
            <div className="text-xs text-slate-500 font-medium">
              Step {step} of 2 · Setting up your campus workspace
            </div>
          </div>
        </div>

        {/* Right Onboarding Form Panel */}
        <div className="lg:col-span-7 flex flex-col justify-between px-4 sm:px-10 md:px-14 py-5 sm:py-7">
          <div className="flex items-center justify-between">
            <Link href="/" className="lg:hidden inline-flex items-center gap-2">
              <img src={logoImg.src} alt="LearnWave" className="w-8 h-8 object-cover rounded-lg" />
              <span className="text-sm font-bold text-[#0B162C]">LearnWave</span>
            </Link>
            <span className="text-xs font-semibold text-slate-400 ml-auto">
              Step {step} of 2
            </span>
          </div>

          <div className="w-full max-w-[420px] mx-auto my-auto py-5 sm:py-8">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="onboarding-step-1"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  <div className="space-y-1.5">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#0B1220]">
                      Welcome to LearnWave
                    </h1>
                    <p className="text-sm text-slate-500">
                      How will you use LearnWave?
                    </p>
                  </div>

                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => setRole('STUDENT')}
                      className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                        role === 'STUDENT'
                          ? 'border-[#0052CC] bg-[#0052CC]/[0.04] ring-2 ring-[#0052CC]/15'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          role === 'STUDENT'
                            ? 'bg-[#0052CC] text-white'
                            : 'bg-[#F4F4F5] text-slate-600'
                        }`}
                      >
                        <GraduationCap className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-sm font-bold text-[#0B1220]">
                          I&apos;m a VTU Student
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Access subject notes, past question papers, peer threads, and 1-on-1 mentorship.
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRole('MENTOR')}
                      className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                        role === 'MENTOR'
                          ? 'border-[#0052CC] bg-[#0052CC]/[0.04] ring-2 ring-[#0052CC]/15'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          role === 'MENTOR'
                            ? 'bg-[#0052CC] text-white'
                            : 'bg-[#F4F4F5] text-slate-600'
                        }`}
                      >
                        <Users className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-sm font-bold text-[#0B1220]">
                          I&apos;m a Mentor / Senior
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Guide students on core subjects, projects, internships, and placements.
                        </p>
                      </div>
                    </button>
                  </div>

                  <motion.button
                    type="button"
                    onClick={() => setStep(2)}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                    className="w-full h-11 rounded-full bg-[#0052CC] hover:bg-[#0041A3] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </motion.button>
                </motion.div>
              ) : (
                <motion.div
                  key="onboarding-step-2"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-5"
                >
                  <div className="space-y-1.5">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#0B1220]">
                      {role === 'STUDENT' ? 'Academic details' : 'Mentor profile'}
                    </h1>
                    <p className="text-sm text-slate-500">
                      {role === 'STUDENT'
                        ? 'We use this to personalize your notes and campus feed.'
                        : 'Tell students what topics you can help them with.'}
                    </p>
                  </div>

                  <form onSubmit={handleComplete} className="space-y-4" noValidate>
                    {role === 'STUDENT' ? (
                      <>
                        <div className="space-y-1.5">
                          <label
                            htmlFor="onboarding-college"
                            className="block text-xs font-semibold text-[#0B1220]"
                          >
                            VTU Affiliated College
                          </label>
                          <div className="relative">
                            <Building2
                              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                              aria-hidden="true"
                            />
                            <select
                              id="onboarding-college"
                              value={college}
                              onChange={(e) => setCollege(e.target.value)}
                              className="w-full h-11 rounded-xl bg-[#F4F4F5] pl-10 pr-3 text-xs font-medium text-[#0B1220] border border-transparent focus:bg-white focus:border-[#0052CC] focus:outline-none truncate"
                              required
                            >
                              <option value="">Select your college</option>
                              {COLLEGES.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label
                              htmlFor="onboarding-branch"
                              className="block text-xs font-semibold text-[#0B1220]"
                            >
                              Branch
                            </label>
                            <div className="relative">
                              <BookOpen
                                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                aria-hidden="true"
                              />
                              <select
                                id="onboarding-branch"
                                value={branch}
                                onChange={(e) => setBranch(e.target.value)}
                                className="w-full h-11 rounded-xl bg-[#F4F4F5] pl-10 pr-3 text-xs font-medium text-[#0B1220] border border-transparent focus:bg-white focus:border-[#0052CC] focus:outline-none truncate"
                              >
                                {BRANCHES.map((b) => (
                                  <option key={b} value={b}>
                                    {b}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label
                              htmlFor="onboarding-sem"
                              className="block text-xs font-semibold text-[#0B1220]"
                            >
                              Semester
                            </label>
                            <select
                              id="onboarding-sem"
                              value={semester}
                              onChange={(e) => setSemester(e.target.value)}
                              className="w-full h-11 rounded-xl bg-[#F4F4F5] px-3 text-xs font-medium text-[#0B1220] border border-transparent focus:bg-white focus:border-[#0052CC] focus:outline-none"
                            >
                              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                                <option key={s} value={s}>
                                  Semester {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <AuthInput
                          id="onboarding-usn"
                          label="VTU USN (optional)"
                          type="text"
                          placeholder="e.g., 1RV22CS001"
                          value={usn}
                          onChange={(e) => setUsn(e.target.value)}
                          icon={<Hash className="w-4 h-4" />}
                        />
                      </>
                    ) : (
                      <>
                        <AuthInput
                          id="onboarding-expertise"
                          label="Areas of expertise"
                          type="text"
                          placeholder="e.g., Data Structures, System Design, Placements"
                          value={expertise}
                          onChange={(e) => setExpertise(e.target.value)}
                          icon={<Sparkles className="w-4 h-4" />}
                          required
                        />

                        <div className="space-y-1.5">
                          <label
                            htmlFor="onboarding-bio"
                            className="block text-xs font-semibold text-[#0B1220]"
                          >
                            Short bio
                          </label>
                          <textarea
                            id="onboarding-bio"
                            rows={3}
                            placeholder="Share your background and how you mentor students..."
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className="w-full rounded-xl bg-[#F4F4F5] p-3.5 text-sm text-[#0B1220] placeholder:text-slate-400 border border-transparent focus:outline-none focus:bg-white focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/15 resize-none"
                          />
                        </div>
                      </>
                    )}

                    {error && (
                      <div
                        role="alert"
                        className="text-xs font-medium text-red-600 bg-red-50 border border-red-200/80 rounded-xl px-3.5 py-2.5"
                      >
                        {error}
                      </div>
                    )}

                    <motion.button
                      type="submit"
                      disabled={loading}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                      className="w-full h-11 rounded-full bg-[#0052CC] hover:bg-[#0041A3] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>Saving profile...</span>
                        </>
                      ) : (
                        <span>Finish setup</span>
                      )}
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => {
                        setError('')
                        setStep(1)
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0B1220] transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      Change role
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="text-center text-[11px] text-slate-400">
            You can update your semester or profile anytime in Settings.
          </div>
        </div>
      </motion.div>
    </div>
  )
}
