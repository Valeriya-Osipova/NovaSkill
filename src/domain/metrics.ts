import { observations, periods } from '../data'
import type { Period, Segment } from './types'

export function growth(current: number, previous: number) {
  if (!Number.isSafeInteger(current) || current < 0 ||
      !Number.isSafeInteger(previous) || previous <= 0) {
    throw new RangeError('Некорректные объёмы потока')
  }
  return (current - previous) / previous * 100
}

export function history(period: Period) {
  const index = periods.indexOf(period)
  if (index < 0) throw new RangeError('Нет наблюдений за этот период')
  const current = observations.flow[period]
  const previousPeriod = periods[index - 1]
  const previous = previousPeriod && observations.flow[previousPeriod]
  return {
    current,
    warmPerHot: current.warm / current.hot,
    change: previous ? {
      warm: growth(current.warm, previous.warm),
      hot: growth(current.hot, previous.hot),
    } : null,
  }
}

export function funnel(segment: Segment) {
  const { incoming, dialogue, orderOrDeposit, paid } = observations.funnels[segment]
  const values = [incoming, dialogue, orderOrDeposit, paid]
  return values.map((count, i) => {
    const previous = values[i - 1]
    return {
      count,
      totalPercent: count * 100 / incoming,
      stepPercent: previous === undefined ? null : count / previous * 100,
      lost: previous === undefined ? null : previous - count,
    }
  })
}

export function paymentRatio() {
  const { warm, hot } = observations.funnels
  return (hot.paid / hot.incoming) / (warm.paid / warm.incoming)
}

export function shiftAverages() {
  const { averageShift, calls, messages, activityHours } = observations.team
  return {
    activityHours: averageShift * activityHours,
    calls: averageShift * calls,
    messages: averageShift * messages,
  }
}
