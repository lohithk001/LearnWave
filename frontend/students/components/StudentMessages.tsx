'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Send, Search, MessageCircle, Compass, AlertCircle, ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/frontend/contexts/AuthContext'
import { MentorAvatar } from './mentors/MentorAvatar'

interface Message {
  id: string
  sender: {
    id: string
    name: string
    avatar?: string | null
    equippedFrame?: string | null
  }
  content: string
  timestamp: string
}

interface ChatRoomItem {
  id: string
  user: {
    id: string
    name: string
    avatar?: string | null
    equippedFrame?: string | null
  }
  lastMessage?: string | null
}

export function StudentMessages() {
  const { user, token } = useAuth()
  const router = useRouter()
  const [chats, setChats] = useState<ChatRoomItem[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null)
  const [mobileView, setMobileView] = useState<'list' | 'thread'>('list')
  const [searchQuery, setSearchQuery] = useState('')
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (messages.length > 0) {
      scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages.length])

  useEffect(() => {
    let cancelled = false
    const fetchRooms = async () => {
      try {
        const headers: Record<string, string> = {}
        if (token) headers.Authorization = `Bearer ${token}`
        const response = await fetch('/api/messages/rooms', {
          headers,
          credentials: 'include',
        })
        if (!cancelled && response.ok) {
          const data = await response.json()
          const transformedRooms: ChatRoomItem[] = (data.rooms || []).map((room: any) => ({
            id: room.id,
            user: room.users?.[0] || { id: 'unknown', name: 'Mentor' },
            lastMessage: room.lastMessage,
          }))
          setChats(transformedRooms)

          const initialChatUserId = localStorage.getItem('initialChatUserId')
          if (initialChatUserId) {
            const targetRoom = transformedRooms.find((r) => r.user.id === initialChatUserId)
            if (targetRoom) {
              setSelectedChatId(targetRoom.id)
              setMobileView('thread')
            } else if (transformedRooms.length > 0) {
              setSelectedChatId(transformedRooms[0].id)
            }
            localStorage.removeItem('initialChatUserId')
          } else if (transformedRooms.length > 0) {
            setSelectedChatId((prev) => prev || transformedRooms[0].id)
          }
        }
      } catch (err) {
        console.error('Error fetching chat rooms:', err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchRooms()
    return () => {
      cancelled = true
    }
  }, [token])

  useEffect(() => {
    if (!selectedChatId) return
    let cancelled = false

    const fetchMessages = async () => {
      try {
        const headers: Record<string, string> = {}
        if (token) headers.Authorization = `Bearer ${token}`
        const response = await fetch(`/api/messages/rooms/${selectedChatId}`, {
          headers,
          credentials: 'include',
        })
        if (!cancelled && response.ok) {
          const data = await response.json()
          setMessages(Array.isArray(data.messages) ? data.messages : [])
        }
      } catch (err) {
        console.error('Error fetching messages:', err)
      }
    }

    fetchMessages()
    const interval = setInterval(fetchMessages, 5000)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [selectedChatId, token])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    const content = draft.trim()
    if (!content || !selectedChatId || sending) return

    setSending(true)
    setError('')
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (token) headers.Authorization = `Bearer ${token}`

      const response = await fetch('/api/messages/send', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ roomId: selectedChatId, content }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data?.message) {
        throw new Error(data?.error || 'Failed to send message.')
      }

      setMessages((prev) => [...prev, data.message])
      setDraft('')
      setChats((prev) =>
        prev.map((c) => (c.id === selectedChatId ? { ...c, lastMessage: content } : c))
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.')
    } finally {
      setSending(false)
    }
  }

  const filteredChats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return chats
    return chats.filter((c) => c.user.name.toLowerCase().includes(q))
  }, [chats, searchQuery])

  const activeChat = chats.find((c) => c.id === selectedChatId)

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-3 sm:gap-4">
      <div className="flex items-center justify-between gap-3 pb-0.5 shrink-0">
        <div className="min-w-0">
          <h1 className="text-lg sm:text-[26px] font-bold tracking-[-0.025em] text-[#151515] dark:text-white leading-tight">
            Messages
          </h1>
          <p className="hidden sm:block text-xs sm:text-sm text-[#858585] leading-snug mt-0.5">
            Direct 1:1 conversations with your LearnWave mentors
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.push('/student/mentors')}
          className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-3 sm:px-3.5 rounded-full bg-[#F5F5F6] hover:bg-[#ECEDEF] dark:bg-[#1F2229] text-xs font-semibold text-[#151515] dark:text-white border border-[#ECEDEF] dark:border-white/10 transition-colors cursor-pointer shrink-0"
        >
          <Compass size={13} className="text-[#2563EB]" />
          <span className="sm:hidden">Mentors</span>
          <span className="hidden sm:inline">Browse Mentors</span>
        </button>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4">
        {/* Conversations Rail (Full Screen on Mobile when mobileView === 'list') */}
        <aside
          className={`${
            mobileView === 'list' ? 'flex' : 'hidden lg:flex'
          } lg:col-span-4 bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl flex-col min-h-0 overflow-hidden`}
        >
          <div className="p-3.5 border-b border-[#ECEDEF] dark:border-white/10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#858585]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations..."
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229] text-xs text-[#151515] dark:text-white placeholder-[#858585] outline-none focus:ring-1 focus:ring-[#2563EB]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {loading ? (
              <div className="space-y-2 p-2 animate-pulse">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-14 rounded-xl bg-[#F5F5F6] dark:bg-[#1F2229]" />
                ))}
              </div>
            ) : filteredChats.length === 0 ? (
              <div className="text-center py-10 px-4 space-y-2">
                <p className="text-xs font-semibold text-[#151515] dark:text-white">
                  No conversations yet
                </p>
                <p className="text-[11px] text-[#858585]">
                  Open a mentor profile to start a direct chat.
                </p>
              </div>
            ) : (
              filteredChats.map((chat) => {
                const selected = chat.id === selectedChatId
                return (
                  <button
                    key={chat.id}
                    type="button"
                    onClick={() => {
                      setSelectedChatId(chat.id)
                      setMobileView('thread')
                    }}
                    className={`w-full p-2.5 rounded-xl flex items-center gap-3 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#EFF6FF] dark:bg-[#2563EB]/15'
                        : 'hover:bg-[#F5F5F6] dark:hover:bg-[#1F2229]'
                    }`}
                  >
                    <MentorAvatar
                      name={chat.user.name}
                      avatar={chat.user.avatar}
                      frameKey={chat.user.equippedFrame}
                      sizeClass="w-10 h-10 rounded-xl"
                      textClass="text-xs"
                      compact
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-xs font-bold truncate ${
                          selected ? 'text-[#2563EB]' : 'text-[#151515] dark:text-white'
                        }`}
                      >
                        {chat.user.name}
                      </p>
                      <p className="text-[11px] text-[#858585] truncate mt-0.5">
                        {chat.lastMessage || 'Start chatting...'}
                      </p>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </aside>

        {/* Active Conversation Panel (Full Screen on Mobile when mobileView === 'thread') */}
        <section
          className={`${
            mobileView === 'thread' ? 'flex' : 'hidden lg:flex'
          } lg:col-span-8 bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 rounded-2xl flex-col min-h-0 overflow-hidden`}
        >
          {activeChat ? (
            <>
              <div className="px-3.5 sm:px-5 py-3 border-b border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] flex items-center gap-2.5 sm:gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileView('list')}
                  aria-label="Back to conversations"
                  className="lg:hidden p-1.5 -ml-1 rounded-lg text-[#52525B] hover:text-[#151515] dark:text-slate-300 hover:bg-[#ECEDEF]/60 dark:hover:bg-[#1F2229] cursor-pointer shrink-0"
                >
                  <ArrowLeft size={17} />
                </button>
                <MentorAvatar
                  name={activeChat.user.name}
                  avatar={activeChat.user.avatar}
                  frameKey={activeChat.user.equippedFrame}
                  sizeClass="w-9 h-9 rounded-xl"
                  textClass="text-xs"
                  compact
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#151515] dark:text-white truncate">
                    {activeChat.user.name}
                  </h3>
                  <p className="text-[11px] text-emerald-600 font-medium">Direct Mentor Chat</p>
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 space-y-3">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <MessageCircle size={28} className="text-[#858585]/40 mb-2" />
                    <p className="text-xs font-semibold text-[#151515] dark:text-white">
                      Say hello to {activeChat.user.name}
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const mine = msg.sender.id === user?.id
                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[86%] sm:max-w-[78%] rounded-2xl px-3.5 py-2.5 text-[13px] sm:text-sm ${
                            mine
                              ? 'bg-[#151515] dark:bg-[#2563EB] text-white rounded-tr-sm'
                              : 'bg-[#F5F5F6] dark:bg-[#1F2229] border border-[#ECEDEF] dark:border-white/10 text-[#151515] dark:text-white rounded-tl-sm'
                          }`}
                        >
                          <p className="leading-relaxed whitespace-pre-wrap break-words">{msg.content}</p>
                          <div
                            className={`text-[10px] mt-1 ${
                              mine ? 'text-white/70 text-right' : 'text-[#858585]'
                            }`}
                          >
                            {new Date(msg.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )
                  })
                )}
                <div ref={scrollRef} />
              </div>

              {error && (
                <div className="mx-3 sm:mx-4 mb-2 px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2 shrink-0">
                  <AlertCircle size={13} />
                  <span>{error}</span>
                </div>
              )}

              <div className="p-2.5 sm:p-3.5 border-t border-[#ECEDEF] dark:border-white/10 bg-[#FAFAFB] dark:bg-[#121419] shrink-0">
                <form
                  onSubmit={handleSendMessage}
                  className="flex items-center gap-2 rounded-2xl bg-white dark:bg-[#16181D] border border-[#ECEDEF] dark:border-white/10 focus-within:border-[#2563EB] px-3 py-1.5 transition-colors"
                >
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Type your message..."
                    disabled={sending}
                    className="flex-1 bg-transparent py-1.5 text-sm text-[#151515] dark:text-white placeholder-[#858585] outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || sending}
                    aria-label="Send message"
                    className="w-8 h-8 rounded-xl bg-[#151515] hover:bg-[#2563EB] dark:bg-white dark:text-[#151515] text-white flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    <Send size={14} />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#F5F5F6] dark:bg-[#1F2229] text-[#858585] flex items-center justify-center">
                <MessageCircle size={22} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#151515] dark:text-white">
                  Your Mentor Inbox
                </h3>
                <p className="text-xs text-[#858585] max-w-xs mt-1">
                  Select an existing conversation on the left or message any mentor from the Mentors directory.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
