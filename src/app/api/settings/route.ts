import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET() {
  const settings = await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, artistName: 'Your Name', tagline: 'multidisciplinary artist' },
  })
  return NextResponse.json(settings)
}

export async function PUT(req: NextRequest) {
  const session = await getSession()
  if (!session.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { artistName, tagline, backgroundPath } = body

  const settings = await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: { artistName, tagline, backgroundPath },
    create: { id: 1, artistName, tagline, backgroundPath },
  })

  return NextResponse.json(settings)
}
