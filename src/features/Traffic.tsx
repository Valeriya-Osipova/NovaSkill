import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Bar, Heading, Note, Panel, Rise, num } from '../components/ui'
import { observations, periods } from '../data'
import { growth, history } from '../domain/metrics'
import { scenario } from '../domain/staffing'
import type { Period } from '../domain/types'
import { months, segments } from './report'

const series = periods.map(period => ({ month: months[period], ...observations.flow[period] }))
const colors = { warm: '#635BDB', hot: '#E87636' }
const levels = [
  ['Обычный день в августе', scenario('ordinary')],
  ['День живого запуска', scenario('launch')],
  ['Максимальный пик', scenario('maximum')],
] as const
const { flow, peaks } = observations

export function Traffic({ period }: { period: Period }) {
  return <section id="traffic">
    <Heading title="Динамика входящего потока"/>
    <div className="pair">
      <Panel title="Средний поток в день">
        <div className="legend">
          {(['warm', 'hot'] as const).map(key => <span key={key}>
            <i style={{ background: colors[key] }}/>{segments[key]}
            <Rise whole value={growth(flow['2026-08'][key], flow['2026-06'][key])}/>
          </span>)}
        </div>
        <p className="muted">Рост за весь период · август к июню</p>
        <div className="plot" role="group" aria-label={'Выбран месяц — ' + months[period]}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ left: 0, right: 30, top: 20, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#dee4ef"/>
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={9}
                padding={{ left: 22 }} tick={{ fill: '#52617a', fontSize: 12 }}/>
              <YAxis width={32} tickLine={false} axisLine={false} tick={{ fill: '#52617a', fontSize: 12 }}/>
              <ReferenceLine x={months[period]} stroke="#aca6f6" strokeWidth={2} strokeDasharray="4 4"/>
              <Tooltip isAnimationActive={false} itemStyle={{ color: '#354059' }} formatter={value => num(Number(value))} />
              {(['warm', 'hot'] as const).map(key =>
                <Area key={key} type="linear" dataKey={key} name={segments[key]} stroke={colors[key]}
                  strokeWidth={3} fill={colors[key]} fillOpacity={0.06} isAnimationActive={false}
                  dot={({ cx, cy, index }) => <circle key={index} cx={cx} cy={cy}
                    r={periods[index] === period ? 7 : 4.5} stroke="white" strokeWidth={2} fill={colors[key]} />}
                  label={{ position: 'top', offset: 10, fontSize: 12, fontWeight: 650, fill: '#354059' }}/>)}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <Panel title="Нагрузка в дни запуска">
        <p className="muted">Новые контакты в день</p>
        <div className="levels">
          {levels.map(([label, level], index) => <div key={label}>
            <div className="row">{label}<b>{num(level.contacts)}</b></div>
            <Bar percent={level.contacts / peaks.maximum * 100} color={['#aaa5f5', '#8179ea', '#635BDB'][index]}/>
          </div>)}
        </div>
        <Note hint>Пик обычно длится {num(peaks.durationDays)} дня. Максимум горячих заявок — {num(peaks.hotMaximum)} в день.</Note>
      </Panel>
    </div>
    <Note>В августе на одну горячую заявку приходилось около {num(history('2026-08').warmPerHot, 1)} тёплого контакта. Поток растёт, а пики короткие — смены стоит усиливать на дни запусков.</Note>
  </section>
}
