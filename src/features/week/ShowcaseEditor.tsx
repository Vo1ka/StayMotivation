import type { Evolution } from './evolution'
import { treePrizes } from './tree.ts'
import { color } from './colors'
import { SeasonMedal, SeasonScene } from './SeasonPage'
import { previewReward, withSeasonMedals, type RewardPick } from './showcase'
import { companion, type Outfit } from './companion'
import { Levik } from './Levik'
import { useState } from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '../../app/store'
import { API_BASE_URL } from '../../shared/api/config'
import { Icon, Medal } from './Visuals'
import type { Save } from './Forms'
import type { SeasonModel } from './seasons.ts'
import { resolveShowcase, slots, rewardsBySlot, pinLimit, type Showcase } from './showcase'
import './showcase.css'

type Props = { model: SeasonModel; personal: boolean }
const tabs = { pins: 'Витрина', ...slots }
type Tab = keyof typeof tabs

function Frame({
  id,
  photo,
  outfit,
  form,
}: {
  form?: Evolution
  id: string
  photo?: string | null
  outfit: Outfit
}) {
  const [failed, setFailed] = useState<string>()
  return (
    <span
      className="showcase-frame"
      data-frame={id}
      style={id.startsWith('tree-') ? color(Number(id.slice(5))) : undefined}
      aria-hidden="true"
    >
      <span>
        {photo && /^\/uploads\/avatars\/[\w.-]+$/i.test(photo) && photo !== failed ? (
          <img alt="" src={API_BASE_URL.replace(/\/api$/, '') + photo} onError={() => setFailed(photo)} />
        ) : (
          <Levik portrait outfit={outfit} form={form} />
        )}
      </span>
    </span>
  )
}

export function ProfileBanner({
  model,
  personal,
  value,
  inspect,
  edit,
}: Props & {
  value: Showcase
  inspect?: (index: number) => void
  edit?: () => void
}) {
  const user = useSelector((s: RootState) => (personal ? s.auth.user : null))
  const pet = companion(model)
  const { xp, seasons } = model
  const badges = withSeasonMedals(model.badges, seasons)
  const scene = seasons.find((s) => s.id === value.background)
  return (
    <div className="showcase-banner" data-scene={value.background}>
      {scene && <SeasonScene season={scene} />}
      <div className="xp-identity">
        <Frame outfit={pet.outfit} form={pet.form} id={value.frame} photo={user?.avatarUrl} />
        <div>
          {value.title !== 'base' && (
            <span className="showcase-title">
              {seasons.find((s) => s.id === value.title)?.title ??
                treePrizes(model.tree).find((p) => p.slot === 'title' && p.id === value.title)?.label ??
                rewardsBySlot.title[value.title]}
            </span>
          )}
          <h2>{personal ? user?.name?.trim() || 'Мой профиль' : 'Демо-профиль'}</h2>
          <div className="xp-title">
            {xp.rank.name} <span>· Уровень {xp.level}</span>
          </div>
        </div>
      </div>
      <div className="showcase-pins" role="group" aria-label="Избранные награды">
        {Array.from({ length: pinLimit }, (_, i) => {
          const index = badges.findIndex((b) => b[3] === value.pins[i])
          const badge = badges[index]
          const seasonal = seasons.find((s) => s.id === badge?.[3])
          const art = seasonal ? (
            <SeasonMedal season={seasonal} />
          ) : badge ? (
            <Medal b={badge} />
          ) : (
            <Icon name="plus" n={18} />
          )
          return inspect ? (
            <button
              className="showcase-pin"
              key={i}
              title={badge?.[0] ?? 'Выбрать награду'}
              aria-label={badge?.[0] ?? 'Выбрать награду на место ' + (i + 1)}
              onClick={badge ? () => inspect(index) : edit}
            >
              {art}
            </button>
          ) : (
            <span className="showcase-pin" key={i} aria-hidden="true">
              {badge ? art : i + 1}
            </span>
          )
        })}
      </div>
    </div>
  )
}

