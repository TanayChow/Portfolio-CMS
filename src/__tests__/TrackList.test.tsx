import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import TrackList from '@/components/admin/TrackList'
import type { TrackData } from '@/lib/types'

const mockTracks: TrackData[] = [
  {
    id: 1,
    title: 'First Track',
    description: 'First description',
    audioPath: '/uploads/first.mp3',
    coverPath: null,
    order: 0,
    published: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 2,
    title: 'Second Track',
    description: null,
    audioPath: '/uploads/second.mp3',
    coverPath: '/uploads/cover.jpg',
    order: 1,
    published: true,
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
  },
]

jest.mock('@/components/admin/TrackForm', () => {
  const MockTrackForm = ({ onCancel }: { onCancel: () => void }) => (
    <div data-testid="track-form">
      <button onClick={onCancel}>Cancel</button>
    </div>
  )
  MockTrackForm.displayName = 'TrackForm'
  return MockTrackForm
})

describe('TrackList', () => {
  const onRefresh = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    global.fetch = jest.fn().mockResolvedValue({ ok: true })
    window.confirm = jest.fn().mockReturnValue(true)
  })

  it('shows empty state when no tracks', () => {
    render(<TrackList tracks={[]} onRefresh={onRefresh} />)
    expect(screen.getByText('No tracks yet. Add one above.')).toBeInTheDocument()
  })

  it('renders all tracks', () => {
    render(<TrackList tracks={mockTracks} onRefresh={onRefresh} />)
    expect(screen.getByText('First Track')).toBeInTheDocument()
    expect(screen.getByText('Second Track')).toBeInTheDocument()
  })

  it('shows track description when present', () => {
    render(<TrackList tracks={mockTracks} onRefresh={onRefresh} />)
    expect(screen.getByText('First description')).toBeInTheDocument()
  })

  it('shows audio filename for each track', () => {
    render(<TrackList tracks={mockTracks} onRefresh={onRefresh} />)
    expect(screen.getByText('first.mp3')).toBeInTheDocument()
    expect(screen.getByText('second.mp3')).toBeInTheDocument()
  })

  it('disables move-up button for first track', () => {
    render(<TrackList tracks={mockTracks} onRefresh={onRefresh} />)
    const upButtons = screen.getAllByTitle('Move up')
    expect(upButtons[0]).toBeDisabled()
  })

  it('disables move-down button for last track', () => {
    render(<TrackList tracks={mockTracks} onRefresh={onRefresh} />)
    const downButtons = screen.getAllByTitle('Move down')
    expect(downButtons[downButtons.length - 1]).toBeDisabled()
  })

  it('shows edit form when edit button clicked', () => {
    render(<TrackList tracks={mockTracks} onRefresh={onRefresh} />)
    fireEvent.click(screen.getAllByText('Edit')[0])
    expect(screen.getByTestId('track-form')).toBeInTheDocument()
  })

  it('hides edit form when cancel is clicked', () => {
    render(<TrackList tracks={mockTracks} onRefresh={onRefresh} />)
    fireEvent.click(screen.getAllByText('Edit')[0])
    fireEvent.click(screen.getByText('Cancel'))
    expect(screen.queryByTestId('track-form')).not.toBeInTheDocument()
  })

  it('calls DELETE and onRefresh when delete confirmed', async () => {
    render(<TrackList tracks={mockTracks} onRefresh={onRefresh} />)
    fireEvent.click(screen.getAllByText('Delete')[0])
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/tracks/1', { method: 'DELETE' })
      expect(onRefresh).toHaveBeenCalled()
    })
  })

  it('does not delete when confirm is cancelled', async () => {
    window.confirm = jest.fn().mockReturnValue(false)
    render(<TrackList tracks={mockTracks} onRefresh={onRefresh} />)
    fireEvent.click(screen.getAllByText('Delete')[0])
    await waitFor(() => {
      expect(global.fetch).not.toHaveBeenCalled()
    })
  })

  it('calls reorder API when move-up clicked', async () => {
    render(<TrackList tracks={mockTracks} onRefresh={onRefresh} />)
    const downButtons = screen.getAllByTitle('Move down')
    fireEvent.click(downButtons[0])
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/tracks/1/order', expect.objectContaining({
        method: 'PUT',
        body: JSON.stringify({ direction: 'down' }),
      }))
    })
  })
})
