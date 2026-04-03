import { verifyAdminPassword } from '@/lib/auth'

describe('verifyAdminPassword', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = { ...originalEnv, ADMIN_PASSWORD: 'secret123' }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('returns true for correct password', () => {
    expect(verifyAdminPassword('secret123')).toBe(true)
  })

  it('returns false for incorrect password', () => {
    expect(verifyAdminPassword('wrong')).toBe(false)
  })

  it('returns false for empty string', () => {
    expect(verifyAdminPassword('')).toBe(false)
  })

  it('is case-sensitive', () => {
    expect(verifyAdminPassword('Secret123')).toBe(false)
    expect(verifyAdminPassword('SECRET123')).toBe(false)
  })
})
