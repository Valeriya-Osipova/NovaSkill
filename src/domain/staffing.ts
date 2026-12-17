import { employer, observations, planning } from '../data'
import type { LoadStatus, Scenario } from './types'

function positive(value: number) {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError('Ожидается положительное число')
  return value
}

function count(value: number) {
  if (!Number.isSafeInteger(positive(value))) throw new RangeError('Ожидается целое число')
  return value
}

export function shiftSize(requiredHours: number, productiveHours: number) {
  return count(Math.ceil(positive(requiredHours) / positive(productiveHours)))
}

export function baseStaff(managers: number, operatingDays: number, weeklyShifts: number) {
  if (operatingDays > 7 || weeklyShifts > operatingDays) throw new RangeError('Неверный график')
  return count(Math.ceil(count(managers) * count(operatingDays) / count(weeklyShifts)))
}

export function withReserve(base: number, rate: number) {
  if (!Number.isFinite(rate) || rate < 0 || rate > 1) throw new RangeError('Ожидается доля от 0 до 1')
  return count(count(base) + Math.ceil(base * rate))
}

export function load(managers: number, requiredHours: number, productiveHours: number) {
  const availableHours = positive(count(managers) * positive(productiveHours))
  const perManager = positive(positive(requiredHours) / managers)
  const utilization = positive(requiredHours / availableHours * 100)
  const status: LoadStatus = utilization > planning.balanceMaxPercent ? 'Дефицит'
    : utilization < planning.balanceMinPercent ? 'Резерв' : 'Баланс'
  return { availableHours, perManager, utilization, balance: availableHours - requiredHours, status }
}

export function scenario(name: Scenario) {
  const ordinary = observations.flow['2026-08'].warm
  const contacts = { ordinary, launch: observations.peaks.launch, maximum: observations.peaks.maximum }[name]
  const requiredHours = employer.requiredHours * contacts / ordinary
  return {
    contacts,
    multiplier: contacts / ordinary,
    requiredHours,
    managers: shiftSize(requiredHours, employer.productiveHours),
    forecast: name !== 'ordinary',
    model: name === 'ordinary' ? null : planning.peakModel,
  }
}

export const schedules = { '5/2': employer.alternativeShifts, '6/1': employer.weeklyShifts }
export const limit = 35

export type Parameters = {
  scenario: Scenario
  managers: number
  schedule: keyof typeof schedules
  reserve: number
}

export function calculatePlan({ scenario: name, managers, schedule, reserve }: Parameters) {
  if (managers > limit || !planning.reserveRates.includes(reserve)) {
    throw new RangeError('Размер смены или резерв вне диапазона калькулятора')
  }
  const normal = scenario('ordinary')
  const demand = scenario(name)
  const days = observations.distribution.operatingDays
  const base = baseStaff(normal.managers, days, schedules[schedule])
  return {
    demand,
    capacity: load(managers, demand.requiredHours, employer.productiveHours),
    missing: Math.max(0, demand.managers - managers),
    weekly: normal.managers * days,
    base,
    target: withReserve(base, reserve),
  }
}
