import { test, expect, type Page } from '@playwright/test'

const controls = (page: Page) => ({
  button: (name: string | RegExp) => page.getByRole('button', { name }),
  slider: page.getByRole('slider', { name: 'Менеджеры в смене' }),
  metric: (name: string) => page.getByRole('group', { name, exact: true }),
  calculator: page.getByRole('region', { name: 'Планирование собственного штата' }),
  decision: page.getByRole('region', { name: 'Управленческая рекомендация' }),
})
const folder = 'docs/screenshots/'
test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })

test('Обычная нагрузка и три состояния смены', async ({ page }) => {
  await page.goto('./')
  const { calculator, slider, button, metric } = controls(page)
  await expect(slider).toHaveValue('7')
  await expect(calculator.getByText('Баланс', { exact: true })).toBeVisible()
  await calculator.screenshot({ path: folder + 'balance.png' })
  await button('Уменьшить смену').click()
  await expect(slider).toHaveValue('6')
  await expect(calculator.getByText('Дефицит', { exact: true })).toBeVisible()
  await expect(metric('На менеджера')).toHaveText('8 ч')
  await calculator.screenshot({ path: folder + 'deficit.png' })
  for (let n = 6; n < 9; n++) await slider.press('ArrowRight')
  await expect(slider).toHaveValue('9')
  await expect(calculator.getByText('Резерв', { exact: true })).toBeVisible()
  await calculator.screenshot({ path: folder + 'reserve.png' })
})

test('Усиление смены при запуске и пике', async ({ page }) => {
  await page.goto('./')
  const { button, slider, metric, calculator } = controls(page)
  await button(/Средний день запуска/).click()
  await expect(metric('Минимум в смене')).toHaveText('17')
  await button(/Установить минимально/).click()
  await expect(slider).toHaveValue('17')
  await button(/Максимальный пик/).click()
  await expect(metric('Минимум в смене')).toHaveText('27')
  await expect(slider).toHaveValue('17')
  await expect(metric('Штат с резервом')).toHaveText('12')
  await calculator.screenshot({ path: folder + 'staffing-peak.png', animations: 'disabled' })
})

test('График и кадровый резерв', async ({ page }) => {
  await page.goto('./')
  const { button, metric } = controls(page)
  await button('5/2').click()
  await button('20%').click()
  await expect(metric('Базовый штат')).toHaveText('10')
  await expect(metric('Штат с резервом')).toHaveText('12')
  await button('30%').click()
  await expect(metric('Штат с резервом')).toHaveText('13')
  await button('6/1').click()
  await expect(metric('Базовый штат')).toHaveText('9')
  await expect(metric('Штат с резервом')).toHaveText('12')
})

test('Динамическая рекомендация и ограничения', async ({ page }) => {
  await page.goto('./')
  const { button, decision } = controls(page)
  await button(/Средний день запуска/).click()
  await button('30%').click()
  await button('Показать рекомендацию').click()
  await expect(decision.getByText(/Нужно добавить ещё 10/)).toBeVisible()
  await expect(decision).toContainText('Постоянный штат — 13 чел.')
  await expect(decision.getByText(/Финансовая целесообразность полного перехода не доказана/)).toBeVisible()
  await decision.screenshot({ path: folder + 'decision.png' })
})

test('Перезагрузка и независимый сброс', async ({ page }) => {
  await page.goto('./')
  const { button, slider } = controls(page)
  const choices = ['Июнь', 'Горячие заявки', /Максимальный пик/, '6/1', '30%']
  for (const name of choices) await button(name).click()
  await button('Увеличить смену').click()
  await page.reload()
  for (const name of choices) await expect(button(name)).toHaveAttribute('aria-pressed', 'true')
  await expect(slider).toHaveValue('8')
  await button('Сбросить параметры').click()
  for (const name of ['Июнь', 'Горячие заявки', /Обычный день/, '5/2', '20%']) {
    await expect(button(name)).toHaveAttribute('aria-pressed', 'true')
  }
  await expect(slider).toHaveValue('7')
})

test('Мобильная смена и рекомендация', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('./')
  const { button, slider, calculator, decision } = controls(page)
  await button(/Максимальный пик/).click()
  await slider.press('Home')
  await expect(slider).toHaveValue('1')
  await expect(calculator.getByText(/2\s?688,31%/)).toBeVisible()
  await button('Увеличить смену').click()
  await button('Уменьшить смену').click()
  await button('6/1').click()
  await button('30%').click()
  await button('Показать рекомендацию').click()
  await expect(decision.getByText(/Нужно добавить ещё 26/)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  // Снимаем секции целиком без закреплённой шапки в середине длинного снимка.
  const style = 'aside { position: static !important }'
  await calculator.screenshot({ path: folder + 'mobile-peak.png', style })
  await decision.screenshot({ path: folder + 'mobile-decision.png', style })
  await button(/Установить минимально/).click()
  await expect(slider).toHaveValue('27')
  await button('Сбросить параметры').click()
  await expect(slider).toHaveValue('7')
  expect(errors).toEqual([])
})
