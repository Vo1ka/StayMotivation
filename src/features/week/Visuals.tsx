import { color } from './colors'
import { Viewer } from './Viewer'
import './spheres.css'
import { Fragment, useId, useMemo, useState, useRef } from 'react'
import { areas, sum, type Badge, type Overview } from './model'
const paths: Record<string, string> = {
  triple: 'M2 5l5 5-5 5M8 5l5 5-5 5M14 5l5 5-5 5M6 20h12',
  flame: 'M13 2q-6 3-5 10l-3-3q-6 11 7 13 13-2 6-16l-3 5zM12 14q-6 8 0 8t0-8z',
  orbit: 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M5 10C-11 20 9 22 22 12Q26 7 19 8M9 10h.5',
  peak: 'M1 20 10 3l6 10 3-4 4 11ZM6 11l4 2 3-4M12 20l5-8',
  prism: 'M12 2 22 8 18 20 6 20 2 8ZM2 8h20M6 20l6-12 6 12M12 2v6',
  crown: 'M3 6l5 5 4-8 4 8 5-5-2 12H5zM6 21h12',
  chart: 'M3 3v18h18M7 17v-5m6 5V6m6 11V9',
  home: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  target: 'M21 12a9 9 0 1 1-9-9 M17 12a5 5 0 1 1-5-5 M12 12 21 3 M16 3h5v5',
  cup: 'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v5M7 21h10',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  check: 'M4 12l5 5L20 6',
  close: 'M6 6l12 12M6 18 18 6',
  music:
    'M9 17V5l12-3v12M9 9l12-3M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 14a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  body: 'M2 12h5l3-8 4 16 3-8h5',
  work: 'M4 7h16q2 0 2 2v10H2V9q0-2 2-2M8 7V4h8v3M2 11q10 5 20 0M12 12v3',
  heart: 'M12 21 3 12C-2 3 8 1 12 7c5-6 14-4 9 5Z',
  leaf: 'M3 21 15 9M6 18C-2 4 16 5 21 2c0 11-2 20-15 16Z',
  spark: 'm12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4Z',
  money: 'M3 7l14-4v4M3 7h18v13H3zM21 12h-6v4h6',
  calendar: 'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 15h1m4 0h1',
}

