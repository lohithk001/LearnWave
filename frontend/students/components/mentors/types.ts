export interface MentorSessionTrack {
  id: string
  title: string
  description: string
  durationMinutes: number
  price: number
  sessionType: string
  tags: string[]
}

export interface MentorItem {
  id: string
  mentorId: string
  name: string
  email?: string
  avatar?: string | null
  equippedFrame?: string | null
  title: string
  expertise: string[]
  rating: number
  reviews: number
  hourlyRate: number
  availability: string
  isOnline: boolean
  bio: string
  branch?: string | null
  college?: string | null
  university?: string | null
  semester?: number | null
  year?: number | null
  resumeUrl?: string | null
  completedSessions: number
  joinedAt?: string
  languages?: string[]
  sessions: MentorSessionTrack[]
}

export interface DirectMessage {
  id: string
  content: string
  timestamp: string
  sender: {
    id: string
    name: string
    avatar?: string | null
    equippedFrame?: string | null
  }
}
