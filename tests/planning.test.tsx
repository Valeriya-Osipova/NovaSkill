// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from '../src/App'
import { storageKey } from '../src/hooks/useSettings'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  window.localStorage.clear()
})

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const click = (name: string | RegExp) => fireEvent.click(button(name))
const slider = () => screen.getByRole('slider') as HTMLInputElement
const set = (value: number) => fireEvent.change(slider(), { target: { value } })
const metric = (name: string) => screen.getByLabelText(name).textContent
const selected = (name: string | RegExp) => expect(button(name).getAttribute('aria-pressed')).toBe('true')

test('обычная смена и синхронизация управления', () => {
  render(<App/>)
  selected(/Обычный день/)
  selected('5/2')
  selected('20%')
  expect(slider().value).toBe('7')
  expect(metric('На менеджера')).toBe('6,86 ч')
  expect(metric('Доступно')).toBe('49 ч')
  expect(screen.getByText('97,96%')).toBeDefined()
  expect(screen.getByText('Баланс')).toBeDefined()
  click('Уменьшить смену')
  expect(slider().value).toBe('6')
  expect(screen.getByText('Дефицит')).toBeDefined()
  expect(screen.getByText(/Не хватает 6 ч/)).toBeDefined()
  set(8)
  expect(screen.getByText('85,71%')).toBeDefined()
  click('Увеличить смену')
  expect(slider().value).toBe('9')
  expect(screen.getByText('Резерв')).toBeDefined()
  expect(screen.getByText(/Остаётся 15 ч/)).toBeDefined()
  set(1)
  expect(button('Уменьшить смену').hasAttribute('disabled')).toBe(true)
  set(35)
  expect(button('Увеличить смену').hasAttribute('disabled')).toBe(true)
})

test('прогноз меняет потребность, но не размер выбранной смены и постоянной команды', () => {
  render(<App/>)
  set(6)
  for (const [name, hours, min] of [
    [/Средний день запуска/, '114,55 ч', '17'],
    [/Максимальный пик/, '188,18 ч', '27'],
    [/Обычный день/, '48 ч', '7'],
  ] as const) {
    click(name)
    expect(slider().value).toBe('6')
    expect(metric('Требуется')).toBe(hours)
    expect(metric('Минимум в смене')).toBe(min)
    expect(metric('Штат с резервом')).toBe('12')
    expect(Boolean(screen.queryByText(/Прогноз предполагает/))).toBe(min !== '7')
    click(/Установить минимально/)
    expect(slider().value).toBe(min)
    set(6)
  }
  click('Июнь')
  expect(metric('Требуется')).toBe('48 ч')
})

test('база и оба резерва для двух графиков', () => {
  render(<App/>)
  expect(metric('Человеко-смен в неделю')).toBe('49')
  for (const [schedule, base, low, high] of [['5/2', '10', '12', '13'], ['6/1', '9', '11', '12']] as const) {
    click(schedule)
    expect(metric('Базовый штат')).toBe(base)
    click('20%')
    expect(metric('Штат с резервом')).toBe(low)
    click('30%')
    expect(metric('Штат с резервом')).toBe(high)
  }
})

test('открытая рекомендация реагирует на параметры и сохраняет ограничения', () => {
  render(<App/>)
  click('Показать рекомендацию')
  const advice = screen.getByRole('region', { name: 'Управленческая рекомендация' })
  expect(advice.textContent).toContain('Расчётная потребность покрыта')
  click(/Максимальный пик/)
  set(10)
  click('30%')
  expect(advice.textContent).toContain('Нужно добавить ещё 17')
  expect(advice.textContent).toContain('Постоянный штат — 13 чел.')
  expect(advice.textContent).toContain('Финансовая целесообразность полного перехода не доказана')
  click('Скрыть рекомендацию')
  expect(button('Показать рекомендацию').getAttribute('aria-expanded')).toBe('false')
})

test('восстановление только настроек и отдельный сброс калькулятора', () => {
  const view = render(<App/>)
  click('Июль')
  click('Горячие заявки')
  click(/Средний день запуска/)
  click('6/1')
  click('30%')
  set(15)
  expect(JSON.parse(window.localStorage.getItem(storageKey)!)).toEqual({
    period: '2026-07', segment: 'hot', scenario: 'launch', schedule: '6/1', reserve: 0.3, managers: 15,
  })
  view.unmount()
  render(<App/>)
  expect(slider().value).toBe('15')
  selected(/Средний день запуска/)
  selected('6/1')
  selected('30%')
  click('Сбросить параметры')
  selected('Июль')
  selected('Горячие заявки')
  selected(/Обычный день/)
  selected('5/2')
  selected('20%')
  expect(slider().value).toBe('7')
})

test.each(['{', 'null', '[]', ...[0, 36, 1.2, '9'].map(managers => JSON.stringify({
  period: '2026-05', segment: 'bad', scenario: 'toString', managers, schedule: '__proto__', reserve: 30,
}))])('защита от некорректной записи %s', raw => {
  window.localStorage.setItem(storageKey, raw)
  render(<App/>)
  selected('Август')
  selected('Тёплые контакты')
  selected(/Обычный день/)
  selected('5/2')
  selected('20%')
  expect(slider().value).toBe('7')
})

test('при запрете localStorage доступен интерактивный расчёт', () => {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => { throw new Error('Недоступно') })
  render(<App/>)
  set(6)
  expect(metric('На менеджера')).toBe('8 ч')
})
