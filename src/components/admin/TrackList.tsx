'use client'

import { useState } from 'react'
import type { TrackData } from '@/lib/types'
import TrackForm from './TrackForm'

interface TrackListProps {
  tracks: TrackData[]
  onRefresh: () => void
}

export default function TrackList({ tracks, onRefresh }: TrackListProps) {
  const [editingId, setEditingId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  async function handleDelete(id: number) {
    if (!confirm('Delete this track?')) return
    setDeletingId(id)
    await fetch(`/api/tracks/${id}`, { method: 'DELETE' })
    setDeletingId(null)
    onRefresh()
  }

  async function handleReorder(id: number, direction: 'up' | 'down') {
    await fetch(`/api/tracks/${id}/order`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ direction }),
    })
    onRefresh()
  }

  if (tracks.length === 0) {
    return <p className="text-white/30 text-sm">No tracks yet. Add one above.</p>
  }

  return (
    <div className="space-y-3">
      {tracks.map((track, index) =>
        editingId === track.id ? (
          <TrackForm
            key={track.id}
            editing={track}
            onSaved={() => { setEditingId(null); onRefresh() }}
            onCancel={() => setEditingId(null)}
          />
        ) : (
          <div key={track.id} className="flex items-center gap-4 p-4 bg-white/5 border border-white/8 rounded-xl">
            {/* Cover */}
            <div className="w-12 h-12 rounded-lg bg-white/10 overflow-hidden flex-shrink-0">
              {track.coverPath ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={track.coverPath} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white/20 text-lg">♪</div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate">{track.title}</p>
              {track.description && (
                <p className="text-white/40 text-sm truncate">{track.description}</p>
              )}
              <p className="text-white/20 text-xs mt-0.5">{track.audioPath.split('/').pop()}</p>
            </div>

            {/* Reorder */}
            <div className="flex flex-col gap-0.5">
              <button
                onClick={() => handleReorder(track.id, 'up')}
                disabled={index === 0}
                className="p-1 text-white/30 hover:text-white disabled:opacity-0 transition-colors text-xs leading-none"
                title="Move up"
              >
                ▲
              </button>
              <button
                onClick={() => handleReorder(track.id, 'down')}
                disabled={index === tracks.length - 1}
                className="p-1 text-white/30 hover:text-white disabled:opacity-0 transition-colors text-xs leading-none"
                title="Move down"
              >
                ▼
              </button>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => setEditingId(track.id)}
                className="px-3 py-1.5 text-xs text-white/50 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(track.id)}
                disabled={deletingId === track.id}
                className="px-3 py-1.5 text-xs text-red-400/70 hover:text-red-400 bg-white/5 hover:bg-red-400/10 rounded-lg transition-colors disabled:opacity-50"
              >
                {deletingId === track.id ? '…' : 'Delete'}
              </button>
            </div>
          </div>
        )
      )}
    </div>
  )
}
