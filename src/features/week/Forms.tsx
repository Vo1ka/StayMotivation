import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  areas,
  units,
  howMany,
  defaultStep,
  nextStep,
  type Change,
  type CurrentGoal,
  type Entry,
} from './model'
import { color } from './colors'
import { Icon } from './Visuals'

export type Save = (c: Change) => void
type DialogProps = { close: () => void; busy: boolean; error: string }
export function Dialog({
  title,
  area,
  tag,
  children,
  close,
  busy,
  error,
}: DialogProps & { title: string; area?: number; tag?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    el.querySelector<HTMLElement>('[data-first]')?.focus({ preventScroll: true })
    return () => el.close()
  }, [])
  const heading = <h2 id="modalTitle">{title}</h2>
  return (
    <dialog
      ref={ref}
      aria-labelledby="modalTitle"
      aria-busy={busy}
      className={area === undefined ? '' : 'hud'}
      style={area === undefined ? undefined : color(area)}
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) close()
      }}
    >
      <div className="row">
        {area === undefined ? (
          heading
        ) : (
          <div className="head">
            <div className="symbol">
              <Icon name={areas[area][2]} n={24} />
            </div>
            <div>
              <div className="stamp">{tag}</div>
              {heading}
            </div>
          </div>
        )}
        <button type="button" disabled={busy} aria-label="Закрыть" className="square" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      {children}
      {error && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}
    </dialog>
  )
}

const numberChoices = [
  [5, 15, 30, 60],
  [5, 10, 20, 50],
  [1, 2, 3],
  [1, 3, 5, 10],
  [1, 5, 10, 20],
]
const weeklyAmounts = [60, 100, 3, 10, 5]
const examples: [string, number, number, number][] = [
  ['Тренировки', 1, 2, 3],
  ['Чтение', 2, 1, 100],
  ['Гитара', 0, 0, 60],
]
const valid = (n: number) => Number.isInteger(n) && n >= 1 && n <= 1000000
const hint = 'Введи целое число от 1 до 1 000 000'
function Stepper({ value, set }: { value: string; set: (n: string) => void }) {
  const n = Number(value)
  const adjust = (by: number) => set(String(Math.max(1, Math.min(1000000, Math.floor(n) + by))))
  return (
    <div className="stepper">
      <button
        aria-label="Уменьшить на 1"
        type="button"
        className="square"
        disabled={n <= 1}
        onClick={() => adjust(-1)}
      >
        −
      </button>
      <input
        id="entryAmount"
        type="number"
        step={1}
        inputMode="numeric"
        min={1}
        max={1000000}
        required
        value={value}
        onChange={(e) => set(e.target.value)}
      />
      <button
        aria-label="Увеличить на 1"
        type="button"
        className="square"
        disabled={n >= 1000000}
        onClick={() => adjust(1)}
      >
        +
      </button>
    </div>
  )
}

export function LogForm({
  g,
  prev,
  previous,
  save,
  ...props
}: DialogProps & { g: CurrentGoal; prev: number; previous?: Entry; save: Save }) {
  const u = g.unit
  const suggested = nextStep(g, prev, previous?.d)
  const guess = suggested.paused || g.quickStep ? suggested.value : (previous?.v ?? suggested.value)
  const choices = [...new Set([...numberChoices[u], ...(g.quickStep ? [g.quickStep] : [])])].sort(
    (a, b) => a - b,
  )
  const [value, setValue] = useState(String(prev >= g.target ? guess : Math.min(guess, g.target - prev)))
  const n = Number(value),
    after = prev + (valid(n) ? n : 0),
    left = g.target - after
  const before = Math.min(100, (prev / g.target) * 100),
    next = Math.min(100, (after / g.target) * 100) - before
  const size = 100 / g.target + '%'
  const maskImage =
    g.target <= 12
      ? 'repeating-linear-gradient(90deg,black 0 calc(' +
        size +
        ' - 3px),transparent calc(' +
        size +
        ' - 3px) ' +
        size +
        ')'
      : undefined
  return (
    <Dialog {...props} title={g.name} tag={'Сегодня · ' + areas[g.area][0]} area={g.area}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (valid(n))
            save({
              type: 'log',
              id: g.id,
              value: n,
              note: String(new FormData(e.currentTarget).get('note') ?? '').trim(),
            })
        }}
      >
        {suggested.paused && (
          <div className="brief">После перерыва предлагаем небольшой шаг. Выбери удобный объём.</div>
        )}
        <section className="readout">
          <div className="row">
            <span className="barlabel">План недели</span>
            <div className="value">
              {prev}
              <span className="muted">→</span>
              <strong id="previewAmount">{valid(n) ? after : '—'}</strong>
              <small>
                из {g.target} {units[u]}
              </small>
            </div>
          </div>
          <div className="meter" style={{ maskImage }} aria-hidden="true">
            <i style={{ width: before + '%' }} />
            <b style={{ width: next + '%' }} />
          </div>
          <output id="stepResult" htmlFor="entryAmount" aria-live="polite">
            {!valid(n)
              ? hint
              : left === 0
                ? 'План недели будет выполнен!'
                : left < 0
                  ? 'Сверх плана · ' + howMany(-left, u)
                  : 'Останется · ' + howMany(left, u)}
          </output>
        </section>
        <div>
          <div className="row">
            <label htmlFor="entryAmount">
              {
                [
                  'Сколько минут?',
                  'Сколько страниц?',
                  'Сколько раз?',
                  'Сколько километров?',
                  'Сколько штук?',
                ][u]
              }
            </label>
            {previous && <span className="last">В прошлый раз · {howMany(previous.v, u)}</span>}
          </div>
          <Stepper value={value} set={setValue} />
          <div className="choices sizes" aria-label="Быстрый выбор">
            {choices.map((x) => (
              <button type="button" key={x} aria-pressed={x === n} onClick={() => setValue(String(x))}>
                {howMany(x, u)}
              </button>
            ))}
          </div>
        </div>
        <details>
          <summary>Заметка</summary>
          <label>
            <textarea
              rows={2}
              name="note"
              aria-label="Заметка"
              maxLength={160}
              placeholder="Что получилось сегодня?"
            />
          </label>
        </details>
        <button type="submit" className="btn primary" data-first disabled={props.busy || !valid(n)}>
          {props.busy ? 'Сохраняю…' : valid(n) ? 'Записать +' + howMany(n, u) : 'Записать шаг'}
        </button>
      </form>
    </Dialog>
  )
}

