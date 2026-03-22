'use client'

import { useState, useRef, useEffect } from 'react'
import type { TrackData } from '@/lib/types'

interface MusicPlayerProps {
  track: TrackData
}

function formatTime(seconds: number): string {
  if (isNaN(seconds)) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function MusicPlayer({ track }: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const onTime = () => setCurrentTime(audio.currentTime)
    const onDuration = () => setDuration(audio.duration)
    const onEnded = () => setPlaying(false)
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onDuration)
    audio.addEventListener('ended', onEnded)
    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onDuration)
      audio.removeEventListener('ended', onEnded)
    }
  }, [])

  function togglePlay() {
    const audio = audioRef.current
    if (!audio) return
    if (playing) {
      audio.pause()
    } else {
      audio.play()
    }
    setPlaying(!playing)
  }

  function handleSeek(e: React.ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current
    if (!audio) return
    const t = parseFloat(e.target.value)
    audio.currentTime = t
    setCurrentTime(t)
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div
      className="flex items-center gap-4 p-5 rounded-2xl transition-colors group"
      style={{
        background: 'rgba(255,255,255,0.05)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <audio ref={audioRef} src={track.audioPath} preload="metadata" />

      {/* Cover art */}
      <div
        className="w-14 h-14 rounded-xl flex-shrink-0 overflow-hidden"
        style={{ border: `1px solid var(--accent-warm)`, opacity: 0.85 }}
      >
        {track.coverPath ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={track.coverPath} alt={track.title} className="w-full h-full object-cover" />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center text-2xl"
            style={{ background: 'rgba(160,113,79,0.15)', color: 'var(--accent-warm)' }}
          >
            ♪
          </div>
        )}
      </div>

      {/* Track info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
          {track.title}
        </p>
        {track.description && (
          <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {track.description}
          </p>
        )}

        {/* Progress + time */}
        <div className="flex items-center gap-2 mt-2">
          <span className="text-xs tabular-nums w-8 text-right" style={{ color: 'var(--text-muted)' }}>
            {formatTime(currentTime)}
          </span>
          <div className="flex-1 relative">
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-1 cursor-pointer"
              style={{
                background: `linear-gradient(to right, var(--accent-cool) ${progress}%, rgba(255,255,255,0.15) ${progress}%)`,
              }}
            />
          </div>
          <span className="text-xs tabular-nums w-8" style={{ color: 'var(--text-muted)' }}>
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Play/pause */}
      <button
        onClick={togglePlay}
        className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors"
        style={{ background: playing ? 'var(--accent-cool)' : 'rgba(255,255,255,0.1)' }}
        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--accent-cool)' }}
        onMouseLeave={(e) => { e.currentTarget.style.background = playing ? 'var(--accent-cool)' : 'rgba(255,255,255,0.1)' }}
      >
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="white">
            <rect x="2" y="1" width="4" height="12" rx="1" />
            <rect x="8" y="1" width="4" height="12" rx="1" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="white" style={{ marginLeft: '1px' }}>
            <polygon points="2,1 13,7 2,13" />
          </svg>
        )}
      </button>
    </div>
  )
}
