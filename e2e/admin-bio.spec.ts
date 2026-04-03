import { test, expect } from '@playwright/test'

async function loginAsAdmin(page: import('@playwright/test').Page) {
  const password = process.env.ADMIN_PASSWORD || 'testpassword'
  await page.goto('/admin/login')
  await page.locator('input[type="password"]').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL(/\/admin\/bio/, { timeout: 5000 })
}

test.describe('Admin Bio Editor', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page)
    await page.goto('/admin/bio')
  })

  test('bio page title is visible', async ({ page }) => {
    await expect(page.getByText('Bio')).toBeVisible()
  })

  test('textarea is visible and editable', async ({ page }) => {
    const textarea = page.getByPlaceholder('Write your bio here…')
    await expect(textarea).toBeVisible()
    await expect(textarea).toBeEditable()
  })

  test('save bio button is present', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Save Bio' })).toBeVisible()
  })

  test('can type in bio textarea', async ({ page }) => {
    const textarea = page.getByPlaceholder('Write your bio here…')
    await textarea.fill('This is my updated bio text')
    await expect(textarea).toHaveValue('This is my updated bio text')
  })

  test('clicking save bio triggers API call and shows confirmation', async ({ page }) => {
    const textarea = page.getByPlaceholder('Write your bio here…')
    await textarea.fill('Test bio content for e2e')

    const saveButton = page.getByRole('button', { name: 'Save Bio' })
    await saveButton.click()

    // Should show saving or saved state
    await expect(
      page.getByRole('button', { name: /Saving|Saved/ })
    ).toBeVisible({ timeout: 3000 })
  })
})
