import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Harbour } from './Harbour'
import { companion } from './companion'
import { Levik } from './Levik'
import { Icon, Arrow } from './Visuals'
import { color } from './colors'
import { port } from './world'
import type { Overview } from './model'
import './world.css'

type Props = {
  initialArea: number
  model: Overview
  go: (page: number, area?: number) => void
  visit: (area: number) => void
}
export function WorldPage({ model, go, visit, initialArea }: Props) {
  const actual = useMemo(() => port(model), [model])
  const pet = useMemo(() => companion(model), [model])
  const [area, select] = useState(initialArea >= 0 ? initialArea : (pet.form?.area ?? actual.home))
  const [preview, setPreview] = useState(false)
  const [night, setNight] = useState(false)
  const [large, enlarge] = useState(false)
  const scene = useMemo(() => (preview ? port(model, true) : actual), [actual, preview, model])
  const island = actual.islands[area]
  const { name, skill, upgrades, count, next } = island
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null)
  const windowRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = windowRef.current!
    function center() {
      el.scrollLeft = (el.scrollWidth * island.x) / 1200 - el.clientWidth / 2
      el.scrollTop = (el.scrollHeight * (island.y - 25)) / 700 - el.clientHeight / 2
    }
    center()
    if (!window.ResizeObserver) return
    const resize = new ResizeObserver(center)
    resize.observe(el)
    return () => resize.disconnect()
  }, [island, large])
  return (
    <section className="personal-world" style={color(area)} aria-label="Воздушный порт">
      <div className="port-controls">
        <div role="group" aria-label="Состояние города">
          <button aria-pressed={!preview} onClick={() => setPreview(false)}>
            Мой город
          </button>
          <button aria-pressed={preview} onClick={() => setPreview(true)}>
            Расцвет
          </button>
        </div>
        <span>
          {preview
            ? 'Предпросмотр всех построек'
            : actual.populated + ' из 7 островов · ' + actual.built + ' из ' + actual.capacity + ' улучшений'}
        </span>
        <div>
          <button
            aria-pressed={night}
            onClick={() => setNight(!night)}
            title={night ? 'Вернуть закат' : 'Включить ночные огни'}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M17 13A8 8 0 0 1 7 3a8 8 0 1 0 10 10Z" />
            </svg>{' '}
            Ночь
          </button>
          <button aria-pressed={large} onClick={() => enlarge(!large)}>
            {large ? 'Общий вид' : 'Приблизить'}
          </button>
        </div>
      </div>
      <div className="port-layout">
        <div className="port-chart">
          <div
            className="port-viewport"
            ref={windowRef}
            data-large={large}
            tabIndex={0}
            role="group"
            aria-label="Карта островов"
            onPointerDown={(e) => {
              const el = e.currentTarget
              drag.current = null
              if (
                e.pointerType === 'mouse' &&
                e.button === 0 &&
                (el.clientWidth < el.scrollWidth || el.clientHeight < el.scrollHeight)
              )
                drag.current = {
                  x: e.clientX,
                  y: e.clientY,
                  left: el.scrollLeft,
                  top: el.scrollTop,
                  moved: false,
                }
            }}
            onPointerMove={(e) => {
              const origin = drag.current
              if (!origin || e.buttons !== 1) return
              const dx = e.clientX - origin.x,
                dy = e.clientY - origin.y
              if (!origin.moved && Math.hypot(dx, dy) > 6) {
                origin.moved = true
                e.currentTarget.setPointerCapture(e.pointerId)
              }
              if (origin.moved) {
                e.currentTarget.scrollLeft = origin.left - dx
                e.currentTarget.scrollTop = origin.top - dy
              }
            }}
            onClickCapture={(e) => {
              if (e.detail && drag.current?.moved) e.stopPropagation()
            }}
          >
            <div className="port-stage">
              <Harbour world={scene} night={night} area={area} />
              {scene.islands.map((site) => (
                <button
                  type="button"
                  className="port-pin"
                  key={site.skill.area}
                  style={{ ...color(site.skill.area), left: site.x / 12 + '%', top: (site.y + 88) / 7 + '%' }}
                  data-area={site.skill.area}
                  aria-label={site.skill.name + ' · ' + site.name}
                  aria-pressed={site.skill.area === area}
                  onClick={() => select(site.skill.area)}
                >
                  <span>{site.skill.name}</span>
                </button>
              ))}
              <button
                type="button"
                className="port-pet"
                onClick={() => visit(area)}
                aria-label={'Лёвик · ' + skill.name + ' · Примерить облик'}
                title="Открыть гардероб"
                style={{ left: (island.x - 108) / 12 + '%', top: (island.y - 86) / 7 + '%' }}
              >
                <Levik outfit={pet.outfit} form={pet.form} stage={pet.stage} mood="calm" />
              </button>
            </div>
          </div>
          <div className="port-index" role="group" aria-label="Выбрать остров">
            {actual.islands.map(({ skill: s, count: built }) => (
              <button
                style={color(s.area)}
                key={s.area}
                title={s.name}
                aria-label={s.name + ' · ' + built + ' из 6'}
                aria-pressed={s.area === area}
                onClick={() => select(s.area)}
              >
                <Icon name={s.icon} n={20} />
                <span>{s.name}</span>
                <span className="port-meter" aria-hidden="true">
                  {upgrades.map((_, k) => (
                    <i key={k} data-built={k < built} />
                  ))}
                </span>
              </button>
            ))}
          </div>
          <div className="port-fleet">
            <Icon name="orbit" n={26} />
            <div>
              <strong>{actual.fleet.name}</strong>
              <small>
                {actual.nextShip
                  ? 'Следом · ' + actual.nextShip.name + ' за ' + actual.nextShip.at + ' наград в коллекции'
                  : 'Весь флот в небе'}
              </small>
            </div>
            <button className="txt" onClick={() => go(2)}>
              Награды · {actual.medals} <Arrow />
            </button>
          </div>
        </div>
        <aside className="port-inspector">
          <div aria-live="polite">
            <div className="port-kicker">
              {skill.name} · {skill.total} XP
            </div>
            <h2>{name}</h2>
            {preview && (
              <p className="port-notice">На карте показан расцвет города. Здесь — твой текущий прогресс.</p>
            )}
            <div className="port-next">
              {next ? (
                <>
                  <strong>Дальше · {next.building}</strong>
                  <p>{next.node.hint}</p>
                  {!next.node.hidden && (
                    <small>
                      {next.node.unit} · {next.node.value} / {next.node.target}
                    </small>
                  )}
                </>
              ) : (
                <strong>Остров полностью обустроен</strong>
              )}
            </div>
            <div className="port-count">
              <strong>Постройки</strong>
              <span>
                {count} / {upgrades.length}
              </span>
            </div>
            <ul className="port-buildings">
              {upgrades.map(({ node, building, built }, i) => (
                <li data-built={built} key={i}>
                  <span className="port-seal" aria-label={built ? 'Открыто' : 'Закрыто'}>
                    {built ? <Icon name="check" n={15} /> : <span>◇</span>}
                  </span>
                  <span>
                    {node.hidden ? 'Тайная постройка' : building}
                    <small>{node.name}</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <button className="btn primary" onClick={() => go(1, area)}>
            К целям сферы <Arrow />
          </button>
          <button className="txt port-branch" onClick={() => go(7, area)}>
            К ветке развития <Arrow />
          </button>
        </aside>
      </div>
    </section>
  )
}
