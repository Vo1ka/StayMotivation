import { useState } from 'react'
import { date, today, week, units, areas, type State, type Entry } from './model'
import { color } from './colors'
import { Icon } from './Visuals'

const names = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
function groupByDay(entries: Entry[]) {
  const days = new Map<number, Entry[]>()
  for (const entry of entries) {
    if (!days.has(entry.d)) days.set(entry.d, [])
    days.get(entry.d)!.push(entry)
  }
  return days
}
function info(days: Map<number, Entry[]>, day: number) {
  const count = days.get(day)?.length ?? 0
  return {
    title: date(day) + ' · ' + (day > today() ? 'Впереди' : 'Записей за день — ' + count),
    'data-heat': day > today() ? 'future' : Math.min(count, 4),
    'aria-current': day === today() ? ('date' as const) : undefined,
  }
}
export function WeekStrip({ logs, select }: { logs: Entry[]; select: (day: number) => void }) {
  const days = groupByDay(logs)
  return (
    <div className="week-strip" role="group" aria-label="Календарь активности">
      {names.map((name, i) => {
        const d = week() + i,
          attrs = info(days, d)
        return (
          <button
            key={i}
            {...attrs}
            aria-label={'Календарь · ' + attrs.title}
            onClick={() => select(d)}
            disabled={d > today()}
          >
            {name}
            <span className="heat" />
          </button>
        )
      })}
    </div>
  )
}

export function Activity({ state, initial }: { state: State; initial: number }) {
  const [day, setDay] = useState(initial)
  const days = groupByDay(state.logs)
  const end = week() + 6,
    start = end - 83
  const active = Array.from(days.keys()).filter((d) => d >= start && d <= end).length
  const entries = days.get(day) ?? []
  return (
    <>
      <p>
        Активных дней за 12 недель — <b>{active}</b>. Чем ярче квадрат, тем больше записей.
      </p>
      <div className="heat-map" role="group" aria-label="Активность за 12 недель">
        {names.map((name) => (
          <span key={name}>{name}</span>
        ))}
        {Array.from({ length: 84 }, (_, i) => {
          const d = start + i,
            attrs = info(days, d)
          return (
            <button
              key={d}
              {...attrs}
              aria-label={attrs.title}
              aria-pressed={day === d}
              disabled={d > today()}
              onClick={() => setDay(d)}
              tabIndex={day === d ? 0 : -1}
              onKeyDown={(e) => {
                const step = (
                  { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 } as Record<string, number>
                )[e.key]
                if (!step) return
                e.preventDefault()
                const next = Math.min(today(), Math.max(start, d + step))
                setDay(next)
                e.currentTarget.parentElement?.querySelectorAll('button')[next - start]?.focus()
              }}
            >
              <span className="heat" />
            </button>
          )
        })}
      </div>
      <div className="heat-scale">
        Меньше{' '}
        {[0, 1, 2, 3, 4].map((level) => (
          <span key={level} data-heat={level} className="heat" />
        ))}{' '}
        Больше
      </div>
      <div aria-live="polite">
        <h3>
          {date(day)}
          {day === today() ? ' · Сегодня' : ''}
        </h3>
        <DayEntries state={state} entries={entries} />
      </div>
    </>
  )
}
export function DayEntries({ state, entries }: { state: State; entries: Entry[] }) {
  return entries.length ? (
    entries.map((entry) => {
      const goal = state.goals.find((g) => g.id === entry.g)
      if (!goal) return null
      return (
        <div key={entry.id} className="entry row" style={color(goal.area)}>
          <Icon name={areas[goal.area][2]} />
          <div>
            {goal.name}
            {entry.note && <small>{entry.note}</small>}
          </div>
          <b>
            +{entry.v} {units[goal.unit]}
          </b>
        </div>
      )
    })
  ) : (
    <p>В этот день записей нет.</p>
  )
}
