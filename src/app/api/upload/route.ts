export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import path from 'path'
import fs from 'fs/promises'

function mimeToFolder(mimetype: string): string {
  if (mimetype.startsWith('audio/')) return 'audio'
  if (mimetype.startsWith('video/')) return 'video'
  return 'images'
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const uploadsBase = path.join(process.cwd(), 'public', 'uploads')

  const formData = await req.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  const folder = mimeToFolder(file.type)
  const destDir = path.join(uploadsBase, folder)
  await fs.mkdir(destDir, { recursive: true })

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const filename = `${Date.now()}-${safeName}`
  const destPath = path.join(destDir, filename)

  const buffer = Buffer.from(await file.arrayBuffer())
  await fs.writeFile(destPath, buffer)

  const publicPath = `/uploads/${folder}/${filename}`

  const record = await prisma.mediaFile.create({
    data: {
      filename,
      path: publicPath,
      mimetype: file.type || 'application/octet-stream',
      size: file.size,
    },
  })

  return NextResponse.json({ path: publicPath, id: record.id })
}
