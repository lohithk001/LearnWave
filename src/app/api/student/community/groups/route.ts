import { NextRequest, NextResponse } from 'next/server'
import { getTokenFromRequest, verifyToken } from '@/backend/lib/auth'
import { db } from '@/backend/lib/db'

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
    const semesterStr = searchParams.get('semester')
    const semester = semesterStr && semesterStr !== 'all' ? parseInt(semesterStr, 10) : undefined

    const groups = await db.study_groups.findMany({
      where: semester && !Number.isNaN(semester) ? { semester } : {},
      orderBy: [{ members: 'desc' }, { created_at: 'desc' }],
    })

    return NextResponse.json({ groups })
  } catch (error) {
    console.error('Fetch study groups error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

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

    const { subject, semester = 5, description } = await req.json()
    if (!subject?.trim() || !description?.trim()) {
      return NextResponse.json(
        { error: 'Subject and description are required' },
        { status: 400 }
      )
    }

    const parsedSemester = Math.min(8, Math.max(1, Number(semester) || 5))
    const group = await db.study_groups.create({
      data: {
        subject: subject.trim(),
        semester: parsedSemester,
        members: 1,
        description: description.trim(),
      },
    })

    return NextResponse.json({ success: true, group }, { status: 201 })
  } catch (error) {
    console.error('Create study group error:', error)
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

    const { groupId, action = 'join' } = await req.json()
    if (!groupId || typeof groupId !== 'string') {
      return NextResponse.json({ error: 'Group ID is required' }, { status: 400 })
    }

    const existing = await db.study_groups.findUnique({ where: { id: groupId } })
    if (!existing) {
      return NextResponse.json({ error: 'Study group not found' }, { status: 404 })
    }

    const nextMembers =
      action === 'leave' ? Math.max(1, existing.members - 1) : existing.members + 1

    const updated = await db.study_groups.update({
      where: { id: groupId },
      data: { members: nextMembers },
    })

    return NextResponse.json({ success: true, group: updated })
  } catch (error) {
    console.error('Update study group error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
