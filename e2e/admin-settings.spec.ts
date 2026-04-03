import { test, expect } from '@playwright/test'

async function loginAsAdmin(page: import('@playwright/test').Page) {
  const password = process.env.ADMIN_PASSWORD || 'testpassword'
  await page.goto('/admin/login')
  await page.locator('input[type="password"]').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL(/\/admin\/bio/, { timeout: 5000 })
}

test.describe('Admin Settings', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/settings')
  })

  test('settings page shows artist name field', async ({ page }) => {
    await expect(page.getByText('Artist Name')).toBeVisible()
  })

  test('settings page shows tagline field', async ({ page }) => {
    await expect(page.getByText('Tagline')).toBeVisible()
  })

  test('settings page shows background photo section', async ({ page }) => {
    await expect(page.getByText('Background Photo')).toBeVisible()
  })

  test('save settings button is present', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Save Settings' })).toBeVisible()
  })

  test('can update artist name', async ({ page }) => {
    const input = page.locator('input').first()
    await input.fill('New Artist Name')
    await expect(input).toHaveValue('New Artist Name')
  })

  test('can update tagline', async ({ page }) => {
    const inputs = page.locator('input[type="text"]')
    await inputs.nth(1).fill('New tagline text')
    await expect(inputs.nth(1)).toHaveValue('New tagline text')
  })

  test('clicking save settings shows confirmation', async ({ page }) => {
    await page.getByRole('button', { name: 'Save Settings' }).click()
    await expect(
      page.getByRole('button', { name: /Saving|Saved/ })
    ).toBeVisible({ timeout: 3000 })
  })

  test('upload photo button is visible', async ({ page }) => {
    await expect(
      page.getByRole('button', { name: /Upload photo|Change photo/ })
    ).toBeVisible()
  })
})
