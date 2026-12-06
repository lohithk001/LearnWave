import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { syncClerkUser, generateToken, isAdminRole } from '@/backend/lib/auth'
import { db } from '@/backend/lib/db'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const user = await syncClerkUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const {
      name: providedName,
      university,
      college,
      branch,
      semester,
      usn,
      expertise,
      bio,
      requestedRole,
    } = body || {}

    const trimmedUsn = typeof usn === 'string' && usn.trim() ? usn.trim().toUpperCase() : undefined
    if (trimmedUsn && trimmedUsn !== user.usn) {
      const existingUsn = await db.users.findUnique({ where: { usn: trimmedUsn } })
      if (existingUsn && existingUsn.id !== user.id) {
        return NextResponse.json(
          { error: 'This USN is already linked to another account.' },
          { status: 409 }
        )
      }
      await db.users.update({
        where: { id: user.id },
        data: { usn: trimmedUsn },
      })
    }

    let firstName = user.user_profiles?.first_name || ''
    let lastName = user.user_profiles?.last_name || ''
    if (typeof providedName === 'string' && providedName.trim()) {
      const parts = providedName.trim().split(/\s+/)
      firstName = parts[0] || firstName
      lastName = parts.slice(1).join(' ')
    }

    const parsedSem = semester ? Number(semester) : undefined
    const parsedYear = parsedSem ? Math.ceil(parsedSem / 2) : undefined

    const shouldUpdateProfile =
      Boolean(providedName || university || college || branch || parsedSem || bio)

    const updatedProfile = shouldUpdateProfile
      ? await db.user_profiles.upsert({
          where: { user_id: user.id },
          update: {
            ...(providedName ? { first_name: firstName, last_name: lastName } : {}),
            ...(university ? { university: String(university) } : {}),
            ...(college ? { college: String(college) } : {}),
            ...(branch ? { branch: String(branch) } : {}),
            ...(parsedSem ? { semester: parsedSem, year: parsedYear } : {}),
            ...(bio ? { bio: String(bio) } : {}),
            updated_at: new Date(),
          },
          create: {
            user_id: user.id,
            first_name: firstName,
            last_name: lastName,
            university: university ? String(university) : 'VTU',
            college: college ? String(college) : undefined,
            branch: branch ? String(branch) : undefined,
            semester: parsedSem,
            year: parsedYear,
            bio: bio ? String(bio) : undefined,
            updated_at: new Date(),
          },
        })
      : user.user_profiles

    let mentorRecord = user.mentors
    if (requestedRole === 'MENTOR') {
      const normalizedExpertise = Array.isArray(expertise) ? expertise.map(String) : []
      if (!mentorRecord) {
        mentorRecord = await db.mentors.create({
          data: {
            id: uuidv4(),
            user_id: user.id,
            expertise_areas: normalizedExpertise,
            hourly_rate: 0,
            approved: false,
            rating: 0,
            total_sessions: 0,
            updated_at: new Date(),
          },
        })
      } else if (!mentorRecord.approved) {
        mentorRecord = await db.mentors.update({
          where: { user_id: user.id },
          data: {
            ...(normalizedExpertise.length > 0 ? { expertise_areas: normalizedExpertise } : {}),
            approval_notes: null,
            updated_at: new Date(),
          },
        })
      }
    }

    const fullName = updatedProfile
      ? `${updatedProfile.first_name} ${updatedProfile.last_name}`.trim()
      : user.email

    const needsOnboarding =
      !isAdminRole(user.role) &&
      user.role !== 'MENTOR' &&
      !mentorRecord &&
      (!updatedProfile?.branch || !updatedProfile?.college)

    const token = await generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: fullName || user.email,
    })

    const cookieStore = await cookies()
    cookieStore.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: fullName || user.email,
        role: user.role,
        branch: updatedProfile?.branch,
        semester: updatedProfile?.semester,
        college: updatedProfile?.college,
        mentorPending: Boolean(
          mentorRecord && !mentorRecord.approved && mentorRecord.approval_notes !== 'REJECTED'
        ),
        needsOnboarding,
      },
      token,
    })
  } catch (error) {
    console.error('Auth sync error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