export function GoalForm({
  g,
  filter,
  save,
  ...props
}: DialogProps & { g?: CurrentGoal; filter: number; save: Save }) {
  const [name, setName] = useState(g?.name ?? '')
  const [area, setArea] = useState(g?.area ?? Math.max(0, filter))
  const [unit, setUnit] = useState(g?.unit ?? ([1, 4, 5].includes(area) ? 2 : area === 2 ? 1 : 0))
  const [value, setValue] = useState(String(g?.target ?? weeklyAmounts[unit]))
  const target = Number(value)
  const [reason, setReason] = useState(g?.motivation ?? '')
  const [quick, setQuick] = useState(g?.quickStep?.toString() ?? '')
  const step = quick === '' ? null : Number(quick)
  const invalidStep = step !== null && (!valid(step) || step > target)
  const [expanded, setExpanded] = useState(false)
  return (
    <Dialog {...props} title={g ? 'Изменить цель' : 'Новая цель'} tag="План на неделю" area={area}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim() || !valid(target) || invalidStep) return
          const fields = {
            name: name.trim(),
            area,
            target,
            motivation: reason.trim() || null,
            quickStep: step,
          }
          save(g ? { type: 'edit', id: g.id, ...fields } : { type: 'create', unit, ...fields })
        }}
      >
        <label>
          Чего хочешь достичь?
          <input
            name="title"
            type="text"
            required
            maxLength={54}
            data-first
            placeholder="Например, играть на гитаре"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        {!g && (
          <div className="choices examples" aria-label="Готовые примеры">
            {examples.map(([label, i, u, n]) => (
              <button
                style={{ '--example': areas[i][1] } as CSSProperties}
                key={label}
                type="button"
                onClick={() => {
                  setName(label)
                  setArea(i)
                  setUnit(u)
                  setQuick('')
                  setValue(String(n))
                }}
              >
                <Icon name={areas[i][2]} n={16} />
                {label}
              </button>
            ))}
          </div>
        )}
        <label>
          Сфера жизни
          <select name="area" value={area} onChange={(e) => setArea(Number(e.target.value))}>
            {areas.map(([label], i) => (
              <option value={i} key={label}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {!g && (
          <fieldset>
            <legend>В чём измерять?</legend>
            <div className="choices units">
              {units.map((label, i) => (
                <label key={label}>
                  <input
                    type="radio"
                    name="unit"
                    value={i}
                    checked={unit === i}
                    onChange={() => {
                      setUnit(i)
                      setQuick('')
                      setValue(String(weeklyAmounts[i]))
                    }}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <div>
          <label htmlFor="entryAmount">План на неделю{g ? ', ' + units[unit] : ''}</label>
          <Stepper value={value} set={setValue} />
        </div>
        <details
          className="personal-goal"
          open={expanded || invalidStep}
          onToggle={(e) => {
            if (invalidStep && !e.currentTarget.open) e.currentTarget.open = true
            setExpanded(e.currentTarget.open)
          }}
        >
          <summary>Мотивация и быстрый шаг</summary>
          <label>
            Для чего мне эта цель?
            <input
              name="motivation"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={120}
              placeholder="Например, сыграть песню для друзей"
            />
          </label>
          <label>
            Быстрый шаг, {units[unit]}
            <input
              type="number"
              inputMode="numeric"
              name="quickStep"
              min={1}
              max={valid(target) ? target : 1000000}
              step={1}
              value={quick}
              onChange={(e) => setQuick(e.target.value)}
              aria-invalid={invalidStep}
              aria-describedby="quickHint"
              placeholder={String(Math.min(defaultStep(unit), valid(target) ? target : 1000000))}
            />
          </label>
          <small id="quickHint" className={invalidStep ? 'alert' : ''}>
            {invalidStep
              ? 'Введи целое число от 1 до недельного плана.'
              : 'Столько добавит кнопка в фокусе недели. Оставь поле пустым для автоматического выбора.'}
          </small>
        </details>
        <output className="brief" htmlFor="entryAmount" aria-live="polite">
          {valid(target)
            ? (name.trim() || areas[area][0]) + ' · ' + howMany(target, unit) + ' в неделю'
            : hint}
        </output>
        <button
          className="btn primary"
          disabled={props.busy || !valid(target) || invalidStep || !name.trim()}
        >
          {props.busy ? 'Сохраняю…' : g ? 'Сохранить изменения' : 'Создать цель'}
        </button>
      </form>
    </Dialog>
  )
}
