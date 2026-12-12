import { useState } from 'react'
import { date, range, units, howMany, type CurrentGoal, type Overview } from './model'
import { color } from './colors'
import { Icon } from './Visuals'

export function Rhythm({ model, goal }: { model: Overview; goal: CurrentGoal }) {
  const { weeks, streak, best } = model.history(goal)
  const [selected, select] = useState(weeks.length - 1)
  const chosen = weeks[selected]
  const unit = units[goal.unit]
  const remaining = Math.max(0, goal.target - model.amount(goal))
  return (
    <section className="rhythm" style={color(goal.area)} aria-label="Выполнение недельного плана">
      <div className="row">
        <h3>Последние 8 недель</h3>
        <span>
          Серия · <b>{streak}</b> нед.
        </span>
      </div>
      <div className="weekly-chart">
        {weeks.map(({ at, target, done }, i) => {
          const percent = target ? Math.min(100, (done / target) * 100) : 0
          const label =
            range(at) + ' · ' + (target ? done + ' из ' + target + ' ' + unit : 'Цели ещё не было')
          return (
            <button
              key={at}
              aria-pressed={i === selected}
              title={label}
              aria-label={label}
              disabled={!target}
              aria-current={i === weeks.length - 1 ? 'date' : undefined}
              onClick={() => select(i)}
            >
              <span className="week-track">
                <span style={{ height: percent + '%' }} />
                {percent === 100 && <Icon name="check" n={15} />}
              </span>
              <span>{date(at).split(' ')[0]}</span>
            </button>
          )
        })}
      </div>
      <div className="week-reading" aria-live="polite">
        <span>{range(chosen.at)}</span>
        <b>
          {chosen.done} из {chosen.target} {unit}
        </b>
      </div>
      <small>
        Рекорд · {best} нед. подряд.{' '}
        {remaining === 0
          ? 'План этой недели выполнен.'
          : streak
            ? 'До продолжения серии осталось ' + howMany(remaining, goal.unit)
            : 'Выполни план недели, чтобы начать серию.'}
      </small>
    </section>
  )
}
