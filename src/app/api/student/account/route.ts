import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { clerkClient } from '@clerk/nextjs/server'
import { getAuthenticatedSession } from '@/backend/lib/auth'
import { db } from '@/backend/lib/db'

export async function DELETE(request: NextRequest) {
  try {
    const session = await getAuthenticatedSession(request)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await db.users.findUnique({
      where: { id: session.userId },
      select: { id: true, clerk_id: true, role: true },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const clerkId = user.clerk_id || session.clerkId

    // Delete Prisma user (cascades profile, progress, posts, bookings, messages)
    await db.users.delete({
      where: { id: user.id },
    })

    // Delete linked Clerk user if present
    if (clerkId) {
      try {
        const client = await clerkClient()
        await client.users.deleteUser(String(clerkId))
      } catch (clerkErr) {
        console.error('Failed to delete Clerk user record:', clerkErr)
      }
    }

    const cookieStore = await cookies()
    cookieStore.delete('token')

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete account error:', error)
    return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 })
  }
}
