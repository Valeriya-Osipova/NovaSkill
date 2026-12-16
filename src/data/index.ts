import raw from './novaskill.json'
import type { Dataset, Period } from '../domain/types'

type Immutable<T> = { readonly [K in keyof T]: Immutable<T[K]> }

function freeze<T extends object>(value: T): Immutable<T> {
  for (const child of Object.values(value)) {
    if (child && typeof child === 'object') freeze(child)
  }
  return Object.freeze(value)
}

export const { observations, employer, planning } = freeze<Dataset>(raw)
export const periods = Object.freeze(Object.keys(observations.flow) as Period[])
