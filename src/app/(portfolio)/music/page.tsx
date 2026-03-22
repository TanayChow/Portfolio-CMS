import { prisma } from '@/lib/prisma'
import MusicSection from '@/components/portfolio/MusicSection'
import type { TrackData } from '@/lib/types'

export default async function MusicPage() {
  const rawTracks = await prisma.track.findMany({
    where: { published: true },
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
  })

  const tracks: TrackData[] = rawTracks.map((t) => ({
    ...t,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  }))

  return (
    <div className="pt-24">
      <MusicSection tracks={tracks} />
    </div>
  )
}
