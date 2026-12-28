import { expect, test } from '@playwright/test'

// Moves the mouse like a person: hold the job, go to the column, wait until it lights up, let go
async function dragJob(page, job, column) {
  await job.hover()
  await page.mouse.down()
  const { x, y, width } = await column.boundingBox()
  await page.mouse.move(x + width / 2, y + 30, { steps: 10 })
  await expect(column).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await page.mouse.up()
}

test('a visitor opens the demo, checks a job and moves it on the board', async ({ page }) => {
  const browserErrors = []
  page.on('pageerror', (error) => browserErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') browserErrors.push(message.text())
  })
  const title = page.getByRole('heading', { level: 1 })
  const menu = page.getByRole('navigation', { name: 'Main' })

  await page.goto('/')
  await page.getByRole('button', { name: 'Try demo' }).click()
  await expect(title).toHaveText('You applied to 8 jobs and 5 replied.')

  await menu.getByRole('link', { name: 'Match' }).click()
  await page.getByRole('radio', { name: 'Contoso' }).check()
  await page.getByRole('button', { name: 'Check my match' }).click()
  await expect(title).toHaveText(/^\d+ of 100\. .+ match$/)
  await expect(page.getByText('Built a React dashboard used by 200 students')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'What to change before you apply' })).toBeVisible()

  await menu.getByRole('link', { name: 'Jobs' }).click()
  const applied = page.getByRole('region', { name: 'Applied' })
  const findJobIn = (column) => column.getByRole('link', { name: 'Contoso' })
  await dragJob(page, findJobIn(page.getByRole('region', { name: 'Saved' })), applied)
  await expect(page.getByText('Full-stack Developer moved to Applied.')).toBeVisible()
  await page.reload()
  await expect(findJobIn(applied)).toBeVisible()

  const demoDeleted = page.waitForResponse((reply) => reply.request().method() === 'DELETE')
  await page.getByRole('button', { name: 'Leave demo' }).click()
  expect((await demoDeleted).status()).toBe(204)
  await expect(page.getByRole('button', { name: 'Try demo' })).toBeVisible()

  expect(browserErrors).toEqual([])
})
