import { test, expect } from '@playwright/test'

async function loginAsAdmin(page: import('@playwright/test').Page) {
  const password = process.env.ADMIN_PASSWORD || 'testpassword'
  await page.goto('/admin/login')
  await page.locator('input[type="password"]').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL(/\/admin\/bio/, { timeout: 5000 })
}

test.describe('Admin Tracks', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/tracks')
  })

  test('tracks page renders the add track form', async ({ page }) => {
    await expect(page.getByPlaceholder('Track title *')).toBeVisible()
  })

  test('add track form has required fields', async ({ page }) => {
    await expect(page.getByPlaceholder('Track title *')).toBeVisible()
    await expect(page.getByPlaceholder('Description (optional)')).toBeVisible()
    await expect(page.getByText('Audio file *')).toBeVisible()
    await expect(page.getByText('Cover image (optional)')).toBeVisible()
    await expect(page.getByText('Display order')).toBeVisible()
  })

  test('submit button is disabled without audio file', async ({ page }) => {
    const submitBtn = page.getByRole('button', { name: 'Add Track' }).last()
    await expect(submitBtn).toBeDisabled()
  })

  test('can type track title', async ({ page }) => {
    await page.getByPlaceholder('Track title *').fill('My New Track')
    await expect(page.getByPlaceholder('Track title *')).toHaveValue('My New Track')
  })

  test('can type track description', async ({ page }) => {
    await page.getByPlaceholder('Description (optional)').fill('A great track')
    await expect(page.getByPlaceholder('Description (optional)')).toHaveValue('A great track')
  })

  test('upload audio button is visible when no audio set', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Upload audio' })).toBeVisible()
  })

  test('upload cover button is visible', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Upload cover' })).toBeVisible()
  })
})
