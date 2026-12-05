import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/backend/lib/db';
import { verifyToken, getTokenFromRequest } from '@/backend/lib/auth';

export async function GET(req: NextRequest) {
    try {
        const token = getTokenFromRequest(req);
        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const decoded = await verifyToken(token);
        if (!decoded) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
        }

        const settings = await db.user_settings.findUnique({
            where: { user_id: decoded.userId }
        });

        return NextResponse.json({
            settings: {
                emailNotifs: settings?.email_notifications ?? true,
                pushNotifs: settings?.push_notifications ?? false,
                announcementNotifs: settings?.announcement_notifications ?? true,
                assignmentNotifs: settings?.assignment_notifications ?? true,
            }
        });
    } catch (error) {
        console.error('Fetch notification settings error:', error);
        return NextResponse.json({ error: 'Failed to load settings' }, { status: 500 });
    }
}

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

        const { emailNotifs, pushNotifs, announcementNotifs, assignmentNotifs } = await req.json();

        // Upsert user settings
        const updatedSettings = await db.user_settings.upsert({
            where: { user_id: userId },
            update: {
                email_notifications: emailNotifs,
                push_notifications: pushNotifs,
                announcement_notifications: announcementNotifs,
                assignment_notifications: assignmentNotifs
            },
            create: {
                user_id: userId,
                email_notifications: emailNotifs,
                push_notifications: pushNotifs,
                announcement_notifications: announcementNotifs,
                assignment_notifications: assignmentNotifs
            }
        });

        return NextResponse.json({ settings: updatedSettings });
    } catch (error) {
        console.error('Notification settings update error:', error);
        return NextResponse.json({
            error: 'Failed to update settings'
        }, { status: 500 });
    }
}