export function ShowcaseEditor({
  model,
  personal,
  initial,
  pick,
  busy,
  save,
}: Props & { initial?: Showcase; pick?: RewardPick; busy: boolean; save: Save }) {
  const { seasons } = model
  const badges = withSeasonMedals(model.badges, seasons)
  const featured = pick ? seasons.find((s) => s.id === pick.id) : undefined
  const [draft, setDraft] = useState(() =>
    previewReward(resolveShowcase(initial, badges, seasons, model.tree), seasons, pick, model.tree),
  )
  const [tab, setTab] = useState<Tab>(pick?.slot ?? 'pins')
  const count = draft.pins.length
  const full = count === pinLimit
  function togglePin(id: string) {
    const pins = draft.pins.includes(id) ? draft.pins.filter((x) => x !== id) : [...draft.pins, id]
    setDraft({ ...draft, pins })
  }
  return (
    <div className="showcase-editor">
      <ProfileBanner value={draft} model={model} personal={personal} />
      <div className="showcase-tabs" role="group" aria-label="Раздел оформления">
        {(Object.keys(tabs) as Tab[]).map((id) => (
          <button key={id} aria-pressed={tab === id} data-slot={id} onClick={() => setTab(id)}>
            {tabs[id]}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {tab === 'pins' && featured && full && !draft.pins.includes(featured.id)
          ? 'Сначала освободи место для медали «' + featured.name + '». Затем выбери её в списке.'
          : tab === 'pins'
            ? count +
              ' из ' +
              pinLimit +
              ' · ' +
              (full
                ? 'Сними медаль, чтобы освободить место.'
                : 'Выбирай медали по порядку. Повторный клик снимает медаль.')
            : 'Для закрытых вариантов указаны условия получения.'}
      </p>
      <div className="showcase-options" key={tab} data-category={tab}>
        {(tab === 'frame' || tab === 'title') &&
          treePrizes(model.tree)
            .filter((p) => p.slot === tab)
            .map(({ id, label }) => {
              const branch = model.tree[Number(id.slice(5))]
              return (
                <button
                  key={id}
                  data-item={id}
                  disabled={busy}
                  aria-pressed={draft[tab] === id}
                  onClick={() => setDraft({ ...draft, [tab]: id })}
                >
                  {tab === 'frame' ? (
                    <Frame outfit={companion(model).outfit} id={id} />
                  ) : (
                    <Icon name={branch.skill.icon} n={24} />
                  )}
                  <span>
                    {label}
                    <small>Древо · {branch.skill.name}</small>
                  </span>
                  {draft[tab] === id && (
                    <b>
                      <Icon name="check" n={14} />
                    </b>
                  )}
                </button>
              )
            })}
        {(tab === 'background' || tab === 'title') &&
          seasons
            .filter((s) => s.count >= (tab === 'background' ? 2 : 1))
            .map((s) => (
              <button
                key={s.id}
                data-item={s.id}
                disabled={busy}
                aria-pressed={draft[tab] === s.id}
                onClick={() => setDraft({ ...draft, [tab]: s.id })}
              >
                {tab === 'background' ? (
                  <span className="scene-sample season-sample">
                    <SeasonScene season={s} />
                  </span>
                ) : (
                  <SeasonMedal season={s} />
                )}
                <span>
                  {tab === 'background' ? s.name : s.title}
                  <small>{s.label}</small>
                </span>
                {draft[tab] === s.id && (
                  <b>
                    <Icon name="check" n={14} />
                  </b>
                )}
              </button>
            ))}
        {tab === 'pins'
          ? [...badges]
              .sort((a, b) => Number(b[3] === featured?.id) - Number(a[3] === featured?.id))
              .map((b) => {
                const id = b[3],
                  pos = draft.pins.indexOf(id)
                const season = seasons.find((s) => s.id === id)
                return (
                  <button
                    key={id}
                    data-item={id}
                    aria-pressed={pos >= 0}
                    disabled={busy || !b[2] || (full && pos < 0)}
                    onClick={() => togglePin(id)}
                    title={b[2] ? b[0] : b[1]}
                  >
                    {season ? <SeasonMedal season={season} /> : <Medal b={b} />}
                    <span>
                      {b[0]}
                      {!b[2] && <small>{b[1]}</small>}
                    </span>
                    {pos >= 0 && <b aria-label={'Место ' + (pos + 1)}>{pos + 1}</b>}
                  </button>
                )
              })
          : Object.entries(rewardsBySlot[tab]).map(([id, label]) => {
              const badge = badges.find((b) => b[3] === id)
              const locked = id !== 'base' && !badge?.[2]
              return (
                <button
                  key={id}
                  data-item={id}
                  aria-pressed={draft[tab] === id}
                  disabled={busy || locked}
                  onClick={() => setDraft({ ...draft, [tab]: id })}
                >
                  {tab === 'background' ? (
                    <span className="scene-sample" data-scene={id} />
                  ) : tab === 'frame' ? (
                    <Frame outfit={companion(model).outfit} id={id} />
                  ) : badge ? (
                    <Medal b={badge} />
                  ) : (
                    <Icon name="close" n={22} />
                  )}
                  <span>
                    {label}
                    <small>{locked ? badge?.[1] : badge ? 'За «' + badge[0] + '»' : 'Доступно сразу'}</small>
                  </span>
                  {draft[tab] === id && (
                    <b>
                      <Icon name="check" n={14} />
                    </b>
                  )}
                </button>
              )
            })}
      </div>
      <div className="showcase-actions">
        <button className="txt" disabled={busy} onClick={() => setDraft(resolveShowcase(undefined, badges))}>
          Сбросить всё
        </button>
        <button
          className="btn primary"
          disabled={busy}
          onClick={() => save({ type: 'showcase', showcase: draft })}
        >
          Сохранить
        </button>
      </div>
    </div>
  )
}
