'use client'

import Link from 'next/link'

export default function HeroButtons() {
  return (
    <div className="flex gap-4">
      <a
        href="#bio"
        className="text-sm px-5 py-2.5 rounded-full border border-white/15 text-white/50 hover:text-white hover:border-white/35 transition-colors"
      >
        About
      </a>
      <Link
        href="/music"
        className="text-sm px-5 py-2.5 rounded-full text-white transition-opacity hover:opacity-80"
        style={{ background: 'var(--accent-cool)' }}
      >
        Music
      </Link>
    </div>
  )
}
