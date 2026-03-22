import { prisma } from '@/lib/prisma'
import BioSection from '@/components/portfolio/BioSection'
import HeroButtons from '@/components/portfolio/HeroButtons'

export default async function HomePage() {
  const [settings, bio] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: 1 } }),
    prisma.bio.findUnique({ where: { id: 1 } }),
  ])

  const artistName = settings?.artistName ?? 'Your Name'
  const tagline = settings?.tagline ?? 'multidisciplinary artist'

  return (
    <>
      {/* Hero */}
      <section className="flex flex-col items-start justify-center min-h-screen px-6 md:px-12 relative">
        <h1
          className="font-extrabold leading-none mb-4"
          style={{
            fontSize: 'clamp(3rem, 8vw, 7rem)',
            letterSpacing: '0.04em',
            color: 'var(--text-primary)',
          }}
        >
          {artistName}
        </h1>
        <p
          className="text-base md:text-lg mb-10"
          style={{ color: 'var(--text-muted)', letterSpacing: '0.05em' }}
        >
          {tagline}
        </p>
        <HeroButtons />

        {/* Scroll indicator */}
        <div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          style={{ color: 'var(--text-muted)' }}
        >
          <div className="w-px h-8 bg-white/20" />
          <span className="text-xs tracking-widest uppercase">Scroll</span>
        </div>
      </section>

      {/* Bio */}
      <BioSection content={bio?.content ?? ''} />
    </>
  )
}
