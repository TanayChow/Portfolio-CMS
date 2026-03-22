import type { TrackData } from '@/lib/types'
import MusicPlayer from './MusicPlayer'

interface MusicSectionProps {
  tracks: TrackData[]
}

export default function MusicSection({ tracks }: MusicSectionProps) {
  return (
    <section id="music" className="px-6 md:px-12 py-20 max-w-3xl mx-auto">
      <p
        className="text-xs uppercase tracking-[0.2em] mb-8"
        style={{ color: 'var(--accent-warm)' }}
      >
        Music
      </p>

      {tracks.length === 0 ? (
        <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>
          No tracks yet.
        </p>
      ) : (
        <div className="space-y-3">
          {tracks.map((track) => (
            <MusicPlayer key={track.id} track={track} />
          ))}
        </div>
      )}
    </section>
  )
}
