'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import logoImg from '@/frontend/assets/logo.png'

export function LandingFooter() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="bg-white dark:bg-[#090D16] text-slate-600 dark:text-slate-400 border-t border-slate-200/80 dark:border-white/10 pt-16 pb-8 px-5 sm:px-8 overflow-hidden transition-colors">
      <div className="max-w-[1160px] mx-auto space-y-14">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <img
                src={logoImg.src}
                alt="LearnWave"
                className="w-9 h-9 object-cover rounded-lg"
              />
              <span className="text-lg font-bold tracking-tight text-[#0B1220] dark:text-white">
                LearnWave
              </span>
            </Link>
            <p className="text-sm leading-relaxed max-w-xs text-slate-600 dark:text-slate-400">
              One connected space for VTU academic resources, campus
              communities, and senior mentorship.
            </p>
            <div className="pt-1">
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0052CC] dark:text-[#38BDF8] hover:underline"
              >
                Create student or mentor account
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#0B1220] dark:text-white">
                Ecosystem
              </div>
              <ul className="space-y-2.5 text-xs">
                <li>
                  <a href="#academics" className="hover:text-[#0052CC] dark:hover:text-[#38BDF8] transition-colors">
                    Academic Library
                  </a>
                </li>
                <li>
                  <a href="#community" className="hover:text-[#0052CC] dark:hover:text-[#38BDF8] transition-colors">
                    Student Communities
                  </a>
                </li>
                <li>
                  <a href="#mentorship" className="hover:text-[#0052CC] dark:hover:text-[#38BDF8] transition-colors">
                    Mentorship
                  </a>
                </li>
                <li>
                  <Link href="/resources" className="hover:text-[#0052CC] dark:hover:text-[#38BDF8] transition-colors">
                    Browse Public Notes
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#0B1220] dark:text-white">
                Account
              </div>
              <ul className="space-y-2.5 text-xs">
                <li>
                  <Link href="/auth/login" className="hover:text-[#0052CC] dark:hover:text-[#38BDF8] transition-colors">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link href="/auth/register" className="hover:text-[#0052CC] dark:hover:text-[#38BDF8] transition-colors">
                    Create account
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#0B1220] dark:text-white">
                Info
              </div>
              <ul className="space-y-2.5 text-xs">
                <li>
                  <a href="#about" className="hover:text-[#0052CC] dark:hover:text-[#38BDF8] transition-colors">
                    Our mission
                  </a>
                </li>
                <li>
                  <a href="mailto:support@learnwave.edu" className="hover:text-[#0052CC] dark:hover:text-[#38BDF8] transition-colors">
                    Contact support
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Back-to-Top Bar */}
        <div className="pt-6 border-t border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <span>&copy; {new Date().getFullYear()} LearnWave. Built for VTU students.</span>
            <span className="hidden sm:inline text-slate-300 dark:text-white/20">/</span>
            <span className="text-slate-500 dark:text-slate-400">
              Illustrative previews represent platform workflows.
            </span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1220] dark:text-white hover:text-[#0052CC] dark:hover:text-[#38BDF8] transition-colors px-3 py-1.5 rounded-full border border-slate-200 dark:border-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
          >
            Back to top
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Subtle Architectural Brand Wordmark */}
        <div
          aria-hidden="true"
          className="pt-2 select-none pointer-events-none text-center font-extrabold tracking-[-0.045em] leading-[0.85] text-[#0B1220]/[0.04] dark:text-white/[0.04]"
          style={{ fontSize: 'clamp(3.75rem, 13vw, 9.5rem)' }}
        >
          LearnWave
        </div>
      </div>
    </footer>
  )
}
