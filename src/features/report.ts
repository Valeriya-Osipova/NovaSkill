import { employer, observations, planning } from '../data'
import { baseStaff, scenario, withReserve } from '../domain/staffing'
import type { Period, Segment } from '../domain/types'
import { num } from '../components/ui'

export const months: Record<Period, string> = { '2026-06': 'Июнь', '2026-07': 'Июль', '2026-08': 'Август' }
export const segments: Record<Segment, string> = { warm: 'Тёплые контакты', hot: 'Горячие заявки' }
const { distribution, response } = observations
export const evening = distribution.from + '–' + distribution.to
export const median = num(response.medianHours) + ' ч ' + num(response.medianMinutes) + ' мин'
export const day = scenario('ordinary')
export const staff = (shifts: number) => baseStaff(day.managers, distribution.operatingDays, shifts)
export const target = planning.reserveRates.map(rate => num(withReserve(staff(employer.alternativeShifts), rate))).join('–')
