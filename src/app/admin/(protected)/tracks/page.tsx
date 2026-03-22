'use client'

import { useState, useEffect, useCallback } from 'react'
import TrackForm from '@/components/admin/TrackForm'
import TrackList from '@/components/admin/TrackList'
import type { TrackData } from '@/lib/types'

export default function TracksPage() {
  const [tracks, setTracks] = useState<TrackData[]>([])

  const fetchTracks = useCallback(async () => {
    const res = await fetch('/api/admin/tracks')
    if (res.ok) setTracks(await res.json())
  }, [])

  useEffect(() => { fetchTracks() }, [fetchTracks])

  return (
    <div>
      <div className="flex items-baseline justify-between mb-8">
        <h1 className="text-2xl font-semibold">Tracks</h1>
        <span className="text-white/30 text-sm">{tracks.length} track{tracks.length !== 1 ? 's' : ''}</span>
      </div>
      <div className="space-y-8">
        <TrackForm onSaved={fetchTracks} />
        <TrackList tracks={tracks} onRefresh={fetchTracks} />
      </div>
    </div>
  )
}
