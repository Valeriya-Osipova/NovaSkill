export type Period = '2026-06' | '2026-07' | '2026-08'
export type Segment = 'warm' | 'hot'
export type Flow = Record<Segment, number>
export type Peaks = { launch: number; maximum: number; hotMaximum: number; durationDays: number }
export type Distribution = { eveningPercent: number; from: string; to: string; operatingDays: number }
export type Team = {
  staff: number
  averageShift: number
  calls: number
  messages: number
  phoneMinutes: number
  activityHours: number
}
export type ResponseSpeed = {
  medianHours: number
  medianMinutes: number
  minutes: number
  withinMinutesPercent: number
  workingHours: number
  withinWorkingHoursPercent: number
  automationFirstPercent: number
}
export type Funnel = { incoming: number; dialogue: number; orderOrDeposit: number; paid: number }
export type Staffing = {
  requiredHours: number
  productiveHours: number
  weeklyShifts: number
  alternativeShifts: number
}
export type Scenario = 'ordinary' | 'launch' | 'maximum'
export type LoadStatus = 'Дефицит' | 'Баланс' | 'Резерв'
export type Dataset = {
  observations: {
    flow: Record<Period, Flow>
    peaks: Peaks
    distribution: Distribution
    team: Team
    response: ResponseSpeed
    funnels: Record<Segment, Funnel>
    paymentWindowDays: number
  }
  employer: Staffing
  planning: {
    reserveRates: readonly number[]
    balanceMinPercent: number
    balanceMaxPercent: number
    peakModel: string
  }
}
