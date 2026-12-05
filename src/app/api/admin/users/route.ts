import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/backend/lib/db'
import { requireAdminSession } from '@/backend/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAdminSession(request)
    if (authResult.error) return authResult.error

    const { searchParams } = new URL(request.url)
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1)
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '12', 10) || 12))
    const role = searchParams.get('role')
    const search = searchParams.get('search')?.trim()

    const skip = (page - 1) * limit

    const where: Record<string, any> = {}
    if (role && role !== 'ALL') {
      where.role = role
    }
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { usn: { contains: search, mode: 'insensitive' } },
        {
          user_profiles: {
            OR: [
              { first_name: { contains: search, mode: 'insensitive' } },
              { last_name: { contains: search, mode: 'insensitive' } },
            ],
          },
        },
      ]
    }

    const [users, totalCount] = await Promise.all([
      db.users.findMany({
        where,
        include: {
          user_profiles: true,
          user_progress: {
            select: {
              xp: true,
              level: true,
            },
          },
          mentors: {
            select: {
              id: true,
              approved: true,
              rating: true,
              hourly_rate: true,
              expertise_areas: true,
              total_sessions: true,
            },
          },
          user_cosmetics: {
            where: { equipped: true, cosmetics: { type: 'FRAME' as const } },
            include: { cosmetics: { select: { key: true } } },
          },
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      db.users.count({ where }),
    ])

    const formattedUsers = users.map((u) => {
      const profile = u.user_profiles
      const name = profile
        ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || u.email.split('@')[0]
        : u.email.split('@')[0]

      return {
        id: u.id,
        email: u.email,
        name,
        role: u.role,
        usn: u.usn,
        isActive: u.is_active,
        branch: profile?.branch || null,
        semester: profile?.semester || null,
        college: profile?.college || null,
        avatar: profile?.avatar_url || null,
        equippedTitle: profile?.equipped_title || null,
        equippedFrame: u.user_cosmetics?.[0]?.cosmetics?.key || null,
        xp: u.user_progress?.xp || 0,
        level: u.user_progress?.level || 1,
        createdAt: u.created_at,
        mentorProfile: u.mentors
          ? {
              id: u.mentors.id,
              approved: u.mentors.approved,
              rating: Number(u.mentors.rating || 0),
              hourlyRate: Number(u.mentors.hourly_rate || 0),
              expertise: u.mentors.expertise_areas || [],
              totalSessions: u.mentors.total_sessions || 0,
            }
          : null,
      }
    })

    return NextResponse.json({
      success: true,
      users: formattedUsers,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.max(1, Math.ceil(totalCount / limit)),
      },
    })
  } catch (error) {
    console.error('Get users error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authResult = await requireAdminSession(request)
    if (authResult.error) return authResult.error

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    if (userId === authResult.session.userId) {
      return NextResponse.json({ error: 'Cannot delete your own account' }, { status: 400 })
    }

    const user = await db.users.findUnique({ where: { id: userId } })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    await db.users.delete({ where: { id: userId } })

    return NextResponse.json({ success: true, message: 'User deleted successfully' })
  } catch (error) {
    console.error('Delete user error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
