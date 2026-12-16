import { Heading, Note, num, pct } from '../components/ui'
import { employer, planning } from '../data'
import { day, evening, staff, target } from './report'

export function Planning() {
  return <>
    <section id="staff">
      <Heading title="Планирование собственного штата"/>
      <div className="panel staffing">
        <div><h3>{num(day.managers)} менеджеров в смене</h3>
          <p>Обычный день в августе</p>
          <p>{num(day.contacts)} тёплых контактов · {num(day.requiredHours)} ч полезной работы</p>
          <p>На менеджера — {num(employer.productiveHours)} полезных часов</p>
        </div>
        <div>
          <div className="row">Базовый штат 5/2<b>{num(staff(employer.alternativeShifts))}</b></div>
          <div className="row">Базовый штат 6/1<b>{num(staff(employer.weeklyShifts))}</b></div>
          <div className="row">5/2 с резервом {planning.reserveRates.map(rate => pct(rate * 100)).join('–')}<b>{target}</b></div>
        </div>
      </div>
      <Note hint>Резерв — плановое допущение для отпусков, болезней и пиков. Он не гарантирует покрытие максимальной нагрузки.</Note>
    </section>
    <section id="decision">
      <Heading title="Управленческая рекомендация"/>
      <Note><b>Переходить поэтапно.</b> Ввести скользящие выходные и усилить смены с {evening.replace('–', ' до ')}.
        На переходный период и дни запусков оставить подрядчика. Горячие заявки обрабатывать первыми.
        Проверять скорость первого касания и конверсию в оплату. Рост конверсии остаётся гипотезой, а для оценки выгоды нужны данные о затратах и выручке.</Note>
    </section>
  </>
}
