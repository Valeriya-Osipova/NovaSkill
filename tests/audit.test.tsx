// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { calculatePlan, load, type Parameters } from '../src/domain/staffing'
import { funnel, history, paymentRatio } from '../src/domain/metrics'
import { App } from '../src/App'
import { Planning } from '../src/features/Planning'
import { defaults, storageKey } from '../src/hooks/useSettings'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
})

const cases = [
  ['ordinary', 48, 7], ['launch', 1260 / 11, 17], ['maximum', 2070 / 11, 27],
] as const
const staff = [['5/2', .2, 10, 12], ['5/2', .3, 10, 13], ['6/1', .2, 9, 11], ['6/1', .3, 9, 12]] as const

test.each(cases)('все смены 1–35 · %s', (scenario, hours, minimum) => {
  for (let managers = 1; managers <= 35; managers++) {
    const plan = calculatePlan({ ...defaults, scenario, managers })
    expect(plan.demand.requiredHours).toBeCloseTo(hours, 12)
    expect(plan.demand.managers).toBe(minimum)
    expect(plan.capacity).toEqual({
      availableHours: 7 * managers, perManager: expect.closeTo(hours / managers, 10),
      balance: expect.closeTo(7 * managers - hours, 10),
      utilization: expect.closeTo(100 * hours / (7 * managers), 10),
      status: managers < minimum ? 'Дефицит' : managers * 5.95 > hours ? 'Резерв' : 'Баланс',
    })
  }
})

test.each(cases)('32 комбинации на экране · %s', (scenario, hours, minimum) => {
  const view = render(<Planning settings={defaults} update={() => {}}/>)
  fireEvent.click(screen.getByText('Показать рекомендацию'))
  for (const [schedule, reserve, base, target] of staff) {
    for (const managers of [1, 6, 7, 8, 9, 17, 27, 35]) {
      const settings = { schedule, reserve, scenario, managers }
      const result = calculatePlan(settings)
      expect(result).toMatchObject({ base, target, weekly: 49, missing: Math.max(0, minimum - managers) })
      view.rerender(<Planning settings={settings} update={() => {}}/>)
      const format = (n: number) => n.toLocaleString('ru-RU', { maximumFractionDigits: 2 })
      expect(screen.getByLabelText('Базовый штат').textContent).toBe(String(base))
      expect(screen.getByLabelText('Штат с резервом').textContent).toBe(String(target))
      expect(screen.getByLabelText('На менеджера').textContent).toBe(format(hours / managers) + ' ч')
      expect(document.querySelector('.reading strong')!.textContent).toBe(format(100 * hours / (7 * managers)) + '%')
      const advice = document.querySelector('#advice')!.textContent
      expect(advice).toContain('В смене — ' + managers + '.')
      expect(advice).toContain('Постоянный штат — ' + target + ' чел.')
      expect(advice).toContain(managers < minimum ? 'ещё ' + (minimum - managers) + ' чел.' : 'потребность покрыта')
      expect(document.body.textContent).not.toMatch(/NaN|Infinity|undefined/)
    }
  }
})

test.each([[84.99,'Резерв'], [84.9999,'Резерв'], [85,'Баланс'], [100,'Баланс'], [100.0001,'Дефицит'], [100.01,'Дефицит']] as const)(
  'порог до форматирования %s', (value, label) => expect(load(10, value, 10).status).toBe(label),
)

test('контрольные коэффициенты', () => {
  expect(history('2026-08').warmPerHot).toBeCloseTo(9.78)
  expect(paymentRatio()).toBeCloseTo(6.14)
  expect(funnel('warm').map(s => s.stepPercent)).toEqual([null,64,28.125,expect.closeTo(38.89)])
  expect(funnel('hot').map(s => s.stepPercent)).toEqual([null,82,expect.closeTo(74.39),expect.closeTo(70.49)])
})

test('факты и ограничения в опубликованном тексте отчёта', () => {
  render(<App/>)
  fireEvent.click(screen.getByText('Показать рекомендацию'))
  const traffic = document.querySelector('#traffic')!.textContent
  for (const phrase of ['176', '420', '690', '2 дня', '86 в день', '9,8 тёплого контакта']) {
    expect(traffic).toContain(phrase)
  }
  const team = document.querySelector('#team')!.textContent
  for (const phrase of ['18:30–22:30', '7 дней в неделю', '15 мин', '3 рабочих часа', 'только автоматика']) {
    expect(team).toContain(phrase)
  }
  const advice = document.querySelector('#advice')!.textContent
  for (const phrase of ['7 человек в обычной смене', '10 в штате', '12–13 с резервом', '91,3%', '100%',
    '64%', '8 ч 40 мин', '6%', '43%', '7%', '18:30–22:30', 'сохранить подрядчика',
    'Горячие заявки обрабатывать первыми', 'гипотезой', 'выручке', 'маржинальности']) {
    expect(advice).toContain(phrase)
  }
})

test.each([{ scenario:'bad' }, { schedule:'4/3' }, { reserve: .5 }, { managers:36 }, { managers: undefined }])(
  'отклонение недоступных параметров %j', patch => {
    expect(() => calculatePlan({ ...defaults, ...patch } as Parameters)).toThrow(RangeError)
  },
)

test('чужая версия и частичная запись', () => {
  localStorage.setItem('novaskill:settings:v2', '{"managers":21}')
  localStorage.setItem(storageKey, '{"period":"2026-06","reserve":0.3,"managers":-2,"requiredHours":99}')
  render(<App/>)
  expect(screen.getByText('Июнь', { selector:'button' }).getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByLabelText('Требуется').textContent).toBe('48 ч')
  expect(screen.getByLabelText('Штат с резервом').textContent).toBe('13')
  expect((screen.getByRole('slider') as HTMLInputElement).value).toBe('7')
})

test('переполненное хранилище не мешает расчёту', () => {
  const write = vi.spyOn(Object.getPrototypeOf(localStorage), 'setItem').mockImplementation(() => {
    throw new DOMException('Лимит', 'QuotaExceededError')
  })
  render(<App/>)
  fireEvent.click(screen.getByLabelText('Увеличить смену'))
  expect(write).toHaveBeenCalled()
  expect(screen.getByLabelText('На менеджера').textContent).toBe('6 ч')
})
