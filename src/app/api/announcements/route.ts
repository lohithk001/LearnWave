import { NextRequest, NextResponse } from 'next/server'
<<<<<<< HEAD
import { db } from '@/lib/db'
import { getTokenFromRequest, verifyToken } from '@/lib/auth'
=======
import { db } from '@/backend/lib/db'
import { getTokenFromRequest, verifyToken } from '@/backend/lib/auth'
>>>>>>> 382a4c9 (feat: restructure frontend/backend, redesign landing page and auth experience)

export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromRequest(request)
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    
    const decoded = await verifyToken(token)
    if (!decoded) return NextResponse.json({ error: 'Invalid token' }, { status: 401 })

    const userRole = decoded.role

    // Fetch active announcements targeted to this user's role
    const announcements = await db.announcements.findMany({
      where: {
        is_active: true,
        expires_at: {
          gt: new Date()
        },
        target_roles: {
          has: userRole as any
        }
      },
      orderBy: { created_at: 'desc' }
    })

    return NextResponse.json({ announcements })

  } catch (error) {
    console.error('Fetch announcements error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
