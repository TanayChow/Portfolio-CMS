import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET() {
  const bio = await prisma.bio.findUnique({ where: { id: 1 } })
  return NextResponse.json(bio ?? { content: '', updatedAt: null })
}

export async function PUT(req: NextRequest) {
  const session = await getSession()
  if (!session.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { content } = await req.json()

  const bio = await prisma.bio.upsert({
    where: { id: 1 },
    update: { content },
    create: { id: 1, content },
  })

  return NextResponse.json(bio)
}
