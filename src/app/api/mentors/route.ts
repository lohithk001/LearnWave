import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/backend/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const subject = searchParams.get('subject')?.trim().toLowerCase()
    const expertise = searchParams.get('expertise')?.trim().toLowerCase()
    const search = searchParams.get('search')?.trim().toLowerCase()

    const mentors = await db.mentors.findMany({
      where: {
        approved: true,
      },
      include: {
        users: {
          select: {
            id: true,
            email: true,
            created_at: true,
            user_profiles: true,
            user_cosmetics: {
              where: { equipped: true, cosmetics: { type: 'FRAME' as const } },
              include: { cosmetics: { select: { key: true } } },
            },
          },
        },
        mentor_sessions: {
          where: { is_active: true },
          orderBy: { created_at: 'desc' },
        },
      },
      orderBy: [
        { is_available: 'desc' },
        { rating: 'desc' },
        { total_sessions: 'desc' },
      ],
    })

    const transformedMentors = mentors
      .map((mentor) => {
        const profile = mentor.users.user_profiles
        const fullName = profile
          ? `${profile.first_name} ${profile.last_name}`.trim()
          : mentor.users.email.split('@')[0]

        const expertiseList = mentor.expertise_areas || []
        const activeTracks = (mentor.mentor_sessions || []).map((s) => ({
          id: s.id,
          title: s.title,
          description: s.description,
          durationMinutes: s.duration_minutes,
          price: Number(s.price) || Number(mentor.hourly_rate) || 0,
          sessionType: s.session_type,
          tags: s.tags || [],
        }))

        return {
          id: mentor.users.id,
          mentorId: mentor.id,
          name: fullName,
          email: mentor.users.email,
          avatar: profile?.avatar_url || null,
          equippedFrame: mentor.users.user_cosmetics?.[0]?.cosmetics?.key || null,
          title: profile?.equipped_title || (profile?.branch ? `${profile.branch} Mentor` : 'Verified Academic Mentor'),
          expertise: expertiseList,
          rating: Number(mentor.rating) || 0,
          reviews: mentor.total_sessions,
          hourlyRate: Number(mentor.hourly_rate) || 0,
          availability: mentor.is_available ? 'Available Today' : 'By Schedule',
          isOnline: mentor.is_available,
          bio: profile?.bio || 'Verified LearnWave mentor ready to guide you through VTU coursework, labs, and project prep.',
          branch: profile?.branch || null,
          college: profile?.college || null,
          university: profile?.university || 'VTU',
          semester: profile?.semester || null,
          year: profile?.year || null,
          resumeUrl: mentor.resume_url || null,
          completedSessions: mentor.total_sessions,
          joinedAt: mentor.created_at,
          languages: ['English'],
          sessions: activeTracks,
        }
      })
      .filter((m) => {
        if (subject && !m.expertise.some((e) => e.toLowerCase().includes(subject))) {
          return false
        }
        if (expertise && !m.expertise.some((e) => e.toLowerCase().includes(expertise))) {
          return false
        }
        if (search) {
          const hay = [m.name, m.title, m.bio, m.branch, m.college, ...m.expertise]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
          if (!hay.includes(search)) return false
        }
        return true
      })

    return NextResponse.json({
      success: true,
      mentors: transformedMentors,
    })
  } catch (error) {
    console.error('Fetch mentors error:', error)
    return NextResponse.json({ error: 'Failed to fetch mentors' }, { status: 500 })
  }
}
