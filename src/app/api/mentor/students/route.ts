import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/backend/lib/db'
import { requireMentorSession } from '@/backend/lib/auth'

export async function GET(request: NextRequest) {
    try {
        const authResult = await requireMentorSession(request)
        if (authResult.error) return authResult.error

        const { mentor } = authResult

        // 2. Fetch unique students who have booked with this mentor
        const bookings = await db.bookings.findMany({
            where: {
                mentor_id: mentor.id
            },
            include: {
                users: { // This is the student
                    include: {
                        user_profiles: true
                    }
                }
            },
            orderBy: {
                scheduled_at: 'desc'
            }
        })

        // 3. Group by student to get unique list and aggregated data
        const studentMap = new Map()

        bookings.forEach(booking => {
            const studentId = booking.student_id
            if (!studentMap.has(studentId)) {
                const profile = booking.users.user_profiles
                studentMap.set(studentId, {
                    id: studentId,
                    name: profile ? `${profile.first_name} ${profile.last_name}` : booking.users.email,
                    email: booking.users.email,
                    totalSessions: 0,
                    lastSession: booking.scheduled_at,
                    status: 'active' // Defaulting to active if they have bookings
                })
            }

            const studentData = studentMap.get(studentId)
            studentData.totalSessions += 1
            if (new Date(booking.scheduled_at) > new Date(studentData.lastSession)) {
                studentData.lastSession = booking.scheduled_at
            }
        })

        const transformedStudents = Array.from(studentMap.values())

        return NextResponse.json({
            success: true,
            students: transformedStudents
        })

    } catch (error) {
        console.error('Mentor students fetch error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch students' },
            { status: 500 }
        )
    }
}
