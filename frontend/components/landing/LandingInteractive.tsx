'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { BookOpen, MessageSquare, Compass, FileText, ArrowUpRight, Check } from 'lucide-react'

type TabKey = 'academics' | 'community' | 'mentors'

const TABS: { key: TabKey; label: string; icon: React.ElementType }[] = [
  { key: 'academics', label: 'Explore academics', icon: BookOpen },
  { key: 'community', label: 'Explore community', icon: MessageSquare },
  { key: 'mentors', label: 'Discover mentors', icon: Compass },
]

export function LandingInteractive() {
  const [activeTab, setActiveTab] = useState<TabKey>('academics')
  const [selectedSlot, setSelectedSlot] = useState('Thu · 6:30 PM')
  const [upvoted, setUpvoted] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  return (
    <section className="bg-[#F3F1EC] text-[#111111] dark:bg-[#16181D] dark:text-[#F5F3EE] py-24 sm:py-32 px-5 sm:px-8 border-t border-black/10 dark:border-white/10 transition-colors">
      <div className="max-w-[1360px] mx-auto space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-4">
            <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#D95D39]">
              05 · Interactive Product Stage
            </span>
            <h2
              className="font-bold tracking-[-0.03em] leading-[1.04]"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
            >
              Built for how VTU
              <br />
              students actually study.
            </h2>
          </div>

          {/* Tab Switcher */}
          <div
            role="tablist"
            aria-label="Explore LearnWave experiences"
            className="flex flex-wrap gap-1.5 bg-[#14181F] p-1.5 rounded-full border border-white/10"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.key
              return (
                <button
                  key={tab.key}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] ${
                    isActive
                      ? 'bg-[#FAF8F5] text-[#14181F]'
                      : 'text-[#A39F98] hover:text-[#FAF8F5]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Rich Product Stage */}
        <div className="border border-white/15 bg-[#14181F] overflow-hidden">
          <AnimatePresence mode="wait">
            {activeTab === 'academics' && (
              <motion.div
                key="academics"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="grid grid-cols-1 lg:grid-cols-12"
              >
                {/* Left Syllabus Index */}
                <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/10 p-6 sm:p-8 space-y-6">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#A39F98]">
                    <span>BCS502 · SEM 5</span>
                    <span className="text-[#D95D39]">2022 SCHEME</span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold">Computer Networks</h3>
                    <p className="text-xs text-[#A39F98]">
                      Select a module to inspect notes &amp; solved papers
                    </p>
                  </div>
                  <ul className="space-y-2 text-xs font-mono">
                    {[
                      { mod: 'MOD 01', name: 'Data Link Layer & Framing', active: false },
                      { mod: 'MOD 02', name: 'MAC & Ethernet Protocols', active: false },
                      { mod: 'MOD 03', name: 'Routing & Congestion Control', active: true },
                      { mod: 'MOD 04', name: 'Transport Layer (TCP/UDP)', active: false },
                    ].map((m) => (
                      <li
                        key={m.mod}
                        className={`flex items-center justify-between px-3 py-2.5 border ${
                          m.active
                            ? 'border-[#D95D39] bg-[#D95D39]/10 text-[#FAF8F5]'
                            : 'border-white/10 text-[#A39F98]'
                        }`}
                      >
                        <span>{m.name}</span>
                        <span>{m.mod}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Right Paper Document Preview */}
                <div className="lg:col-span-8 bg-[#FAF8F5] text-[#14181F] p-6 sm:p-10 flex flex-col justify-between gap-8">
                  <div className="flex items-start justify-between border-b border-[#14181F]/15 pb-4">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-widest text-[#D95D39]">
                        Illustrative Note Preview · Module 03
                      </span>
                      <h4 className="text-2xl font-bold tracking-tight mt-1">
                        Dijkstra&apos;s Shortest Path &amp; Link-State Routing
                      </h4>
                    </div>
                    <FileText className="w-5 h-5 text-[#5A6270] shrink-0" aria-hidden="true" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs leading-relaxed text-[#5A6270]">
                    <div className="space-y-2">
                      <div className="font-mono font-bold text-[#14181F]">
                        1. Initialization Step
                      </div>
                      <p>
                        Set distance to source node D(s) = 0 and all other nodes
                        D(v) = ∞. Maintain visited set N&apos; = &#123;s&#125;.
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="font-mono font-bold text-[#14181F]">
                        2. Exam Tip (Jan 2025 Paper)
                      </div>
                      <p>
                        Always draw the step-by-step routing table showing N&apos; and
                        D(v), p(v) columns for full 10-mark credit.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-[#14181F]/15 text-xs font-mono">
                    <span className="text-[#5A6270]">PDF · 14 Pages · VTU Solved</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#14181F]">
                      Open in Library <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'community' && (
              <motion.div
                key="community"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-7 space-y-5">
                  <div className="flex items-center justify-between text-xs font-mono text-[#A39F98]">
                    <span>ILLUSTRATIVE CAMPUS THREAD · CSE 6TH SEM</span>
                    <span className="text-[#D95D39]">SOLVED</span>
                  </div>
                  <h3 className="text-2xl font-bold leading-snug">
                    &ldquo;Anyone have the exact lab viva questions for Compiler
                    Design (Lex &amp; Yacc)?&rdquo;
                  </h3>
                  <div className="bg-[#14181F] border border-white/10 p-5 space-y-3">
                    <div className="text-xs font-mono text-[#D95D39]">
                      Top Peer Reply · 4th Year Senior
                    </div>
                    <p className="text-sm text-[#A39F98] leading-relaxed">
                      Uploaded the 12 most asked viva questions + working `.l` and
                      `.y` templates for arithmetic expression evaluation.
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-white/10 pt-6 lg:pt-0 lg:pl-8 space-y-4">
                  <div className="text-xs font-mono text-[#A39F98]">
                    INTERACTIVE THREAD ACTION
                  </div>
                  <button
                    type="button"
                    onClick={() => setUpvoted(!upvoted)}
                    className={`w-full py-3.5 px-5 text-sm font-semibold border transition-colors flex items-center justify-between ${
                      upvoted
                        ? 'bg-[#D95D39] border-[#D95D39] text-[#FAF8F5]'
                        : 'bg-transparent border-white/20 text-[#FAF8F5] hover:border-white'
                    }`}
                  >
                    <span>{upvoted ? 'Marked Helpful' : 'Mark Thread Helpful'}</span>
                    <span className="font-mono">{upvoted ? 29 : 28}</span>
                  </button>
                  <p className="text-xs text-[#A39F98]">
                    Threads are organized by subject code and college so answers
                    stay searchable for the next batch.
                  </p>
                </div>
              </motion.div>
            )}

            {activeTab === 'mentors' && (
              <motion.div
                key="mentors"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-6 space-y-4">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-[#D95D39]">
                    Illustrative Mentor Session
                  </span>
                  <h3 className="text-2xl font-bold">
                    Final-Year Capstone &amp; Internship Review
                  </h3>
                  <p className="text-sm text-[#A39F98] leading-relaxed">
                    Book a focused 30-minute session for system architecture
                    feedback, resume critiques, or tough core subject concepts.
                  </p>
                </div>

                <div className="lg:col-span-6 space-y-4">
                  <div className="text-xs font-mono text-[#A39F98]">
                    SELECT AN ILLUSTRATIVE SLOT
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {['Thu · 6:30 PM', 'Fri · 5:00 PM', 'Sat · 11:00 AM', 'Sun · 4:00 PM'].map(
                      (slot) => {
                        const active = selectedSlot === slot
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={`px-4 py-3 text-xs font-mono border text-left flex items-center justify-between transition-colors ${
                              active
                                ? 'bg-[#FAF8F5] text-[#14181F] border-[#FAF8F5] font-bold'
                                : 'border-white/15 text-[#A39F98] hover:border-white/40'
                            }`}
                          >
                            <span>{slot}</span>
                            {active && <Check className="w-3.5 h-3.5 text-[#D95D39]" aria-hidden="true" />}
                          </button>
                        )
                      }
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
