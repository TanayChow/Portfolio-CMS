import { prisma } from '@/lib/prisma'
import Nav from '@/components/portfolio/Nav'

export default async function PortfolioLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } })
  const artistName = settings?.artistName ?? 'Your Name'
  const backgroundPath = settings?.backgroundPath ?? null

  return (
    <div className="min-h-screen relative">
      {/* Background layer */}
      <div
        className="fixed inset-0 -z-10 bg-[#0a0814]"
        style={backgroundPath ? {
          backgroundImage: `url(${backgroundPath})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
        } : {}}
      />
      {/* Dark overlay */}
      {backgroundPath && (
        <div className="fixed inset-0 -z-10" style={{ background: 'rgba(10, 8, 20, 0.65)' }} />
      )}
      <Nav artistName={artistName} />
      {children}
    </div>
  )
}
