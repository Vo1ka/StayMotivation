import type { SeasonModel } from './seasons.ts'
import { useId, type CSSProperties } from 'react'
import { ProfileBanner } from './ShowcaseEditor'
import { resolveShowcase, type Showcase } from './showcase'
import { levelSize, ranks, type Overview } from './model'
import { Arrow, Icon } from './Visuals'
import './progression.css'

type XP = Overview['xp']

function Insignia({ index }: { index: number }) {
  const id = useId()
  const shade = ranks[index].color
  const finish = 'url(#' + id + ')'
  return (
    <svg className="insignia" viewBox="0 0 100 92" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0.15" y1="0" x2="0.65" y2="1">
          <stop stopColor={shade} />
          <stop offset=".31" stopColor="#e0eaf4" />
          <stop offset=".43" stopColor={shade} />
          <stop offset="1" stopColor={shade} stopOpacity=".55" />
        </linearGradient>
      </defs>
      {index >= 2 && (
        <path
          d="M37 32 2 22l6 13 29 10zm26 0 35-10-6 13-29 10zM32 46 11 39l7 12 16 6zm36 0 21-7-7 12-16 6z"
          fill={finish}
        />
      )}
      <path d="M50 8 81 25 77 63 50 86 23 63 19 25Z" fill="#121c2a" stroke={shade} strokeWidth="2" />
      <path
        d="M50 14 76 28 72 60 50 79 28 60 24 28Z"
        fill={shade}
        fillOpacity=".15"
        stroke={shade}
        strokeOpacity=".6"
      />
      <path d="M50 15v63L28 60l-4-32Z" fill="#ffffff" opacity=".06" />
      {index === 4 ? (
        <path d="m50 1 5 9 14-7-5 16H36L31 3l14 7Z" fill={finish} />
      ) : (
        <path d="M50 3 57 10 50 17 43 10Z" fill={finish} />
      )}
      {index >= 3 ? (
        <path d="M50 20 55 31 68 32 58 41 61 53 50 47 39 53 42 41 32 32 45 31Z" fill={finish} />
      ) : (
        <path d="M50 21 66 44 55 40 50 33 45 40 34 44Z" fill={finish} />
      )}
      {index >= 1 && <path d="M30 46 50 55 70 46 69 53 50 63 31 53Z" fill={finish} />}
      <path d="M32 56 50 66 68 56 67 61 50 75 33 61Z" fill={finish} />
    </svg>
  )
}

function LevelMeter({ xp }: { xp: XP }) {
  return (
    <span
      className="xp-line"
      role="progressbar"
      aria-label="Опыт на текущем уровне"
      aria-valuenow={xp.earned}
      aria-valuemin={0}
      aria-valuemax={levelSize}
      aria-valuetext={xp.earned + ' из ' + levelSize + ' XP'}
    >
      <span style={{ width: (100 * xp.earned) / levelSize + '%' }} />
    </span>
  )
}

export function ProfileShortcut({ xp, show }: { xp: XP; show: () => void }) {
  return (
    <button
      type="button"
      className="xp-shortcut"
      onClick={show}
      aria-label={'Профиль достижений · ' + xp.rank.name + ' · Уровень ' + xp.level}
    >
      <Insignia index={xp.rankIndex} />
      <span className="xp-caption">
        <span>
          <strong>{xp.rank.name}</strong> · Ур. {xp.level}
        </span>
        <span className="xp-line" aria-hidden="true">
          <span style={{ width: (100 * xp.earned) / levelSize + '%' }} />
        </span>
      </span>
      <span className="xp-count">
        {xp.earned} / {levelSize} XP
      </span>
      <Arrow />
    </button>
  )
}

export function AchievementProfile({
  model,
  personal,
  preferences,
  edit,
  inspect,
}: {
  model: SeasonModel
  personal: boolean
  preferences?: Showcase
  edit: () => void
  inspect: (index: number) => void
}) {
  const { xp } = model
  const value = resolveShowcase(preferences, model.badges, model.seasons, model.tree)
  const completed = model.badges.filter((b) => b[2]).length
  return (
    <section
      className="card xp-profile"
      style={{ '--rank': xp.rank.color } as CSSProperties}
      aria-label="Профиль достижений"
    >
      <ProfileBanner model={model} personal={personal} value={value} inspect={inspect} edit={edit} />
      <div className="xp-main">
        <div className="showcase-tools">
          <button className="btn" onClick={edit}>
            Оформить профиль
          </button>
          <small>
            Награды · {completed} из {model.badges.length}
          </small>
        </div>
        <div className="xp-balance">
          <div className="row">
            <strong>{xp.total} XP</strong>
            <span>+{xp.weekly} XP за неделю</span>
          </div>
          <LevelMeter xp={xp} />
          <div className="row">
            <small>
              {xp.earned} / {levelSize} XP
            </small>
            <small>
              До уровня {xp.level + 1} · {xp.remaining} XP
            </small>
          </div>
        </div>
      </div>
      <div className="xp-path">
        <div className="row">
          <h3>Ранги</h3>
          <small>
            {xp.nextRank
              ? 'До ранга «' + xp.nextRank.name + '» · ' + xp.toNextRank + ' XP'
              : 'Открыты все ранги. Уровень продолжает расти.'}
          </small>
        </div>
        <ol>
          {ranks.map((rank, index) => (
            <li
              key={rank.name}
              aria-current={index === xp.rankIndex ? 'step' : undefined}
              data-earned={index <= xp.rankIndex}
            >
              <Insignia index={index} />
              <span>{rank.name}</span>
              <small>
                {index < xp.rankIndex && <Icon name="check" n={14} />}Ур. {rank.level}
              </small>
            </li>
          ))}
        </ol>
      </div>
      <details className="xp-details">
        <summary>Как начисляется опыт</summary>
        {xp.sources.map((s) => (
          <div key={s.name} className="xp-source">
            <div>
              <b>{s.name}</b>
              <small>
                +{s.points} XP {s.rule}
              </small>
            </div>
            <div>
              {s.count} × {s.points} XP<small>За неделю +{s.current * s.points} XP</small>
            </div>
            <strong>{s.count * s.points} XP</strong>
          </div>
        ))}
        <p>
          Один день даёт опыт один раз, даже если ты сделал несколько записей. В зачёт идут все недели в
          журнале. Изменение плана и удаление шагов могут изменить опыт и ранг.
        </p>
      </details>
    </section>
  )
}
