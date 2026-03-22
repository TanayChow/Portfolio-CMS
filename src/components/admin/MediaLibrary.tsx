'use client'

import { useState, useEffect } from 'react'
import type { MediaFileData } from '@/lib/types'

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function typeIcon(mimetype: string): string {
  if (mimetype.startsWith('audio/')) return '🎵'
  if (mimetype.startsWith('video/')) return '🎬'
  if (mimetype.startsWith('image/')) return '🖼'
  return '📄'
}

export default function MediaLibrary() {
  const [files, setFiles] = useState<MediaFileData[]>([])
  const [copied, setCopied] = useState<number | null>(null)

  useEffect(() => {
    fetch('/api/media')
      .then((r) => r.json())
      .then(setFiles)
  }, [])

  function copyPath(file: MediaFileData) {
    navigator.clipboard.writeText(file.path)
    setCopied(file.id)
    setTimeout(() => setCopied(null), 1500)
  }

  if (files.length === 0) {
    return <p className="text-white/30 text-sm">No files uploaded yet.</p>
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {files.map((file) => (
        <div
          key={file.id}
          className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/8"
        >
          {/* Preview / icon */}
          <div className="w-12 h-12 rounded-lg bg-white/10 flex-shrink-0 overflow-hidden flex items-center justify-center text-xl">
            {file.mimetype.startsWith('image/') ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={file.path} alt="" className="w-full h-full object-cover" />
            ) : (
              <span>{typeIcon(file.mimetype)}</span>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <p className="text-sm text-white truncate">{file.filename}</p>
            <p className="text-xs text-white/30 mt-0.5">
              {formatSize(file.size)} · {file.mimetype.split('/')[0]}
            </p>
          </div>

          {/* Copy path */}
          <button
            onClick={() => copyPath(file)}
            className="text-xs px-2.5 py-1.5 bg-white/5 hover:bg-white/10 text-white/50 hover:text-white rounded-lg transition-colors flex-shrink-0"
            title="Copy path"
          >
            {copied === file.id ? '✓' : 'Copy'}
          </button>
        </div>
      ))}
    </div>
  )
}
