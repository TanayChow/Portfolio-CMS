'use client'

import { useState, useRef } from 'react'
import type { TrackData } from '@/lib/types'

interface TrackFormProps {
  onSaved: () => void
  editing?: TrackData | null
  onCancel?: () => void
}

export default function TrackForm({ onSaved, editing, onCancel }: TrackFormProps) {
  const [title, setTitle] = useState(editing?.title ?? '')
  const [description, setDescription] = useState(editing?.description ?? '')
  const [audioPath, setAudioPath] = useState(editing?.audioPath ?? '')
  const [coverPath, setCoverPath] = useState(editing?.coverPath ?? '')
  const [order, setOrder] = useState(editing?.order ?? 0)
  const [saving, setSaving] = useState(false)
  const [uploadingAudio, setUploadingAudio] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const audioRef = useRef<HTMLInputElement>(null)
  const coverRef = useRef<HTMLInputElement>(null)

  async function uploadFile(
    file: File,
    setUploading: (v: boolean) => void,
    setPath: (v: string) => void
  ) {
    setUploading(true)
    const form = new FormData()
    form.append('file', file)
    const res = await fetch('/api/upload', { method: 'POST', body: form })
    if (res.ok) {
      const { path } = await res.json()
      setPath(path)
    }
    setUploading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!audioPath) return
    setSaving(true)

    const url = editing ? `/api/tracks/${editing.id}` : '/api/tracks'
    const method = editing ? 'PUT' : 'POST'

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, audioPath, coverPath: coverPath || null, order }),
    })

    setSaving(false)
    onSaved()

    if (!editing) {
      setTitle('')
      setDescription('')
      setAudioPath('')
      setCoverPath('')
      setOrder(0)
    }
  }

  const isEdit = !!editing

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-5 bg-white/5 border border-white/8 rounded-xl">
      <h3 className="text-sm font-medium text-white/70 uppercase tracking-widest">
        {isEdit ? 'Edit Track' : 'Add Track'}
      </h3>

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Track title *"
            required
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-[#6FA8C0] transition-colors"
          />
        </div>
        <div className="col-span-2">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            rows={2}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-[#6FA8C0] transition-colors resize-none"
          />
        </div>

        {/* Audio upload */}
        <div>
          <label className="block text-xs text-white/40 mb-1.5">Audio file *</label>
          {audioPath ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#6FA8C0] truncate">{audioPath.split('/').pop()}</span>
              <button
                type="button"
                onClick={() => { setAudioPath(''); if (audioRef.current) audioRef.current.value = '' }}
                className="text-white/30 hover:text-white/60 text-xs"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => audioRef.current?.click()}
              disabled={uploadingAudio}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-white/60 hover:text-white hover:border-white/20 transition-colors disabled:opacity-50"
            >
              {uploadingAudio ? 'Uploading…' : 'Upload audio'}
            </button>
          )}
          <input
            ref={audioRef}
            type="file"
            accept="audio/*"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) uploadFile(f, setUploadingAudio, setAudioPath)
            }}
            className="hidden"
          />
        </div>

        {/* Cover upload */}
        <div>
          <label className="block text-xs text-white/40 mb-1.5">Cover image (optional)</label>
          {coverPath ? (
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={coverPath} alt="" className="w-8 h-8 object-cover rounded" />
              <button
                type="button"
                onClick={() => { setCoverPath(''); if (coverRef.current) coverRef.current.value = '' }}
                className="text-white/30 hover:text-white/60 text-xs"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => coverRef.current?.click()}
              disabled={uploadingCover}
              className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-white/60 hover:text-white hover:border-white/20 transition-colors disabled:opacity-50"
            >
              {uploadingCover ? 'Uploading…' : 'Upload cover'}
            </button>
          )}
          <input
            ref={coverRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) uploadFile(f, setUploadingCover, setCoverPath)
            }}
            className="hidden"
          />
        </div>

        <div>
          <label className="block text-xs text-white/40 mb-1.5">Display order</label>
          <input
            type="number"
            value={order}
            onChange={(e) => setOrder(parseInt(e.target.value) || 0)}
            className="w-24 bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-[#6FA8C0] transition-colors"
          />
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving || !audioPath}
          className="px-5 py-2 bg-[#6FA8C0] hover:bg-[#5d97b0] disabled:opacity-40 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {saving ? 'Saving…' : isEdit ? 'Update' : 'Add Track'}
        </button>
        {isEdit && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2 bg-white/5 hover:bg-white/10 text-white/70 text-sm rounded-lg transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
