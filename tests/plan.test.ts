import { expect, test } from 'vitest'
import { calculatePlan } from '../src/domain/staffing'

test.each([
  ['ordinary', 9, 0],
  ['launch', 7, 10],
  ['maximum', 1, 26],
] as const)('постоянная команда при сценарии %s', (scenario, managers, missing) => {
  const plan = calculatePlan({ scenario, managers, schedule: '6/1', reserve: 0.2 })
  expect(plan).toMatchObject({ missing, weekly: 49, base: 9, target: 11 })
  expect(plan.capacity.utilization).toBe(plan.demand.requiredHours / (managers * 7) * 100)
})
