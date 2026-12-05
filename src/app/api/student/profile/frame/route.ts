import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedSession } from '@/backend/lib/auth'
import { db } from '@/backend/lib/db'
import { AVATAR_FRAMES } from '@/frontend/lib/avatar-frames'

async function syncFramesAndUnlocks(userId: string) {
  const catalogFrames = AVATAR_FRAMES.filter((f) => f.key !== '')

  await Promise.all(
    catalogFrames.map((f) =>
      db.cosmetic_item.upsert({
        where: { key: f.key },
        create: {
          type: 'FRAME',
          key: f.key,
          name: f.name,
          image_url: f.imageUrl || null,
          rarity: f.dbRarity,
          unlock_type: 'LEVEL',
          unlock_value: f.levelRequired,
        },
        update: {
          name: f.name,
          image_url: f.imageUrl || null,
          rarity: f.dbRarity,
          unlock_value: f.levelRequired,
        },
      })
    )
  )

  const [progress, eligibleItems] = await Promise.all([
    db.user_progress.findUnique({ where: { user_id: userId } }),
    db.cosmetic_item.findMany({ where: { type: 'FRAME' } }),
  ])

  const userLevel = progress?.level ?? 1
  const toUnlock = eligibleItems.filter((item) => item.unlock_value <= userLevel)

  if (toUnlock.length > 0) {
    await Promise.all(
      toUnlock.map((item) =>
        db.user_cosmetic.upsert({
          where: { user_id_cosmetic_id: { user_id: userId, cosmetic_id: item.id } },
          create: { user_id: userId, cosmetic_id: item.id },
          update: {},
        })
      )
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getAuthenticatedSession(request)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await syncFramesAndUnlocks(session.userId)

    const unlocked = await db.user_cosmetic.findMany({
      where: { user_id: session.userId, cosmetics: { type: 'FRAME' } },
      include: { cosmetics: true },
    })

    return NextResponse.json({ success: true, frames: unlocked })
  } catch (error) {
    console.error('Frame fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getAuthenticatedSession(request)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { frameKey } = await request.json()

    if (frameKey) {
      await syncFramesAndUnlocks(session.userId)

      const cosmetic = await db.cosmetic_item.findUnique({
        where: { key: frameKey },
      })

      if (!cosmetic) {
        return NextResponse.json({ error: 'Frame not found' }, { status: 404 })
      }

      const unlocked = await db.user_cosmetic.findUnique({
        where: {
          user_id_cosmetic_id: {
            user_id: session.userId,
            cosmetic_id: cosmetic.id,
          },
        },
      })

      if (!unlocked) {
        return NextResponse.json({ error: 'Frame not unlocked' }, { status: 403 })
      }

      await db.user_cosmetic.updateMany({
        where: { user_id: session.userId, cosmetics: { type: 'FRAME' } },
        data: { equipped: false },
      })

      await db.user_cosmetic.update({
        where: { id: unlocked.id },
        data: { equipped: true },
      })
    } else {
      await db.user_cosmetic.updateMany({
        where: { user_id: session.userId, cosmetics: { type: 'FRAME' } },
        data: { equipped: false },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Frame equip error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
