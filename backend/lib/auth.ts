import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { db } from '@/backend/lib/db'

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not defined')
  }
  return new TextEncoder().encode(secret)
}

export interface JWTPayload {
  userId: string
  email: string
  role: string
  name?: string
  [key: string]: any
}

export function isAdminRole(role?: string | null): boolean {
  return role === 'ADMIN' || role === 'COLLEGE_ADMIN' || role === 'SUPER_ADMIN'
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

export async function generateToken(payload: JWTPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecretKey())
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey())
    return payload as unknown as JWTPayload
  } catch (error) {
    console.error('Verify Token Error:', error)
    return null
  }
}

export function getTokenFromRequest(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7)
    if (token && token !== 'null' && token !== 'undefined') {
      return token
    }
  }
  return request.cookies.get('token')?.value || null
}

/**
 * Syncs or retrieves the Prisma user for the currently verified Clerk session.
 * Gracefully falls back to email matching if clerk_id has not been pushed to DB yet.
 */
export async function syncClerkUser() {
  const { userId: clerkUserId } = await auth()
  if (!clerkUserId) return null

  const clerkUser = await currentUser()
  const primaryEmail =
    clerkUser?.emailAddresses?.find((e) => e.id === clerkUser.primaryEmailAddressId)
      ?.emailAddress || clerkUser?.emailAddresses?.[0]?.emailAddress

  if (!primaryEmail) return null

  const includeRelations = {
    user_profiles: true,
    user_progress: true,
    mentors: true,
  }

  let user: any = null
  let supportsClerkIdColumn = true

  try {
    user = await db.users.findFirst({
      where: {
        OR: [{ clerk_id: clerkUserId } as any, { email: primaryEmail }],
      },
      include: includeRelations,
    })
  } catch {
    supportsClerkIdColumn = false
    user = await db.users.findUnique({
      where: { email: primaryEmail },
      include: includeRelations,
    })
  }

  if (!user) {
    const baseData: any = {
      email: primaryEmail,
      password_hash: '',
      role: 'STUDENT',
      email_verified: true,
      user_profiles: {
        create: {
          first_name: clerkUser?.firstName || '',
          last_name: clerkUser?.lastName || '',
          avatar_url: clerkUser?.imageUrl || null,
          updated_at: new Date(),
        },
      },
      user_progress: {
        create: { xp: 0, level: 1, total_xp_earned: 0 },
      },
    }

    if (supportsClerkIdColumn) {
      baseData.clerk_id = clerkUserId
    }

    try {
      user = await db.users.create({
        data: baseData,
        include: includeRelations,
      })
    } catch {
      delete baseData.clerk_id
      user = await db.users.create({
        data: baseData,
        include: includeRelations,
      })
    }
  } else if (supportsClerkIdColumn && !user.clerk_id) {
    try {
      user = await db.users.update({
        where: { id: user.id },
        data: { clerk_id: clerkUserId, email_verified: true } as any,
        include: includeRelations,
      })
    } catch {
      // Ignore if clerk_id column is not yet pushed to DB
    }
  }

  return user
}

export async function getAuthenticatedSession(request: NextRequest): Promise<JWTPayload | null> {
  try {
    const clerkUser = await syncClerkUser()
    if (clerkUser) {
      const name = clerkUser.user_profiles
        ? `${clerkUser.user_profiles.first_name} ${clerkUser.user_profiles.last_name}`.trim()
        : clerkUser.email
      return {
        userId: clerkUser.id,
        email: clerkUser.email,
        role: clerkUser.role,
        name,
        clerkId: clerkUser.clerk_id,
      }
    }
  } catch (err) {
    console.error('Clerk session sync error:', err)
  }

  const token = getTokenFromRequest(request)
  if (!token) return null
  return verifyToken(token)
}

export async function requireAdminSession(
  request: NextRequest
): Promise<{ session: JWTPayload; error?: never } | { session?: never; error: NextResponse }> {
  const session = await getAuthenticatedSession(request)
  if (!session) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }
  if (!isAdminRole(session.role)) {
    return { error: NextResponse.json({ error: 'Forbidden - Admin access required' }, { status: 403 }) }
  }
  return { session }
}

export async function requireMentorSession(request: NextRequest) {
  const session = await getAuthenticatedSession(request)
  if (!session) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  const mentor = await db.mentors.findFirst({
    where: { user_id: session.userId },
    include: {
      users: {
        include: {
          user_profiles: true,
        },
      },
    },
  })

  if (!mentor) {
    return { error: NextResponse.json({ error: 'Mentor not found' }, { status: 404 }) }
  }

  if (!isAdminRole(session.role) && (session.role !== 'MENTOR' || !mentor.approved)) {
    return {
      error: NextResponse.json(
        { error: 'Forbidden - Approved mentor access required' },
        { status: 403 }
      ),
    }
  }

  return { session, mentor }
}
