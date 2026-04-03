import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import SiteSettingsForm from '@/components/admin/SiteSettingsForm'

describe('SiteSettingsForm', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers()
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        artistName: 'Test Artist',
        tagline: 'Test Tagline',
        backgroundPath: null,
      }),
    })
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('loads and displays settings on mount', async () => {
    render(<SiteSettingsForm />)
    await waitFor(() => {
      expect(screen.getByDisplayValue('Test Artist')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Test Tagline')).toBeInTheDocument()
    })
  })

  it('shows Upload photo button when no background set', async () => {
    render(<SiteSettingsForm />)
    await waitFor(() => {
      expect(screen.getByText('Upload photo')).toBeInTheDocument()
    })
  })

  it('shows Change photo button when background is set', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        artistName: '',
        tagline: '',
        backgroundPath: '/uploads/bg.jpg',
      }),
    })
    render(<SiteSettingsForm />)
    await waitFor(() => {
      expect(screen.getByText('Change photo')).toBeInTheDocument()
      expect(screen.getByText('Remove')).toBeInTheDocument()
    })
  })

  it('removes background photo when Remove is clicked', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        artistName: '',
        tagline: '',
        backgroundPath: '/uploads/bg.jpg',
      }),
    })
    render(<SiteSettingsForm />)
    await waitFor(() => screen.getByText('Remove'))
    fireEvent.click(screen.getByText('Remove'))
    await waitFor(() => {
      expect(screen.getByText('Upload photo')).toBeInTheDocument()
    })
  })

  it('sends PUT request with settings on save', async () => {
    const mockFetch = jest.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ artistName: 'Artist', tagline: 'Tag', backgroundPath: null }) })
      .mockResolvedValueOnce({ ok: true })
    global.fetch = mockFetch

    render(<SiteSettingsForm />)
    await waitFor(() => screen.getByDisplayValue('Artist'))

    fireEvent.submit(screen.getByText('Save Settings').closest('form')!)

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/settings', expect.objectContaining({
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
      }))
    })
  })

  it('shows Saved ✓ on successful save', async () => {
    global.fetch = jest.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ artistName: '', tagline: '', backgroundPath: null }) })
      .mockResolvedValueOnce({ ok: true })

    render(<SiteSettingsForm />)
    await waitFor(() => screen.getByText('Save Settings'))
    fireEvent.submit(screen.getByText('Save Settings').closest('form')!)

    await waitFor(() => {
      expect(screen.getByText('Saved ✓')).toBeInTheDocument()
    })
  })

  it('shows error on failed save', async () => {
    global.fetch = jest.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ artistName: '', tagline: '', backgroundPath: null }) })
      .mockResolvedValueOnce({ ok: false })

    render(<SiteSettingsForm />)
    await waitFor(() => screen.getByText('Save Settings'))
    fireEvent.submit(screen.getByText('Save Settings').closest('form')!)

    await waitFor(() => {
      expect(screen.getByText('Error saving settings.')).toBeInTheDocument()
    })
  })
})
