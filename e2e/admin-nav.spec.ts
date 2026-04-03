import { test, expect } from '@playwright/test'

// Helper to login and get authenticated state
async function loginAsAdmin(page: import('@playwright/test').Page) {
  const password = process.env.ADMIN_PASSWORD || 'testpassword'
  await page.goto('/admin/login')
  await page.locator('input[type="password"]').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL(/\/admin\/bio/, { timeout: 5000 })
}

test.describe('Admin Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page)
  })

  test('admin nav shows all section links', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Bio' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Tracks' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Media' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Settings' })).toBeVisible()
  })

  test('nav highlights active link', async ({ page }) => {
    await page.goto('/admin/tracks')
    const tracksLink = page.getByRole('link', { name: 'Tracks' })
    await expect(tracksLink).toHaveClass(/bg-white\/10/)
  })

  test('view site link opens homepage', async ({ page }) => {
    const viewSiteLink = page.getByRole('link', { name: '↗ View Site' })
    await expect(viewSiteLink).toHaveAttribute('href', '/')
  })

  test('sign out redirects to login page', async ({ page }) => {
    await page.getByRole('button', { name: 'Sign out' }).click()
    await expect(page).toHaveURL(/\/admin\/login/)
  })

  test('navigating to bio page loads bio editor', async ({ page }) => {
    await page.getByRole('link', { name: 'Bio' }).click()
    await expect(page).toHaveURL(/\/admin\/bio/)
    await expect(page.getByPlaceholder('Write your bio here…')).toBeVisible()
  })

  test('navigating to settings page loads settings form', async ({ page }) => {
    await page.getByRole('link', { name: 'Settings' }).click()
    await expect(page).toHaveURL(/\/admin\/settings/)
    await expect(page.getByText('Artist Name')).toBeVisible()
  })
})
