import { CalendarDays, Clock3, Flame, Moon, Users } from 'lucide-react'
import { Heading, Kpi, Note, Rise, Switch, num, pct } from '../components/ui'
import { observations } from '../data'
import { history } from '../domain/metrics'
import type { Period } from '../domain/types'
import { evening, median, months, target } from './report'

export function Overview({ period, select }: { period: Period; select: (period: Period) => void }) {
  const { current, change } = history(period)
  const relative = (value?: number) => value === undefined ? 'Начало периода наблюдения' :
    <><Rise value={value} />{period === '2026-07' ? 'к июню' : 'к июлю'}</>
  return <section id="overview">
    <header>
      <div><h2>Собственный отдел продаж</h2><p>Оценка нагрузки и численности команды для перехода с аутсорсинга</p></div>
      <span className="date"><CalendarDays size={17}/>Июнь – август 2026</span>
    </header>
    <Note><b>Рекомендуем поэтапный переход.</b> Ориентир — {target} менеджеров при графике 5/2. На пиках сохранить помощь подрядчика.</Note>
    <Heading title="Обзор"><Switch label="Месяц" options={months} value={period} onChange={select}/></Heading>
    <div className="kpis" aria-live="polite">
      <Kpi daily name="Тёплые контакты" icon={Users} tone="violet" value={num(current.warm)}>
        {relative(change?.warm)}
      </Kpi>
      <Kpi daily name="Горячие заявки" icon={Flame} tone="orange" value={num(current.hot)}>
        {relative(change?.hot)}
      </Kpi>
      <Kpi name="Первое касание" icon={Clock3} tone="red" value={median}>Медиана за весь период</Kpi>
      <Kpi name="Вечерний поток" icon={Moon} tone="blue" value={pct(observations.distribution.eveningPercent)}>
        {evening} · Весь период
      </Kpi>
    </div>
  </section>
}
