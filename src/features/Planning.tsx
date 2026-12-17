import { Minus, Plus, RotateCcw } from 'lucide-react'
import { Bar, Heading, Note, Panel, Switch, num, pct } from '../components/ui'
import { employer, observations, planning } from '../data'
import { calculatePlan, limit, scenario, type Parameters } from '../domain/staffing'
import type { Scenario } from '../domain/types'
import { defaults } from '../hooks/useSettings'
import { day } from './report'
import { Recommendation } from './Recommendation'
import './planning.css'

const names = { ordinary: 'Обычный день', launch: 'Средний день запуска', maximum: 'Максимальный пик' }
function option(key: Scenario) {
  return <>{names[key]}<small>{num(scenario(key).contacts)} контактов</small></>
}
const choices = { ordinary: option('ordinary'), launch: option('launch'), maximum: option('maximum') }
const reserves = Object.fromEntries(planning.reserveRates.map(rate => [rate, pct(rate * 100)]))
const hours = (value: number) => num(value) + ' ч'

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="row">{label}<b aria-label={label} role="group">{typeof value === 'number' ? num(value) : value}</b></div>
}

export function Planning({ settings, update }: { settings: Parameters; update: (patch: Partial<Parameters>) => void }) {
  const { managers, schedule, reserve } = settings
  const plan = calculatePlan(settings)
  const { demand, capacity, missing, weekly, base, target } = plan
  const { status, utilization, perManager, balance, availableHours } = capacity
  const set = (managers: number) => update({ managers })
  return <>
    <section id="staff" aria-label="Планирование собственного штата">
      <Heading title="Планирование собственного штата">
        <button className="reset" onClick={() => update(defaults)}><RotateCcw size={15}/>Сбросить параметры</button>
      </Heading>
      <Switch label="Сценарий нагрузки" options={choices} value={settings.scenario} onChange={scenario => update({ scenario })}/>
      <div className="pair calculator">
        <Panel title="Менеджеры в смене">
          <div className="stepper">
            <button disabled={managers === 1} aria-label="Уменьшить смену" onClick={() => set(managers - 1)}><Minus size={18}/></button>
            <input aria-label="Менеджеры в смене" type="range" min={1} max={limit} step={1} value={managers}
              onChange={event => set(event.target.valueAsNumber)}/>
            <button disabled={managers === limit} aria-label="Увеличить смену" onClick={() => set(managers + 1)}><Plus size={18}/></button>
            <b>{num(managers)}</b>
          </div>
          <div aria-live="polite" aria-atomic="true" data-load={status}>
            <div className="reading"><strong>{pct(utilization)}</strong> загрузки <span>{status}</span></div>
            <Bar percent={Math.min(100, utilization)} color="var(--tone)"/>
            <p className="explain">{missing ? <>Не хватает {hours(-balance)}. Усильте смену на {num(missing)} чел.</> :
              status === 'Баланс' ? <>Смена покрывает нагрузку. Запас ограничен — {hours(balance)}.</> :
              <>Смена покрывает нагрузку. Остаётся {hours(balance)} полезного времени.</>}</p>
            <Metric label="На менеджера" value={hours(perManager)}/>
            <Metric label="Минимум в смене" value={demand.managers}/>
            <Metric label="Требуется" value={hours(demand.requiredHours)}/>
            <Metric label="Доступно" value={hours(availableHours)}/>
          </div>
          {demand.forecast && <Note hint>Прогноз предполагает, что трудозатраты растут пропорционально числу контактов.</Note>}
          <button className="apply" onClick={() => set(demand.managers)}>Установить минимально необходимую смену</button>
        </Panel>
        <Panel title="Постоянный штат">
          <p className="muted">Для обычного дня, независимо от пиков</p>
          <div className="preferences">
            <div>График<Switch label="График" value={schedule} options={{ '5/2': '5/2', '6/1': '6/1' }} onChange={schedule => update({ schedule })}/></div>
            <div>Кадровый резерв<Switch label="Кадровый резерв" value={String(reserve)} options={reserves} onChange={rate => update({ reserve: Number(rate) })}/></div>
          </div>
          <p className="sub">Ежедневный минимум · <b>{num(day.managers)} менеджеров в смене</b></p>
          <Metric label="Человеко-смен в неделю" value={weekly}/>
          <Metric label="Базовый штат" value={base}/>
          <div className="total" aria-live="polite"><Metric label="Штат с резервом" value={target}/></div>
          <Note hint>Резерв на отпуска, болезни и запуски — допущение. Он не гарантирует покрытия пиков. Обычно они длятся {num(observations.peaks.durationDays)} дня, поэтому для них лучше планировать временное усиление.</Note>
        </Panel>
      </div>
      <details>
        <summary>Как рассчитывается нагрузка и штат</summary>
        <p>Обычный августовский день · {num(day.contacts)} тёплых контактов · {hours(day.requiredHours)} полезной работы.
          Один менеджер даёт {hours(employer.productiveHours)} за смену. Отдел работает {num(observations.distribution.operatingDays)} дней в неделю.</p>
        <p>Для прогноза умножаем часы обычного дня на отношение выбранного потока к августовскому.
          Делим требуемые часы на полезные часы одного менеджера и округляем число людей вверх.</p>
        <p>Загрузка — отношение требуемых часов к доступным. Условные пороги баланса — от {pct(planning.balanceMinPercent)} до {pct(planning.balanceMaxPercent)} включительно.
          Ниже — резерв, выше — дефицит.</p>
        <p>Базовый штат — недельная потребность в человеко-сменах, делённая на число смен сотрудника.
          Сначала округляем штат вверх, затем добавляем резерв и снова округляем вверх.</p>
      </details>
    </section>
    <Recommendation settings={settings} plan={plan} name={names[settings.scenario]}/>
  </>
}
