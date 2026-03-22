'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'

interface NavProps {
  artistName: string
}

export default function Nav({ artistName }: NavProps) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav
      className={clsx(
        'fixed top-0 left-0 right-0 z-50 px-6 md:px-12 py-4 flex items-center justify-between transition-all duration-300',
        scrolled
          ? 'border-b border-white/[0.08]'
          : 'border-b border-transparent'
      )}
      style={scrolled ? {
        background: 'rgba(255,255,255,0.05)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      } : {}}
    >
      <Link href="/" className="text-white/90 font-semibold tracking-wide hover:text-white transition-colors">
        {artistName}
      </Link>
      <div className="flex items-center gap-6">
        <Link
          href="/#bio"
          className={clsx(
            'text-sm transition-colors',
            pathname === '/'
              ? 'text-white'
              : 'text-white/50 hover:text-white'
          )}
          style={pathname === '/' ? { color: 'var(--accent-cool)' } : {}}
        >
          Bio
        </Link>
        <Link
          href="/music"
          className={clsx(
            'text-sm transition-colors',
            pathname === '/music'
              ? 'text-white'
              : 'text-white/50 hover:text-white'
          )}
          style={pathname === '/music' ? { color: 'var(--accent-cool)' } : {}}
        >
          Music
        </Link>
      </div>
    </nav>
  )
}
