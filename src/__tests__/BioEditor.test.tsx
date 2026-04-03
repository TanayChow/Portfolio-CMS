import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BioEditor from '@/components/admin/BioEditor'

describe('BioEditor', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('loads and displays bio content on mount', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ content: 'My bio text' }),
    })
    render(<BioEditor />)
    await waitFor(() => {
      expect(screen.getByDisplayValue('My bio text')).toBeInTheDocument()
    })
  })

  it('handles empty bio content', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ content: null }),
    })
    render(<BioEditor />)
    await waitFor(() => {
      const textarea = screen.getByPlaceholderText('Write your bio here…')
      expect(textarea).toHaveValue('')
    })
  })

  it('shows saved state on successful save', async () => {
    global.fetch = jest.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ content: 'existing' }) })
      .mockResolvedValueOnce({ ok: true })

    render(<BioEditor />)
    await waitFor(() => screen.getByDisplayValue('existing'))

    fireEvent.submit(screen.getByText('Save Bio').closest('form')!)

    await waitFor(() => {
      expect(screen.getByText('Saved ✓')).toBeInTheDocument()
    })
  })

  it('shows error state on failed save', async () => {
    global.fetch = jest.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ content: 'existing' }) })
      .mockResolvedValueOnce({ ok: false })

    render(<BioEditor />)
    await waitFor(() => screen.getByDisplayValue('existing'))

    fireEvent.submit(screen.getByText('Save Bio').closest('form')!)

    await waitFor(() => {
      expect(screen.getByText('Error saving bio.')).toBeInTheDocument()
    })
  })

  it('sends PUT request with bio content on save', async () => {
    const mockFetch = jest.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ content: '' }) })
      .mockResolvedValueOnce({ ok: true })
    global.fetch = mockFetch

    render(<BioEditor />)
    await waitFor(() => screen.getByPlaceholderText('Write your bio here…'))

    fireEvent.change(screen.getByPlaceholderText('Write your bio here…'), { target: { value: 'New bio content' } })
    fireEvent.submit(screen.getByText('Save Bio').closest('form')!)

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/bio', expect.objectContaining({
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: 'New bio content' }),
      }))
    })
  })

  it('resets to idle after 2 seconds post-save', async () => {
    global.fetch = jest.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ content: 'text' }) })
      .mockResolvedValueOnce({ ok: true })

    render(<BioEditor />)
    await waitFor(() => screen.getByDisplayValue('text'))

    fireEvent.submit(screen.getByText('Save Bio').closest('form')!)
    await waitFor(() => screen.getByText('Saved ✓'))

    act(() => { jest.advanceTimersByTime(2000) })
    await waitFor(() => {
      expect(screen.getByText('Save Bio')).toBeInTheDocument()
    })
  })
})
