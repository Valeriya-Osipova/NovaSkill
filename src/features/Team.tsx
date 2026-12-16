import { Bar, Heading, Note, Panel, num, pct } from '../components/ui'
import { observations } from '../data'
import { shiftAverages } from '../domain/metrics'
import { evening, median } from './report'

const { team, response, distribution } = observations
const metrics = [
  ['Менеджеров в штате', team.staff],
  ['В среднем в смене', team.averageShift],
  ['Попыток звонка', team.calls],
  ['Сообщений', team.messages],
  ['Телефон, включая гудки', num(team.phoneMinutes) + ' мин'],
  ['Активность', num(team.activityHours) + ' ч'],
] as const
const indicators = [
  ['Ответ за ' + num(response.minutes) + ' мин', response.withinMinutesPercent, '#dc2626'],
  ['Ответ за ' + num(response.workingHours) + ' рабочих часа', response.withinWorkingHoursPercent, '#D97706'],
  ['Сначала только автоматика', response.automationFirstPercent, '#635BDB'],
] as const

export function Team() {
  const share = distribution.eveningPercent
  return <section id="team">
    <Heading title="Эффективность текущего отдела"/>
    <div className="trio">
      <Panel title="Команда подрядчика">
        {metrics.map(([label, value], i) => <div key={label}>
          {i === 2 && <p className="sub">На менеджера в день</p>}
          <div className="row">{label}<b>{typeof value === 'number' ? num(value) : value}</b></div>
        </div>)}
        <Note hint>Зафиксированная активность смены — около {num(shiftAverages().activityHours)} ч в день. Полезные часы считаются отдельно.</Note>
      </Panel>
      <Panel title="Распределение потока">
        <div className="distribution" style={{ background: 'conic-gradient(#635BDB ' + share + '%, #dcdafa 0)' }}>
          <div><b>{pct(share)}</b>вечером</div>
        </div>
        <div className="row"><span><i/>{evening}</span><b>{pct(share)}</b></div>
        <div className="row"><span><i className="light"/>Остальное время</span><b>{pct(100 - share)}</b></div>
        <p className="sub">Отдел работает {num(distribution.operatingDays)} дней в неделю</p>
      </Panel>
      <Panel title="Скорость обработки">
        <div className="row">Медиана первого касания<b>{median}</b></div>
        {indicators.map(([label, value, color]) => <div key={label} className="indicator">
          <div className="row">{label}<b>{pct(value)}</b></div><Bar percent={value} color={color}/>
        </div>)}
        <Note hint>После автоматического ответа менеджер может подключиться позже. Доли могут пересекаться.</Note>
      </Panel>
    </div>
    <Note>С учётом времени первого касания и доли вечерних обращений стоит пересмотреть график смен и порядок первого ответа.</Note>
  </section>
}
