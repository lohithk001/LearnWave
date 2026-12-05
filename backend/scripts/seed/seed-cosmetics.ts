import { db } from '../../lib/db'
import { AVATAR_FRAMES } from '../../../frontend/lib/avatar-frames'

async function main() {
  const frames = AVATAR_FRAMES.filter((f) => f.key !== '')

  for (const f of frames) {
    await db.cosmetic_item.upsert({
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
  }
  console.log('Cosmetic items seeded successfully!')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
