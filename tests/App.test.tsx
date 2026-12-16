// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { App } from '../src/App'

test('показывает базовую смену', () => {
  render(<App />)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('NovaSkill Sales Intelligence')
  expect(screen.getByText('7 менеджеров в смене')).toBeDefined()
  expect(screen.getByText(/176 тёплых контактов · 48 ч/)).toBeDefined()
})
