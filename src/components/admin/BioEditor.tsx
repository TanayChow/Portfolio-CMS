'use client'

import { useState, useEffect } from 'react'

export default function BioEditor() {
  const [content, setContent] = useState('')
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')

  useEffect(() => {
    fetch('/api/bio')
      .then((r) => r.json())
      .then((data) => setContent(data.content ?? ''))
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setStatus('saving')
    const res = await fetch('/api/bio', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    })
    setStatus(res.ok ? 'saved' : 'error')
    if (res.ok) setTimeout(() => setStatus('idle'), 2000)
  }

  return (
    <form onSubmit={handleSave} className="space-y-4 max-w-2xl">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={12}
        placeholder="Write your bio here…"
        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-[#6FA8C0] transition-colors resize-y leading-relaxed"
      />
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={status === 'saving'}
          className="px-6 py-2.5 bg-[#6FA8C0] hover:bg-[#5d97b0] disabled:opacity-50 text-white font-medium rounded-lg transition-colors"
        >
          {status === 'saving' ? 'Saving…' : status === 'saved' ? 'Saved ✓' : 'Save Bio'}
        </button>
        {status === 'error' && <p className="text-red-400 text-sm">Error saving bio.</p>}
      </div>
    </form>
  )
}
