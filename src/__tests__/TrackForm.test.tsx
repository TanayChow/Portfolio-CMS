import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TrackForm from '@/components/admin/TrackForm'
import type { TrackData } from '@/lib/types'

const mockTrack: TrackData = {
  id: 1,
  title: 'Test Track',
  description: 'A test description',
  audioPath: '/uploads/test.mp3',
  coverPath: '/uploads/cover.jpg',
  order: 2,
  published: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
}

describe('TrackForm', () => {
  const onSaved = jest.fn()
  const onCancel = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ path: '/uploads/new-file.mp3', id: 2 }),
    })
  })

  it('renders add track form when no editing prop', () => {
    render(<TrackForm onSaved={onSaved} />)
    expect(screen.getAllByText('Add Track').length).toBeGreaterThan(0)
    expect(screen.getByPlaceholderText('Track title *')).toBeInTheDocument()
  })

  it('renders edit track form with prefilled values', () => {
    render(<TrackForm onSaved={onSaved} editing={mockTrack} onCancel={onCancel} />)
    expect(screen.getByText('Edit Track')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Test Track')).toBeInTheDocument()
    expect(screen.getByDisplayValue('A test description')).toBeInTheDocument()
    expect(screen.getByDisplayValue('2')).toBeInTheDocument()
  })

  it('shows cancel button in edit mode', () => {
    render(<TrackForm onSaved={onSaved} editing={mockTrack} onCancel={onCancel} />)
    expect(screen.getByText('Cancel')).toBeInTheDocument()
  })

  it('calls onCancel when cancel button is clicked', () => {
    render(<TrackForm onSaved={onSaved} editing={mockTrack} onCancel={onCancel} />)
    fireEvent.click(screen.getByText('Cancel'))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('submit button is disabled when audioPath is empty', () => {
    render(<TrackForm onSaved={onSaved} />)
    const submitBtn = screen.getByRole('button', { name: 'Add Track' })
    expect(submitBtn).toBeDisabled()
  })

  it('submit button is enabled when editing (audioPath is preset)', () => {
    render(<TrackForm onSaved={onSaved} editing={mockTrack} onCancel={onCancel} />)
    const submitBtn = screen.getByRole('button', { name: 'Update' })
    expect(submitBtn).not.toBeDisabled()
  })

  it('sends PUT request when editing a track', async () => {
    const mockFetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({}) })
    global.fetch = mockFetch

    render(<TrackForm onSaved={onSaved} editing={mockTrack} onCancel={onCancel} />)
    fireEvent.submit(screen.getByText('Update').closest('form')!)

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        `/api/tracks/${mockTrack.id}`,
        expect.objectContaining({ method: 'PUT' })
      )
    })
  })

  it('calls onSaved after successful form submission', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({}) })
    render(<TrackForm onSaved={onSaved} editing={mockTrack} onCancel={onCancel} />)
    fireEvent.submit(screen.getByText('Update').closest('form')!)
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1))
  })

  it('shows audio filename after audio path is set', () => {
    render(<TrackForm onSaved={onSaved} editing={mockTrack} onCancel={onCancel} />)
    expect(screen.getByText('test.mp3')).toBeInTheDocument()
  })

  it('clears audio path when remove button is clicked', () => {
    render(<TrackForm onSaved={onSaved} editing={mockTrack} onCancel={onCancel} />)
    const removeButtons = screen.getAllByText('✕')
    fireEvent.click(removeButtons[0])
    expect(screen.queryByText('test.mp3')).not.toBeInTheDocument()
    expect(screen.getByText('Upload audio')).toBeInTheDocument()
  })
})
