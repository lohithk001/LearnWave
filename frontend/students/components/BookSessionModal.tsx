'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { useToast } from '@/frontend/hooks/use-toast'
import { Calendar as CalendarIcon, ChevronRight, Clock, Loader2, Video, X } from 'lucide-react'
import { addDays, format, isSameDay } from 'date-fns'
import { MentorAvatar } from './mentors/MentorAvatar'
import { MentorSessionTrack } from './mentors/types'

interface BookSessionModalProps {
  isOpen: boolean
  onClose: () => void
  onBooked?: () => void
  selectedTrack?: MentorSessionTrack | null
  mentor: {
    id: string
    mentorId: string
    name: string
    avatar?: string | null
    equippedFrame?: string | null
    hourlyRate?: number
    title?: string
  } | null
}

const TIME_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
]

export function BookSessionModal({
  isOpen,
  onClose,
  onBooked,
  selectedTrack,
  mentor,
}: BookSessionModalProps) {
  const { token } = useAuth()
  const { toast } = useToast()
  const [date, setDate] = useState<Date>(() => new Date())
  const [time, setTime] = useState<string>('10:00')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  const availableDates = useMemo(() => {
    const dates: Date[] = []
    let current = new Date()
    while (dates.length < 14) {
      if (current.getDay() !== 0) {
        dates.push(new Date(current))
      }
      current = addDays(current, 1)
    }
    return dates
  }, [])

  const durationMinutes = selectedTrack?.durationMinutes || 60
  const sessionPrice = selectedTrack ? selectedTrack.price : mentor?.hourlyRate || 0

  const handleBook = async () => {
    if (!mentor) return
    setLoading(true)
    try {
      const [hours, minutes] = time.split(':').map(Number)
      const scheduledAt = new Date(date)
      scheduledAt.setHours(hours, minutes, 0, 0)

      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (token) headers.Authorization = `Bearer ${token}`

      const response = await fetch('/api/sessions/book', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          mentorId: mentor.mentorId,
          scheduledAt: scheduledAt.toISOString(),
          durationMinutes,
          ...(selectedTrack?.id ? { mentorSessionId: selectedTrack.id } : {}),
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (response.ok) {
        toast({
          title: 'Session Booked',
          description: `Scheduled with ${mentor.name} for ${format(scheduledAt, 'PPP p')}.`,
        })
        onBooked?.()
        onClose()
      } else {
        toast({
          title: 'Booking Failed',
          description: data.error || 'Please try again.',
          variant: 'destructive',
        })
      }
    } catch {
      toast({
        title: 'Network Error',
        description: 'Could not complete booking. Please retry.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && mentor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          {/* Backdrop */}
          <motion.div
            key="book-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-[3px]"
          />

          {/* Centered Modal */}
          <motion.div
            key={`book-modal-${mentor.id}`}
            role="dialog"
            aria-modal="true"
            aria-label={`Book mentorship session with ${mentor.name}`}
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="relative z-10 w-full max-w-[740px] max-h-[90vh] bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-[24px] shadow-2xl overflow-y-auto overflow-x-hidden flex flex-col md:flex-row"
          >
            {/* Left Mentor Summary Sidebar */}
            <div className="md:w-[250px] bg-[#F8F9FA] dark:bg-[#121419] border-b md:border-b-0 md:border-r border-[#ECEDEF] dark:border-white/10 p-6 flex flex-col justify-between shrink-0 gap-5">
              <div className="space-y-4">
                <span className="inline-block px-2.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#2563EB]/15 text-[10px] font-bold uppercase tracking-wider text-[#2563EB]">
                  1:1 Mentorship
                </span>

                <div className="flex items-center gap-3">
                  <MentorAvatar
                    name={mentor.name}
                    avatar={mentor.avatar}
                    frameKey={mentor.equippedFrame}
                    sizeClass="w-11 h-11 rounded-xl"
                    textClass="text-sm"
                    compact
                  />
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-[#151515] dark:text-white leading-tight truncate">
                      {mentor.name}
                    </h2>
                    <p className="text-[11px] text-[#858585] truncate mt-0.5">
                      {selectedTrack?.title || mentor.title || 'Academic Guidance'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 text-xs text-[#858585]">
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-[#2563EB] shrink-0" />
                    <span>{durationMinutes}-minute live session</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Video size={14} className="text-[#2563EB] shrink-0" />
                    <span>Video link shared upon confirm</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 p-4 space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#858585]">
                  Selected Slot
                </p>
                <p className="text-xs font-semibold text-[#151515] dark:text-white">
                  {format(date, 'EEEE, MMM d')}
                </p>
                <div className="flex items-baseline justify-between pt-1">
                  <span className="text-2xl font-extrabold text-[#151515] dark:text-white">
                    {time}
                  </span>
                  <span className="text-xs font-bold text-[#2563EB]">
                    {sessionPrice > 0 ? `₹${sessionPrice}` : 'Free'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Date & Time Picker */}
            <div className="flex-1 min-w-0 p-6 flex flex-col justify-between gap-6 relative">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close booking dialog"
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] text-[#858585] hover:text-[#151515] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>

              <div className="space-y-5 min-w-0">
                <div className="space-y-2.5 min-w-0">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#858585]">
                    1. Select Date
                  </h3>
                  <div className="grid grid-cols-5 sm:grid-cols-7 gap-1.5">
                    {availableDates.slice(0, 7).map((d) => {
                      const selected = isSameDay(d, date)
                      return (
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          key={d.toISOString()}
                          type="button"
                          onClick={() => setDate(d)}
                          className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-[0_4px_12px_rgba(37,99,235,0.28)]'
                              : 'bg-[#F5F5F6] dark:bg-[#1F2229] text-[#151515] dark:text-white border-[#ECEDEF] dark:border-white/10 hover:border-[#2563EB]/40'
                          }`}
                        >
                          <span
                            className={`text-[9px] font-semibold uppercase ${
                              selected ? 'text-white/85' : 'text-[#858585]'
                            }`}
                          >
                            {format(d, 'EEE')}
                          </span>
                          <span className="text-base font-bold leading-tight mt-0.5">
                            {format(d, 'd')}
                          </span>
                        </motion.button>
                      )
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#858585]">
                    2. Select Time
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {TIME_SLOTS.map((slot) => {
                      const selected = time === slot
                      return (
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          key={slot}
                          type="button"
                          onClick={() => setTime(slot)}
                          className={`h-10 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#151515] dark:bg-white text-white dark:text-[#151515] border-[#151515] dark:border-white'
                              : 'bg-[#F5F5F6] dark:bg-[#1F2229] text-[#151515] dark:text-white border-[#ECEDEF] dark:border-white/10 hover:border-[#2563EB]/40'
                          }`}
                        >
                          {slot}
                        </motion.button>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#ECEDEF] dark:border-white/10 space-y-2">
                <button
                  type="button"
                  onClick={handleBook}
                  disabled={loading}
                  className="w-full h-11 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] dark:hover:bg-[#2563EB] dark:hover:text-white text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <span>Confirm Booking</span>
                      <ChevronRight size={16} />
                    </>
                  )}
                </button>
                <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#858585]">
                  <CalendarIcon size={12} />
                  A direct chat room is created automatically on booking
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
