import { expect, test } from 'vitest'
import { baseStaff, load, scenario, shiftSize, withReserve } from '../src/domain/staffing'

test.each([[5, 10, 12, 13], [6, 9, 11, 12]])('график %i смен', (days, base, low, high) => {
  expect(baseStaff(shiftSize(48, 7), 7, days)).toBe(base)
  expect(withReserve(base, 0.2)).toBe(low)
  expect(withReserve(base, 0.3)).toBe(high)
  expect(withReserve(base, 0)).toBe(base)
})

test('округление вверх только по людям', () => {
  expect(shiftSize(49, 7)).toBe(7)
  expect(shiftSize(49.001, 7)).toBe(8)
  expect(shiftSize(10, 2.5)).toBe(4)
  expect(baseStaff(5, 7, 5)).toBe(7)
})

test.each([
  ['ordinary', 176, 48, 7, 1, false],
  ['launch', 420, 114.55, 17, 2.39, true],
  ['maximum', 690, 188.18, 27, 3.92, true],
] as const)('сценарий %s', (name, contacts, hours, managers, multiplier, forecast) => {
  const result = scenario(name)
  expect(result).toMatchObject({ contacts, managers, forecast, model: forecast ? 'proportional' : null })
  expect(result.requiredHours).toBe(48 * contacts / 176)
  expect(result.requiredHours).toBeCloseTo(hours)
  expect(result.multiplier).toBeCloseTo(multiplier)
  for (const value of Object.values({ ...result, ...load(managers, result.requiredHours, 7) })) {
    if (typeof value === 'number') expect(Number.isFinite(value)).toBe(true)
  }
})

test.each([
  [6, 42, 114.29, 'Дефицит'],
  [7, 49, 97.96, 'Баланс'],
  [8, 56, 85.71, 'Баланс'],
  [9, 63, 76.19, 'Резерв'],
] as const)('смена из %i', (n, availableHours, percent, status) => {
  expect(load(n, 48, 7)).toEqual({
    availableHours, status, balance: availableHours - 48, perManager: 48 / n, utilization: expect.closeTo(percent),
  })
})

test.each([[84.999, 'Резерв'], [85, 'Баланс'], [100, 'Баланс'], [100.001, 'Дефицит']] as const)(
  'порог %s', (hours, status) => expect(load(10, hours, 10).status).toBe(status),
)

test.each([0, -1, NaN, Infinity, '7' as unknown as number])('неверные часы %s', n => {
  expect(() => shiftSize(n, 7)).toThrow(RangeError)
  expect(() => shiftSize(48, n)).toThrow(RangeError)
  expect(() => load(7, n, 7)).toThrow(RangeError)
  expect(() => load(7, 48, n)).toThrow(RangeError)
})

test.each([0, -1, 1.5, Infinity, NaN, Number.MAX_SAFE_INTEGER + 1])('неверное количество %s', n => {
  expect(() => baseStaff(n, 7, 5)).toThrow(RangeError)
  expect(() => baseStaff(7, n, 5)).toThrow(RangeError)
  expect(() => baseStaff(7, 7, n)).toThrow(RangeError)
  expect(() => withReserve(n, 0.2)).toThrow(RangeError)
  expect(() => load(n, 48, 7)).toThrow(RangeError)
})

test('невозможные графики и переполнение', () => {
  expect(() => baseStaff(7, 8, 5)).toThrow(RangeError)
  expect(() => baseStaff(7, 5, 6)).toThrow(RangeError)
  expect(() => load(7, 48, Number.MAX_VALUE)).toThrow(RangeError)
})

test.each([-0.01, 20, NaN, Infinity])('неверный резерв %s', n => {
  expect(() => withReserve(10, n)).toThrow(RangeError)
})