export const Icon = ({ name, n = 19 }: { name: string; n?: number }) => (
  <svg
    width={n}
    height={n}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={paths[name]} />
  </svg>
)
export const Arrow = () => <Icon name="arrow" n={16} />
export const Plus = () => <Icon name="plus" />
export const Bar = ({ value }: { value: number }) => (
  <div className="bar">
    <i style={{ width: value + '%' }} />
  </div>
)
// Enamel silhouettes keep the collection readable even with the colours muted.
const cuts: Record<string, string> = {
  triple: 'M12 15 50 4 88 15 88 63 50 96 12 63Z',
  flame: 'M50 3 62 25 81 7 79 31 94 24 88 64 72 82 50 96 28 82 12 64 6 24 21 31 19 7 38 25Z',
  orbit: 'M50 5A45 45 0 1 1 49.9 5Z',
  peak: 'M50 2 65 21 85 12 94 55 74 82 50 95 26 82 6 55 15 12 35 21Z',
  prism: 'M50 3 86 19 96 56 70 89 30 89 4 56 14 19Z',
  crown: 'M50 2 64 19 91 5 88 37 98 32 89 66 64 81 50 97 36 81 11 66 2 32 12 37 9 5 36 19Z',
  spark: 'M50 2 64 25 91 29 78 54 84 78 59 78 50 96 39 78 15 78 22 54 9 29 36 25Z',
  body: 'M50 4 88 22 94 51 77 79 50 96 23 79 6 51 12 22Z',
  music:
    'M50 4 61 19 80 10 80 30 97 38 85 51 92 70 72 73 66 90 50 82 34 90 28 73 8 70 15 51 3 38 20 30 20 10 39 19Z',
  cup: 'M50 3 63 21 91 12 86 55 75 78 50 95 25 78 14 55 9 12 37 21Z',
  target: 'M50 2 67 21 86 14 82 35 99 50 82 65 86 86 67 79 50 98 33 79 14 86 18 65 1 50 18 35 14 14 33 21Z',
  book: 'M50 3 88 18 88 66 50 96 12 66 12 18Z',
}
export function Medal({ b }: { b: Badge }) {
  const id = useId(),
    c = b[4],
    cut = cuts[b[3]]
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1=".2" y1="0" x2=".85" y2="1">
          <stop stopColor="#d1dbea" />
          <stop offset=".22" stopColor={c} />
          <stop offset=".42" stopColor="#d1dbea" />
          <stop offset=".46" stopColor={c} />
          <stop offset=".78" stopColor={c} stopOpacity=".4" />
          <stop offset="1" stopColor={c} />
        </linearGradient>
        <radialGradient id={id + 'core'} cy="1" r="1">
          <stop stopColor={c} stopOpacity=".75" />
          <stop offset=".8" stopColor={c} stopOpacity=".12" />
        </radialGradient>
      </defs>
      <path d={cut} fill="#071125" stroke="#070f1e" strokeWidth="3" transform="translate(0 3)" />
      <path d={cut} fill={'url(#' + id + ')'} stroke={c} />
      <path d={cut} transform="translate(6 6) scale(.88)" fill="#09162a" />
      <path
        d={cut}
        transform="translate(9 9) scale(.82)"
        stroke={c}
        strokeWidth="1.5"
        fill={'url(#' + id + 'core)'}
      />
      <path d="M22 40 50 16 78 40 69 36 50 22 32 36Z" fill="white" opacity=".25" />
      <g
        transform="translate(30 28) scale(1.67)"
        fill="none"
        stroke={'url(#' + id + ')'}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={paths[b[3]]} />
      </g>
      <path fill={c} d="M46 74l4-4 4 4-4 5ZM35 72h7v3h-7ZM58 72h7v3h-7Z" />
    </svg>
  )
}
const sphereModel = { kind: 'spheres' } as const
export function Wheel({
  model,
  filter,
  levels,
  rate,
}: {
  model: Overview
  levels: React.ReactNode
  filter: (i: number) => void
  rate: () => void
}) {
  const [tab, setTab] = useState(0)
  const mapRef = useRef<HTMLElement>(null)
  const [expandError, setExpandError] = useState(false)
  async function expand() {
    const card = mapRef.current
    if (!card) return
    setExpandError(false)
    try {
      if (document.fullscreenElement === card) await document.exitFullscreen()
      else await card.requestFullscreen()
    } catch {
      setExpandError(true)
    }
  }
  const [spatial, setSpatial] = useState(false)
  const [picked, setPicked] = useState<number | null>(null)
  const id = useId()
  const m = useMemo(() => model.metrics(tab), [model, tab]),
    n = m.length,
    max = tab === 0 ? 100 : tab === 1 ? Math.max(1, ...m.map((value) => value ?? 0)) : 10
  const fill = m.filter((v): v is number => v !== null),
    avg = fill.length ? Math.round(sum(fill) / fill.length) : 0
  const point = (r: number, t: number) => [115 + r * Math.sin(t), 115 - r * Math.cos(t)].join(' ')
  const arc = (r: number, i: number) => {
    const a = ((i - 0.5) * Math.PI * 2) / n + 0.028,
      b = ((i + 0.5) * Math.PI * 2) / n - 0.028
    return (
      'M' +
      point(41, a) +
      'L' +
      point(r, a) +
      'A' +
      r +
      ' ' +
      r +
      ' 0 0 1 ' +
      point(r, b) +
      'L' +
      point(41, b) +
      'A41 41 0 0 0 ' +
      point(41, a) +
      'Z'
    )
  }
  const label = tab === 1 ? sum(fill) : !fill.length ? '—' : tab === 0 ? avg + '%' : avg + '/10'

  const selected =
    picked ??
    Math.max(
      0,
      m.findIndex((v) => v !== null),
    )
  const data = useMemo(() => ({ values: m, maximum: max, selected }), [m, max, selected])
  const display = (i: number) => (m[i] === null ? '—' : String(m[i]) + ['%', '', '/10'][tab])
  const wheel =
    tab === 3 ? null : (
      <svg className="wheel" role="img" aria-label="Сферы жизни" viewBox="-6 -6 242 242">
        <defs>
          {areas.map(([, c], i) => (
            <radialGradient key={i} id={id + i} gradientUnits="userSpaceOnUse" cx="115" cy="115" r="108">
              <stop offset=".36" stopColor={c} stopOpacity=".8" />
              <stop offset=".72" stopColor={c} stopOpacity=".94" />
              <stop offset="1" stopColor={c} />
            </radialGradient>
          ))}
        </defs>
        <circle cx="115" cy="115" r="111" fill="#10151c" stroke="#445165" />
        {Array.from({ length: 84 }, (_, i) => (
          <path
            key={i}
            d={i % 12 === 0 ? 'M115 -5V2' : 'M115 -2V2'}
            strokeWidth={i % 12 === 0 ? 3 : 1.3}
            stroke={i % 12 === 0 ? areas[i / 12][1] : '#475466'}
            transform={'rotate(' + (i * 360) / 84 + ' 115 115)'}
          />
        ))}
        {[54, 72, 90, 108].map((r) => (
          <circle key={r} cx="115" cy="115" r={r} fill="none" stroke="#404e5e" strokeDasharray="2 4" />
        ))}
        {m.map((v, i) => (
          <Fragment key={i}>
            <path fill={areas[i][1]} opacity=".065" d={arc(108, i)} />
            {v ? (
              <path
                d={arc(41 + (67 * v) / max, i)}
                stroke={areas[i][1]}
                strokeWidth=".8"
                fill={'url(#' + id + i + ')'}
              />
            ) : null}
          </Fragment>
        ))}
        <circle cx="115" cy="115" r="37" fill="#181f27" stroke="#415164" strokeWidth="1.2" />
        <path d="M105 91h5l-2 4h-5zM113 91h5l-2 4h-5zM121 91h5l-2 4h-5z" fill="var(--accent)" />
        <g textAnchor="middle" fill="var(--value)">
          <text x="115" y="121" fontSize={String(label).length > 4 ? 18 : 22} fontWeight="600">
            {label}
          </text>
          <text x="115" y="136" fontSize="11" fill="var(--sub)">
            {['план', 'записей', 'в среднем'][tab]}
          </text>
        </g>
      </svg>
    )

  return (
    <section className="card map" ref={mapRef}>
      <div className="row sphere-header">
        <h2>Сферы жизни</h2>
        {document.fullscreenEnabled && (
          <button className="sphere-close" type="button" onClick={expand}>
            Свернуть
          </button>
        )}
        {tab !== 3 && (
          <div role="group" className="sphere-switch" aria-label="Вид карты">
            {['2D', '3D'].map((view, i) => (
              <button
                type="button"
                key={view}
                aria-pressed={spatial === Boolean(i)}
                onClick={() => setSpatial(Boolean(i))}
              >
                {view}
              </button>
            ))}
          </div>
        )}
        <button className="txt" onClick={rate}>
          Оценить <Arrow />
        </button>
      </div>
      <div className="tabs">
        {['План', 'Активность', 'Оценка', 'Уровни'].map((v, i) => (
          <button
            key={i}
            aria-pressed={tab === i}
            className={tab === i ? 'on' : ''}
            onClick={() => setTab(i)}
          >
            {v}
          </button>
        ))}
      </div>
      {tab === 3 ? (
        levels
      ) : (
        <>
          <div style={spatial ? color(selected) : undefined} className={spatial ? 'sphere-panel' : 'sector'}>
            {spatial ? (
              <>
                <div className="sphere-summary">
                  <span>
                    {['Выполнено в среднем', 'Всего записей', 'Средняя оценка'][tab]} <b>{label}</b>
                  </span>
                  {document.fullscreenEnabled && (
                    <button type="button" className="sphere-expand" onClick={expand}>
                      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                        <path
                          d="M1 6V1H6M10 1H15V6M15 10V15H10M6 15H1V10"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                      </svg>
                      Развернуть
                    </button>
                  )}
                  {expandError && <span role="status">Браузер заблокировал полноэкранный режим.</span>}
                </div>
                <Viewer model={sphereModel} data={data} onSelect={setPicked} fallback={wheel} />
              </>
            ) : (
              wheel
            )}
            {spatial && (
              <div className="sphere-readout" style={color(selected)}>
                <span className="sphere-emblem">
                  <Icon name={areas[selected][2]} n={21} />
                </span>
                <div aria-live="polite" aria-atomic="true">
                  <strong>{areas[selected][0]}</strong>
                  <span>
                    {m[selected] === null
                      ? tab === 2
                        ? 'Нет оценки'
                        : 'Нет плана'
                      : ['План · ', 'Записей · ', 'Оценка · '][tab] + display(selected)}
                  </span>
                </div>
                <button type="button" onClick={() => filter(selected)}>
                  К целям <Arrow />
                </button>
              </div>
            )}
            <div className="legend">
              {areas.map(([name], i) => (
                <button
                  key={i}
                  style={color(i)}
                  aria-pressed={spatial ? selected === i : undefined}
                  onClick={() => (spatial ? setPicked(i) : filter(i))}
                >
                  <span className="legend-icon" style={color(i)}>
                    <Icon name={areas[i][2]} n={15} />
                  </span>
                  {name}
                  <b className={m[i] === null ? 'unrated' : undefined}>{display(i)}</b>
                </button>
              ))}
            </div>
          </div>
          <p className="hint">
            {spatial ? (
              <>
                {
                  [
                    'Высота площадки и шкала на ней показывают выполнение плана за неделю.',
                    'Высота площадки зависит от числа записей за неделю. Самая активная сфера задаёт максимум.',
                    'Каждое деление на ободе соответствует одному баллу из десяти.',
                  ][tab]
                }{' '}
                Поверни карту или выбери миниатюру. Прочерк означает, что данных нет.
              </>
            ) : (
              [
                'Средний процент выполнения по сферам с планом. У каждой сферы одинаковый вес.',
                'Считаем записи за неделю. Длина сектора сравнивается с самой активной сферой.',
                'Твоя оценка от 1 до 10. Учитываются только заполненные сферы.',
              ][tab]
            )}
          </p>
        </>
      )}
    </section>
  )
}
