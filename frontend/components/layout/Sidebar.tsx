'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Settings,
  LogOut,
  Bell,
  BarChart3,
  Calendar,
  MessageSquare,
  IndianRupee,
  ChevronRight,
  ChevronLeft,
  Zap,
  UserCircle,
  Trophy,
  Sparkles,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { useUI } from '@/frontend/contexts/UIContext'

interface SidebarProps {
  expanded: boolean
  onToggle: () => void
  currentPage: string
  onNavClick: (page: string) => void
  forceBottomNav?: boolean
}

export function Sidebar({
  expanded,
  onToggle,
  currentPage,
  onNavClick,
  forceBottomNav = false,
}: SidebarProps) {
  const { logout, user } = useAuth()
  const { navType } = useUI()
  const role = user?.role || 'STUDENT'

  const getItems = () => {
    switch (role) {
      case 'ADMIN':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
          { id: 'users', label: 'Users', icon: <Users size={20} /> },
          { id: 'mentors', label: 'Mentors', icon: <ShieldCheck size={20} /> },
          { id: 'sessions', label: 'Sessions', icon: <Calendar size={20} /> },
          { id: 'resources', label: 'Resources', icon: <BookOpen size={20} /> },
          { id: 'announcements', label: 'Announcements', icon: <Bell size={20} /> },
          { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={20} /> },
          { id: 'settings', label: 'Settings', icon: <Settings size={20} /> },
        ]
      case 'MENTOR':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
          { id: 'students', label: 'Students', icon: <Users size={20} /> },
          { id: 'sessions', label: 'Sessions', icon: <Calendar size={20} /> },
          { id: 'earnings', label: 'Earnings', icon: <IndianRupee size={20} /> },
          { id: 'resources', label: 'Resources', icon: <BookOpen size={20} /> },
          { id: 'messages', label: 'Messages', icon: <MessageSquare size={20} /> },
          { id: 'profile', label: 'Profile', icon: <UserCircle size={20} /> },
          { id: 'settings', label: 'Settings', icon: <Settings size={20} /> },
        ]
      default:
        return [
          { id: 'home', label: 'Home', icon: <LayoutDashboard size={20} /> },
          { id: 'resource-hub', label: 'Resources', icon: <BookOpen size={20} /> },
          { id: 'ai-assistant', label: 'AI Study', icon: <Sparkles size={20} /> },
          { id: 'community', label: 'Community', icon: <Users size={20} /> },
          { id: 'mentors', label: 'Mentors', icon: <GraduationCap size={20} /> },
          { id: 'booked-sessions', label: 'Sessions', icon: <Calendar size={20} /> },
          { id: 'messages', label: 'Messages', icon: <MessageSquare size={20} /> },
          { id: 'level-path', label: 'Quests', icon: <Zap size={20} /> },
          { id: 'announcements', label: 'Updates', icon: <Trophy size={20} /> },
          { id: 'profile', label: 'Profile', icon: <UserCircle size={20} /> },
          { id: 'settings', label: 'Settings', icon: <Settings size={20} /> },
        ]
    }
  }

  const allItems = getItems()
  const showSide = navType === 'side' && !forceBottomNav

  return (
    <>
      {showSide && (
        <motion.aside
          initial={false}
          animate={{ width: expanded ? 280 : 88 }}
          className="hidden md:flex fixed left-0 top-0 h-screen bg-[#13131a] text-white z-[999] flex-col shadow-2xl transition-all duration-300"
        >
          <div className="p-6 mb-4 flex items-center justify-between">
            <AnimatePresence mode="wait">
              {expanded ? (
                <motion.div key="logo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
                  <img src="/logo.png" alt="LearnWave Logo" className="w-8 h-8 object-contain rounded-lg" />
                  <span className="font-black text-xl tracking-tighter">LearnWave</span>
                </motion.div>
              ) : (
                <motion.div key="logo-s" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto overflow-hidden">
                  <img src="/logo.png" alt="LearnWave Logo" className="w-full h-full object-contain" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={onToggle}
            aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
            className="absolute -right-3 top-20 w-6 h-6 bg-[#E76F51] rounded-full flex items-center justify-center text-white shadow-lg z-50"
          >
            {expanded ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
          </button>

          <nav className="flex-1 px-4 space-y-1 overflow-y-auto no-scrollbar">
            {allItems.map((item) => {
              const isActive = currentPage === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavClick(item.id)}
                  className={`w-full flex items-center gap-3 p-3.5 rounded-2xl transition-all group relative ${
                    isActive ? 'bg-[#E76F51] text-white shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  } ${!expanded ? 'justify-center' : ''}`}
                >
                  <span className={isActive ? 'text-white' : 'group-hover:text-white'}>{item.icon}</span>
                  {expanded && <span className="font-bold text-sm tracking-tight">{item.label}</span>}
                </button>
              )
            })}
          </nav>

          <div className="p-4 mt-auto">
            <button
              type="button"
              onClick={logout}
              className={`w-full flex items-center gap-3 p-3.5 rounded-2xl transition-all text-red-400 hover:bg-red-500/10 ${
                !expanded ? 'justify-center' : ''
              }`}
            >
              <LogOut size={20} />
              {expanded && <span className="font-bold text-sm">Logout</span>}
            </button>
          </div>
        </motion.aside>
      )}

      <nav className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[999] w-auto max-w-[95vw] pointer-events-auto ${showSide ? 'md:hidden' : ''}`}>
        <div className="bg-[#FFF5EB]/95 backdrop-blur-md p-2 rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.2)] border border-orange-500/20 flex items-center gap-1 overflow-x-auto no-scrollbar px-3">
          {allItems.map((item) => {
            const isActive = currentPage === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  onNavClick(item.id)
                }}
                className={`relative flex items-center justify-center gap-2 px-4 py-3 rounded-full transition-all duration-300 shrink-0 z-50 group ${
                  isActive ? 'text-white' : 'text-[#E76F51] hover:bg-orange-500/10'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activePill-sidebar"
                    className="absolute inset-0 bg-[#E76F51] rounded-full -z-10 shadow-lg shadow-orange-500/20"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="shrink-0 pointer-events-none">{item.icon}</span>
                <AnimatePresence>
                  {isActive && (
                    <motion.span
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 'auto', opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      className="font-bold text-sm whitespace-nowrap overflow-hidden pr-1 tracking-tight pointer-events-none"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            )
          })}
          <button
            type="button"
            onClick={logout}
            className="flex items-center justify-center p-3 rounded-full transition-all text-red-500 hover:bg-red-50 shrink-0 z-50"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      </nav>
    </>
  )
}
