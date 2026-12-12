import { useId, useState, useMemo, type CSSProperties } from 'react'
import { fullDate } from './analytics.ts'
import type { Season } from './seasons.ts'
import type { SeasonPick } from './showcase'
import { Icon, Arrow } from './Visuals'
import { Viewer } from './Viewer'
import './season.css'

const style = (s: Season) => ({ '--season': s.accent, '--tint': s.tint + 'deg' }) as CSSProperties
const glyphs = {
  snow: 'M0-12V12M-10-6 10 6M-10 6 10-6M-4-10 0-6 4-10M-4 10 0 6 4 10M-11-2 -6-3 -7-8M11 2 6 3 7 8M-11 2 -6 3 -7 8M11-2 6-3 7-8',
  bloom: 'M0 0C-17-20 17-20 0 0C20-17 20 17 0 0C17 20-17 20 0 0C-20 17-20-17 0 0Z',
  stars: 'M0-13 3-4 12-4 5 2 8 12 0 6 -8 12 -5 2 -12-4 -3-4Z',
  leaves: 'M-8 9Q-17-8 11-12Q13 10-8 9ZM-12 13 5-6M-3 4H5M0 0V-6',
}

export function CityDecor({ season }: { season: Season }) {
  const { motif } = season
  return (
    <svg
      className="city-decor"
      aria-hidden="true"
      viewBox="0 0 720 308"
      preserveAspectRatio="xMidYMid slice"
      style={style(season)}
      data-weather={motif}
    >
      {motif === 'stars' && (
        <path stroke={season.accent} strokeWidth="2" d="M288 16l-50 30m182-3-69 41M622 23l-49 32" />
      )}
      {motif === 'snow' && (
        <g fill="none" stroke="#bfeeff" opacity=".8">
          <path d="M0 12Q180 80 350 10Q530 79 720 7" />
          {Array.from({ length: 20 }, (_, i) => (
            <circle
              key={i}
              cx={(i % 10) * 36 + 10 + Math.floor(i / 10) * 355}
              cy={13 + 32 * Math.sin(((i % 10) + 0.3) * 0.31)}
              r={i % 3 === 0 ? 4 : 2.5}
              fill={i % 2 ? '#ffcd68' : season.accent}
            />
          ))}
        </g>
      )}
      <g className="season-air">
        {Array.from({ length: 31 }, (_, i) => (
          <g
            key={i}
            transform={
              'translate(' +
              ((i * 137) % 719) +
              ' ' +
              ((i * 53) % 289) +
              ') rotate(' +
              i * 11 +
              ') scale(' +
              (i % 6 === 0 ? 0.53 : 0.23) +
              ')'
            }
          >
            <path
              d={glyphs[motif]}
              fill={motif === 'snow' ? 'none' : season.accent}
              stroke={i % 3 ? '#edfaff' : season.accent}
              strokeWidth={motif === 'snow' ? 3 : 1.5}
              strokeLinejoin="round"
            />
          </g>
        ))}
      </g>
    </svg>
  )
}

export function SeasonScene({ season }: { season: Season }) {
  return (
    <span aria-hidden="true" className="season-city" style={style(season)}>
      <CityDecor season={season} />
    </span>
  )
}

export function SeasonMedal({ season: s }: { season: Season }) {
  const id = useId(),
    fill = 'url(#' + id + ')'
  return (
    <svg className="season-medal" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1=".2" y1="0" x2=".82" y2="1">
          <stop stopColor="#edf4ff" />
          <stop offset=".26" stopColor={s.accent} />
          <stop offset=".44" stopColor="#f2faff" />
          <stop offset=".47" stopColor={s.accent} />
          <stop offset=".85" stopColor="#4a5368" />
          <stop offset="1" stopColor={s.accent} />
        </linearGradient>
      </defs>
      <path fill={s.accent} d="M18 45H82V94L50 81 18 94Z" opacity=".75" />
      <path
        d="M50 3 88 17 94 52 72 80 50 91 28 80 6 52 12 17Z"
        fill="#102037"
        stroke={fill}
        strokeWidth="4"
      />
      <path
        d="M50 10 82 22 86 50 67 74 50 82 33 74 14 50 18 22Z"
        stroke={s.accent}
        fill={s.accent}
        fillOpacity=".15"
      />
      <path d="M17 33 39 15 26 39 31 63 17 48Z" fill="#fff" opacity=".12" />
      <path
        d={glyphs[s.motif]}
        transform="translate(50 37) scale(1.48)"
        stroke={fill}
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="50" y="69" fill="#e1eaf2" fontSize="12" fontWeight="bold" textAnchor="middle">
        {String(s.index + 1).padStart(2, '0')}·{s.year % 100}
      </text>
    </svg>
  )
}

export function SeasonLink({ season, show }: { season: Season; show: () => void }) {
  return (
    <button className="season-link" style={style(season)} onClick={show}>
      <SeasonMedal season={season} />
      <span>
        <small>Сезон · {season.label}</small>
        <strong>{season.name}</strong>
      </span>
      <span className="season-count">{season.count} из 4</span>
      <Arrow />
    </button>
  )
}

