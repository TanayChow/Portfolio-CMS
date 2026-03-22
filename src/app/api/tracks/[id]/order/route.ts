import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const id = parseInt(params.id)
  const { direction } = await req.json()

  const allTracks = await prisma.track.findMany({
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
  })

  const index = allTracks.findIndex((t) => t.id === id)
  if (index === -1) return NextResponse.json({ error: 'Track not found' }, { status: 404 })

  const swapIndex = direction === 'up' ? index - 1 : index + 1
  if (swapIndex < 0 || swapIndex >= allTracks.length) {
    return NextResponse.json({ ok: true }) // already at boundary
  }

  const current = allTracks[index]
  const neighbor = allTracks[swapIndex]

  // Swap order values
  await prisma.$transaction([
    prisma.track.update({ where: { id: current.id }, data: { order: neighbor.order } }),
    prisma.track.update({ where: { id: neighbor.id }, data: { order: current.order } }),
  ])

  return NextResponse.json({ ok: true })
}
