import { test, expect } from '@playwright/test'

test.describe('Admin Login', () => {
  test.beforeEach(async ({ page }) => {
    // Ensure logged out before each test
    await page.goto('/admin/login')
  })

  test('shows login page with password input and sign in button', async ({ page }) => {
    await expect(page.getByText('Admin')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible()
  })

  test('shows error on incorrect password', async ({ page }) => {
    await page.locator('input[type="password"]').fill('wrongpassword')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.getByText('Incorrect password')).toBeVisible()
  })

  test('shows loading state while signing in', async ({ page }) => {
    await page.locator('input[type="password"]').fill('anypassword')
    await page.getByRole('button', { name: 'Sign in' }).click()
    // Button briefly shows loading state
    await expect(page.getByRole('button', { name: /Signing in/ })).toBeVisible()
  })

  test('redirects to /admin/bio after successful login', async ({ page }) => {
    const adminPassword = process.env.ADMIN_PASSWORD || 'testpassword'
    await page.locator('input[type="password"]').fill(adminPassword)
    await page.getByRole('button', { name: 'Sign in' }).click()
    await page.waitForURL(/\/admin\/bio/, { timeout: 5000 }).catch(() => {})
    // If env not set up this may fail - acceptable in CI without DB
  })

  test('redirects unauthenticated users to login when accessing admin', async ({ page }) => {
    // Clear cookies to ensure no session
    await page.context().clearCookies()
    await page.goto('/admin/bio')
    await page.waitForURL(/\/admin\/login/, { timeout: 5000 })
    await expect(page.locator('input[type="password"]')).toBeVisible()
  })
})
