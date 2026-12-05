import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { db } from '@/backend/lib/db'
import { isAdminRole, requireAdminSession } from '@/backend/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAdminSession(request)
    if (authResult.error) return authResult.error

    const body = await request.json()
    const { mentorId, action } = body

    if (!mentorId || !action || !['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: 'Mentor ID and valid action (approve/reject) are required' },
        { status: 400 }
      )
    }

    // Support lookup by either user.id (default from admin UI) or mentors.id
    let targetUser = await db.users.findUnique({
      where: { id: mentorId },
      include: { mentors: true },
    })

    if (!targetUser) {
      const mentorById = await db.mentors.findUnique({
        where: { id: mentorId },
        include: {
          users: {
            include: { mentors: true },
          },
        },
      })
      targetUser = mentorById?.users || null
    }

    if (!targetUser || (!targetUser.mentors && targetUser.role !== 'MENTOR')) {
      return NextResponse.json(
        { error: 'Mentor applicant not found' },
        { status: 404 }
      )
    }

    const isApprove = action === 'approve'
    const nextRole = isAdminRole(targetUser.role)
      ? targetUser.role
      : isApprove
        ? 'MENTOR'
        : 'STUDENT'

    const updatedMentor = await db.$transaction(async (tx) => {
      const mentorRecord = targetUser.mentors
        ? await tx.mentors.update({
            where: { user_id: targetUser.id },
            data: {
              approved: isApprove,
              approved_at: isApprove ? new Date() : null,
              approval_notes: isApprove ? null : 'REJECTED',
              updated_at: new Date(),
            },
          })
        : await tx.mentors.create({
            data: {
              id: uuidv4(),
              user_id: targetUser.id,
              approved: isApprove,
              approved_at: isApprove ? new Date() : null,
              approval_notes: isApprove ? null : 'REJECTED',
              hourly_rate: 0,
              updated_at: new Date(),
            },
          })

      if (targetUser.role !== nextRole) {
        await tx.users.update({
          where: { id: targetUser.id },
          data: {
            role: nextRole,
            updated_at: new Date(),
          },
        })
      }

      await tx.notification.create({
        data: {
          user_id: targetUser.id,
          message: isApprove
            ? 'Your mentor application has been approved. Sign in again to open your Mentor Portal.'
            : 'Your mentor application or mentor access has been declined by an administrator.',
          type: isApprove ? 'SUCCESS' : 'WARNING',
        },
      })

      return mentorRecord
    })

    return NextResponse.json({
      success: true,
      message: isApprove
        ? 'Mentor approved successfully'
        : 'Mentor rejected successfully',
      mentor: {
        id: targetUser.id,
        email: targetUser.email,
        role: nextRole,
        approved: updatedMentor.approved,
        approvalNotes: updatedMentor.approval_notes,
      },
    })

  } catch (error) {
    console.error('Mentor approval error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
