import { test, expect } from '@playwright/test'

test('От загрузки до решения', async ({page, browser}) => {
  console.log(browser.browserType().name(), browser.version())
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('./')
  await expect(page.locator('main section')).toHaveCount(6)
  const click = (name: string) => page.getByRole('button', {name}).click()
  await click('Июль')
  await expect(page.locator('.kpi strong').first()).toContainText('127')
  await click('Горячие заявки')
  await expect(page.locator('.final')).toHaveText('43%')
  await click('Уменьшить смену')
  await expect(page.getByRole('slider')).toHaveValue('6')
  await expect(page.getByText('Дефицит',{exact:true})).toBeVisible()
  await click('Показать рекомендацию')
  await expect(page.getByText(/Нужно добавить ещё 1 чел/)).toBeVisible()
  expect(errors).toEqual([])
})
