import { expect, test } from '@playwright/test'

for (const width of [360, 390, 768, 1024, 1440]) {
  test('Отчёт на ширине ' + width, async ({ page, baseURL }) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('response', r => { if (!r.ok()) errors.push(r.url()) })
    page.on('request', r => { if (!r.url().startsWith(baseURL!)) errors.push(r.url()) })
    await page.setViewportSize({ width, height: 900 })
    await page.goto('./')
    await expect(page.getByText('Собственный отдел продаж')).toBeVisible()
    await expect(page.locator('.plot .recharts-area-curve')).toHaveCount(2)
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('main section')).toHaveCount(6)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(await page.locator('h1,h2,h3,.panel,.plot,.kpi strong,.switch,.row').evaluateAll(nodes =>
      nodes.filter(node => {
        const rect = node.getBoundingClientRect()
        return rect.left < 0 || rect.right > innerWidth || node.scrollWidth > node.clientWidth + 1
      }).map(node => node.textContent))).toEqual([])
    if (width === 360 || width === 1440) {
      await page.screenshot({ fullPage: true, animations: 'disabled', path: 'docs/screenshots/dashboard-' + width + '.png' })
    }
    const values = page.locator('.kpi strong')
    await expect(values.first()).toContainText('176')
    await page.getByRole('button', { name: 'Июнь' }).press('Enter')
    await expect(values.first()).toContainText('92')
    await expect(page.locator('.plot')).toHaveAttribute('aria-label', /Июнь/)
    await page.getByRole('button', { name: 'Июль' }).click()
    await expect(values.nth(1)).toContainText('14')
    for (const id of ['traffic', 'team', 'funnel', 'staff', 'decision', 'overview']) {
      if (await page.locator('#menu').isVisible()) await page.locator('#menu').click()
      const link = page.locator('nav a[href="#' + id + '"]')
      await link.click()
      await expect(page.locator('#' + id + ' h2').first()).toBeInViewport()
      await expect(link).toHaveAttribute('aria-current', 'location')
    }
    await expect(page.locator('.final')).toHaveText('7%')
    await page.getByRole('button', { name: 'Горячие заявки' }).click()
    await expect(page.locator('.final')).toHaveText('43%')
    if (width === 1440) {
      await page.locator('#funnel').screenshot({ path: 'docs/screenshots/funnel.png', animations: 'disabled' })
    }
    await page.getByRole('button', { name: 'Тёплые контакты' }).press('Space')
    await expect(page.locator('.final')).toHaveText('7%')
    expect(errors).toEqual([])
  })
}
