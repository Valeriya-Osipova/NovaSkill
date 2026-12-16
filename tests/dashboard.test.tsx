// @vitest-environment jsdom
import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { App } from '../src/App'

afterEach(cleanup)
const button = (name: string) => screen.getByRole('button', { name })
const text = (selector: string) => Array.from(document.querySelectorAll(selector), item => item.textContent)

test('три месяца, по умолчанию август и рост к июлю', () => {
  render(<App/>)
  expect(text('#overview button')).toEqual(['Июнь', 'Июль', 'Август'])
  expect(button('Август').getAttribute('aria-pressed')).toBe('true')
  expect(text('.kpi strong')).toEqual(['176 в день', '18 в день', '8 ч 40 мин', '64%'])
  expect(text('.kpi .rise')).toEqual(['+38,58%', '+28,57%'])
  expect(text('.legend .rise')).toEqual(['+91,3%', '+100%'])
})

test('июль, июнь и общие показатели', () => {
  render(<App/>)
  const speed = text('#team .indicator')
  fireEvent.click(button('Июль'))
  expect(text('.kpi strong')).toEqual(['127 в день', '14 в день', '8 ч 40 мин', '64%'])
  expect(text('.kpi .rise')).toEqual(['+38,04%', '+55,56%'])
  fireEvent.click(button('Июнь'))
  expect(text('.kpi strong')).toEqual(['92 в день', '9 в день', '8 ч 40 мин', '64%'])
  expect(text('.kpi .rise')).toEqual([])
  expect(screen.getAllByText('Начало периода наблюдения')).toHaveLength(2)
  expect(text('#team .indicator')).toEqual(speed)
  expect(screen.getByLabelText('Выбран месяц — Июнь')).toBeDefined()
})

test('показатели команды, распределение и скорость', () => {
  render(<App/>)
  expect(text('#team .row b')).toEqual(['12', '9,2', '96', '118', '128 мин', '6,2 ч',
    '64%', '36%', '8 ч 40 мин', '6%', '34%', '65%'])
  expect(screen.getByText(/57,04 ч/)).toBeDefined()
})

test('воронки и переходы между этапами', () => {
  render(<App/>)
  expect(button('Тёплые контакты').getAttribute('aria-pressed')).toBe('true')
  expect(text('.stage b')).toEqual(['100', '64', '18', '7'])
  expect(text('.stage .muted span').join()).toContain('28,13%')
  expect(text('.final')).toEqual(['7%'])
  fireEvent.click(button('Горячие заявки'))
  expect(text('.stage b')).toEqual(['100', '82', '61', '43'])
  expect(text('.stage .muted span').join()).toContain('70,49%')
  expect(text('.final')).toEqual(['43%'])
  fireEvent.click(button('Тёплые контакты'))
  expect(text('.final')).toEqual(['7%'])
})

test('все ссылки ведут к разделам отчёта', async () => {
  render(<App/>)
  const sections = document.querySelectorAll('main section')
  expect(sections).toHaveLength(6)
  expect(screen.getAllByRole('link').map(a => a.getAttribute('href')))
    .toEqual(Array.from(sections, section => '#' + section.id))
  fireEvent.click(screen.getByRole('link', { name: 'Воронка продаж' }))
  await waitFor(() => expect(location.hash).toBe('#funnel'))
})
