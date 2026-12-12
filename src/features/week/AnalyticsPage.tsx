import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { analyze, firstDay, fullDate, monthName, monthOf, type AnalyticsData } from './analytics.ts'
import { areas, monday, rewards, sum, type State } from './model'
import { color } from './colors'
import { Icon, Arrow } from './Visuals'
import { DayEntries } from './Activity'
import './analytics.css'

const monthLabels = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек']
const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const steps: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }
type View = { data: AnalyticsData; month: number; choose: (month: number) => void }
function Calendar({
  state,
  data,
  month,
  choose,
  selected,
  select,
  now,
}: View & {
  state: State
  selected: number
  select: (at: number) => void
  now: number
}) {
  const year = Math.floor(month / 12)
  const start = firstDay(year * 12),
    end = firstDay(year * 12 + 12) - 1,
    origin = monday(start)
  const weeks = 1 + (monday(end) - origin) / 7
  const days = Array.from({ length: end - start + 1 }, (_, i) => start + i)
  const counts = days.map((at) => data.daily.get(at)?.logs.length ?? 0)
  const entries = data.daily.get(selected)?.logs ?? []
  const scroller = useRef<HTMLDivElement>(null)
  const [detail, setDetail] = useState(false)
  useEffect(() => {
    const rail = scroller.current
    const cell = rail?.querySelector<HTMLElement>('[aria-pressed=true]')
    if (!rail || !cell) return
    const offset = cell.offsetLeft - rail.scrollLeft
    if (offset < 40 || offset + cell.offsetWidth > rail.clientWidth - 10)
      rail.scrollLeft = cell.offsetLeft - rail.clientWidth / 2
  }, [selected])

  return (
    <section className="card year-card">
      <div className="row">
        <h2>Активность за год</h2>
        <div className="period-control">
          <button
            aria-label="Предыдущий год"
            disabled={year <= Math.floor(data.first / 12)}
            onClick={() => choose(month - 12)}
          >
            <Arrow />
          </button>
          <strong>{year}</strong>
          <button
            aria-label="Следующий год"
            disabled={year >= Math.floor(data.current / 12)}
            onClick={() => choose(Math.min(month + 12, data.current))}
          >
            <Arrow />
          </button>
        </div>
      </div>
      <div className="year-totals">
        <span>
          Активных дней <b>{counts.filter(Boolean).length}</b>
        </span>
        <span>
          Записей <b>{sum(counts)}</b>
        </span>
        {selected !== now && (
          <button className="txt" onClick={() => select(now)}>
            К сегодняшнему дню
          </button>
        )}
      </div>
      <div className="year-scroll" ref={scroller}>
        <div
          className="year-matrix"
          role="group"
          aria-label={'Активность по дням за ' + year + ' год'}
          style={{ '--weeks': weeks } as CSSProperties}
        >
          {monthLabels.map((label, i) => {
            const at = year * 12 + i
            return (
              <button
                key={label}
                className="year-month"
                style={{ gridColumn: (monday(firstDay(at)) - origin) / 7 + 2 + ' / span 3' }}
                disabled={at > data.current}
                aria-current={month === at ? 'true' : undefined}
                onClick={() => choose(at)}
              >
                {label}
              </button>
            )
          })}
          {dayNames.map((name, i) => (
            <span className="year-weekday" key={name} style={{ gridRow: i + 2 }}>
              {i % 2 === 0 ? name : ''}
            </span>
          ))}
          {days.map((at, i) => {
            const count = counts[i],
              future = at > now
            const label = fullDate(at) + (future ? ' · Впереди' : ' · Записей за день — ' + count)
            return (
              <button
                key={at}
                className="year-day"
                style={{ gridColumn: 2 + Math.floor((at - origin) / 7), gridRow: 2 + ((at - origin) % 7) }}
                data-heat={future ? 'future' : Math.min(count, 4)}
                aria-pressed={selected === at}
                aria-label={label}
                title={label}
                tabIndex={selected === at ? 0 : -1}
                aria-current={at === now ? 'date' : undefined}
                disabled={future}
                onClick={() => {
                  select(at)
                  setDetail(true)
                }}
                onKeyDown={(e) => {
                  if (!steps[e.key]) return
                  e.preventDefault()
                  const next = Math.max(start, Math.min(end, now, at + steps[e.key]))
                  select(next)
                  scroller.current?.querySelectorAll<HTMLButtonElement>('.year-day')[next - start]?.focus()
                }}
              >
                <span className="heat" />
              </button>
            )
          })}
        </div>
      </div>
      <div className="row year-foot">
        <button className="txt" aria-expanded={detail} onClick={() => setDetail(!detail)}>
          <Icon name="calendar" n={16} />
          {fullDate(selected)} · Записей {entries.length}
          <Arrow />
        </button>
        <div className="heat-scale" aria-label="Число записей за день">
          0{' '}
          {[0, 1, 2, 3, 4].map((n) => (
            <span className="heat" key={n} data-heat={n} />
          ))}{' '}
          4+
        </div>
      </div>
      {detail && (
        <div className="year-entries" aria-live="polite">
          <DayEntries state={state} entries={entries} />
        </div>
      )}
    </section>
  )
}

