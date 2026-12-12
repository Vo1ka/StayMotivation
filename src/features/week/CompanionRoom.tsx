import { activeForm, leadingForm, ranks, type Evolution } from './evolution'
import { color } from './colors'
import './evolution.css'
import { Viewer } from './Viewer'
import { useEffect, useState, useMemo } from 'react'
import { companion, residentMood, type Reaction } from './companion'
import type { Overview } from './model'
import type { Save } from './Forms'
import { Levik } from './Levik'
import { Icon } from './Visuals'
import './companion.css'

const night = () => new Date().getHours() < 6 || new Date().getHours() >= 23
function useMood(model: Overview) {
  const [quiet, setQuiet] = useState(night)
  useEffect(() => {
    const timer = setInterval(() => setQuiet(night()), 60000)
    return () => clearInterval(timer)
  }, [])
  return residentMood(model, quiet)
}

export function HeroLevik({
  model,
  reaction,
  open,
}: {
  model: Overview
  reaction?: Reaction
  open: () => void
}) {
  const pet = companion(model)
  const idle = useMood(model)
  const mood = reaction ?? idle
  return (
    <button
      className="hero-levik"
      onClick={open}
      aria-label={'Лёвик · ' + pet.level.name + ' · Открыть гардероб'}
      title={mood.line}
    >
      <span className="levik-tag">
        Лёвик <Icon name="arrow" n={13} />
      </span>
      <Levik
        key={reaction?.line ?? 'idle'}
        outfit={pet.outfit}
        form={pet.form}
        stage={pet.stage}
        mood={mood.mood}
      />
    </button>
  )
}

