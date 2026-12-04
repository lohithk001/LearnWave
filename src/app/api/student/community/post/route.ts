import { NextRequest, NextResponse } from 'next/server'
<<<<<<< HEAD
import { verifyToken, getTokenFromRequest } from '@/lib/auth'
import { awardXP } from '@/lib/xp-engine'
import { db } from '@/lib/db'
=======
import { verifyToken, getTokenFromRequest } from '@/backend/lib/auth'
import { awardXP } from '@/backend/lib/xp-engine'
import { db } from '@/backend/lib/db'
>>>>>>> 382a4c9 (feat: restructure frontend/backend, redesign landing page and auth experience)

export async function POST(req: NextRequest) {
  try {
    const token = getTokenFromRequest(req)
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decoded = await verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const body = await req.json()
    const { title, category, tags = [] } = body

    if (!title) {
      return NextResponse.json({ error: 'Missing post content' }, { status: 400 })
    }

    const user = await db.users.findUnique({
      where: { id: decoded.userId }
    })

    // Create post in database
    await db.community_posts.create({
      data: {
        content: title,
        author_id: decoded.userId,
        role: user?.role || 'STUDENT',
        tags: tags || []
      }
    })

    const result = await awardXP(decoded.userId, 'FORUM_POST', { title, category })

    return NextResponse.json({
      success: result.success,
      xpGained: result.xpGained || 0,
      leveledUp: result.leveledUp || false,
      level: result.level || 1
    })

  } catch (error) {
    console.error('Community post XP error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
