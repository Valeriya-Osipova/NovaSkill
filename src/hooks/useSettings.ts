import { useEffect, useState } from 'react'
import { periods, planning } from '../data'
import { scenario, schedules, type Parameters } from '../domain/staffing'
import type { Period, Segment } from '../domain/types'

type Settings = Parameters & { period: Period; segment: Segment }
export const storageKey = 'novaskill:settings:v1'
export const limit = 35
export const defaults: Parameters = {
  scenario: 'ordinary', managers: scenario('ordinary').managers, schedule: '5/2', reserve: planning.reserveRates[0]!,
}

function restore(): Settings {
  const initial: Settings = { ...defaults, period: '2026-08', segment: 'warm' }
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey) ?? 'null')
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return initial
    const { period, segment, scenario, managers, schedule, reserve } = saved
    if (periods.includes(period)) initial.period = period
    if (segment === 'warm' || segment === 'hot') initial.segment = segment
    if (['ordinary', 'launch', 'maximum'].includes(scenario)) initial.scenario = scenario
    if (Number.isInteger(managers) && managers >= 1 && managers <= limit) initial.managers = managers
    if (typeof schedule === 'string' && Object.hasOwn(schedules, schedule)) initial.schedule = schedule as Settings['schedule']
    if (planning.reserveRates.includes(reserve)) initial.reserve = reserve
  } catch {
    // Повреждённая запись или запрет доступа к хранилищу.
  }
  return initial
}

export function useSettings() {
  const [settings, setSettings] = useState(restore)
  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(settings))
    } catch {
      // При запрете записи состояние остаётся доступным в текущей вкладке.
    }
  }, [settings])
  const update = (patch: Partial<Settings>) => setSettings(current => ({ ...current, ...patch }))
  return [settings, update] as const
}
