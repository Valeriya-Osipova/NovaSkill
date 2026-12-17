import { test, expect, type Page } from '@playwright/test'
import type { AxeResults } from 'axe-core'

const sizes = [[360,800],[390,844],[430,932],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]] as const
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name })
function monitor(page: Page) {
  const issues: string[] = []
  page.on('pageerror', e => issues.push(e.message))
  page.on('console', m => { if (m.type() === 'error') issues.push(m.text()) })
  page.on('response', r => { if (r.status() >= 400) issues.push(r.url()) })
  return issues
}
async function layout(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  await expect.poll(() => page.evaluate(() => {
    const bad: string[] = []
    if (document.documentElement.scrollWidth > innerWidth) bad.push('page')
    for (const el of document.querySelectorAll<HTMLElement>('button, h1,h2,h3,.kpi strong,.plot,.panel,.row,.reading,.switch,summary,.note')) {
      const r = el.getBoundingClientRect()
      if (r.width && (r.left < -1 || r.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) bad.push(el.innerText.slice(0,40))
    }
    for (const el of document.querySelectorAll('.kpis,.pair,.trio,.stepper,.preferences,.switch,.heading,.row,.reading')) {
      const boxes = Array.from(el.children, c => c.getBoundingClientRect()).filter(b => b.width)
      if (boxes.some((a,i) => boxes.slice(i+1).some(b => Math.min(a.right,b.right) > Math.max(a.left,b.left)+1 &&
        Math.min(a.bottom,b.bottom) > Math.max(a.top,b.top)+1))) bad.push(el.className)
    }
    return bad
  })).toEqual([])
}

for (const [width,height] of sizes) {
  test('Полный путь ' + width + '×' + height, async ({ page }) => {
    const issues = monitor(page)
    await page.setViewportSize({width,height})
    await page.goto('./')
    await expect(page.locator('.recharts-area-curve')).toHaveCount(2)
    await layout(page)
    if (width === 1440) await page.screenshot({path:'docs/screenshots/first-screen.png',animations:'disabled'})
    for (const [i,month] of ['Июнь','Июль','Август'].entries()) {
      await button(page, month).click()
      const dots = page.locator('.plot circle[r="7"]')
      await expect(dots).toHaveCount(2)
      const point = dots.first()
      await expect(point).toHaveAttribute('cx', (await page.locator('.plot circle').nth(i).getAttribute('cx'))!)
      await point.hover()
      const tip = page.locator('.recharts-tooltip-wrapper')
      await expect(tip).toBeVisible()
      await expect(tip).toContainText(month)
      await expect(tip).toContainText(String([92,127,176][i]))
      await expect(tip).toContainText(String([9,14,18][i]))
    }
    await button(page,'Горячие заявки').click()
    await expect(page.locator('.final')).toHaveText('43%')
    for (const id of ['overview','traffic','team','funnel','staff','decision','staff']) {
      if (width <= 1100) await button(page,'Разделы отчёта').click()
      const link = page.locator('nav a[href="#' + id + '"]')
      await link.click()
      await expect(link).toHaveAttribute('aria-current','location')
      await expect(page.locator('#' + id + ' h2').first()).toBeInViewport()
    }
    await page.locator('summary').click()
    await expect(page.locator('details')).toContainText('48 ч')
    await expect(page.locator('details p').first()).toBeVisible()
    await button(page,/Максимальный пик/).click()
    const slider = page.getByRole('slider')
    await slider.press('End')
    await expect(button(page,'Увеличить смену')).toBeDisabled()
    await slider.press('Home')
    await expect(button(page,'Уменьшить смену')).toBeDisabled()
    await button(page,'6/1').click()
    await button(page,'30%').click()
    await button(page,'Показать рекомендацию').click()
    await expect(page.locator('#advice')).toContainText('ещё 26')
    await layout(page)
    await button(page,'Скрыть рекомендацию').click()
    await expect(page.locator('#advice')).toBeHidden()
    expect(issues).toEqual([])
  })
}

test('Корень, перезагрузка, клавиатура и изменение ширины', async ({page,browser}) => {
  const issues = monitor(page)
  console.log('Chrome', browser.version())
  await page.setViewportSize({width:1440,height:900})
  await page.goto('http://127.0.0.1:4174/')
  await page.keyboard.press('Tab')
  await expect(page.locator('nav a').first()).toBeFocused()
  expect(await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle)).not.toBe('none')
  await page.locator('a[href="#staff"]').click()
  await page.reload()
  await expect(page.locator('#staff h2')).toBeInViewport()
  await page.setViewportSize({width:360,height:800})
  const menu = button(page,'Разделы отчёта')
  await menu.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.locator('nav a').first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await expect(page.locator('nav')).toBeHidden()
  await layout(page)
  await page.setViewportSize({width:1440,height:900})
  await page.evaluate(() => {document.documentElement.style.zoom='200%'})
  await layout(page)
  expect(issues).toEqual([])
})

for (const width of [360,1440]) {
  test('axe ' + width, async ({page}) => {
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.setViewportSize({width,height:900})
    await page.goto('./')
    await button(page,'Показать рекомендацию').click()
    await page.locator('summary').click()
    await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'})
    const violations = await page.evaluate(async () => {
      const axe = (window as unknown as {axe:{run:()=>Promise<AxeResults>}}).axe
      return (await axe.run()).violations.map(v => [v.impact,v.id,v.nodes.length,v.nodes[0]?.target,v.nodes[0]?.failureSummary])
    })
    console.log('axe', width, JSON.stringify(violations))
    expect(violations.filter(([severity]) => severity === 'critical' || severity === 'serious')).toEqual([])
    expect(await page.locator('.track div').first().evaluate(el => getComputedStyle(el).transitionDuration)).toBe('0s')
  })
}
