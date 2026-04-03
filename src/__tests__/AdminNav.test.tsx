import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AdminNav from '@/components/admin/AdminNav'

const mockPush = jest.fn()
let mockPathname = '/admin/bio'

jest.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: mockPush }),
}))

jest.mock('next/link', () => {
  const MockLink = ({ children, href, ...props }: { children: React.ReactNode; href: string; [key: string]: unknown }) => (
    <a href={href} {...props}>{children}</a>
  )
  MockLink.displayName = 'MockLink'
  return MockLink
})

describe('AdminNav', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockPathname = '/admin/bio'
    global.fetch = jest.fn().mockResolvedValue({ ok: true })
  })

  it('renders all nav links', () => {
    render(<AdminNav />)
    expect(screen.getByText('Bio')).toBeInTheDocument()
    expect(screen.getByText('Tracks')).toBeInTheDocument()
    expect(screen.getByText('Media')).toBeInTheDocument()
    expect(screen.getByText('Settings')).toBeInTheDocument()
  })

  it('renders view site link', () => {
    render(<AdminNav />)
    expect(screen.getByText('↗ View Site')).toBeInTheDocument()
  })

  it('renders sign out button', () => {
    render(<AdminNav />)
    expect(screen.getByText('Sign out')).toBeInTheDocument()
  })

  it('highlights active nav link based on pathname', () => {
    mockPathname = '/admin/tracks'
    render(<AdminNav />)
    const tracksLink = screen.getByText('Tracks').closest('a')
    expect(tracksLink?.className).toContain('bg-white/10')
    const bioLink = screen.getByText('Bio').closest('a')
    expect(bioLink?.className).toContain('text-white/50')
  })

  it('calls logout and redirects on sign out click', async () => {
    render(<AdminNav />)
    fireEvent.click(screen.getByText('Sign out'))
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/auth/logout', { method: 'POST' })
      expect(mockPush).toHaveBeenCalledWith('/admin/login')
    })
  })
})
