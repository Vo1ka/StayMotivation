import { type CSSProperties, useId, useLayoutEffect, useRef, useState } from 'react'
import { color } from './colors'
import { Arrow, Icon } from './Visuals'
import type { Tree, Talent } from './tree'
import type { RewardPick } from './showcase'
import './tree.css'

const step = (2 * Math.PI) / 7
const locations = [
  [102, 0],
  [183, -0.208],
  [183, 0.208],
  [263, 0],
  [273, -0.302],
  [341, 0],
]
function point(a: number, r: number) {
  return [400 + Math.sin(a) * r, 400 - Math.cos(a) * r]
}
function spot(branch: number, index: number) {
  const [r, offset] = locations[index]
  return point(step * branch + offset, r)
}
function position(branch: number, index: number) {
  const [x, y] = spot(branch, index)
  return { left: x / 8 + '%', top: y / 8 + '%' }
}
function nextNode(branch: Tree[number]) {
  const n = branch.nodes
  return [0, 1, 2, 3, 5, 4].find((i) => !n[i].earned && n[i].available) ?? 5
}

export function TreeLink({ tree, show }: { tree: Tree; show: () => void }) {
  return (
    <button type="button" className="tree-link" onClick={show}>
      <svg width="48" height="48" viewBox="-25 -25 50 50" aria-hidden="true">
        {tree.map((branch, i) => (
          <g key={i} transform={'rotate(' + (i * 360) / 7 + ')'}>
            <path d="M0 -4 V-17 M-4 -9 L0 -13 L4 -9" fill="none" stroke="#bc9762" />
            <path d="M0 -13 L-4 -18 0 -24 4 -18Z" fill={branch.skill.color} />
          </g>
        ))}
        <path d="M0 -7 7 0 0 7 -7 0Z" fill="#edc886" />
      </svg>
      <span>
        <strong>Древо развития</strong>
        <small>
          Открыто навыков · {tree.reduce((sum, b) => sum + b.count, 0)} из {tree.length * locations.length}
        </small>
      </span>
      <Arrow />
    </button>
  )
}

