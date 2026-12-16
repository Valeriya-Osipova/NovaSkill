import { useState } from 'react'
import { Bar, Heading, Note, Panel, Switch, num, pct } from '../components/ui'
import { observations } from '../data'
import { funnel, paymentRatio } from '../domain/metrics'
import type { Segment } from '../domain/types'
import { segments } from './report'

const labels = ['Входящий поток', 'Начали диалог', 'Оформили заказ или внесли деньги',
  'Полностью оплатили за ' + num(observations.paymentWindowDays) + ' дней']
const final = (key: Segment) => pct(funnel(key).at(-1)!.totalPercent)

export function Funnel() {
  const [segment, select] = useState<Segment>('warm')
  const rows = funnel(segment)
  return <section id="funnel">
    <Heading title="Воронка продаж"><Switch label="Тип обращения" options={segments} value={segment} onChange={select}/></Heading>
    <div className="pair funnel" aria-live="polite">
      <Panel title={'Из ' + num(rows[0]!.count) + (segment === 'warm' ? ' тёплых контактов' : ' горячих заявок')}>
        {rows.map((row, i) => <div className="stage" key={labels[i]}>
          <div className="row">{labels[i]}<b>{num(row.count)}</b></div>
          <Bar percent={row.totalPercent} color={segment === 'hot' ? '#e87636' : undefined}/>
          <div className="muted">{pct(row.totalPercent)} от входа {row.stepPercent !== null && <span> · {pct(row.stepPercent)} от предыдущего этапа</span>}</div>
        </div>)}
      </Panel>
      <Panel title="Конверсия в полную оплату">
        <strong className="appear final" key={segment}>{final(segment)}</strong>
        <p>{segment === 'warm' ? 'У тёплых контактов больше всего потерь между диалогом и заказом.' :
          'Более двух третей горячих заявок с заказом или взносом доходят до полной оплаты.'}</p>
        {(['warm', 'hot'] as const).map(key => <div className="row compare" key={key}>{segments[key]}<b>{final(key)}</b></div>)}
        <Note hint>У горячих заявок конверсия примерно в {num(paymentRatio(), 1)} раза выше. Их стоит обрабатывать в первую очередь.</Note>
      </Panel>
    </div>
  </section>
}
