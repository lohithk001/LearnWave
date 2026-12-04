'use client'

import React, { useRef, useState } from 'react'
import Link from 'next/link'
import { motion, useScroll, useTransform, useReducedMotion, AnimatePresence } from 'framer-motion'
import { BookOpen, MessageSquare, Compass, ArrowRight, FileText, Check } from 'lucide-react'
import logoImg from '@/frontend/assets/logo.png'

type StageTab = 'library' | 'campus' | 'mentors'

const HEADLINE_LINES = [
  'One connected space for',
  'everything that moves',
  'student life forward.',
]

export function LandingHero() {
  const stageRef = useRef<HTMLDivElement>(null)
  const [activeTab, setActiveTab] = useState<StageTab>('library')
  const [selectedSubject, setSelectedSubject] = useState('BCS502')
  const shouldReduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'center center'],
  })

  const stageScale = useTransform(scrollYProgress, [0, 1], [0.95, 1])
  const stageY = useTransform(scrollYProgress, [0, 1], [28, 0])

  return (
    <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 bg-gradient-to-b from-white to-[#F5F8FC] dark:from-[#090D16] dark:to-[#0F172A] text-[#0B1220] dark:text-[#F8FAFC] px-5 sm:px-8 overflow-hidden transition-colors">
      <div className="max-w-[1160px] mx-auto">
        {/* Centered Editorial Opening */}
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h1
            className="font-bold tracking-[-0.038em] leading-[1.03]"
            style={{ fontSize: 'clamp(2.5rem, 5.6vw, 4.75rem)' }}
          >
            {HEADLINE_LINES.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-1">
                <motion.span
                  className="block"
                  initial={shouldReduceMotion ? false : { y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.75,
                    delay: 0.06 + i * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed"
          >
            Built for VTU students and college communities. Bring your semester
            notes, question papers, peer discussions, and senior mentorship into
            one calm workspace.
          </motion.p>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.46, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center justify-center gap-3 pt-2"
          >
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 bg-[#0052CC] hover:bg-[#0041A3] text-white px-6 py-3 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] focus-visible:ring-offset-2"
            >
              Create account
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/resources"
              className="inline-flex items-center gap-2 bg-white dark:bg-[#111827] hover:bg-slate-50 dark:hover:bg-slate-800 text-[#0B1220] dark:text-white border border-slate-200 dark:border-white/15 px-6 py-3 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
            >
              Browse VTU library
            </Link>
          </motion.div>
        </div>

        {/* Signature Interactive Product Stage */}
        <motion.div
          ref={stageRef}
          style={shouldReduceMotion ? undefined : { scale: stageScale, y: stageY }}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.52, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 sm:mt-16 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-white/10 shadow-[0_32px_80px_-24px_rgba(0,82,204,0.14)] overflow-hidden"
        >
          {/* Stage Top Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200/80 dark:border-white/10 bg-[#F8FAFC] dark:bg-[#0B1220]">
            <div className="flex items-center gap-2">
              <img src={logoImg.src} alt="" className="w-6 h-6 object-cover rounded-md" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Student Workspace Preview
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Preview LearnWave workspace modes"
              className="flex items-center gap-1 bg-slate-200/60 dark:bg-white/5 p-1 rounded-lg w-fit"
            >
              {[
                { key: 'library' as StageTab, label: 'Resource Hub', icon: BookOpen },
                { key: 'campus' as StageTab, label: 'Campus Feed', icon: MessageSquare },
                { key: 'mentors' as StageTab, label: 'Mentorship', icon: Compass },
              ].map((tab) => {
                const Icon = tab.icon
                const active = activeTab === tab.key
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.key)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] ${
                      active
                        ? 'bg-white dark:bg-[#1E293B] text-[#0B1220] dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1220] dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Stage Interactive Content */}
          <div className="p-6 sm:p-8 min-h-[300px]">
            <AnimatePresence mode="wait">
              {activeTab === 'library' && (
                <motion.div
                  key="library"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
                >
                  <div className="md:col-span-5 space-y-2">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 pb-1">
                      Select a VTU subject (Illustrative)
                    </div>
                    {[
                      { code: 'BCS501', name: 'Software Engineering & Project Mgmt' },
                      { code: 'BCS502', name: 'Computer Networks' },
                      { code: 'BCS503', name: 'Theory of Computation' },
                    ].map((sub) => {
                      const isSel = selectedSubject === sub.code
                      return (
                        <button
                          key={sub.code}
                          type="button"
                          onClick={() => setSelectedSubject(sub.code)}
                          className={`w-full text-left px-4 py-3 rounded-xl border transition-colors flex items-center justify-between ${
                            isSel
                              ? 'border-[#0052CC] bg-[#0052CC]/5 dark:bg-[#0052CC]/15'
                              : 'border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
                          }`}
                        >
                          <div>
                            <div className="text-xs font-semibold text-[#0052CC] dark:text-[#38BDF8]">
                              {sub.code}
                            </div>
                            <div className="text-sm font-semibold mt-0.5">{sub.name}</div>
                          </div>
                          {isSel && <Check className="w-4 h-4 text-[#0052CC] dark:text-[#38BDF8]" />}
                        </button>
                      )
                    })}
                  </div>

                  <div className="md:col-span-7 bg-[#F8FAFC] dark:bg-[#0B1220] border border-slate-200/80 dark:border-white/10 rounded-xl p-6 space-y-4">
                    <div className="flex items-start justify-between border-b border-slate-200/80 dark:border-white/10 pb-3">
                      <div>
                        <span className="text-xs font-semibold text-[#0052CC] dark:text-[#38BDF8]">
                          {selectedSubject} — Notes &amp; Past Papers
                        </span>
                        <h2 className="text-lg font-bold mt-0.5">
                          Module-wise Syllabus &amp; Solved Papers
                        </h2>
                      </div>
                      <FileText className="w-5 h-5 text-slate-400" aria-hidden="true" />
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Organized into Modules 1–5 with previous VTU question paper breakdowns,
                      lab manuals, and AI-assisted document Q&amp;A.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1 text-xs font-medium">
                      <span className="px-3 py-1 rounded-md bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10">
                        Module Notes
                      </span>
                      <span className="px-3 py-1 rounded-md bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10">
                        Previous Papers
                      </span>
                      <span className="px-3 py-1 rounded-md bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10">
                        RAG Study Chat
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'campus' && (
                <motion.div
                  key="campus"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4 max-w-3xl"
                >
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Illustrative Campus Discussion
                  </div>
                  <div className="p-5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1220] border border-slate-200/80 dark:border-white/10 space-y-2.5">
                    <div className="text-xs font-semibold text-[#0052CC] dark:text-[#38BDF8]">
                      Computer Science &amp; Engineering
                    </div>
                    <h2 className="text-base font-bold">
                      Checklist for Semester 5 Lab Programs &amp; Viva Questions
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Students share verified experiment outputs, viva questions, and study notes
                      within their college and branch community.
                    </p>
                  </div>
                </motion.div>
              )}

              {activeTab === 'mentors' && (
                <motion.div
                  key="mentors"
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4 max-w-3xl"
                >
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Illustrative Mentorship Session
                  </div>
                  <div className="p-5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1220] border border-slate-200/80 dark:border-white/10 space-y-2.5">
                    <div className="text-xs font-semibold text-[#0052CC] dark:text-[#38BDF8]">
                      1-on-1 Academic &amp; Career Guidance
                    </div>
                    <h2 className="text-base font-bold">
                      Connect with seniors and verified mentors for project &amp; placement prep
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Browse mentor expertise, book 1-on-1 sessions, and message mentors directly
                      inside LearnWave.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