function Delta({ value }: { value: number }) {
  return (
    <span className="month-delta" data-up={value > 0}>
      {value > 0 ? '+' : ''}
      {value === 0 ? '—' : value}
    </span>
  )
}
const period = (start: number, end: number) =>
  (end === start ? '1' : '1–' + (end - start + 1)) +
  ' ' +
  monthLabels[monthOf(start) % 12].toLowerCase() +
  '. ' +
  Math.floor(monthOf(start) / 12)

function Trends({ data, month, choose }: View) {
  const [metric, setMetric] = useState<'xp' | 'entries'>('xp')
  const { selected, previous, end, previousEnd } = data.compare(month)
  const start = month - (month % 12)
  const bars = monthLabels.map((_, i) => data.summary(start + i)[metric])
  const highest = Math.max(1, ...bars.map(sum))
  const maxArea = Math.max(1, ...selected[metric], ...previous[metric])
  const unit = metric === 'xp' ? 'XP' : 'записей'
  const metrics = [
    ['Активные дни', selected.active, previous.active],
    ['Записи', selected.total, previous.total],
    ['Планы', selected.plans, previous.plans],
  ] as const
  return (
    <section className="card trends">
      <div className="row">
        <h2>Динамика по сферам</h2>
        <div className="tabs" role="group" aria-label="Показатель динамики">
          {(['xp', 'entries'] as const).map((key) => (
            <button
              key={key}
              aria-pressed={metric === key}
              className={metric === key ? 'on' : ''}
              onClick={() => setMetric(key)}
            >
              {key === 'xp' ? 'XP сфер' : 'Записи'}
            </button>
          ))}
        </div>
      </div>
      <div className="trend-layout">
        <div>
          <div className="period-control">
            <button
              aria-label="Предыдущий месяц"
              disabled={month <= data.first - (data.first % 12)}
              onClick={() => choose(month - 1)}
            >
              <Arrow />
            </button>
            <strong aria-live="polite">
              {monthName(month)} {Math.floor(month / 12)}
            </strong>
            <button
              aria-label="Следующий месяц"
              disabled={month >= data.current}
              onClick={() => choose(month + 1)}
            >
              <Arrow />
            </button>
          </div>
          <div className="month-bars" role="group" aria-label="Выбери месяц для сравнения">
            {bars.map((values, i) => {
              const total = sum(values),
                at = start + i
              const label = monthName(at) + ' · ' + (at > data.current ? 'Впереди' : total + ' ' + unit)
              return (
                <button
                  key={i}
                  title={label}
                  aria-label={label}
                  disabled={at > data.current}
                  aria-pressed={month === at}
                  onClick={() => choose(at)}
                >
                  <b>{at > data.current ? '' : total}</b>
                  <span className="month-track">
                    {values.map(
                      (v, j) =>
                        v > 0 && <span key={j} style={{ ...color(j), height: (100 * v) / highest + '%' }} />,
                    )}
                  </span>
                  <span>{monthLabels[i]}</span>
                </button>
              )
            })}
          </div>
          <p className="trend-note">
            {metric === 'xp'
              ? 'В каждой сфере за активный день начисляется ' +
                rewards.day +
                ' XP, за выполненный недельный план ещё ' +
                rewards.plan +
                ' XP.'
              : 'Каждая запись учитывается один раз, независимо от единицы измерения цели.'}
          </p>
        </div>
        <div>
          <div className="month-periods">
            <span>{period(firstDay(month), end)}</span>
            <span>{period(firstDay(month - 1), previousEnd)}</span>
          </div>
          <div className="monthly-totals">
            {metrics.map(([name, value, old]) => (
              <div key={name}>
                <small>{name}</small>
                <strong>{value}</strong> <Delta value={value - old} />
                <small>Было {old}</small>
              </div>
            ))}
          </div>
          <div className="area-heading">
            <span>{metric === 'xp' ? 'XP сфер' : 'Записи'}</span>
            <span>{monthLabels[month % 12]}</span>
            <span>{monthLabels[(month - 1) % 12]}</span>
            <span aria-label="Изменение">±</span>
          </div>
          <div className="area-table">
            {areas.map(([name, , icon], i) => {
              const value = selected[metric][i],
                old = previous[metric][i]
              return (
                <div key={name} style={color(i)}>
                  <span>
                    <Icon name={icon} n={16} />
                    {name}
                  </span>
                  <span className="paired-bars" aria-hidden="true">
                    <i style={{ width: (100 * value) / maxArea + '%' }} />
                    <i style={{ width: (100 * old) / maxArea + '%' }} />
                  </span>
                  <b aria-label={'Сейчас ' + value + ' ' + unit}>{value}</b>
                  <span aria-label={'Ранее ' + old + ' ' + unit}>{old}</span>
                  <Delta value={value - old} />
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <small className="trend-note">
        План засчитывается в день выполнения. Для текущего месяца сравнение идёт по сегодняшнее число, для
        завершённых — за весь месяц.
      </small>
    </section>
  )
}
function Records({ data }: { data: AnalyticsData }) {
  const { streak, peak, mostDays, bestWeek } = data.records
  const records = [
    [
      'flame',
      'Серия дней',
      streak,
      streak && fullDate(streak.at - streak.value + 1) + ' — ' + fullDate(streak.at),
    ],
    ['spark', 'Записей за день', peak, peak && fullDate(peak.at)],
    [
      'calendar',
      'Активных дней за месяц',
      mostDays,
      mostDays && monthName(monthOf(mostDays.at)) + ' ' + Math.floor(monthOf(mostDays.at) / 12),
    ],
    [
      'cup',
      'Планов за неделю',
      bestWeek,
      bestWeek && fullDate(bestWeek.at) + ' — ' + fullDate(bestWeek.at + 6),
    ],
  ] as const
  return (
    <section className="card personal-bests">
      <div className="row">
        <h2>Личные рекорды</h2>
        <small>За всё время</small>
      </div>
      <div className="record-list">
        {records.map(([icon, name, record, date], i) => (
          <div key={icon} style={color([1, 2, 0, 3][i])}>
            <span>
              <Icon name={icon} n={24} />
            </span>
            <strong>{record?.value ?? '—'}</strong>
            <div>{name}</div>
            <small>{date ?? 'Пока нет результата'}</small>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Analytics({ state, now }: { state: State; now: number }) {
  const data = useMemo(() => analyze(state, now), [state, now])
  const [cursor, select] = useState<number | null>(null)
  const selected = Math.min(cursor ?? now, now)
  const month = monthOf(selected)
  const view = { data, month, choose: (m: number) => select(data.selectMonth(m)) }
  return (
    <div className="analytics-page">
      {!data.daily.size && (
        <p className="analytics-empty">
          Добавь первую запись по цели, чтобы увидеть здесь свою активность и рекорды.
        </p>
      )}
      <Calendar {...view} state={state} now={now} selected={selected} select={select} />
      <Trends {...view} />
      <Records data={data} />
    </div>
  )
}
