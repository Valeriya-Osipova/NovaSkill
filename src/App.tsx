import { ChartNoAxesCombined } from 'lucide-react'
import { scenario } from './domain/staffing'

export function App() {
  const day = scenario('ordinary')
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12 text-slate-950">
      <div className="mx-auto max-w-3xl">
        <h1 className="flex items-center gap-3 font-semibold">
          <ChartNoAxesCombined aria-hidden className="shrink-0 text-indigo-600" />
          NovaSkill Sales Intelligence
        </h1>
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-slate-600">Обычный день в августе</h2>
          <p className="my-3 text-3xl font-bold">{day.managers} менеджеров в смене</p>
          <p className="text-slate-600">{day.contacts} тёплых контактов · {day.requiredHours} ч полезной работы</p>
        </section>
      </div>
    </main>
  )
}
