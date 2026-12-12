import { useState } from 'react'
import { Dialog, type Save } from './Forms'
import { areas, units, today, rewards, type Journey, type Overview } from './model'
import { Icon, Plus } from './Visuals'

const iso = (day: number) => new Date(day * 86400000).toISOString().slice(0, 10)
const blank = () => ({ name: '', threshold: '', reward: '' })
type Row = ReturnType<typeof blank>

export function JourneyForm({
  model,
  initial,
  goalId,
  save,
  ...props
}: {
  model: Overview
  initial?: Journey
  goalId?: number
  save: Save
  close: () => void
  error: string
  busy: boolean
}) {
  const start = initial?.start ?? today()
  const [name, setName] = useState(initial?.name ?? '')
  const [area, setArea] = useState(initial?.area ?? 0)
  const [linked, setLinked] = useState<number | null>(initial?.goalId ?? goalId ?? null)
  const goal = model.goal(linked)
  const [due, setDue] = useState(iso(initial?.due ?? start + 90))
  const [rows, setRows] = useState<Row[]>(
    () =>
      initial?.stages.map((s) => ({ ...s, threshold: s.threshold?.toString() ?? '' })) ?? [
        blank(),
        blank(),
        blank(),
      ],
  )
  const stages = rows.map((s) => ({
    name: s.name.trim(),
    reward: s.reward.trim(),
    threshold: goal ? Number(s.threshold) : null,
  }))
  const badOrder =
    goal &&
    stages.some(
      ({ threshold }, i) =>
        threshold === null ||
        !Number.isInteger(threshold) ||
        threshold > 100000000 ||
        threshold <= (stages[i - 1]?.threshold ?? 0),
    )
  const valid = name.trim() && due >= iso(start) && stages.every((s) => s.name) && !badOrder
  function patch(index: number, change: Partial<Row>) {
    setRows(rows.map((s, i) => (i === index ? { ...s, ...change } : s)))
  }
  function example() {
    if (goal) {
      setName(goal.name + ' · 12 недель')
      setRows(
        ['Старт', 'Половина пути', 'Финиш'].map((name, i) => ({
          name,
          threshold: String(goal.target * [2, 6, 12][i]),
          reward: '',
        })),
      )
    } else {
      setName('Собрать портфолио')
      setArea(3)
      setRows(
        ['Выбрать три проекта', 'Описать процесс и результаты', 'Опубликовать портфолио'].map((name, i) => ({
          ...blank(),
          name,
          reward: i === 2 ? 'Поход на концерт' : '',
        })),
      )
    }
  }
  return (
    <Dialog
      {...props}
      title={initial ? 'Изменить большую цель' : 'Новая большая цель'}
      area={goal?.area ?? area}
      tag="Карта пути"
    >
      <form
        className="journey-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (!valid) return
          const fields = { name: name.trim(), due: Date.parse(due + 'T00:00:00Z') / 86400000, stages }
          save(
            initial
              ? { type: 'reviseJourney', id: initial.id, version: initial.version, ...fields }
              : { type: 'journey', area: goal?.area ?? area, goalId: linked, ...fields },
          )
        }}
      >
        <label>
          Как отмечать прогресс?
          <select
            name="linkedGoal"
            disabled={!!initial}
            value={linked ?? ''}
            onChange={(e) => setLinked(e.target.value === '' ? null : Number(e.target.value))}
          >
            <option value="">Отмечать этапы вручную</option>
            {model.goals.map((g) => (
              <option key={g.id} value={g.id}>
                Из записей · {g.name} ({units[g.unit]})
              </option>
            ))}
          </select>
        </label>
        {!initial && !name && !rows.some((r) => r.name || r.reward || r.threshold) && (
          <button type="button" className="txt path-example" onClick={example}>
            Заполнить пример · {goal ? '12 недель' : 'Портфолио'} <Icon name="arrow" n={15} />
          </button>
        )}
        <label>
          Большая цель
          <input
            data-first
            name="journeyName"
            required
            maxLength={72}
            placeholder={goal ? 'Например, пройти 100 км' : 'Например, выпустить свой проект'}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <div className="journey-pair">
          <label>
            Сфера
            <select
              disabled={!!initial || !!goal}
              value={goal?.area ?? area}
              onChange={(e) => setArea(Number(e.target.value))}
            >
              {areas.map(([label], i) => (
                <option key={i} value={i}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Срок
            <input
              type="date"
              name="journeyDue"
              required
              min={iso(start)}
              max="9999-12-31"
              value={due}
              onChange={(e) => setDue(e.target.value)}
            />
          </label>
        </div>
        <div className="stage-intro">
          <div className="row">
            <h3>Этапы · {rows.length} / 10</h3>
            <span>+{rewards.stage} XP за этап</span>
          </div>
          <small>
            {goal
              ? 'Все записи с ' +
                iso(start).split('-').reverse().join('.') +
                ' идут в зачёт. Укажи общий результат к каждому этапу, например 10, 30 и 50 ' +
                units[goal.unit] +
                '.'
              : 'Отмечай этапы по порядку. Можно придумать личную награду за каждый из них.'}
          </small>
        </div>
        <div className="stage-fields">
          {rows.map((r, i) => (
            <div key={i} className="stage-input">
              <b>{i + 1}</b>
              <div>
                <div className="stage-line">
                  <input
                    required
                    name={'stage' + i}
                    aria-label={'Название этапа ' + (i + 1)}
                    placeholder="Название этапа"
                    maxLength={54}
                    value={r.name}
                    onChange={(e) => patch(i, { name: e.target.value })}
                  />
                  {goal && (
                    <input
                      type="number"
                      min={1}
                      max={100000000}
                      required
                      name={'threshold' + i}
                      aria-label={'Всего ' + units[goal.unit] + ' к этапу ' + (i + 1)}
                      placeholder={units[goal.unit]}
                      value={r.threshold}
                      onChange={(e) => patch(i, { threshold: e.target.value })}
                    />
                  )}
                </div>
                <input
                  name={'reward' + i}
                  aria-label={'Награда за этап ' + (i + 1)}
                  placeholder="Личная награда · необязательно"
                  maxLength={64}
                  value={r.reward}
                  onChange={(e) => patch(i, { reward: e.target.value })}
                />
              </div>
              <button
                type="button"
                aria-label={'Убрать этап ' + (i + 1)}
                disabled={rows.length <= 2 || i < (initial?.checks.length ?? 0)}
                onClick={() => setRows(rows.filter((_, index) => index !== i))}
              >
                <Icon name="close" n={16} />
              </button>
            </div>
          ))}
        </div>
        {badOrder && rows.every((r) => r.threshold) && (
          <small role="alert">Каждое значение должно быть целым, положительным и больше предыдущего.</small>
        )}
        <div className="row journey-submit">
          <button
            className="txt"
            type="button"
            disabled={rows.length >= 10}
            onClick={() => setRows([...rows, blank()])}
          >
            <Plus /> Этап
          </button>
          <button className="btn primary" type="submit" disabled={!valid || props.busy}>
            {initial ? 'Сохранить' : 'Создать цель'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
