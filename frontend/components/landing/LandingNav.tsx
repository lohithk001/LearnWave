'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Menu, X, ArrowRight } from 'lucide-react'
import logoImg from '@/frontend/assets/logo.png'

const NAV_LINKS = [
  { label: 'Academics', href: '#academics' },
  { label: 'Community', href: '#community' },
  { label: 'Mentorship', href: '#mentorship' },
  { label: 'Resources', href: '/resources' },
]

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="fixed top-4 inset-x-0 z-50 flex flex-col items-center px-4 pointer-events-none">
      <motion.nav
        layout={!shouldReduceMotion}
        initial={shouldReduceMotion ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
        aria-label="Primary Navigation"
        className={`pointer-events-auto flex items-center justify-between gap-3 sm:gap-5 rounded-full bg-white/75 dark:bg-[#0F172A]/75 text-[#0B1220] dark:text-[#F8FAFC] backdrop-blur-xl backdrop-saturate-150 border border-slate-900/10 dark:border-white/15 shadow-[0_8px_32px_rgba(11,18,32,0.08)] transition-colors ${
          scrolled ? 'px-3.5 py-1.5' : 'px-5 py-2'
        }`}
      >
        <Link
          href="/"
          className="flex items-center gap-2 pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] rounded-full"
        >
          <img
            src={logoImg.src}
            alt="LearnWave"
            className="w-7 h-7 object-cover rounded-full"
          />
          <span className="text-sm font-bold tracking-tight whitespace-nowrap">
            LearnWave
          </span>
        </Link>

        <ul className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const isAnchor = item.href.startsWith('#')
            const cls =
              'text-[13px] font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B1220] dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors px-3 py-1.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]'
            return (
              <li key={item.href}>
                {isAnchor ? (
                  <a href={item.href} className={cls}>
                    {item.label}
                  </a>
                ) : (
                  <Link href={item.href} className={cls}>
                    {item.label}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>

        <div className="hidden md:flex items-center gap-2 pl-1">
          {!scrolled && (
            <Link
              href="/auth/login"
              className="text-[13px] font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B1220] dark:hover:text-white transition-colors px-2.5 py-1.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
            >
              Sign in
            </Link>
          )}
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-1.5 bg-[#0052CC] text-white hover:bg-[#0041A3] transition-colors text-[13px] font-semibold px-3.5 py-1.5 rounded-full whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC] focus-visible:ring-offset-2"
          >
            Get started
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-controls="dynamic-island-mobile"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden p-1.5 rounded-full text-[#0B1220] dark:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </motion.nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="dynamic-island-mobile"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="pointer-events-auto md:hidden mt-2 w-full max-w-xs rounded-3xl bg-white/85 dark:bg-[#0F172A]/90 text-[#0B1220] dark:text-white backdrop-blur-xl backdrop-saturate-150 border border-slate-900/10 dark:border-white/15 p-4 shadow-[0_16px_48px_rgba(11,18,32,0.16)] space-y-3"
          >
            <ul className="space-y-1">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B1220] dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 px-3 py-2 rounded-xl transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-slate-900/10 dark:border-white/10 flex flex-col gap-2">
              <Link
                href="/auth/login"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2 text-xs font-semibold text-[#0B1220] dark:text-white bg-slate-900/5 dark:bg-white/10 rounded-full"
              >
                Sign in
              </Link>
              <Link
                href="/auth/register"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2 text-xs font-semibold text-white bg-[#0052CC] rounded-full"
              >
                Get started
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