export function SeasonPage({
  seasons,
  go,
  choose,
}: {
  seasons: Season[]
  go: (page: number) => void
  choose: (pick: SeasonPick) => void
}) {
  const [id, select] = useState('')
  const s = seasons.find((item) => item.id === id) ?? seasons[0]
  const [volume, toggle] = useState(false)
  const district = useMemo(() => ({ kind: 'district' as const, season: s }), [s])
  const prizes: [SeasonPick['slot'], string, string, number][] = [
    ['title', 'Титул', s.title, 1],
    ['background', 'Фон профиля', s.name, 2],
    ['pins', 'Медаль', s.label, 4],
  ]
  return (
    <div className="season-page" style={style(s)}>
      <div className="row season-controls">
        <button className="txt" onClick={() => go(2)}>
          ‹ К достижениям
        </button>
        <select aria-label="Выбрать сезон" value={s.id} onChange={(e) => select(e.target.value)}>
          {seasons.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label} · {t.current ? 'сейчас' : t.name}
            </option>
          ))}
        </select>
      </div>
      <section className="season-poster">
        <SeasonScene season={s} />
        <div>
          <span>
            {s.current ? 'Сезон' : 'Архив'} · {s.label}
          </span>
          <h2>{s.name}</h2>
          <p>
            {s.current
              ? s.remaining === 1
                ? 'Последний день сезона'
                : 'До ' + fullDate(s.finish) + ' включительно'
              : 'Сезон завершён'}
          </p>
          <div className="season-segments" aria-label={'Выполнено ' + s.count + ' из 4'}>
            {s.tasks.map((t, i) => (
              <i key={t.name} data-on={i < s.count} />
            ))}{' '}
            <b>{s.count} / 4</b>
          </div>
        </div>
        <SeasonMedal season={s} />
      </section>
      <div className="season-layout">
        <section className="card season-tasks">
          <div className="row">
            <h2>Испытания месяца</h2>
            <button className="mini" aria-pressed={volume} onClick={() => toggle(!volume)}>
              {volume ? 'Скрыть 3D' : 'Город в 3D'}
            </button>
          </div>
          {volume && (
            <div className="season-graph">
              <Viewer model={district} />
              <div>
                {s.tasks.map((t) => (
                  <span key={t.name}>
                    <Icon name={t.icon} n={16} /> {Math.min(100, Math.round((100 * t.value) / t.target))}%
                  </span>
                ))}
              </div>
              <small>
                Башни соответствуют испытаниям по порядку. Подсветка показывает долю выполнения, золотой цвет
                — финиш.
              </small>
            </div>
          )}
          {s.tasks.map((t) => {
            const complete = t.value >= t.target
            return (
              <div className="month-mission" key={t.name} data-complete={complete}>
                <div className="mission-icon">
                  <Icon name={t.icon} n={22} />
                </div>
                <div>
                  <div className="row">
                    <strong>{t.name}</strong>
                    <b>
                      {Math.min(t.value, t.target)} / {t.target}
                    </b>
                  </div>
                  <small>{t.description}</small>
                  <div className="mission-meter">
                    <i style={{ width: Math.min(100, (100 * t.value) / t.target) + '%' }} />
                  </div>
                  {complete ? (
                    <span>
                      <Icon name="check" n={14} /> Выполнено
                    </span>
                  ) : (
                    s.current && (
                      <button className="txt" onClick={() => go(t.page)}>
                        {t.action} <Arrow />
                      </button>
                    )
                  )}
                </div>
              </div>
            )
          })}
        </section>
        <section className="card season-prizes">
          <div className="row">
            <h2>Награды сезона</h2>
          </div>
          {prizes.map(([slot, label, prize, target]) => {
            const unlocked = s.count >= target
            return (
              <button
                key={slot}
                className="season-prize"
                data-prize={slot}
                disabled={!unlocked}
                onClick={() => choose({ slot, id: s.id })}
              >
                {slot === 'background' ? (
                  <span className="season-sample">
                    <SeasonScene season={s} />
                  </span>
                ) : slot === 'title' ? (
                  <Icon name="crown" n={32} />
                ) : (
                  <SeasonMedal season={s} />
                )}
                <span>
                  <small>{label}</small>
                  <strong>{prize}</strong>
                  <small>
                    {unlocked
                      ? 'Примерить в профиле'
                      : s.current
                        ? 'Нужно испытаний · ' + target + ' из 4'
                        : 'Не получено'}
                  </small>
                </span>
                {unlocked && <Arrow />}
              </button>
            )
          })}
          <p>
            Награды открываются за любые испытания месяца. Они остаются в коллекции после смены сезона.
            Исправления в журнале пересчитывают результат.
          </p>
          {!s.current && (
            <button className="txt" onClick={() => select('')}>
              К текущему сезону <Arrow />
            </button>
          )}
        </section>
      </div>
    </div>
  )
}
