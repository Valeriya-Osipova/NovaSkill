import { useEffect, useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { Heading, Note, Panel, num, pct } from '../components/ui'
import { employer, observations } from '../data'
import { funnel, growth } from '../domain/metrics'
import type { calculatePlan, Parameters } from '../domain/staffing'
import { day, evening, median, staff, target } from './report'

const { distribution, response, flow } = observations
const june = flow['2026-06']
const august = flow['2026-08']

export function Recommendation({ settings, plan, name }: {
  settings: Parameters; plan: ReturnType<typeof calculatePlan>; name: string
}) {
  const [open, toggle] = useState(false)
  useEffect(() => {
    if (open) document.getElementById('decision')?.scrollIntoView?.({ block: 'start' })
  }, [open])
  return <section id="decision" aria-label="Управленческая рекомендация">
    <Heading title="Управленческая рекомендация">
      <button className="primary" aria-expanded={open} aria-controls="advice" onClick={() => toggle(!open)}>
        {open ? <>Скрыть рекомендацию<ChevronUp size={18}/></> : <>Показать рекомендацию<ChevronDown size={18}/></>}
      </button>
    </Heading>
    <div id="advice" hidden={!open}>
      <Note><b>Начать с пилота и переходить поэтапно.</b> На время перехода и пиковых запусков сохранить подрядчика.
        Ориентир при графике 5/2 — {num(day.managers)} человек в обычной смене, {num(staff(employer.alternativeShifts))} в штате и {target} с резервом.</Note>
      <div className="pair">
        <Panel title="План перехода">
          <ol>
            <li>Собрать базовую команду, ввести скользящие выходные и усилить смены в интервале {evening}.</li>
            <li>Провести пилот вместе с подрядчиком. Горячие заявки обрабатывать первыми.</li>
            <li>Сравнить результаты команд и решить, стоит ли дальше сокращать аутсорсинг.</li>
          </ol>
        </Panel>
        <Panel title="По вашим параметрам">
          <div aria-live="polite">
            <p><b>{name} · {plan.capacity.status}</b></p>
            <p>В смене — {num(settings.managers)}. {plan.missing ?
              <>Нужно добавить ещё {num(plan.missing)} чел. до расчётного минимума.</> :
              'Расчётная потребность покрыта.'}</p>
            {plan.demand.forecast && <p>Для этого прогноза планируйте временное усиление вместо постоянного найма под пик.</p>}
            <p>График {settings.schedule}, резерв {pct(settings.reserve * 100)}. Постоянный штат — <b>{num(plan.target)} чел.</b></p>
          </div>
        </Panel>
      </div>
      <div className="panel rationale">
        <h3>Почему стоит провести пилот</h3>
        <p>С июня по август тёплые контакты выросли на {pct(growth(august.warm, june.warm), 1)}, горячие заявки — на {pct(growth(august.hot, june.hot))}.
          На {evening} приходится {pct(distribution.eveningPercent)} контактов. Медиана первого касания — {median}.
          За {num(response.minutes)} минут ответ получают лишь {pct(response.withinMinutesPercent)} обращений.
          Полная оплата у горячих заявок — {pct(funnel('hot').at(-1)!.totalPercent)}, у тёплых контактов — {pct(funnel('warm').at(-1)!.totalPercent)}.</p>
        <h3>Что измерять в пилоте</h3>
        <p>Медиану первого касания, доли ответов за {num(response.minutes)} минут и за {num(response.workingHours)} рабочих часа,
          конверсию в полную оплату отдельно по обоим сегментам. Начать измерять полезную загрузку,
          стоимость обработки обращения и стоимость привлечения оплаты.</p>
        <h3>Ограничения оценки</h3>
        <p>Нет данных о стоимости аутсорсинга и содержания своего отдела, выручке, маржинальности и фактических трудозатратах в пиковые дни.
          Влияние формата отдела на скорость ответа не доказано. Рост конверсии остаётся гипотезой.
          Финансовая целесообразность полного перехода не доказана.</p>
      </div>
    </div>
  </section>
}
