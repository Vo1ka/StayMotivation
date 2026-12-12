import type { Evolution } from './evolution'
import { feathers, sealFor } from './plumage'
import { useId } from 'react'
import happy from '../../assets/LevikHappy.jpg'
import charging from '../../assets/Levik2.jpg'
import type { Mood, Outfit } from './companion'

// Both original illustrations ship as transparent PNGs with legacy .jpg filenames.
export function Levik({
  outfit,
  stage = 0,
  mood = 'calm',
  portrait = false,
  form,
}: {
  outfit: Outfit
  stage?: number
  mood?: Mood
  portrait?: boolean
  form?: Evolution
}) {
  const { gear, scarf } = outfit
  const resting = !portrait && (mood === 'sleep' || mood === 'ready')
  const accent = ({ sun: '#ff9038', wave: '#428bf7', comet: '#ad69e8' } as Record<string, string>)[scarf]
  const id = useId()
  const metal = form && form.rank >= 3 ? '#ffc365' : '#94bddc'
  const wings = form ? feathers(form) : []
  const shine = 'url(#' + id + ')'
  return (
    <svg
      viewBox={portrait ? '32 -21 437 437' : '-30 -35 570 570'}
      className="levik"
      data-mood={mood}
      data-gear={gear}
      data-scarf={scarf}
      data-stage={stage}
      data-aspect={form?.area}
      data-rank={form?.rank}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0" x2=".12" y2="1">
          <stop stopColor="#ffe99c" />
          <stop offset=".55" stopColor={accent ?? '#ffb52e'} />
          <stop offset="1" stopColor="#8b411e" />
        </linearGradient>
        {form && (
          <linearGradient id={id + '-enamel'} x1="0" x2=".24" y1="0" y2="1">
            <stop stopColor="#e9ffff" />
            <stop offset=".29" stopColor={form.color} />
            <stop offset=".74" stopColor={form.color} />
            <stop offset="1" stopColor="#172849" />
          </linearGradient>
        )}
      </defs>
      {!portrait &&
        wings.length > 0 &&
        [-1, 1].map((side) => (
          <g key={side} transform={'translate(256 330) scale(' + side + ' 1)'}>
            <g className="levik-vane">
              {wings.map(({ points, inlay }, i) => (
                <g key={i}>
                  <polygon points={points.join(' ')} stroke="#0f243b" strokeWidth="4" fill={metal} />
                  <polygon points={inlay.join(' ')} fill={'url(#' + id + '-enamel)'} />
                  <polygon points={inlay.slice(0, 3).join(' ')} fill="#fff7df" opacity=".27" />
                </g>
              ))}
              <path d="M92 12 148 28" stroke="#14273b" strokeWidth="12" />
              <circle cx="133" cy="24" r="8" fill={metal} stroke="#0e263d" strokeWidth="4" />
            </g>
          </g>
        ))}
      {!portrait && stage >= 2 && !wings.length && (
        <g fill="#529ade" stroke="#132451" strokeWidth="6">
          <path d="M157 344L19 278Q10 346 146 377L60 367Q72 411 177 399Z" />
          <path d="M363 344L500 278Q501 346 374 377L453 367Q440 411 335 399Z" />
          <path stroke="#70edff" d="M23 294L135 350M493 295L377 349" />
        </g>
      )}
      <g className="levik-body">
        <image href={resting ? charging : happy} width="512" height="512" />
        <g transform={resting ? 'translate(14 -14)' : ''}>
          {accent && (
            <g stroke="#122842" strokeWidth="5">
              <path
                className="levik-scarf"
                fill={accent}
                d="M319 286Q397 271 448 316L418 317L422 345Q370 310 312 316Z"
              />
              <path fill={shine} d="M135 274Q231 310 342 270L354 304Q247 346 128 306Z" />
              <path fill="none" stroke="#fffcce" strokeWidth="4" d="M140 283Q237 320 334 282" />
            </g>
          )}
          {form && (
            <g transform="translate(239 309)">
              {form.rank >= 4 && (
                <path
                  d="M-21 -6 -49 0 -21 7 M21 -6 49 0 21 7"
                  fill={metal}
                  stroke="#533a20"
                  strokeWidth="3"
                />
              )}
              <path
                d="M-12 -26H12L26 -12V12L12 26H-12L-26 12V-12Z"
                stroke="#172338"
                strokeWidth="4"
                fill={metal}
              />
              <path
                d="M-9 -21H9L21 -9V9L9 21H-9L-21 9V-9Z"
                stroke="#203041"
                strokeWidth="2"
                fill={form.color}
              />
              {sealFor(form.area).map((p, i) => (
                <polygon key={i} points={p.join(' ')} fill="#fff4d5" stroke="#203041" strokeWidth="1.5" />
              ))}
            </g>
          )}
          {gear === 'radio' && (
            <g stroke="#102541" strokeWidth="9">
              <path d="M369 187L396 80" fill="none" />
              <circle cx="396" cy="80" r="13" fill="#ffb540" />
              <path fill="none" d="M376 189Q370 254 310 250" />
              <rect x="293" y="242" width="32" height="16" rx="8" fill="#5496ce" />
              <circle cx="366" cy="193" r="33" fill="#1e4980" />
              <circle cx="366" cy="193" r="18" stroke="#5dfada" fill="#224162" />
            </g>
          )}
          {gear === 'pilot' && (
            <g fill="#2b5081" stroke="#142842" strokeWidth="10">
              <path d="M112 132Q228 72 375 117L367 86Q252 41 125 100Z" />
              {[165, 302].map((x) => (
                <g key={x}>
                  <ellipse cx={x} cy="91" rx="49" ry="33" fill="#59cbe1" />
                  <path stroke="#c6fcff" strokeLinecap="round" d={'M' + (x - 22) + ' 88l17 -12'} />
                </g>
              ))}
            </g>
          )}
          {gear === 'crown' && (
            <g fill="#fcb939" stroke="#734525" strokeWidth="5">
              <path d="M173 82L155 9L209 47L238 -14L274 45L328 9L307 81Q242 65 173 82Z" />
              <path d="M225 47L239 26L255 47L239 64Z" fill="#d8536f" />
            </g>
          )}
        </g>
      </g>
      {!portrait && stage >= 1 && (
        <g className="levik-signal" fill="#88ffff" stroke="#214971" strokeWidth="4">
          <path d="M461 279l8 24 24 7-24 8-8 23-8-23-23-8 23-7Z" />
        </g>
      )}
      {!portrait && stage >= 3 && (
        <g className="levik-drone" transform="translate(0 10)">
          <rect x="0" y="46" width="72" height="48" rx="21" fill="#91d0f9" stroke="#101c47" strokeWidth="6" />
          <rect x="13" y="56" width="52" height="27" rx="12" fill="#11264b" />
          <path stroke="#8affce" strokeWidth="7" d="M28 64v11m20-11v11" />
        </g>
      )}
      {form?.secret && !portrait && (
        <g className="levik-signal" fill={form.color} stroke="#fff1c8" strokeWidth="3">
          {[-1, 1].map((s) => (
            <path
              key={s}
              transform={'translate(' + (256 + s * 244) + ' 99)'}
              d="M0 -23 10 0 0 23 -10 0Z M-12 23 -6 32 -12 41 -18 32Z"
            />
          ))}
        </g>
      )}
      {mood === 'sleep' && (
        <text x="414" y="38" fill="#e1f4ff" fontSize="39" fontWeight="bold">
          zZ
        </text>
      )}
      {(mood === 'party' || mood === 'wave' || mood === 'happy') && !portrait && (
        <path
          className="levik-signal"
          fill="#ffdc72"
          d="M30 46l9 23 23 9-23 8-9 24-9-24-23-8 23-9ZM469 35l8 22 22 8-22 8-8 22-8-22-22-8 22-8Z"
        />
      )}
    </svg>
  )
}
