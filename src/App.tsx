import { useState } from 'react'
import { Navigation } from './components/Navigation'
import type { Period } from './domain/types'
import { Overview } from './features/Overview'
import { Traffic } from './features/Traffic'
import { Team } from './features/Team'
import { Funnel } from './features/Funnel'
import { Planning } from './features/Planning'

export function App() {
  const [period, select] = useState<Period>('2026-08')
  return <>
    <Navigation />
    <main>
      <Overview period={period} select={select}/>
      <Traffic period={period}/>
      <Team/>
      <Funnel/>
      <Planning/>
    </main>
  </>
}
