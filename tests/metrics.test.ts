import { expect, test } from 'vitest'
import { employer, observations, periods, planning } from '../src/data'
import { funnel, growth, history, paymentRatio, shiftAverages } from '../src/domain/metrics'
import { scenario } from '../src/domain/staffing'
import type { Period } from '../src/domain/types'

test('набор полностью соответствует ТЗ', () => {
  expect(periods).toEqual(['2026-06', '2026-07', '2026-08'])
  expect(observations).toEqual({
    flow: {
      '2026-06': { warm: 92, hot: 9 },
      '2026-07': { warm: 127, hot: 14 },
      '2026-08': { warm: 176, hot: 18 },
    },
    peaks: { launch: 420, maximum: 690, hotMaximum: 86, durationDays: 2 },
    distribution: { eveningPercent: 64, from: '18:30', to: '22:30', operatingDays: 7 },
    team: { staff: 12, averageShift: 9.2, calls: 96, messages: 118, phoneMinutes: 128, activityHours: 6.2 },
    response: { medianHours: 8, medianMinutes: 40, minutes: 15, withinMinutesPercent: 6,
      workingHours: 3, withinWorkingHoursPercent: 34, automationFirstPercent: 65 },
    funnels: {
      warm: { incoming: 100, dialogue: 64, orderOrDeposit: 18, paid: 7 },
      hot: { incoming: 100, dialogue: 82, orderOrDeposit: 61, paid: 43 },
    },
    paymentWindowDays: 14,
  })
  expect(employer).toEqual({ requiredHours: 48, productiveHours: 7, weeklyShifts: 6, alternativeShifts: 5 })
  expect(planning).toEqual({ reserveRates: [0.2, 0.3], balanceMinPercent: 85, balanceMaxPercent: 100, peakModel: 'proportional' })
})

test('динамика без выдуманных периодов', () => {
  expect(() => history('2026-05' as Period)).toThrow(RangeError)
  expect(history('2026-06').change).toBeNull()
  expect(history('2026-07').change).toEqual({ warm: expect.closeTo(38.04), hot: expect.closeTo(55.56) })
  expect(history('2026-08').change).toEqual({ warm: expect.closeTo(38.58), hot: expect.closeTo(28.57) })
  expect(history('2026-08').warmPerHot).toBe(176 / 18)
  expect(growth(176, 92)).toBeCloseTo(91.30)
  expect(growth(18, 9)).toBe(100)
  expect(growth(0, 9)).toBe(-100)
})

test.each([-1, 0.5, NaN, Infinity, '1' as unknown as number])('некорректный поток %s', value => {
  expect(() => growth(value, 1)).toThrow(RangeError)
  expect(() => growth(1, value)).toThrow(RangeError)
})

test('нулевая база', () => expect(() => growth(1, 0)).toThrow(RangeError))

test.each([
  ['warm', [100, 64, 18, 7], [null, 36, 46, 11], [null, 64, 18 / 64 * 100, 7 / 18 * 100]],
  ['hot', [100, 82, 61, 43], [null, 18, 21, 18], [null, 82, 61 / 82 * 100, 43 / 61 * 100]],
] as const)('воронка %s', (segment, counts, lost, steps) => {
  const rows = funnel(segment)
  expect(rows.map(r => r.count)).toEqual(counts)
  expect(rows.map(r => r.totalPercent)).toEqual(counts)
  expect(rows.map(r => r.lost)).toEqual(lost)
  expect(rows.map(r => r.stepPercent)).toEqual(steps)
})

test('оплата и расчётные средние смены', () => {
  expect(paymentRatio()).toBeCloseTo(43 / 7, 12)
  expect(shiftAverages()).toEqual({
    activityHours: expect.closeTo(57.04), calls: expect.closeTo(883.2), messages: expect.closeTo(1085.6),
  })
})

test('данные неизменны, выбор периода не меняет трудозатраты', () => {
  const before = structuredClone(observations)
  for (const period of periods) {
    expect(Object.isFrozen(history(period).current)).toBe(true)
    expect(scenario('ordinary').requiredHours).toBe(48)
  }
  funnel('warm')
  funnel('hot')
  shiftAverages()
  expect(observations).toEqual(before)
  expect(Object.isFrozen(planning.reserveRates)).toBe(true)
  expect(Object.isFrozen(employer)).toBe(true)
})
