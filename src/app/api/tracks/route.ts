import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET() {
  const tracks = await prisma.track.findMany({
    where: { published: true },
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
  })
  return NextResponse.json(tracks)
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { title, description, audioPath, coverPath, order } = body

  const track = await prisma.track.create({
    data: { title, description, audioPath, coverPath, order: order ?? 0 },
  })

  return NextResponse.json(track, { status: 201 })
}
