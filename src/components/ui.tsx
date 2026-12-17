import type { ReactNode } from 'react'
import { Info, Lightbulb, TrendingUp, type LucideIcon } from 'lucide-react'

const formatters = [0, 1, 2].map(maximumFractionDigits => new Intl.NumberFormat('ru-RU', { maximumFractionDigits }))
export const num = (value: number, precision: 1 | 2 = 2) => formatters[precision]!.format(value)
export const pct = (value: number, precision: 1 | 2 = 2) => num(value, precision) + '%'

export function Switch<T extends string>({ label, options, value, onChange }: {
  label: string; options: Record<T, ReactNode>; value: T; onChange: (next: T) => void
}) {
  return <div className="switch" role="group" aria-label={label}>
    {(Object.keys(options) as T[]).map(key =>
      <button key={key} aria-pressed={key === value} onClick={() => onChange(key)}>{options[key]}</button>)}
  </div>
}

export function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="heading"><h2>{title}</h2>{children}</div>
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <article className="panel"><h3>{title}</h3>{children}</article>
}

export function Note({ children, hint = false }: { children: ReactNode; hint?: boolean }) {
  const Icon = hint ? Info : Lightbulb
  return <p className={hint ? 'hint' : 'note'}><Icon size={hint ? 16 : 19} /> <span>{children}</span></p>
}

export function Rise({ value, whole = false }: { value: number; whole?: boolean }) {
  return <span className="rise"><TrendingUp size={15} />+{pct(value, whole ? 1 : 2)}</span>
}

export function Kpi({ icon: Icon, tone, name, value, daily, children }: {
  icon: LucideIcon; tone: string; name: string; value: string; daily?: boolean; children: ReactNode
}) {
  return <article className={'panel kpi ' + tone}>
    <h3><span><Icon size={19} /></span>{name}</h3>
    <strong key={value} className="appear">{value}{daily && <small> в день</small>}</strong>
    <div className="detail">{children}</div>
  </article>
}

export function Bar({ percent, color }: { percent: number; color?: string }) {
  return <div className="track" aria-hidden><div style={{ width: percent + '%', background: color }} /></div>
}