const cuts = [
  'M0 -46 37 -24 37 22 0 46 -37 22 -37 -24Z',
  'M0 -47 13 -33 32 -38 30 -18 42 -7 31 22 0 46 -31 22 -42 -7 -30 -18 -32 -38 -13 -33Z',
  'M0 -39 24 -32 43 -40 38 11 25 30 0 45 -25 30 -38 11 -43 -40 -24 -32Z',
  'M0 -49 22 -26 39 -22 44 7 25 34 0 47 -25 34 -44 7 -39 -22 -22 -26Z',
  'M0 -47 13 -23 38 -25 30 -5 46 7 20 18 16 37 0 46 -16 37 -20 18 -46 7 -30 -5 -38 -25 -13 -23Z',
  'M0 -47 20 -29 41 -43 36 -11 48 -5 31 24 0 48 -31 24 -48 -5 -36 -11 -41 -43 -20 -29Z',
]
// Build raised bevels along the edges of each stamped silhouette.
const facets = cuts.map((outline) => {
  const coords = outline.slice(1, -1).split(' ').map(Number)
  const points = Array.from({ length: coords.length / 2 }, (_, i) => [coords[2 * i], coords[2 * i + 1]])
  return points.map(([x, y], i) => {
    const [u, v] = points[(i + 1) % points.length]
    const light = (u - x - (v - y)) / (Math.SQRT2 * Math.hypot(u - x, v - y))
    return (
      <polygon
        key={i}
        points={[x, y, u, v, u * 0.86, v * 0.86, x * 0.86, y * 0.86].join(' ')}
        fill={light > 0 ? '#fff5cf' : '#140e16'}
        opacity={Math.abs(light) * 0.67}
      />
    )
  })
})
function Crest({ node, index }: { node: Talent; index: number }) {
  const id = useId(),
    metal = 'url(#' + id + ')'
  return (
    <span className="tree-crest" data-lit={node.earned ? 'earned' : node.available ? 'ready' : 'locked'}>
      <svg viewBox="-50 -50 100 100" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" x2=".45" y1="0" y2="1">
            {['#fbe3ad', '#7b5935', '#eec887', '#fff2bc', '#85603d', '#392e25', '#c39359'].map((stop, i) => (
              <stop key={i} offset={i / 6} stopColor={stop} />
            ))}
          </linearGradient>
        </defs>
        <path d={cuts[index]} fill="#060d16" stroke="#070910" strokeWidth="5" />
        <path d={cuts[index]} fill={metal} />
        {facets[index]}
        <path d={cuts[index]} transform="scale(.86)" fill="#0d1926" />
        <path
          d={cuts[index]}
          transform="scale(.74)"
          fill="currentColor"
          fillOpacity=".24"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path d="M0 -30 -22 -12 -22 9 0 31Z" fill="#fbf8cb" opacity=".09" />
        <path d="M-9 29 0 34 9 29 0 41Z" fill={metal} />
        {node.earned && <path d="M-9 -32 -3 -26 10 -37" stroke="#fff4ba" strokeWidth="4" fill="none" />}
      </svg>
      {node.hidden ? <b>?</b> : <Icon name={node.icon} />}
    </span>
  )
}
function Engraving({ tree, area }: { tree: Tree; area: number }) {
  return (
    <svg className="tree-etch" viewBox="0 0 800 800" aria-hidden="true">
      <g fill="none" stroke="#6b604c">
        {[70, 139, 220, 309, 380, 388].map((r) => (
          <circle
            key={r}
            cx="400"
            cy="400"
            r={r}
            strokeDasharray={r === 139 || r === 220 || r === 309 ? '1 6' : undefined}
            opacity={r === 380 ? 0.95 : 0.58}
          />
        ))}
        {Array.from({ length: 168 }, (_, i) => (
          <path
            key={i}
            d={i % 12 === 0 ? 'M400 10v23' : i % 3 === 0 ? 'M400 12v13' : 'M400 14v6'}
            transform={'rotate(' + (360 * i) / 168 + ' 400 400)'}
            stroke={i % 3 === 0 ? '#ab8c5a' : '#485166'}
            strokeWidth={i % 12 === 0 ? 3 : 1.6}
          />
        ))}
      </g>
      {tree.map(({ skill, nodes }, i) => (
        <g key={i} style={color(i)}>
          <g transform={'rotate(' + (360 * i) / 7 + ' 400 400)'}>
            <path
              d="M400 340Q305 204 239 65 Q400 -11 561 65 Q495 204 400 340"
              fill={skill.color}
              opacity={area === i ? 0.12 : 0.025}
            />
            <path
              d="M400 326 371 268 317 191 251 91 M400 326 429 268 483 191 549 91 M386 64 400 30 414 64"
              fill="none"
              stroke={skill.color}
              opacity=".35"
            />
            <path d="M400 32 394 19 400 8 406 19Z" fill={skill.color} />
            <path d="M400 329 400 298" stroke={skill.color} strokeWidth="3" />
          </g>
          {nodes.map((node, k) =>
            node.parents.map((parent) => {
              const from = spot(i, parent),
                to = spot(i, k)
              const mid = point(step * i + locations[parent][1], (locations[k][0] + locations[parent][0]) / 2)
              const d = 'M' + from.join(' ') + ' Q' + mid.join(' ') + ' ' + to.join(' ')
              const lit = nodes[parent].earned
              return (
                <g key={k + '-' + parent} fill="none">
                  <path d={d} stroke="#050a10" strokeWidth="9" />
                  <path
                    d={d}
                    stroke={lit ? skill.color : '#405065'}
                    strokeWidth={node.earned ? 5 : 2.5}
                    strokeDasharray={lit ? undefined : '5 4'}
                  />
                  {node.earned && <path d={d} stroke="#fff0ba" strokeWidth="1.25" />}
                </g>
              )
            }),
          )}
        </g>
      ))}
    </svg>
  )
}

