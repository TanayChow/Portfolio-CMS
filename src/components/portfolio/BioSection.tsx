interface BioSectionProps {
  content: string
}

export default function BioSection({ content }: BioSectionProps) {
  return (
    <section id="bio" className="px-6 md:px-12 py-20 max-w-3xl">
      <p
        className="text-xs uppercase tracking-[0.2em] mb-6"
        style={{ color: 'var(--accent-warm)' }}
      >
        Bio
      </p>
      <div
        className="rounded-2xl p-8 md:p-10"
        style={{
          background: 'rgba(255,255,255,0.05)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        {content ? (
          <p
            className="text-base leading-[1.8]"
            style={{ color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}
          >
            {content}
          </p>
        ) : (
          <p style={{ color: 'var(--text-muted)' }} className="text-sm italic">
            Bio not set yet.
          </p>
        )}
      </div>
    </section>
  )
}
