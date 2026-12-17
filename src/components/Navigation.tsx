import { useEffect, useState } from 'react'
import { ChartSpline, Database, Funnel, LayoutDashboard, Lightbulb, Menu, Users, UsersRound, X } from 'lucide-react'

const sections = [
  ['overview', 'Обзор', LayoutDashboard],
  ['traffic', 'Динамика потока', ChartSpline],
  ['team', 'Текущий отдел', Users],
  ['funnel', 'Воронка продаж', Funnel],
  ['staff', 'Планирование штата', UsersRound],
  ['decision', 'Рекомендация', Lightbulb],
] as const

export function Navigation() {
  const [active, setActive] = useState('overview')
  const [open, setOpen] = useState(false)
  useEffect(() => {
    function sync() {
      const current = sections.filter(([id]) => document.getElementById(id)!.getBoundingClientRect().top <= 110)
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const linked = document.getElementById(location.hash.slice(1))
      setActive(bottom && linked && linked.getBoundingClientRect().top >= 80 ? linked.id :
        bottom ? 'decision' : current.at(-1)?.[0] ?? 'overview')
    }
    // При прямом открытии ссылки секций ещё нет в исходном HTML.
    const anchor = sections.find(([id]) => '#' + id === location.hash)
    if (anchor) document.getElementById(anchor[0])?.scrollIntoView?.()
    sync()
    window.addEventListener('scroll', sync)
    window.addEventListener('resize', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])
  return <aside onKeyDown={event => {
    if (event.key === 'Escape') {
      setOpen(false)
      document.getElementById('menu')?.focus()
    }
  }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
    <div className="brand">
      <svg width="37" height="37" viewBox="0 0 40 40" aria-hidden>
        <rect width="40" height="40" rx="11" fill="#635BDB"/>
        <path d="M9 29V11h5l12 13V11h5v18h-5L14 16v13Z" fill="white"/>
      </svg>
      <h1>NovaSkill <span>Sales Intelligence</span></h1>
      <button id="menu" aria-label="Разделы отчёта" aria-expanded={open} aria-controls="sections"
        onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    </div>
    <nav id="sections" className={open ? 'open' : ''} aria-label="Разделы отчёта">
      {sections.map(([id, title, Icon]) => <a key={id} href={'#' + id}
        aria-current={active === id ? 'location' : undefined}
        onClick={() => { setOpen(false); setActive(id) }}><Icon size={19}/>{title}</a>)}
    </nav>
    <footer><Database size={17}/>Источники данных<p>CRM, телефония и платформа курса</p></footer>
  </aside>
}
