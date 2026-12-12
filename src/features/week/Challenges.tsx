import { useState, type CSSProperties } from 'react'
import { areas, levelSize, range, rarities, type Overview, type Tier, type Trial } from './model'
import { color } from './colors'
import { Icon, Bar, Arrow } from './Visuals'
import './challenges.css'

export function Rarity({ tier }: { tier: Tier }) {
  const rarity = rarities[tier]
  return (
    <span className="rarity" style={{ '--rarity': rarity.color } as CSSProperties}>
      <span aria-hidden="true">
        {Array.from({ length: tier + 1 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
      {rarity.title}
    </span>
  )
}

type TrialsProps = { model: Overview; act: (trial: Trial) => void; create: () => void }
export function Trials({ model, act, create }: TrialsProps) {
  const [back, setBack] = useState(0)
  const current = model.trials
  const { tasks, at, count, complete } = back ? model.challenges(current.at - back * 7) : current
  return (
    <section className="card trials" aria-label="Испытания недели">
      <div className="row">
        <h2>Испытания недели{tasks.length > 0 && <span className="pill">{count} / 3</span>}</h2>
        <div className="trial-period">
          <button aria-label="Предыдущая неделя" disabled={back >= 7} onClick={() => setBack(back + 1)}>
            <Arrow />
          </button>
          <button
            className="trial-date"
            aria-label="К текущей неделе"
            title="К текущей неделе"
            onClick={() => setBack(0)}
          >
            {range(at)}
          </button>
          <button aria-label="Следующая неделя" disabled={back === 0} onClick={() => setBack(back - 1)}>
            <Arrow />
          </button>
        </div>
      </div>
      {tasks.length ? (
        <>
          <div className="trial-grid">
            {tasks.map((t) => {
              const done = t.current >= t.target
              const icon =
                t.kind === 'pace'
                  ? 'body'
                  : t.kind === 'goal'
                    ? areas[t.area!][2]
                    : t.kind === 'breadth'
                      ? 'prism'
                      : 'book'
              return (
                <article
                  className="trial"
                  data-done={done}
                  key={t.kind}
                  style={color(t.area ?? (t.kind === 'pace' ? 0 : 2))}
                >
                  <div className="row">
                    <Icon name={icon} n={20} />
                    <h3>{t.title}</h3>
                    <span>
                      {Math.min(t.target, t.current)} / {t.target}
                    </span>
                  </div>
                  <p>{t.task}</p>
                  <Bar value={Math.min(100, (t.current / t.target) * 100)} />
                  {done ? (
                    <span className="trial-result">
                      <Icon name="check" n={16} />
                      Выполнено
                    </span>
                  ) : back ? (
                    <span className="trial-result">Неделя завершена</span>
                  ) : (
                    <button className="txt" onClick={() => act(t)}>
                      {t.kind === 'review'
                        ? 'Подвести итоги'
                        : t.kind === 'goal'
                          ? 'Записать шаг'
                          : t.kind === 'breadth'
                            ? 'К сфере «' + areas[t.area!][0] + '»'
                            : 'Выбрать цель'}
                      <Arrow />
                    </button>
                  )}
                </article>
              )
            })}
          </div>
          <div className="trial-foot">
            <span>
              {complete
                ? 'Все три испытания выполнены'
                : model.perfectWeeks
                  ? 'До полного зачёта · ' + (3 - count)
                  : 'Выполни все три и получи «Тройной зачёт»'}
            </span>
            <span>
              Полных недель · <b>{model.perfectWeeks}</b>
            </span>
          </div>
          <details key={at}>
            <summary>Как выбраны испытания</summary>
            {tasks.map((t) => (
              <p key={t.kind}>
                <b>{t.title}.</b> {t.reason}
              </p>
            ))}
            <p>
              Прогресс считается автоматически. Испытания открывают награды, отдельные XP за них не
              начисляются.
            </p>
          </details>
        </>
      ) : back ? (
        <p className="trial-empty">На этой неделе целей ещё не было.</p>
      ) : (
        <div className="trial-empty">
          <p>Создай первую цель, чтобы получить три личных испытания.</p>
          <button className="txt" onClick={create}>
            Создать цель <Arrow />
          </button>
        </div>
      )}
    </section>
  )
}

export function Skills({
  model,
  select,
  compact = false,
}: {
  model: Overview
  select: (i: number) => void
  compact?: boolean
}) {
  return (
    <div className={'skills' + (compact ? ' compact' : '')}>
      {!compact && <h2>Уровни сфер</h2>}
      <div className="skill-list">
        {model.skills.map((s) => (
          <button
            key={s.area}
            className="skill"
            style={color(s.area)}
            onClick={() => select(s.area)}
            aria-label={s.name + ' · Уровень ' + s.level + ' · ' + s.total + ' XP · К целям'}
          >
            <span className="skill-name">
              <Icon name={s.icon} n={17} />
              {s.name}
            </span>
            <b>Ур. {s.level}</b>
            <span className="skill-track">
              <span style={{ width: (s.earned / levelSize) * 100 + '%' }} />
            </span>
            <span className="skill-value">
              {s.earned} / {levelSize} XP
            </span>
            {!compact && <span className="skill-week">+{s.weekly} XP за неделю</span>}
          </button>
        ))}
      </div>
      <small>
        В каждой сфере за день с записями даётся 10 XP, за выполненный недельный план — 25 XP. Эти очки не
        добавляются к общему опыту повторно.
      </small>
    </div>
  )
}

export function SkillStats({ model, area }: { model: Overview; area: number }) {
  const skill = model.skills[area]
  return (
    <div className="skill-stats" style={color(area)}>
      <div className="row">
        <b>Уровень {skill.level}</b>
        <span>{skill.total} XP за всё время</span>
      </div>
      <Bar value={(skill.earned / levelSize) * 100} />
      <small>
        До уровня {skill.level + 1} · {skill.remaining} XP
      </small>
      <small>
        Активных дней · {skill.days} &nbsp; Выполнено планов · {skill.plans}
      </small>
    </div>
  )
}
