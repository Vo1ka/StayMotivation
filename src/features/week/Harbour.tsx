import { memo, useId } from 'react'
import type { Island, Port } from './world'

const shadow = '#10162a',
  steel = '#344363',
  iron = '#222e49',
  brass = '#bf8551',
  gold = '#ffd08a',
  glow = '#fff4c6'
const sides = [-1, 1]
const times = (n: number) => Array.from({ length: n }, (_, i) => i)
function Sky({ night, id }: { night: boolean; id: string }) {
  const skies = night
    ? ['#060e24', '#13295a', '#45599a', '#5d6596', '#142d52']
    : ['#101834', '#484881', '#c87988', '#ffc181', '#634465']
  const rocks = night
    ? ['#394881', '#243567', '#142346', '#0c1830']
    : ['#b26b7a', '#814e71', '#47385e', '#221f40']
  return (
    <>
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          {skies.map((c, i) => (
            <stop key={i} offset={[0, 0.22, 0.46, 0.59, 1][i]} stopColor={c} />
          ))}
        </linearGradient>
        <radialGradient id={id + 'halo'}>
          <stop stopColor={night ? '#a1ebff' : '#fff496'} stopOpacity=".78" />
          <stop offset="1" stopColor={night ? '#6189ee' : '#ff9b66'} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + 'sun'} x2="0" y2="1">
          <stop stopColor="#fffbd7" />
          <stop offset="1" stopColor="#ffba72" />
        </linearGradient>
        <path
          id={id + 'cloud'}
          d="M0 0 32 -4Q41 -16 65 -15Q82 -44 117 -26Q146 -28 157 -11L190 -7 232 0 113 3 98 7 11 5Z"
        />
      </defs>
      <path fill={'url(#' + id + 'sky)'} d="M0 0H1200V700H0Z" />
      <circle cx="406" cy="254" r="288" fill={'url(#' + id + 'halo)'} />
      {times(night ? 170 : 62).map((i) => (
        <circle
          key={i}
          cx={(i * 773 + 83) % 1200}
          cy={(i * 127 + i * i * 41) % 350}
          r={i % 13 === 0 ? 1.65 : 0.8}
          fill="#f3faff"
          opacity={0.25 + (i % 5) * 0.14}
        />
      ))}
      <g transform="translate(406 254)">
        <circle r="84" fill={night ? '#d4ecff' : 'url(#' + id + 'sun)'} />
        {night ? (
          <g fill="#9ab4e4" opacity=".58">
            <circle cx="-24" cy="-27" r="23" />
            <circle cx="35" cy="12" r="17" />
            <circle cx="-10" cy="41" r="10" />
          </g>
        ) : (
          <path
            d="M-83 12H83L82 15H-82Z M-79 27H79L77 32H-77Z M-72 43H72L67 50H-67Z M-59 60H59L48 69H-48Z"
            fill="#ec937c"
          />
        )}
        <g fill="none" stroke="#ffeaca">
          <circle r="97" opacity=".33" />
          <circle r="110" strokeDasharray="1 9" opacity=".5" />
        </g>
      </g>
      {times(16).map((i) => (
        <use
          key={i}
          href={'#' + id + 'cloud'}
          transform={
            'translate(' +
            (((i * 193) % 1400) - 200) +
            ' ' +
            (60 + ((i * 89) % 330)) +
            ') scale(' +
            (1 + (i % 3) * 0.56) +
            ' ' +
            (0.37 + (i % 4) * 0.19) +
            ')'
          }
          fill={night ? '#7295d8' : '#ffc396'}
          opacity={0.12 + (i % 3) * 0.07}
        />
      ))}
      {rocks.map((rock, k) => {
        const y = 330 + k * 86
        return (
          <g key={rock}>
            <path
              d={
                'M0 710 ' +
                times(34)
                  .map(
                    (i) =>
                      'L' +
                      i * 38 +
                      ' ' +
                      (y +
                        Math.sin(i * 0.8 + k * 2) * 44 +
                        ((i * 193 + k * 23) % 47) -
                        70 * Math.cos(i * 0.19)),
                  )
                  .join(' ') +
                'V710Z'
              }
              fill={rock}
            />
            {times(47).map((i) => {
              const x = i * 27 - 12,
                top = y - ((i * 79 + k * 17) % 92) + 42 * Math.sin(i * 0.22 + k) + 17
              return (
                <g key={i} transform={'translate(' + x + ' ' + top + ')'}>
                  <path fill={rock} d="M0 130V14H5V0H21V8H30V130Z" />
                  {i % 4 === 0 && <path d="M9 10V-27H11V10M15 5V-10H18V5" fill={rock} />}
                  <path
                    d="M8 21h5m5 0h3m-13 9h3m3 0h7M6 57h4m4 0h3"
                    stroke={night ? '#b4d7ff' : '#ffb580'}
                    strokeWidth="2"
                    opacity={0.25 + k * 0.11}
                  />
                </g>
              )
            })}
          </g>
        )
      })}
      {times(8).map((i) => (
        <use
          key={i}
          href={'#' + id + 'cloud'}
          transform={'translate(' + (i * 173 - 160) + ' ' + (547 + ((i * 37) % 175)) + ') scale(2.1 .7)'}
          fill="#7282ab"
          opacity=".1"
        />
      ))}
    </>
  )
}
function Airship({ golden = false }: { golden?: boolean }) {
  return (
    <g className="port-airship" strokeLinejoin="round">
      <path d="M-44 1 -76 -18 -72 -1 -78 11Z" fill={iron} stroke={brass} strokeWidth="2" />
      <path
        d="M-64 0Q-48 -26 11 -24 Q53 -22 66 -2 Q60 17 10 21 Q-37 23 -64 0Z"
        fill={golden ? '#eea343' : '#a95747'}
        stroke={shadow}
        strokeWidth="3"
      />
      <path d="M-61 -1Q0 -37 64 -3 Q47 -28 -8 -23 Q-43 -21 -61 -1" fill={golden ? '#fff5b0' : '#ffb978'} />
      <path d="M-61 1Q0 21 64 0 Q53 20 9 21 Q-41 22 -61 1" fill={iron} />
      <g fill="none" stroke={gold} strokeWidth="1.5">
        <path d="M-61 0Q-10 -12 64 -3 M-61 0Q-8 9 63 0M-35 -17Q-24 0 -33 15L-20 27M0 -23Q11 2 0 21V27M30 -21Q39 0 29 18L18 27" />
      </g>
      <path d="M-28 25H27L17 35H-19Z" fill={shadow} stroke={brass} strokeWidth="2" />
      <path stroke={glow} strokeWidth="3" strokeDasharray="4 3" d="M-18 29H17" />
      <circle cx="58" cy="-2" r="4" fill={glow} />
    </g>
  )
}
function Flight({ ships }: { ships: number }) {
  return (
    <>
      {ships >= 1 && (
        <g transform="translate(73 91)">
          <g className="port-airship">
            <path d="M-9 12 -5 33H5L9 12" fill="none" stroke={gold} />
            <path fill="#ed9364" d="M0 20Q-33 -12 -13 -25Q0 -33 13 -25Q33 -12 0 20" />
            <path fill="#ffdf92" d="M0 20Q-14 -25 0 -29Q14 -25 0 20" />
            <path d="M-7 30H7L5 38H-5Z" fill={iron} stroke={gold} />
          </g>
        </g>
      )}
      {ships >= 2 && (
        <g transform="translate(793 90)">
          <Airship golden={ships === 4} />
        </g>
      )}
      {ships >= 3 && (
        <g transform="translate(1121 270) scale(-.61 .61)">
          <Airship />
        </g>
      )}
    </>
  )
}
function Lines({ islands }: { islands: Island[] }) {
  return (
    <g fill="none">
      {[
        [0, 2],
        [2, 5],
        [1, 3],
        [3, 4],
        [4, 6],
        [0, 1],
        [2, 3],
        [5, 6],
      ].map(([i, j]) => {
        const a = islands[i],
          b = islands[j],
          bend = (a.y + b.y) * 0.5 + (a.y === b.y ? 100 : 75)
        const d = 'M' + a.x + ' ' + a.y + ' Q' + (a.x + b.x) * 0.5 + ' ' + bend + ' ' + b.x + ' ' + b.y
        return (
          <g key={i + '-' + j}>
            <path d={d} stroke={shadow} strokeWidth="5" />
            <path d={d} stroke={brass} strokeWidth="1.4" />
            <path d={d} transform="translate(0 11)" stroke={iron} strokeWidth="3" />
            <path
              d={d}
              transform="translate(0 11)"
              stroke={a.upgrades[0].built && b.upgrades[0].built ? glow : '#8390a0'}
              strokeWidth="3"
              strokeDasharray="3 15"
            />
          </g>
        )
      })}
    </g>
  )
}
function Monument({ area, c, accent }: { area: number; c: string; accent: string }) {
  switch (area) {
    case 0:
      return (
        <g>
          <circle cy="-69" r="52" fill={shadow} stroke={brass} strokeWidth="5" />
          {[46, 38, 33, 26].map((r) => (
            <circle key={r} cy="-69" r={r} fill="none" stroke={steel} strokeWidth="2" />
          ))}
          <path d="M-6 -69 -37 -99 -18 -111 -2 -68 38 -51 28 -34Z" fill="#a0c1db" opacity=".23" />
          <circle cy="-69" r="20" fill={c} />
          <circle cy="-69" r="6" fill={shadow} />
          <path d="M37 -72 22 -41 8 -34" stroke={gold} fill="none" strokeWidth="5" />
          {sides.map((s) => (
            <g key={s} transform={'scale(' + s + ' 1)'}>
              <rect x="39" y="-62" width="30" height="62" fill={iron} stroke={brass} strokeWidth="2" />
              {[
                [-47, 8],
                [-20, 12],
              ].map(([cy, r]) => (
                <g key={cy}>
                  <circle cx="54" cy={cy} r={r} fill={shadow} stroke={accent} strokeWidth="2" />
                  <circle cx="54" cy={cy} r={r * 0.4} fill={c} />
                </g>
              ))}
            </g>
          ))}
          <path fill={shadow} d="M-39 0V-26H39V0Z" />
          {times(12).map((i) => (
            <path
              key={i}
              d={'M' + (i * 6 - 33) + ' -3v-' + (4 + ((i * 13) % 19))}
              stroke={accent}
              strokeWidth="4"
            />
          ))}
        </g>
      )
    case 1:
      return (
        <g>
          <path fill={steel} stroke={gold} strokeWidth="2" d="M-72 -50 72 -50 52 0H-52Z" />
          <ellipse cy="-52" rx="74" ry="27" fill={shadow} stroke={accent} strokeWidth="7" />
          <ellipse cy="-52" rx="58" ry="19" fill="#604338" stroke={glow} strokeWidth="2" />
          <ellipse cy="-52" rx="44" ry="12" fill={c} />
          <path d="M-58 -20Q0 3 58 -20" stroke={shadow} strokeWidth="12" fill="none" />
          <path d="M-58 -20Q0 3 58 -20" stroke={gold} strokeWidth="6" strokeDasharray="4 5" fill="none" />
          {sides.map((s) => (
            <g key={s} transform={'scale(' + s + ' 1)'}>
              <path d="M64 -60 59 -106" stroke={brass} strokeWidth="5" />
              <rect x="47" y="-115" width="24" height="15" fill={glow} stroke={iron} strokeWidth="3" />
            </g>
          ))}
          <path
            d="M-43 -91 H-24L-16 -104 -7 -77 4 -124 13 -84 19 -94H44"
            fill="none"
            stroke="#ff974b"
            strokeWidth="10"
            opacity=".35"
          />
          <path
            d="M-43 -91 H-24L-16 -104 -7 -77 4 -124 13 -84 19 -94H44"
            fill="none"
            stroke={glow}
            strokeWidth="4"
          />
        </g>
      )
    case 2:
      return (
        <g>
          <path d="M-37 -72 43 -117" stroke={shadow} strokeWidth="22" />
          <path d="M0 -92 52 -122" stroke={brass} strokeWidth="27" />
          <path d="M-2 -98 50 -128" stroke={gold} strokeWidth="4" />
          <path d="M51 -142 68 -111" stroke={iron} strokeWidth="10" />
          <path d="M-56 -41A56 56 0 0 1 56 -41Z" fill={c} stroke={shadow} strokeWidth="4" />
          <path d="M0 -97Q32 -80 27 -41H56Q52 -92 0 -97" fill={steel} />
          <path
            d="M0 -98Q-31 -81 -26 -44M0 -98V-40M0 -98Q30 -81 26 -41"
            fill="none"
            stroke={gold}
            strokeWidth="3"
          />
          <path d="M-53 -44H53V0H-53Z" fill={iron} />
          <path d="M-62 -44H62 M-57 -8H57" stroke={brass} strokeWidth="8" />
          {times(7).map((i) => (
            <path
              key={i}
              transform={'translate(' + (i * 14 - 42) + ' -15)'}
              fill={glow}
              d="M-4 0V-13Q0 -21 4 -13V0Z"
            />
          ))}
        </g>
      )
    case 3:
      return (
        <g>
          {[-44, 40, 59].map((x, i) => (
            <g key={x} transform={'translate(' + x + ' 0)'}>
              <rect x="-7" y={-102 + i * 14} height={102 - i * 14} width="14" fill={iron} />
              <path d={'M-10 ' + (-102 + i * 14) + 'h20'} stroke={brass} strokeWidth="8" />
              <path d={'M-7 ' + (-90 + i * 14) + 'h14'} stroke={gold} strokeWidth="3" />
            </g>
          ))}
          <path
            d="M-74 0V-40L-40 -59V-39L-18 -53H20L64 -38V0Z"
            fill={steel}
            stroke={shadow}
            strokeWidth="3"
          />
          <path d="M-66 -20H56" stroke={gold} strokeWidth="13" strokeDasharray="5 6" />
          <path d="M-30 0V-100L0 -136 30 -100V0Z" stroke={brass} strokeWidth="4" fill={iron} />
          <path d="M-34 -99 0 -138 34 -99Z" fill={c} />
          <path d="M0 -138V-152" stroke={gold} strokeWidth="3" />
          <circle cy="-68" r="26" fill={glow} stroke={brass} strokeWidth="5" />
          <circle cy="-68" r="20" stroke={iron} strokeWidth="3" strokeDasharray="2 8.47" fill="none" />
          <path d="M-10 -77 0 -68 14 -74" stroke={iron} strokeWidth="4" fill="none" />
          <path d="M-20 -32V-4 M20 -32V-4" stroke={gold} strokeDasharray="5 3" strokeWidth="6" />
          <path d="M0 -32V-3" stroke={accent} strokeWidth="6" />
        </g>
      )
    case 4:
      return (
        <g>
          <path d="M-58 0V-40Q0 -160 58 -40V0" fill="#48243f" stroke={gold} strokeWidth="4" />
          <path
            d="M-70 -45Q-22 -90 0 -128Q22 -90 70 -45L31 -63 0 -94 -31 -63Z"
            fill={c}
            stroke={brass}
            strokeWidth="3"
          />
          {[-52, -35, 35, 52].map((x) => (
            <rect key={x} x={x - 3} y="-48" width="6" height="48" fill={gold} />
          ))}
          <path
            d="M0 -14 -29 -46 -24 -62 -11 -65 0 -55 11 -65 24 -62 29 -46Z"
            fill={c}
            stroke={gold}
            strokeWidth="2"
          />
          <path d="M0 -14 -14 -45 0 -55 14 -45Z" fill="#ffb5a2" />
          <path d="M-61 -38V-16M61 -38V-16" stroke={gold} strokeWidth="2" />
          <path d="M-61 -29l5 8-5 8-5-8ZM61 -29l5 8-5 8-5-8Z" fill={glow} />
          <path d="M-64 -6H64" stroke={brass} strokeWidth="7" />
        </g>
      )
    case 5:
      return (
        <g>
          <path
            d="M-39 0Q-1 -11 -14 -41L-47 -78 -7 -57 3 -103 7 -59 47 -85 21 -49Q7 -9 36 0Z"
            fill="#64384a"
            stroke={brass}
            strokeWidth="4"
          />
          {[
            [19, -100, 37],
            [-33, -78, 33],
            [51, -72, 26],
            [-7, -109, 24],
            [-58, -59, 18],
            [0, -72, 19],
          ].map(([x, y, r], i) => (
            <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
              <circle r={r} fill={i % 2 ? '#724aa7' : c} />
              {times(12).map((j) => (
                <path
                  key={j}
                  d="M0 -9 12 -5 5 7 -5 8 -13 -3Z"
                  transform={
                    'translate(' +
                    r * 0.76 * Math.sin(j * 3.86) +
                    ' ' +
                    r * 0.65 * Math.cos(j * 3.86) +
                    ') scale(' +
                    r / 29 +
                    ')'
                  }
                  fill={['#9c75cd', '#b896ec', '#e5bdec', '#7856b0'][j % 4]}
                />
              ))}
              <circle cy={-r * 0.31} cx={-r * 0.2} r={r * 0.67} fill="#cca0e2" opacity=".87" />
              {times(7).map((j) => (
                <circle
                  key={j}
                  cx={r * 0.74 * Math.sin(j * 6.86)}
                  cy={r * 0.77 * Math.cos(j * 6.86)}
                  r="2"
                  fill={glow}
                />
              ))}
              <path d={'M0 0v' + (36 + (i % 3) * 9)} stroke={gold} strokeWidth="1.5" />
              <circle cy={36 + (i % 3) * 9} r="3" fill={glow} />
            </g>
          ))}
        </g>
      )
    default:
      return (
        <g>
          <path d="M-42 -68Q-38 -114 0 -118Q38 -114 42 -68" fill={c} stroke={iron} strokeWidth="3" />
          <path d="M0 -139V-95" stroke={brass} strokeWidth="4" />
          <path d="M-61 0V-68H61V0Z" fill={iron} />
          {times(6).map((i) => (
            <g key={i} transform={'translate(' + (i * 20 - 50) + ' 0)'}>
              <rect x="-6" y="-65" width="12" height="56" fill={brass} />
              <rect x="-5" y="-62" width="5" height="54" fill={gold} />
            </g>
          ))}
          <path d="M-72 -68 0 -103 72 -68Z" fill={steel} stroke={gold} strokeWidth="5" />
          <path d="M-67 -6H67" stroke={accent} strokeWidth="12" />
          <path d="M0 -94 9 -84 0 -74 -9 -84Z" fill={glow} />
        </g>
      )
  }
}
function Jetty({ island, selected }: { island: Island; selected: boolean }) {
  const { x, y, skill, upgrades } = island
  const [beacon, town, hall, engine, stars, spire] = upgrades.map((u) => u.built)
  const c = skill.color
  const metal = useId().replace(/[^a-zA-Z0-9]/g, '') + '-paint'
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <defs>
        <linearGradient id={metal} x1="0" x2="1" y1=".15" y2=".75">
          <stop stopColor="#f8eaca" />
          <stop offset=".27" stopColor={c} />
          <stop offset=".66" stopColor={c} />
          <stop offset="1" stopColor="#2b2949" />
        </linearGradient>
      </defs>
      {selected && (
        <g fill="none" stroke={glow}>
          <ellipse rx="120" ry="37" cy="5" strokeDasharray="3 7" strokeWidth="2" />
          <path d="M-112 -14 -127 5 -112 24 M112 -14 127 5 112 24" strokeWidth="3" />
        </g>
      )}
      {stars && (
        <g transform="translate(-79 -136)" className="port-stars">
          <path d="M-18 25 0 0 25 12 41 -15" fill="none" stroke={glow} />
          {[
            [-18, 25],
            [0, 0],
            [25, 12],
            [41, -15],
          ].map(([u, v]) => (
            <path
              key={u}
              transform={'translate(' + u + ' ' + v + ')'}
              d="M0 -7 2 -2 6 0 2 2 0 7 -2 2 -6 0 -2 -2Z"
              fill={glow}
            />
          ))}
        </g>
      )}
      <path d="M-101 0 -73 33 -46 41 -26 64 -11 60 3 82 22 53 46 46 61 24 83 21 104 0Z" fill={shadow} />
      <path fill={steel} d="M-93 9 -67 30 -47 31 -24 58 -33 27 -12 32 1 77 9 23 37 26 22 44 66 8Z" />
      <path fill={iron} d="M-46 26 -20 51 -28 18 2 66 15 26 33 23 28 43 63 17Z" />
      <path d="M-102 0Q0 42 102 0L91 12Q0 52 -91 12Z" fill={brass} />
      <path d="M-78 14Q0 42 78 14" stroke={beacon ? c : steel} fill="none" strokeWidth="5" />
      <path d="M-23 32H23L13 49H-13Z" fill={shadow} stroke={brass} strokeWidth="2" />
      <path d="M-10 38H10" stroke={beacon ? glow : steel} strokeWidth="4" strokeDasharray="3 2" />
      {sides.map((s) => (
        <g key={s} transform={'scale(' + s + ' 1)'}>
          <path d="M30 22 68 15 50 42 29 47Z" fill={iron} stroke={brass} strokeWidth="2" />
          {engine && (
            <g transform="translate(52 34)">
              <path d="M-11 0 0 47 11 0Z" fill="#6ee9fc" opacity=".65" />
              <path d="M-5 0 0 33 5 0Z" fill="#c5f9ff" />
              <circle r="19" fill={shadow} stroke={gold} strokeWidth="3" />
              <g className="port-rotor">
                {times(6).map((i) => (
                  <path key={i} transform={'rotate(' + 60 * i + ')'} d="M0 -4 -6 -11 2 -15 5 -11Z" fill={c} />
                ))}
              </g>
              <circle r="5" fill={glow} />
            </g>
          )}
        </g>
      ))}
      {sides.map((side) => (
        <g key={side} transform={'scale(' + side + ' 1)'}>
          <path d="M19 48 10 69 14 48 25 37 41 36 26 45Z" fill="#624860" />
          <path d="M19 56V78M30 43V58" stroke={brass} strokeWidth="1.7" />
          <path d="M15 49H22M27 48H34" stroke={beacon ? gold : steel} strokeWidth="3" />
        </g>
      ))}
      <ellipse rx="105" ry="18" fill={iron} stroke="#0a1121" strokeWidth="4" />
      <ellipse rx="97" ry="12" fill={beacon ? '#566076' : '#353f54'} />
      <path d="M-102 -2Q0 34 102 -2" stroke={beacon ? gold : '#637085'} fill="none" strokeWidth="3" />
      {town &&
        sides.map((s) => (
          <g key={s} transform={'scale(' + s + ' 1)'}>
            {times(3).map((i) => {
              const h = 35 + ((skill.area * 23 + i * 47 + s * 16 + 35) % 56)
              return (
                <g key={i} transform={'translate(' + (48 + 16 * i) + ' 0)'}>
                  <path
                    d={'M-10 0V-' + h + 'h20V0Z'}
                    fill={i % 2 ? steel : iron}
                    stroke={shadow}
                    strokeWidth="2"
                  />
                  <path d={'M-11 -' + h + 'h22'} stroke={c} strokeWidth="4" />
                  <path
                    d={'M-4 -6v-' + (h - 10) + 'M4 -7v-' + (h - 16)}
                    stroke={gold}
                    strokeWidth="4"
                    strokeDasharray="4 5"
                  />
                </g>
              )
            })}
          </g>
        ))}
      {hall ? (
        <Monument area={skill.area} accent={c} c={'url(#' + metal + ')'} />
      ) : (
        <g>
          <g opacity={beacon ? 0.41 : 0.25}>
            <Monument area={skill.area} accent={c} c={'url(#' + metal + ')'} />
          </g>
          <path
            d="M-38 0V-89H-28V0 M-55 -78H49 M-38 -99 35 -78 M-28 -78 -38 -57 -28 -39 -38 -21 -28 -4"
            fill="none"
            stroke={shadow}
            strokeWidth="4"
          />
          <path d="M-52 -78H49 M-38 -98 35 -78 M-33 0V-89" fill="none" stroke={brass} strokeWidth="2" />
          <path d="M27 -78V-43" stroke={iron} strokeWidth="2" />
          <path d="M17 -43H37V-26H17Z" fill={iron} stroke={brass} strokeWidth="2" />
          <path fill={iron} stroke={shadow} strokeWidth="2" d="M-67 1V-19H-54V-28H-9V-17H9V-10H50V1Z" />
          <path d="M-57 -8H-16" stroke={beacon ? gold : '#6f7485'} strokeWidth="5" strokeDasharray="5 6" />
        </g>
      )}
      <g transform="translate(-82 -6)">
        <path d="M-7 0 -4 -37H4L7 0Z" stroke={shadow} strokeWidth="2" fill={brass} />
        <path d="M-8 -49H8V-35H-8Z" fill={beacon ? glow : iron} stroke={shadow} strokeWidth="3" />
        {beacon && (
          <>
            <circle cy="-42" r="18" fill={glow} opacity=".18" />
            <path d="M-4 -56H4L0 -64Z" fill={c} />
          </>
        )}
      </g>
      {spire && (
        <g transform="translate(80 0)">
          <path d="M-7 0 0 -138 7 0Z" fill={gold} stroke={brass} strokeWidth="2" />
          <path d="M0 -130 34 -119 0 -109Z" fill={c} stroke={gold} strokeWidth="2" />
          <path d="M0 -158 9 -142 0 -130 -9 -142Z" fill={glow} stroke={gold} strokeWidth="2" />
        </g>
      )}
    </g>
  )
}

export const Harbour = memo(function Harbour({
  world,
  night,
  area,
}: {
  world: Port
  night: boolean
  area: number
}) {
  const id = 'sky' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg className="harbour-art" aria-hidden="true" viewBox="0 0 1200 700" xmlns="http://www.w3.org/2000/svg">
      <Sky night={night} id={id} />
      <Flight ships={world.ships} />
      <Lines islands={world.islands} />
      {world.islands.map((island) => (
        <Jetty key={island.skill.area} island={island} selected={area === island.skill.area} />
      ))}
    </svg>
  )
})
