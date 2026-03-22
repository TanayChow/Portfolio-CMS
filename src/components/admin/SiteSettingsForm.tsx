'use client'

import { useState, useEffect, useRef } from 'react'

interface Settings {
  artistName: string
  tagline: string
  backgroundPath?: string | null
}

export default function SiteSettingsForm() {
  const [settings, setSettings] = useState<Settings>({
    artistName: '',
    tagline: '',
    backgroundPath: null,
  })
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then(setSettings)
  }, [])

  async function handleBgUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const form = new FormData()
    form.append('file', file)
    const res = await fetch('/api/upload', { method: 'POST', body: form })
    if (res.ok) {
      const { path } = await res.json()
      setSettings((s) => ({ ...s, backgroundPath: path }))
    }
    setUploading(false)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setStatus('saving')
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    })
    setStatus(res.ok ? 'saved' : 'error')
    if (res.ok) setTimeout(() => setStatus('idle'), 2000)
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-lg">
      <div>
        <label className="block text-xs uppercase tracking-widest text-[#A0714F] mb-2">
          Artist Name
        </label>
        <input
          type="text"
          value={settings.artistName}
          onChange={(e) => setSettings((s) => ({ ...s, artistName: e.target.value }))}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#6FA8C0] transition-colors"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-[#A0714F] mb-2">
          Tagline
        </label>
        <input
          type="text"
          value={settings.tagline}
          onChange={(e) => setSettings((s) => ({ ...s, tagline: e.target.value }))}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#6FA8C0] transition-colors"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-[#A0714F] mb-2">
          Background Photo
        </label>
        {settings.backgroundPath && (
          <div className="mb-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.backgroundPath}
              alt="Background preview"
              className="w-full h-32 object-cover rounded-lg border border-white/10"
            />
          </div>
        )}
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white/70 hover:text-white hover:border-white/20 transition-colors disabled:opacity-50"
        >
          {uploading ? 'Uploading…' : settings.backgroundPath ? 'Change photo' : 'Upload photo'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleBgUpload}
          className="hidden"
        />
        {settings.backgroundPath && (
          <button
            type="button"
            onClick={() => setSettings((s) => ({ ...s, backgroundPath: null }))}
            className="ml-3 text-sm text-white/30 hover:text-white/60 transition-colors"
          >
            Remove
          </button>
        )}
      </div>

      <button
        type="submit"
        disabled={status === 'saving'}
        className="px-6 py-2.5 bg-[#6FA8C0] hover:bg-[#5d97b0] disabled:opacity-50 text-white font-medium rounded-lg transition-colors"
      >
        {status === 'saving' ? 'Saving…' : status === 'saved' ? 'Saved ✓' : 'Save Settings'}
      </button>
      {status === 'error' && <p className="text-red-400 text-sm">Error saving settings.</p>}
    </form>
  )
}
