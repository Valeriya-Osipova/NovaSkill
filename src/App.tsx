import { useSettings } from './hooks/useSettings'
import { Navigation } from './components/Navigation'
import { Overview } from './features/Overview'
import { Traffic } from './features/Traffic'
import { Team } from './features/Team'
import { Funnel } from './features/Funnel'
import { Planning } from './features/Planning'

export function App() {
  const [settings, update] = useSettings()
  return <>
    <Navigation />
    <main>
      <Overview period={settings.period} select={period => update({ period })}/>
      <Traffic period={settings.period}/>
      <Team/>
      <Funnel segment={settings.segment} select={segment => update({ segment })}/>
      <Planning settings={settings} update={update}/>
    </main>
  </>
}
