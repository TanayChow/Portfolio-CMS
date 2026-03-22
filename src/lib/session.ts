import { getIronSession } from 'iron-session'
import { cookies } from 'next/headers'
import type { SessionData } from './types'

export const sessionOptions = {
  password: process.env.SESSION_SECRET as string,
  cookieName: 'portfolio-admin-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'strict' as const,
    maxAge: 60 * 60 * 24 * 7, // 1 week
  },
}

export async function getSession() {
  const cookieStore = cookies()
  return getIronSession<SessionData>(cookieStore, sessionOptions)
}
