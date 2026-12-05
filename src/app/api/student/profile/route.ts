import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/backend/lib/db';
import { verifyToken, getTokenFromRequest } from '@/backend/lib/auth';
import { existsSync } from 'fs';
import { join } from 'path';

export async function PUT(req: NextRequest) {
    try {
        const token = getTokenFromRequest(req);
        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const decoded = await verifyToken(token);
        if (!decoded) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
        }
        const userId = decoded.userId;

        const { name = '', email, phone, avatarUrl, university, college, branch, semester } = await req.json();

        // Split name into first and last name
        const [firstName = '', ...lastNameParts] = String(name).trim().split(' ');
        const lastName = lastNameParts.join(' ');
        const parsedSemester = semester !== undefined && semester !== '' ? Number(semester) : undefined;

        const updatedUser = await db.users.update({
            where: { id: userId },
            data: {
                ...(email && { email }),
                user_profiles: {
                    upsert: {
                        create: {
                            first_name: firstName,
                            last_name: lastName,
                            phone: phone || null,
                            university: university || null,
                            college: college || null,
                            ...(branch !== undefined && { branch: branch || null }),
                            ...(parsedSemester && !Number.isNaN(parsedSemester) && { semester: parsedSemester }),
                            ...(avatarUrl !== undefined && { avatar_url: avatarUrl }),
                        },
                        update: {
                            ...(firstName && { first_name: firstName }),
                            ...(name && { last_name: lastName }),
                            phone: phone || null,
                            university: university || null,
                            college: college || null,
                            ...(branch !== undefined && { branch: branch || null }),
                            ...(parsedSemester && !Number.isNaN(parsedSemester) && { semester: parsedSemester }),
                            ...(avatarUrl !== undefined && { avatar_url: avatarUrl }),
                        }
                    }
                }
            },
            include: {
                user_profiles: true
            }
        });

        let sanitizedAvatarUrl = updatedUser.user_profiles?.avatar_url || null
        if (sanitizedAvatarUrl && sanitizedAvatarUrl.startsWith('/uploads/')) {
            const filePath = join(process.cwd(), 'public', sanitizedAvatarUrl)
            if (!existsSync(filePath)) {
                sanitizedAvatarUrl = null
            }
        }

        return NextResponse.json({
            user: {
                id: updatedUser.id,
                name: `${updatedUser.user_profiles?.first_name} ${updatedUser.user_profiles?.last_name}`.trim(),
                email: updatedUser.email,
                phone: updatedUser.user_profiles?.phone,
                usn: updatedUser.usn,
                role: updatedUser.role,
                branch: updatedUser.user_profiles?.branch || null,
                semester: updatedUser.user_profiles?.semester || null,
                university: updatedUser.user_profiles?.university || null,
                college: updatedUser.user_profiles?.college || null,
                avatarUrl: sanitizedAvatarUrl
            }
        });
    } catch (error) {
        console.error('Profile update error:', error);
        return NextResponse.json({
            error: 'Failed to update profile'
        }, { status: 500 });
    }
}
