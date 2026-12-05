import { NextRequest, NextResponse } from 'next/server'
import { getTokenFromRequest, verifyToken } from '@/backend/lib/auth'
import { db } from '@/backend/lib/db'

function getRelativeTime(date: Date) {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / (60 * 1000))
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays}d ago`
}

export async function GET(req: NextRequest) {
  try {
    const token = getTokenFromRequest(req)
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decoded = await verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const tag = searchParams.get('tag')?.trim()

    const posts = await db.community_posts.findMany({
      where: tag ? { tags: { has: tag } } : {},
      orderBy: { created_at: 'desc' },
      take: 60,
      include: {
        users: {
          select: {
            id: true,
            user_profiles: {
              select: {
                first_name: true,
                last_name: true,
                branch: true,
                semester: true,
                avatar_url: true,
                college: true,
                equipped_title: true,
              },
            },
            user_cosmetics: {
              where: { equipped: true, cosmetics: { type: 'FRAME' as const } },
              include: { cosmetics: { select: { key: true } } },
            },
          },
        },
      },
    })

    const formattedPosts = posts.map((p) => {
      const profile = p.users?.user_profiles
      const fullName = profile
        ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Student Scholar'
        : 'Student Scholar'
      const branch = profile?.branch || 'General'
      const semester = profile?.semester
      const roleLabel = p.role === 'MENTOR' ? 'Mentor' : 'Student'
      const detailsLabel = semester
        ? `${roleLabel} · ${branch} · Sem ${semester}`
        : `${roleLabel} · ${branch}`

      return {
        id: p.id,
        author: fullName,
        authorRole: p.role,
        role: detailsLabel,
        college: profile?.college || null,
        avatar: profile?.avatar_url || null,
        equippedTitle: profile?.equipped_title || null,
        equippedFrame: p.users?.user_cosmetics?.[0]?.cosmetics?.key || null,
        content: p.content,
        likes: p.likes,
        comments: p.comments,
        time: getRelativeTime(p.created_at),
        createdAt: p.created_at,
        tags: p.tags,
        isMine: p.author_id === decoded.userId,
      }
    })

    return NextResponse.json({ posts: formattedPosts })
  } catch (error) {
    console.error('Community posts fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const token = getTokenFromRequest(req)
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decoded = await verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const { postId, action = 'like' } = await req.json()
    if (!postId || typeof postId !== 'string') {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 })
    }

    const existing = await db.community_posts.findUnique({ where: { id: postId } })
    if (!existing) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }

    const nextLikes =
      action === 'unlike' ? Math.max(0, existing.likes - 1) : existing.likes + 1

    const updated = await db.community_posts.update({
      where: { id: postId },
      data: { likes: nextLikes },
    })

    return NextResponse.json({
      success: true,
      post: { id: updated.id, likes: updated.likes },
    })
  } catch (error) {
    console.error('Community post reaction error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
