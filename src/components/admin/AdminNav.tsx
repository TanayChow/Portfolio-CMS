'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import clsx from 'clsx'

const navLinks = [
  { href: '/admin/bio', label: 'Bio' },
  { href: '/admin/tracks', label: 'Tracks' },
  { href: '/admin/media', label: 'Media' },
  { href: '/admin/settings', label: 'Settings' },
]

export default function AdminNav() {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  return (
    <nav className="bg-[#0f0f1a] border-b border-white/8 px-6 py-4 flex items-center gap-6">
      <Link href="/" target="_blank" className="text-white/50 hover:text-white text-sm transition-colors mr-4">
        ↗ View Site
      </Link>
      <div className="flex items-center gap-1 flex-1">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={clsx(
              'px-4 py-2 rounded-md text-sm font-medium transition-colors',
              pathname.startsWith(link.href)
                ? 'bg-white/10 text-white'
                : 'text-white/50 hover:text-white hover:bg-white/5'
            )}
          >
            {link.label}
          </Link>
        ))}
      </div>
      <button
        onClick={handleLogout}
        className="text-white/40 hover:text-white text-sm transition-colors"
      >
        Sign out
      </button>
    </nav>
  )
}