const slots = { gear: 'Гарнитура', scarf: 'Шарф' }
export function CompanionRoom({
  model,
  busy,
  save,
  area,
}: {
  model: Overview
  busy: boolean
  save: Save
  area?: number
}) {
  const pet = useMemo(() => companion(model), [model]),
    idle = useMood(model)
  const [draft, setDraft] = useState(pet.outfit)
  const [volume, setVolume] = useState(false)
  const [aspect, setAspect] = useState<number | null>(area ?? pet.choice)
  const [future, setFuture] = useState(false)
  const [slot, setSlot] = useState<keyof typeof slots | 'evolution'>(
    area === undefined ? 'gear' : 'evolution',
  )
  const selected = aspect === null ? leadingForm(pet.branches) : pet.branches[aspect]
  const lockedForm = !!selected && !selected.rank
  const form = useMemo(() => {
    if (selected && future) return { ...selected, rank: 4 }
    if (selected && lockedForm && slot === 'evolution') return { ...selected, rank: 1 }
    return activeForm(pet.branches, aspect)
  }, [selected, future, lockedForm, slot, pet, aspect])
  const figure = useMemo(
    () => ({ kind: 'levik' as const, outfit: draft, stage: pet.stage, form }),
    [draft, pet.stage, form],
  )

  const [greeting, greet] = useState(0)
  useEffect(() => {
    if (!greeting) return
    const timeout = setTimeout(() => greet(0), 2200)
    return () => clearTimeout(timeout)
  }, [greeting])
  const locks = (Object.keys(slots) as (keyof typeof slots)[]).flatMap((k) =>
    pet.catalog[k].filter((o) => o.id === draft[k] && !o.open),
  )
  const changed = aspect !== pet.choice || draft.gear !== pet.outfit.gear || draft.scarf !== pet.outfit.scarf
  return (
    <div className="companion-room">
      <div className="companion-scene" data-volume={volume}>
        <div>
          <small>Стадия {pet.stage + 1} из 4</small>
          <strong>{pet.level.name}</strong>
          <span>
            {form
              ? (future || lockedForm ? 'Примерка · ' : '') + form.name + ' · ' + ranks[form.rank]
              : pet.level.perk}
          </span>
          <p aria-live="polite">{greeting ? 'Дай пять!' : idle.line}</p>
          <button className="mini" onClick={() => greet((n) => n + 1)}>
            Дать пять
          </button>
          <button className="mini toggle-model" aria-pressed={volume} onClick={() => setVolume(!volume)}>
            {volume ? 'К оригиналу' : 'Модель 3D'}
          </button>
        </div>
        {volume ? (
          <Viewer model={figure} wave={greeting} />
        ) : (
          <Levik
            key={greeting}
            form={form}
            stage={pet.stage}
            mood={greeting ? 'wave' : idle.mood}
            outfit={draft}
          />
        )}
      </div>
      <div className="companion-level">
        <div className="row">
          <strong>{pet.total} XP</strong>
          <small>
            {pet.next
              ? 'До стадии «' + pet.next.name + '» · ' + (pet.next.xp - pet.total) + ' XP'
              : 'Открыты все стадии'}
          </small>
        </div>
        <span
          className="xp-line"
          role="progressbar"
          aria-label="Развитие Лёвика"
          aria-valuenow={pet.progress}
          aria-valuemax={100}
        >
          <span style={{ width: pet.progress + '%' }} />
        </span>
        <small>{pet.next ? 'Дальше · ' + pet.next.perk : 'Дрон сопровождает Лёвика в городе.'}</small>
      </div>
      <div className="tabs" role="group" aria-label="Снаряжение Лёвика">
        {(Object.keys(slots) as (keyof typeof slots)[]).map((k) => (
          <button
            key={k}
            className={slot === k ? 'on' : ''}
            aria-pressed={slot === k}
            onClick={() => {
              setSlot(k)
              setFuture(false)
            }}
          >
            {slots[k]}
          </button>
        ))}
        <button
          type="button"
          className={slot === 'evolution' ? 'on' : ''}
          aria-pressed={slot === 'evolution'}
          onClick={() => setSlot('evolution')}
        >
          Эволюция
        </button>
      </div>
      {slot === 'evolution' ? (
        <EvolutionPicker
          branches={pet.branches}
          selected={selected}
          aspect={aspect}
          future={future}
          choose={(i) => {
            setAspect(i)
            setFuture(false)
          }}
          preview={() => setFuture(!future)}
        />
      ) : (
        <div className="gear-options">
          {pet.catalog[slot].map((o) => (
            <button
              key={o.id}
              data-item={o.id}
              data-locked={!o.open}
              aria-pressed={draft[slot] === o.id}
              onClick={() => setDraft({ ...draft, [slot]: o.id })}
              disabled={busy}
            >
              <Levik portrait outfit={{ ...draft, [slot]: o.id }} />
              <span>
                {o.name}
                <small>{o.open ? 'Доступно' : o.hint}</small>
              </span>
              {!o.open ? (
                <svg
                  width="15"
                  height="16"
                  viewBox="0 0 16 16"
                  aria-label="Закрыто"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <rect x="3" y="7" width="10" height="8" rx="1" />
                  <path d="M5 7V4a3 3 0 0 1 6 0v3M8 10v2" />
                </svg>
              ) : draft[slot] === o.id ? (
                <Icon name="check" n={16} />
              ) : null}
            </button>
          ))}
        </div>
      )}
      <small className="gear-hint" aria-live="polite">
        {future
          ? 'Примерка высшей формы. Вернись к текущей ступени, чтобы сохранить образ.'
          : lockedForm && aspect !== pet.choice
            ? 'Сфера пока закрыта. Сделай первую запись по её цели.'
            : locks.length
              ? 'Примерка · ' + locks.map((o) => '«' + o.name + '» — ' + o.hint.toLowerCase()).join('. ')
              : slot === 'evolution'
                ? 'Уровень профиля и экипировка сохраняются при смене сферы.'
                : 'Лёвик растёт вместе с твоим профилем. Снаряжение открывается за прогресс.'}
      </small>
      <div className="row">
        <button
          className="txt"
          disabled={(!changed && !future) || busy}
          onClick={() => {
            setDraft(pet.outfit)
            setFuture(false)
            setAspect(pet.choice)
          }}
        >
          Вернуть свой образ
        </button>
        <button
          className="btn primary"
          disabled={!changed || locks.length > 0 || busy || future || (lockedForm && aspect !== pet.choice)}
          onClick={() => save({ type: 'outfit', ...draft, aspect })}
        >
          Сохранить
        </button>
      </div>
    </div>
  )
}
function EvolutionPicker({
  branches,
  selected,
  aspect,
  future,
  choose,
  preview,
}: {
  branches: Evolution[]
  selected?: Evolution
  aspect: number | null
  future: boolean
  choose: (i: number | null) => void
  preview: () => void
}) {
  return (
    <div className="evolution-picker">
      <div className="evo-modes" role="group" aria-label="Выбор облика">
        <button aria-pressed={aspect === null} onClick={() => choose(null)}>
          Автовыбор
        </button>
        <button aria-pressed={aspect === -1} onClick={() => choose(-1)}>
          Без знака
        </button>
      </div>
      <div className="evo-branches" role="group" aria-label="Закрепить сферу">
        {branches.map((f) => (
          <button
            type="button"
            key={f.area}
            style={color(f.area)}
            data-branch={f.area}
            data-locked={!f.rank}
            aria-pressed={aspect === f.area}
            title={f.sphere + ' · ' + f.name}
            aria-label={f.sphere + ' · ' + f.name + ' · ' + ranks[f.rank]}
            onClick={() => choose(f.area)}
          >
            <Icon name={f.icon} n={22} />
            <span>
              {[1, 2, 3, 4].map((level) => (
                <i key={level} data-on={f.rank >= level} />
              ))}
            </span>
          </button>
        ))}
      </div>
      <div className="evo-description" aria-live="polite" style={selected ? color(selected.area) : undefined}>
        {selected ? (
          <>
            <div className="evo-caption">
              <strong>
                {selected.sphere} · {selected.name}
              </strong>
              <span>Навыки {selected.count}/6</span>
            </div>
            <div className="evo-stages">
              {ranks.slice(1).map((name, i) => (
                <span key={name} data-on={i < selected.rank}>
                  {name}
                </span>
              ))}
            </div>
            <p>{selected.next}</p>
            {selected.secret && <small>✦ Тайный навык добавил звёздные кристаллы.</small>}
            {selected.rank < 4 && (
              <button className="txt evo-preview" aria-pressed={future} onClick={preview}>
                {future ? 'К текущей ступени' : 'Примерить высшую форму'} <Icon name="arrow" n={15} />
              </button>
            )}
          </>
        ) : (
          <p>
            {aspect === -1
              ? 'Классический образ. Знак и крылья сфер скрыты.'
              : 'Сделай первую запись по цели, чтобы получить знак сферы. Нажми на символ выше для примерки.'}
          </p>
        )}
        {aspect === null && (
          <small>
            Лёвик выбирает сферу с высшей ступенью. При равенстве учитывает число навыков, затем опыт.
          </small>
        )}
      </div>
    </div>
  )
}
