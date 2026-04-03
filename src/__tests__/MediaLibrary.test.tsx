import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import MediaLibrary from '@/components/admin/MediaLibrary'
import type { MediaFileData } from '@/lib/types'

const mockFiles: MediaFileData[] = [
  {
    id: 1,
    filename: 'track.mp3',
    path: '/uploads/track.mp3',
    mimetype: 'audio/mpeg',
    size: 1024 * 1024 * 3.5,
    uploadedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 2,
    filename: 'cover.jpg',
    path: '/uploads/cover.jpg',
    mimetype: 'image/jpeg',
    size: 512 * 1024,
    uploadedAt: '2024-01-02T00:00:00Z',
  },
  {
    id: 3,
    filename: 'small.txt',
    path: '/uploads/small.txt',
    mimetype: 'text/plain',
    size: 500,
    uploadedAt: '2024-01-03T00:00:00Z',
  },
]

describe('MediaLibrary', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers()
    Object.assign(navigator, {
      clipboard: { writeText: jest.fn().mockResolvedValue(undefined) },
    })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('shows empty state when no files', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [] })
    render(<MediaLibrary />)
    await waitFor(() => {
      expect(screen.getByText('No files uploaded yet.')).toBeInTheDocument()
    })
  })

  it('renders all media files after load', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => mockFiles })
    render(<MediaLibrary />)
    await waitFor(() => {
      expect(screen.getByText('track.mp3')).toBeInTheDocument()
      expect(screen.getByText('cover.jpg')).toBeInTheDocument()
      expect(screen.getByText('small.txt')).toBeInTheDocument()
    })
  })

  it('shows formatted file size in MB for large files', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => mockFiles })
    render(<MediaLibrary />)
    await waitFor(() => {
      expect(screen.getByText(/3\.5 MB/)).toBeInTheDocument()
    })
  })

  it('shows formatted file size in KB', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => mockFiles })
    render(<MediaLibrary />)
    await waitFor(() => {
      expect(screen.getByText(/512\.0 KB/)).toBeInTheDocument()
    })
  })

  it('shows formatted file size in bytes for tiny files', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => mockFiles })
    render(<MediaLibrary />)
    await waitFor(() => {
      expect(screen.getByText(/500 B/)).toBeInTheDocument()
    })
  })

  it('shows audio icon for audio files', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => mockFiles })
    render(<MediaLibrary />)
    await waitFor(() => {
      expect(screen.getByText('🎵')).toBeInTheDocument()
    })
  })

  it('shows generic icon for non-media files', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => mockFiles })
    render(<MediaLibrary />)
    await waitFor(() => {
      expect(screen.getByText('📄')).toBeInTheDocument()
    })
  })

  it('copies path to clipboard when Copy clicked', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => mockFiles })
    render(<MediaLibrary />)
    await waitFor(() => screen.getAllByText('Copy'))

    fireEvent.click(screen.getAllByText('Copy')[0])
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('/uploads/track.mp3')
  })

  it('shows checkmark after copy and resets after 1.5s', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => mockFiles })
    render(<MediaLibrary />)
    await waitFor(() => screen.getAllByText('Copy'))

    fireEvent.click(screen.getAllByText('Copy')[0])
    expect(screen.getAllByText('✓').length).toBeGreaterThan(0)

    act(() => { jest.advanceTimersByTime(1500) })
    await waitFor(() => {
      expect(screen.queryByText('✓')).not.toBeInTheDocument()
    })
  })

  it('shows mime type category for each file', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => mockFiles })
    render(<MediaLibrary />)
    await waitFor(() => {
      expect(screen.getByText(/· audio/)).toBeInTheDocument()
      expect(screen.getByText(/· image/)).toBeInTheDocument()
    })
  })
})
