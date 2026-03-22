import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const id = parseInt(params.id)
  const body = await req.json()
  const { title, description, audioPath, coverPath, order, published } = body

  const track = await prisma.track.update({
    where: { id },
    data: { title, description, audioPath, coverPath, order, published },
  })

  return NextResponse.json(track)
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const id = parseInt(params.id)
  await prisma.track.delete({ where: { id } })

  return NextResponse.json({ ok: true })
}
