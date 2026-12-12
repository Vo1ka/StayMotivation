import { useState } from 'react'
import { areas, monday, today, rewards } from './model'
import { planned, habitStats, weekdays, type Habit } from './habitModel.ts'
import { firstDay, fullDate, monthName, monthOf } from './analytics.ts'
import { Dialog, type Save } from './Forms'
import type { Open } from './Panels'
import { color } from './colors'
import { Icon, Arrow, Plus } from './Visuals'
import './habits.css'

type Shared = { now: number; busy: boolean; save: Save }
type ListProps = Shared & { habits: Habit[] }
const presets: [string, number][] = [
  ['Каждый день', 127],
  ['Будни', 31],
  ['Выходные', 96],
  ['Пн · Ср · Пт', 21],
]
const examples: [string, number][] = [
  ['Разминка', 1],
  ['Чтение', 2],
  ['Дневник', 5],
]
function schedule(mask: number) {
  return !mask
    ? 'На паузе'
    : (presets.find(([, value]) => mask === value)?.[0] ??
        weekdays.filter((_, i) => mask & (1 << i)).join(' · '))
}
function toggle(h: Habit, at: number, save: Save) {
  save({ type: 'tick', id: h.id, version: h.version, at, done: !h.checks.includes(at) })
}

export function HabitForm({
  habit,
  save,
  ...props
}: {
  habit?: Habit
  save: Save
  close: () => void
  busy: boolean
  error: string
}) {
  const [name, setName] = useState(habit?.name ?? '')
  const [area, setArea] = useState(habit?.area ?? 1)
  const [mask, setMask] = useState(habit?.schedules.find((s) => s.mask)?.mask ?? 127)
  const paused = habit?.schedules[0].mask === 0
  return (
    <Dialog
      {...props}
      title={paused ? 'Возобновить привычку' : habit ? 'Изменить привычку' : 'Новая привычка'}
      area={area}
      tag={'Расписание · +' + rewards.habit + ' XP'}
    >
      <form
        className="habit-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim() || !mask) return
          const changes = { name: name.trim(), area, mask }
          save(
            habit
              ? { type: 'reviseHabit', id: habit.id, version: habit.version, ...changes }
              : { type: 'habit', ...changes },
          )
        }}
      >
        <label>
          Что хочешь делать регулярно?
          <input
            data-first
            name="habitName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={54}
            placeholder="Например, читать 15 минут"
          />
        </label>
        {!habit && (
          <div className="choices examples">
            {examples.map(([label, i]) => (
              <button
                type="button"
                key={label}
                onClick={() => {
                  setName(label)
                  setArea(i)
                }}
              >
                <Icon name={areas[i][2]} n={15} />
                {label}
              </button>
            ))}
          </div>
        )}
        <label>
          Сфера
          <select value={area} onChange={(e) => setArea(Number(e.target.value))}>
            {areas.map(([label], i) => (
              <option key={i} value={i}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div>
          <div className="row">
            <span className="labeltext">Дни недели</span>
            <small>{weekdays.filter((_, i) => mask & (1 << i)).length} из 7</small>
          </div>
          <div className="habit-days" role="group" aria-label="Дни недели">
            {weekdays.map((label, i) => (
              <button
                type="button"
                key={label}
                aria-pressed={!!(mask & (1 << i))}
                onClick={() => setMask(mask ^ (1 << i))}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="choices habit-presets">
            {presets.map(([label, value]) => (
              <button type="button" key={label} aria-pressed={mask === value} onClick={() => setMask(value)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        {!mask ? (
          <small role="alert">Выбери хотя бы один день.</small>
        ) : (
          <small>
            {habit?.checks.includes(today())
              ? 'Сегодня уже есть отметка. Новое расписание начнётся завтра.'
              : 'Расписание действует с сегодняшнего дня. Дни отдыха не прерывают серию.'}
          </small>
        )}
        <button className="btn primary" type="submit" disabled={!name.trim() || !mask || props.busy}>
          {paused ? 'Возобновить' : habit ? 'Сохранить' : 'Создать привычку'}
        </button>
        {habit && !paused && (
          <button
            type="button"
            className="txt pause-habit"
            disabled={props.busy}
            onClick={() =>
              save({
                type: 'reviseHabit',
                id: habit.id,
                version: habit.version,
                name: habit.name,
                area: habit.area,
                mask: 0,
              })
            }
          >
            Поставить на паузу
          </button>
        )}
      </form>
    </Dialog>
  )
}

function HabitTick({ h, now, save, busy }: { h: Habit } & Shared) {
  const done = h.checks.includes(now)
  return (
    <button
      aria-pressed={done}
      aria-label={'Сегодня · ' + h.name}
      title={done ? 'Снять отметку' : 'Отметить выполнение'}
      className="habit-tick"
      disabled={busy}
      onClick={() => toggle(h, now, save)}
    >
      <Icon name={done ? 'check' : 'plus'} n={18} />
    </button>
  )
}

export function TodayHabits({ habits, show, ...props }: ListProps & { show: () => void }) {
  const list = habits.filter((h) => planned(h, props.now))
  if (!list.length) return null
  const done = list.filter((h) => h.checks.includes(props.now)).length
  return (
    <section className="card today-habits">
      <div className="row">
        <h2>
          Привычки сегодня
          <span className="pill">
            {done} / {list.length}
          </span>
        </h2>
        <button className="txt" onClick={show}>
          Все <Arrow />
        </button>
      </div>
      {list.map((h) => (
        <div className="habit-quick" key={h.id} style={color(h.area)}>
          <Icon name={areas[h.area][2]} />
          <span>{h.name}</span>
          <small title="Текущая серия">
            <Icon name="flame" n={15} />
            {habitStats(h, props.now).current}
          </small>
          <HabitTick h={h} {...props} />
        </div>
      ))}
    </section>
  )
}

function Discipline({ h, open, ...props }: { h: Habit; open: Open } & Shared) {
  const { now, busy, save } = props
  const [monthChoice, setMonth] = useState<number | null>(null)
  const month = monthChoice ?? monthOf(now)
  const start = firstDay(month)
  const checks = new Set(h.checks)
  const stats = habitStats(h, now)
  const days = Array.from({ length: firstDay(month + 1) - start }, (_, i) => start + i)
  const assigned = days.filter((at) => planned(h, at) && at <= now)
  const done = assigned.filter((at) => checks.has(at)).length
  const percent = assigned.length ? Math.round((done / assigned.length) * 100) : null
  return (
    <section className="card discipline" style={color(h.area)}>
      <div className="row">
        <h2>Календарь дисциплины</h2>
        <button className="txt edit-habit" onClick={() => open({ kind: 'habit', habit: h })}>
          {h.schedules[0].mask ? 'Изменить' : 'Возобновить'}
        </button>
      </div>
      <div className="habit-summary">
        <div>
          <Icon name={areas[h.area][2]} n={23} />
          <strong>{h.name}</strong>
        </div>
        <div className="habit-stats">
          <span>
            <small>Серия</small>
            <b>{stats.current}</b>
          </span>
          <span>
            <small>Рекорд</small>
            <b>{stats.best}</b>
          </span>
          <span>
            <small>Отметки</small>
            <b>{stats.total}</b>
          </span>
          <span>
            <small>Опыт</small>
            <b>{stats.total * rewards.habit} XP</b>
          </span>
        </div>
      </div>
      <div className="period-control">
        <button
          aria-label="Предыдущий месяц привычки"
          onClick={() => setMonth(month - 1)}
          disabled={month <= monthOf(h.schedules[h.schedules.length - 1].fromDay)}
        >
          <Arrow />
        </button>
        <strong aria-live="polite">
          {monthName(month)} {Math.floor(month / 12)}
        </strong>
        <button
          aria-label="Следующий месяц привычки"
          onClick={() => setMonth(month + 1 === monthOf(now) ? null : month + 1)}
          disabled={month >= monthOf(now)}
        >
          <Arrow />
        </button>
      </div>
      <div className="discipline-grid" role="group" aria-label={'Календарь · ' + h.name}>
        {weekdays.map((label) => (
          <small key={label}>{label}</small>
        ))}
        {days.map((at) => {
          const scheduled = planned(h, at),
            checked = checks.has(at),
            future = at > now
          const status = !scheduled
            ? 'off'
            : checked
              ? 'done'
              : future
                ? 'future'
                : at === now
                  ? 'today'
                  : 'missed'
          const label =
            fullDate(at) +
            ' · ' +
            {
              off: 'Вне расписания',
              done: 'Выполнено',
              future: 'Запланировано',
              today: 'Сегодня',
              missed: 'Пропущено',
            }[status]
          return (
            <button
              key={at}
              data-day={status}
              aria-current={at === now ? 'date' : undefined}
              aria-label={label}
              title={label}
              style={at === start ? { gridColumn: start - monday(start) + 1 } : undefined}
              disabled={busy || !scheduled || future}
              aria-pressed={scheduled && !future ? checked : undefined}
              onClick={() => toggle(h, at, save)}
            >
              {at - start + 1}
              {checked && <Icon name="check" n={12} />}
            </button>
          )
        })}
      </div>
      <div className="row month-score">
        <span>
          Выполнено за месяц · {done} из {assigned.length}
        </span>
        <b>{percent === null ? '—' : percent + '%'}</b>
      </div>
      <div className="habit-key">
        <span>Выполнено</span>
        <span>Пропущено</span>
        <span>Впереди</span>
      </div>
      <small>
        Нажми на день по расписанию, чтобы добавить или снять отметку. Серия считается по выполнениям подряд.
        Сегодняшний день не прервёт её до полуночи.
      </small>
    </section>
  )
}

export function HabitBoard({ habits, open, ...props }: ListProps & { open: Open }) {
  const { now } = props
  const [id, select] = useState<number | null>(null)
  if (!habits.length)
    return (
      <section className="card habit-empty">
        <h2>Что хочешь повторять каждую неделю?</h2>
        <p>
          Выбери дни для привычки. За каждую отметку в календаре ты получишь {rewards.habit} XP. Дни отдыха
          сохраняют серию.
        </p>
        <button className="btn primary" onClick={() => open({ kind: 'habit' })}>
          <Plus />
          Создать привычку
        </button>
      </section>
    )
  const selected = habits.find((h) => h.id === id) ?? habits[0]
  const first = monday(now)
  const scheduled = habits.filter((h) => planned(h, now))
  const completed = scheduled.filter((h) => h.checks.includes(now)).length
  return (
    <div className="habit-board">
      <section className="card habit-list">
        <div className="row">
          <h2>На этой неделе</h2>
          <small>
            Сегодня · {completed} / {scheduled.length}
          </small>
        </div>
        <div className="habit-columns" aria-hidden="true">
          <span>Привычка</span>
          <div>
            {weekdays.map((label, i) => (
              <span key={i} data-now={first + i === now}>
                {label}
              </span>
            ))}
          </div>
        </div>
        {habits.map((h) => {
          const rule = h.schedules[0]
          return (
            <div className="habit-item" key={h.id} style={color(h.area)} data-selected={h === selected}>
              <button className="habit-name" aria-pressed={selected === h} onClick={() => select(h.id)}>
                <Icon name={areas[h.area][2]} n={19} />
                <span>
                  {h.name}
                  <small>
                    {rule.fromDay > now ? 'Завтра · ' : ''}
                    {schedule(rule.mask)}
                  </small>
                </span>
              </button>
              <div className="habit-week" aria-label="Отметки за неделю">
                {weekdays.map((label, i) => {
                  const at = first + i,
                    active = planned(h, at),
                    checked = h.checks.includes(at)
                  const title = h.name + ' · ' + fullDate(at) + (active ? '' : ' · Вне расписания')
                  return (
                    <button
                      key={label}
                      aria-label={title}
                      title={title}
                      disabled={!active || at > now || props.busy}
                      aria-pressed={active ? checked : undefined}
                      aria-current={at === now ? 'date' : undefined}
                      onClick={() => {
                        select(h.id)
                        toggle(h, at, props.save)
                      }}
                    >
                      <span>{label}</span>
                      <b>{checked ? <Icon name="check" n={16} /> : active ? '' : '·'}</b>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
        <small className="habit-guide">
          Выбери название, чтобы открыть календарь и настройки. Нажми на квадрат, чтобы отметить день.
        </small>
      </section>
      <Discipline key={selected.id} h={selected} open={open} {...props} />
    </div>
  )
}
