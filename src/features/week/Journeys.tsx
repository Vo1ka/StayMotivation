import type { CSSProperties } from 'react'
import { areas, rewards, howMany, type Overview, type JourneyProgress } from './model'
import { fullDate } from './analytics.ts'
import { color } from './colors'
import { Arrow, Icon, Plus } from './Visuals'
import type { Open } from './Panels'
import type { Save } from './Forms'
import './journeys.css'

export function JourneyShortcut({ model, show }: { model: Overview; show: () => void }) {
  const current = model.journeys.find((j) => !j.complete)
  if (!current) return null
  const { path, dates, percent } = current
  return (
    <button
      className="journey-shortcut"
      onClick={show}
      style={color(model.goal(path.goalId)?.area ?? path.area)}
    >
      <Icon name="peak" n={28} />
      <span>
        <small>Большая цель · {path.name}</small>
        {path.stages[dates.length].name}
      </span>
      <strong>{percent}%</strong>
      <Arrow />
    </button>
  )
}

function RouteMap({ item }: { item: JourneyProgress }) {
  const { path, dates, percent } = item
  const count = path.stages.length
  const points = Array.from({ length: count + 1 }, (_, i) => ({
    x: 7 + (86 * i) / count,
    y: 78 - (55 * i) / count + (i === 0 || i === count ? 0 : i % 2 ? -8 : 7),
  }))
  return (
    <div className="route-map" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {points.slice(1).map(({ x, y }, i) => {
          const from = points[i]
          const d = 'M' + from.x + ' ' + from.y + ' L' + x + ' ' + y
          return (
            <g key={i}>
              <path d={d} stroke="#09101c" strokeWidth="6" vectorEffect="non-scaling-stroke" />
              <path
                d={d}
                stroke={i < dates.length ? 'var(--c)' : '#a0b7d0'}
                strokeDasharray={i < dates.length ? undefined : '5 4'}
                strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          )
        })}
      </svg>
      {points.map(({ x, y }, i) => (
        <span
          key={i}
          style={{ left: x + '%', top: y + '%' }}
          data-status={i <= dates.length ? 'done' : i === dates.length + 1 ? 'next' : 'locked'}
        >
          {i === 0 ? (
            <Icon name="spark" n={16} />
          ) : i === count ? (
            <Icon name="cup" n={18} />
          ) : i <= dates.length ? (
            <Icon name="check" n={17} />
          ) : (
            <b>{i}</b>
          )}
        </span>
      ))}
      <strong>{percent}%</strong>
    </div>
  )
}

type BoardProps = { model: Overview; open: Open; save: Save; busy: boolean; now: number }
function JourneyCard({ item, model, open, save, busy, now }: BoardProps & { item: JourneyProgress }) {
  const { path, dates, amount, complete, target } = item
  const goal = model.goal(path.goalId)
  const area = goal?.area ?? path.area
  const count = dates.length
  const completedOn = dates[count - 1]
  const remaining = path.due - now
  const status = complete
    ? completedOn <= path.due
      ? 'Выполнено в срок'
      : 'Выполнено после срока'
    : remaining === 0
      ? 'Срок сегодня'
      : remaining < 0
        ? 'Срок прошёл ' + fullDate(path.due)
        : 'До ' + fullDate(path.due)
  const next = path.stages[count]
  const step = (done: boolean) => save({ type: 'milestone', id: path.id, version: path.version, done })
  return (
    <section className="card journey-card" style={{ ...color(area), '--trim': 'var(--c)' } as CSSProperties}>
      <div className="row">
        <h2>{path.name}</h2>
        <button className="txt edit-path" onClick={() => open({ kind: 'journey', path })}>
          Изменить
        </button>
      </div>
      <div className="journey-meta">
        <span>
          <Icon name={areas[area][2]} n={16} />
          {areas[area][0]}
        </span>
        <span data-state={complete ? 'done' : remaining < 0 ? 'late' : 'active'}>
          <Icon name="calendar" n={16} />
          {status}
        </span>
        <span>
          {count} / {path.stages.length} этапов
        </span>
        <span className="earned-stage">+{count * rewards.stage} XP</span>
      </div>
      <div className="journey-body">
        <div>
          <RouteMap item={item} />
          {goal && target !== null && (
            <div className="journey-link">
              <button className="txt" onClick={() => open({ kind: 'detail', goal })}>
                {goal.name} <Arrow />
              </button>
              <span>
                {amount} / {howMany(target, goal.unit)}
              </span>
            </div>
          )}
          <div className="journey-action">
            <small>{complete ? 'Финиш · ' + fullDate(completedOn) : 'Следующий этап · ' + (count + 1)}</small>
            <strong>{complete ? 'Цель достигнута!' : next.name}</strong>
            {!complete && goal && <span>Осталось {howMany((next.threshold ?? 0) - amount, goal.unit)}</span>}
            {!complete && (
              <button
                className="btn primary"
                disabled={busy}
                onClick={() => (goal ? open({ kind: 'log', goal }) : step(true))}
              >
                <Icon name={goal ? 'plus' : 'check'} />
                {goal ? 'Записать шаг' : 'Завершить этап'}
              </button>
            )}
          </div>
        </div>
        <ol className="stage-list">
          {path.stages.map((s, i) => (
            <li key={i} data-status={i < count ? 'done' : i === count ? 'next' : 'locked'}>
              <span>{i < count ? <Icon name="check" n={18} /> : i + 1}</span>
              <div>
                <strong>{s.name}</strong>
                <small>
                  {goal && s.threshold !== null ? howMany(s.threshold, goal.unit) + ' · ' : ''}
                  {i < count ? fullDate(dates[i]) : i === count ? 'В процессе' : 'Впереди'}
                </small>
                {s.reward && (
                  <div className="stage-reward">
                    <Icon name="cup" n={15} />
                    {s.reward}
                  </div>
                )}
              </div>
              <b>+{rewards.stage} XP</b>
            </li>
          ))}
        </ol>
      </div>
      <div className="row path-foot">
        <small>
          Старт · {fullDate(path.start)}
          {complete ? ' · Срок ' + fullDate(path.due) : ''}
        </small>
        {!goal && count > 0 && (
          <button className="txt undo-stage" disabled={busy} onClick={() => step(false)}>
            Отменить последний этап
          </button>
        )}
        <button className="txt delete-path" onClick={() => open({ kind: 'deleteJourney', path })}>
          Удалить
        </button>
      </div>
    </section>
  )
}

export function JourneyBoard(props: BoardProps) {
  const { model, open } = props
  const paths = [...model.journeys].sort(
    (a, b) => Number(a.complete) - Number(b.complete) || a.path.due - b.path.due,
  )
  return paths.length ? (
    <div className="journey-board">
      {paths.map((item) => (
        <JourneyCard key={item.path.id} item={item} {...props} />
      ))}
    </div>
  ) : (
    <section className="card journey-empty">
      <h2>От первого шага до большой цели</h2>
      <p>
        Разбей цель на этапы и выбери дату финиша. Отмечай этапы сам или свяжи их с записями по цели недели.
      </p>
      <button className="btn primary" onClick={() => open({ kind: 'journey' })}>
        <Plus />
        Создать большую цель
      </button>
    </section>
  )
}
