import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/backend/lib/db'
import { requireAdminSession } from '@/backend/lib/auth'

export async function GET(request: NextRequest) {
    try {
        const authResult = await requireAdminSession(request)
        if (authResult.error) return authResult.error

        const bookings = await db.bookings.findMany({
            include: {
                users: { // Student
                    include: {
                        user_profiles: true,
                        user_cosmetics: {
                            where: { equipped: true, cosmetics: { type: 'FRAME' as const } },
                            include: { cosmetics: { select: { key: true } } },
                        },
                    }
                },
                mentors: {
                    include: {
                        users: {
                            include: {
                                user_profiles: true,
                                user_cosmetics: {
                                    where: { equipped: true, cosmetics: { type: 'FRAME' as const } },
                                    include: { cosmetics: { select: { key: true } } },
                                },
                            }
                        }
                    }
                },
                mentor_sessions: true
            },
            orderBy: {
                scheduled_at: 'desc'
            }
        })

        const sessions = bookings.map(b => ({
            id: b.id,
            studentName: b.users.user_profiles ? `${b.users.user_profiles.first_name} ${b.users.user_profiles.last_name}` : b.users.email,
            studentAvatar: b.users.user_profiles?.avatar_url || null,
            studentFrame: b.users.user_cosmetics?.[0]?.cosmetics?.key || null,
            mentorName: b.mentors.users.user_profiles ? `${b.mentors.users.user_profiles.first_name} ${b.mentors.users.user_profiles.last_name}` : b.mentors.users.email,
            mentorAvatar: b.mentors.users.user_profiles?.avatar_url || null,
            mentorFrame: b.mentors.users.user_cosmetics?.[0]?.cosmetics?.key || null,
            topic: b.mentor_sessions.title,
            scheduledAt: b.scheduled_at,
            status: b.status,
            meetingLink: b.meeting_link,
            price: b.price
        }))

        return NextResponse.json({ success: true, sessions })

    } catch (error) {
        console.error('Admin sessions fetch error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const authResult = await requireAdminSession(request)
        if (authResult.error) return authResult.error

        const body = await request.json()
        const { sessionId, meetingLink, status } = body

        if (!sessionId) {
            return NextResponse.json({ error: 'Session ID is required' }, { status: 400 })
        }

        const updateData: any = {}
        if (meetingLink !== undefined) updateData.meeting_link = meetingLink
        if (status !== undefined) updateData.status = status

        const updated = await db.bookings.update({
            where: { id: sessionId },
            data: {
                ...updateData,
                updated_at: new Date()
            }
        })

        return NextResponse.json({ success: true, session: updated })

    } catch (error) {
        console.error('Admin session update error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
