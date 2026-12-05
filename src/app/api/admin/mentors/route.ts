import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/backend/lib/db'
import { requireAdminSession } from '@/backend/lib/auth'
import { v4 as uuidv4 } from 'uuid'

export async function GET(request: NextRequest) {
    try {
        const authResult = await requireAdminSession(request)
        if (authResult.error) return authResult.error

        const { searchParams } = new URL(request.url)
        const status = searchParams.get('status')
        const search = searchParams.get('search')
        const branch = searchParams.get('branch')

        // Include users with MENTOR role or a submitted mentor application row
        const andConditions: any[] = [
            {
                OR: [
                    { role: 'MENTOR' },
                    { mentors: { isNot: null } }
                ]
            }
        ]

        if (search) {
            andConditions.push({
                OR: [
                    { email: { contains: search, mode: 'insensitive' } },
                    {
                        user_profiles: {
                            OR: [
                                { first_name: { contains: search, mode: 'insensitive' } },
                                { last_name: { contains: search, mode: 'insensitive' } }
                            ]
                        }
                    }
                ]
            })
        }

        if (branch && branch !== 'ALL') {
            andConditions.push({
                user_profiles: {
                    branch: { contains: branch, mode: 'insensitive' }
                }
            })
        }

        const where: any = {
            AND: andConditions
        }



        // 1. First, find all users with role 'MENTOR' who are missing a mentor record
        // This handles "syncing" older registrations with the new approval system
        const missingMentors = await db.users.findMany({
            where: {
                role: 'MENTOR',
                mentors: null
            }
        })

        if (missingMentors.length > 0) {
            console.log(`Syncing ${missingMentors.length} mentors missing profile records...`)
            for (const user of missingMentors) {
                await db.mentors.create({
                    data: {
                        id: uuidv4(),
                        user_id: user.id,
                        approved: false,
                        hourly_rate: 0,
                        updated_at: new Date()
                    }
                })
            }
        }

        // 2. Now proceed with the standard query
        const users = await db.users.findMany({
            where,
            include: {
                mentors: true,
                user_profiles: true,
                user_cosmetics: {
                    where: { equipped: true, cosmetics: { type: 'FRAME' as const } },
                    include: { cosmetics: { select: { key: true } } },
                },
            },
            orderBy: {
                created_at: 'desc'
            }
        })

        // Filter by approval status if requested
        let filteredUsers = users
        if (status === 'PENDING') {
            filteredUsers = users.filter(
                u => u.mentors && !u.mentors.approved && u.mentors.approval_notes !== 'REJECTED'
            )
        } else if (status === 'APPROVED') {
            filteredUsers = users.filter(u => u.mentors && u.mentors.approved)
        } else if (status === 'REJECTED') {
            filteredUsers = users.filter(
                u => u.mentors && !u.mentors.approved && u.mentors.approval_notes === 'REJECTED'
            )
        }

        // Transform to the format expected by the frontend
        const mentors = filteredUsers.map(user => {
            const profile = user.user_profiles;
            const name = profile ? `${profile.first_name} ${profile.last_name}`.trim() || user.email : user.email;

            return {
                id: user.id,
                name: name,
                email: user.email,
                role: user.role,
                usn: user.usn,
                branch: profile?.branch || 'N/A',
                college: profile?.college || null,
                semester: profile?.semester,
                avatar: profile?.avatar_url || null,
                equippedFrame: user.user_cosmetics?.[0]?.cosmetics?.key || null,
                createdAt: user.created_at,
                mentorProfile: user.mentors ? {
                    id: user.mentors.id,
                    bio: profile?.bio || '',
                    expertise: user.mentors.expertise_areas || [],
                    experience: '0',
                    resume: user.mentors.resume_url,
                    approved: user.mentors.approved,
                    approvalNotes: user.mentors.approval_notes || null,
                    rating: Number(user.mentors.rating),
                    hourlyRate: Number(user.mentors.hourly_rate),
                    totalSessions: user.mentors.total_sessions || 0,
                    createdAt: user.mentors.created_at
                } : null
            }
        }).filter(m => m.mentorProfile !== null)

        return NextResponse.json({
            success: true,
            mentors
        })

    } catch (error) {
        console.error('Admin fetch mentors error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