type Props = {
  initialArea: number
  visit: (area: number) => void
  tree: Tree
  go: (page: number, area?: number) => void
  choose: (pick: RewardPick) => void
}
export function SkillTree({ tree, go, choose, visit, initialArea }: Props) {
  const [area, setArea] = useState(() =>
    initialArea >= 0
      ? initialArea
      : (tree.find((b) => b.count > 0 && b.count < b.nodes.length)?.skill.area ?? 0),
  )
  const branch = tree[area]
  const [index, setIndex] = useState(() => nextNode(branch))
  const [zoom, setZoom] = useState(1)
  const viewport = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null)
  const { nodes, skill } = branch,
    node = nodes[index]
  const total = tree.reduce((s, b) => s + b.count, 0)
  const status = (talent: Talent) =>
    talent.earned ? 'Открыто' : talent.available ? 'В процессе' : 'Заблокировано'
  function select(i: number, k = nextNode(tree[i])) {
    setArea(i)
    setIndex(k)
  }
  useLayoutEffect(() => {
    const el = viewport.current!
    const [x, y] = spot(area, index)
    el.scrollLeft = (x / 800) * el.scrollWidth - el.clientWidth / 2
    el.scrollTop = (y / 800) * el.scrollHeight - el.clientHeight / 2
  }, [zoom, area, index])
  return (
    <div className="skill-atlas" style={color(area)}>
      <div className="tree-toolbar">
        <button className="txt" onClick={() => go(2)}>
          ‹ Достижения
        </button>
        <span>
          Открыто{' '}
          <b>
            {total} / {tree.length * locations.length}
          </b>
        </span>
        <div role="group" aria-label="Масштаб карты">
          <button disabled={zoom <= 1} onClick={() => setZoom(zoom - 0.25)} aria-label="Уменьшить">
            −
          </button>
          <button onClick={() => setZoom(1)} aria-label="Сбросить масштаб">
            {Math.round(zoom * 100)}%
          </button>
          <button disabled={zoom >= 2} onClick={() => setZoom(zoom + 0.25)} aria-label="Увеличить">
            +
          </button>
        </div>
      </div>
      <div className="tree-branches" role="group" aria-label="Ветки развития">
        {tree.map(({ skill: s, count }, i) => (
          <button key={i} aria-pressed={i === area} style={color(i)} onClick={() => select(i)}>
            <Icon name={s.icon} n={17} />
            {s.name}
            <small>
              {count}/{nodes.length}
            </small>
          </button>
        ))}
      </div>
      <div className="tree-layout">
        <div
          className="tree-window"
          ref={viewport}
          onPointerDown={(e) => {
            drag.current = null
            if (e.pointerType === 'mouse' && e.button === 0)
              drag.current = {
                x: e.clientX,
                y: e.clientY,
                left: e.currentTarget.scrollLeft,
                top: e.currentTarget.scrollTop,
                moved: false,
              }
          }}
          onPointerMove={(e) => {
            const start = drag.current
            if (!start || e.buttons !== 1) return
            const dx = e.clientX - start.x,
              dy = e.clientY - start.y
            if (!start.moved && Math.hypot(dx, dy) > 6) {
              start.moved = true
              e.currentTarget.setPointerCapture(e.pointerId)
            }
            if (start.moved) {
              e.currentTarget.scrollLeft = start.left - dx
              e.currentTarget.scrollTop = start.top - dy
            }
          }}
          onClickCapture={(e) => {
            if (e.detail && drag.current?.moved) e.stopPropagation()
          }}
        >
          <div
            className="tree-map"
            style={{ width: zoom * 100 + '%', minWidth: zoom * 600, '--zoom': zoom } as CSSProperties}
          >
            <Engraving tree={tree} area={area} />
            <div className="tree-hub" aria-hidden="true">
              <Icon name="triple" n={28} />
            </div>
            {tree.map((b, i) =>
              b.nodes.map((n, k) => (
                <button
                  key={i + '-' + k}
                  type="button"
                  className="tree-node"
                  data-stage={k}
                  data-area={i}
                  aria-label={b.skill.name + ' · ' + n.name + ' · ' + status(n)}
                  title={b.skill.name + ' · ' + n.name}
                  aria-pressed={i === area && k === index}
                  onClick={() => select(i, k)}
                  style={{ ...color(i), ...position(i, k) }}
                >
                  <Crest node={n} index={k} />
                </button>
              )),
            )}
          </div>
        </div>
        <aside className="tree-info" aria-label="Выбранный навык">
          <div className="tree-spec" aria-live="polite">
            <div className="tree-rank">
              {skill.name} · {skill.total} XP
            </div>
            <Crest node={node} index={index} />
            <h2>{node.name}</h2>
            <div className="tree-state">
              {['Начальный', 'Обычный', 'Обычный', 'Редкий', 'Секретный', 'Легендарный'][index]} ·{' '}
              {status(node)}
            </div>
            <p>{node.hint}</p>
            {!node.hidden && (
              <>
                <div className="tree-value">
                  <span>{node.unit}</span>
                  <b>
                    {node.value} / {node.target}
                  </b>
                </div>
                <div className="tree-gauge">
                  <i style={{ width: Math.min(100, (node.value * 100) / node.target) + '%' }} />
                </div>
              </>
            )}
          </div>
          {node.parents.length > 0 && (
            <div className="tree-deps">
              <strong>Предыдущие навыки</strong>
              {node.parents.map((p) => (
                <button key={p} onClick={() => setIndex(p)}>
                  <Icon name={nodes[p].earned ? 'check' : 'arrow'} n={15} />
                  {nodes[p].name}
                </button>
              ))}
            </div>
          )}
          {nodes.some((n) => n.parents.includes(index)) && (
            <div className="tree-deps">
              <strong>Дальше по ветке</strong>
              {nodes.map(
                (n, k) =>
                  n.parents.includes(index) && (
                    <button key={k} onClick={() => setIndex(k)}>
                      <Icon name={n.earned ? 'check' : 'arrow'} n={15} />
                      {n.name}
                    </button>
                  ),
              )}
            </div>
          )}
          {node.prize && (
            <div className="tree-prize">
              <strong>
                {node.prize.slot === 'frame' ? 'Рамка' : 'Титул'} «{node.prize.label}»
              </strong>
              {node.earned ? (
                <button className="btn" onClick={() => choose(node.prize!)}>
                  Примерить в профиле
                </button>
              ) : (
                <span>Откроется вместе с навыком</span>
              )}
            </div>
          )}
          <button className="tree-levik" onClick={() => visit(area)}>
            <Icon name={skill.icon} n={18} />
            Лёвик · Эволюция сферы <Arrow />
          </button>
          <button className="btn primary" onClick={() => go(1, area)}>
            К целям сферы <Arrow />
          </button>
          <p className="tree-note">
            Навыки открываются автоматически. Пропуски не сбрасывают прогресс. Изменение записей пересчитывает
            ветки.
          </p>
        </aside>
      </div>
    </div>
  )
}
