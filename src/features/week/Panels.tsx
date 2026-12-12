import type { SeasonModel } from './seasons.ts'
import { SeasonMedal } from './SeasonPage'
import { withSeasonMedals, type RewardPick } from './showcase'
import { CompanionRoom } from './CompanionRoom'
import { HabitForm } from './Habits'
import type { Habit } from './habitModel.ts'
import { JourneyForm } from './JourneyForm'
import { ShowcaseEditor } from './ShowcaseEditor'
import { rewardsFor } from './showcase'
import { Rarity } from './Challenges'
import { ProfileShortcut } from './Progression'
import { Rhythm } from './Rhythm'
import { Activity } from './Activity'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import type { RootState } from '../../app/store'
import { logout } from '../auth/model/authSlice'
import { api } from '../../shared/api/baseApi'
import {
  areas,
  date,
  range,
  units,
  week,
  type Entry,
  type CurrentGoal,
  type Journey,
  type State,
} from './model'
import { Dialog, GoalForm, LogForm, type Save } from './Forms'
import { Bar, Medal, Plus } from './Visuals'

export type Panel =
  | { kind: 'companion'; area?: number }
  | { kind: 'habit'; habit?: Habit }
  | { kind: 'journey'; path?: Journey; goalId?: number }
  | { kind: 'deleteJourney'; path: Journey }
  | { kind: 'calendar'; day: number }
  | { kind: 'new' | 'review' | 'rate' | 'account' }
  | { kind: 'showcase'; pick?: RewardPick }
  | { kind: 'detail' | 'log' | 'edit'; goal: CurrentGoal }
  | { kind: 'remove'; entry: Entry; goal: CurrentGoal }
  | { kind: 'badge'; index: number }
export type Open = (panel: Panel) => void

function Account({ personal, state }: { personal: boolean; state: State }) {
  const auth = useSelector((s: RootState) => s.auth)
  const dispatch = useDispatch(),
    navigate = useNavigate()
  function download() {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }))
    link.download = 'staymotivation-' + (personal ? 'journal' : 'demo') + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <>
      <p>
        {personal
          ? (auth.user?.name || 'Личный кабинет') + ' · Данные сохраняются на локальном сервере.'
          : 'Демо с примерами хранится отдельно в этом браузере. В личном кабинете ты начнёшь с чистого листа.'}
      </p>
      <div className="fields">
        {personal ? (
          <>
            <Link className="btn" to="/classic">
              Старый кабинет
            </Link>
            <Link className="mini" to="/demo">
              Демо
            </Link>
            <button
              className="mini"
              onClick={() => {
                dispatch(logout())
                dispatch(api.util.resetApiState())
                navigate('/')
              }}
            >
              Выйти
            </button>
          </>
        ) : auth.accessToken ? (
          <Link className="btn primary" to="/">
            Мой кабинет
          </Link>
        ) : (
          <>
            <Link className="btn primary" to="/register">
              Создать аккаунт
            </Link>
            <Link className="btn" to="/login">
              Войти
            </Link>
          </>
        )}
        <button className="mini" onClick={download}>
          Скачать JSON
        </button>
      </div>
    </>
  )
}

export function Panels({
  panel: p,
  model: m,
  state,
  save,
  open,
  filter,
  personal,
  showProfile,
  ...props
}: {
  panel: Panel
  model: SeasonModel
  state: State
  save: Save
  open: Open
  filter: number
  personal: boolean
  showProfile: () => void
  close: () => void
  busy: boolean
  error: string
}) {
  const w = week()
  const [note, setNote] = useState(state.reviews[w] ?? '')
  switch (p.kind) {
    case 'companion':
      return (
        <Dialog {...props} title="Лёвик">
          <CompanionRoom area={p.area} model={m} busy={props.busy} save={save} />
        </Dialog>
      )
    case 'habit':
      return <HabitForm {...props} habit={p.habit} save={save} />
    case 'journey':
      return <JourneyForm {...props} save={save} model={m} initial={p.path} goalId={p.goalId} />
    case 'deleteJourney': {
      const path = p.path
      return (
        <Dialog {...props} title="Удалить большую цель?">
          <p>
            «{path.name}» и её этапы будут удалены. Опыт за этапы спишется. Недельные цели и их записи
            сохранятся.
          </p>
          <div className="fields">
            <button className="btn" disabled={props.busy} onClick={props.close}>
              Отмена
            </button>
            <button
              className="btn erase-path"
              disabled={props.busy}
              onClick={() => save({ type: 'deleteJourney', id: path.id, version: path.version })}
            >
              Удалить цель
            </button>
          </div>
        </Dialog>
      )
    }
    case 'showcase':
      return (
        <Dialog {...props} title="Оформление профиля">
          <ShowcaseEditor
            model={m}
            personal={personal}
            initial={state.showcase}
            pick={p.pick}
            busy={props.busy}
            save={save}
          />
        </Dialog>
      )
    case 'calendar':
      return (
        <Dialog {...props} title="Календарь активности">
          <Activity state={state} initial={p.day} />
        </Dialog>
      )
    case 'new':
    case 'edit':
      return <GoalForm {...props} filter={filter} save={save} g={p.kind === 'edit' ? p.goal : undefined} />
    case 'log':
      return (
        <LogForm
          {...props}
          save={save}
          g={p.goal}
          prev={m.amount(p.goal)}
          previous={state.logs.filter((l) => l.g === p.goal.id).sort((a, b) => b.d - a.d || b.id - a.id)[0]}
        />
      )
    case 'account':
      return (
        <Dialog {...props} title={personal ? 'Мой профиль' : 'Демо-профиль'}>
          <ProfileShortcut xp={m.xp} show={showProfile} />
          <button className="txt visit-levik" onClick={() => open({ kind: 'companion' })}>
            Лёвик · Развитие и гардероб
          </button>
          <Account personal={personal} state={state} />
        </Dialog>
      )
    case 'detail': {
      const g = p.goal,
        entries = state.logs.filter((l) => l.g === g.id).sort((a, b) => b.d - a.d || b.id - a.id)
      return (
        <Dialog {...props} title={g.name}>
          {g.motivation && <p className="goal-reason">{g.motivation}</p>}
          <p>
            {areas[g.area][0]} · За неделю {m.amount(g)} из {g.target} {units[g.unit]}
          </p>
          <Bar value={m.pct(g)} />
          <p>
            За всё время{' '}
            <b>
              {m.all(g)} {units[g.unit]}
            </b>
          </p>
          <div className="fields">
            <button className="btn primary" onClick={() => open({ kind: 'log', goal: g })}>
              <Plus /> Запись
            </button>
            <button className="btn" onClick={() => open({ kind: 'edit', goal: g })}>
              Изменить
            </button>
            {state.focus !== g.id && (
              <button className="mini" onClick={() => save({ type: 'focus', id: g.id })}>
                Сделать фокусом
              </button>
            )}
          </div>
          <button className="txt link-path" onClick={() => open({ kind: 'journey', goalId: g.id })}>
            <Plus /> Связать с новой большой целью
          </button>
          <Rhythm goal={g} model={m} />
          <h3>История</h3>
          <div className="history">
            {entries.length ? (
              entries.map((l) => (
                <div key={l.id} className="entry row">
                  <div>
                    <b>
                      +{l.v} {units[g.unit]}
                    </b>
                    <small>
                      {date(l.d)} {l.note}
                    </small>
                  </div>
                  <button className="txt" onClick={() => open({ kind: 'remove', entry: l, goal: g })}>
                    Убрать
                  </button>
                </div>
              ))
            ) : (
              <p>Первая запись появится здесь.</p>
            )}
          </div>
        </Dialog>
      )
    }
    case 'remove':
      return (
        <Dialog {...props} title="Убрать запись?">
          <p>
            {p.goal.name} · {date(p.entry.d)} · +{p.entry.v} {units[p.goal.unit]}
          </p>
          <div className="fields">
            <button
              className="btn primary"
              disabled={props.busy}
              onClick={() => save({ type: 'remove', id: p.entry.id })}
            >
              Убрать
            </button>
            <button className="btn" onClick={() => open({ kind: 'detail', goal: p.goal })}>
              Назад
            </button>
          </div>
        </Dialog>
      )
    case 'badge': {
      const b = withSeasonMedals(m.badges, m.seasons)[p.index]
      const season = m.seasons.find((s) => s.id === b[3])
      const items = season ? ['Фон «' + season.name + '»', 'Титул «' + season.title + '»'] : rewardsFor(b[3])
      return (
        <Dialog {...props} title={b[0]}>
          <div className={'badge ' + (b[2] ? '' : 'locked')}>
            {season ? <SeasonMedal season={season} /> : <Medal b={b} />}
            <Rarity tier={b[6]} />
          </div>
          <p>
            {b[2] ? 'Получено' : b[5]} · {b[1]}
          </p>
          <div className="badge-rewards">
            <small>{b[2] ? 'Доступно в профиле' : 'Откроется вместе с медалью'}</small>
            {items.map((item) => (
              <strong key={item}>{item}</strong>
            ))}
            {b[2] && (
              <button className="btn" onClick={() => open({ kind: 'showcase' })}>
                Оформить профиль
              </button>
            )}
          </div>
        </Dialog>
      )
    }
    case 'review':
      return (
        <Dialog {...props} title="Итоги недели">
          <p>
            {range(w)} · Выполнено целей {m.finished} из {m.goals.length}
          </p>
          {m.goals.map((g) => (
            <div className="entry row" key={g.id}>
              <div>
                {g.name}
                <small>
                  {g.plans.some((plan) => plan.week <= w - 7)
                    ? 'Прошлая неделя · ' + m.amount(g, w - 7) + ' ' + units[g.unit]
                    : 'Новая цель'}
                  {m.history(g).streak > 0 && ' · Серия ' + m.history(g).streak + ' нед.'}
                </small>
              </div>
              <b>
                {m.amount(g)} {units[g.unit]}
              </b>
            </div>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (note.trim()) save({ type: 'review', note: note.trim() })
            }}
          >
            <label>
              Что помогло и что хочется изменить?
              <textarea
                name="note"
                rows={3}
                maxLength={600}
                required
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <button className="btn primary" disabled={props.busy || !note.trim()}>
              Сохранить итоги
            </button>
          </form>
          {Object.keys(state.reviews)
            .map(Number)
            .sort((a, b) => b - a)
            .filter((t) => t !== w)
            .map((t) => (
              <p key={t}>
                <b>{range(t)}</b>
                <br />
                {state.reviews[t]}
              </p>
            ))}
        </Dialog>
      )
    case 'rate':
      return (
        <Dialog {...props} title="Оценка сфер">
          <p>
            Насколько ты доволен каждой сферой на этой неделе? 1 — совсем не доволен, 10 — полностью. Можно
            пропускать.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              save({ type: 'ratings', ratings: areas.map((_, i) => Number(data.get('r' + i)) || null) })
            }}
          >
            {areas.map(([name, c], i) => (
              <label className="row" key={i}>
                <span style={{ borderLeft: '4px solid ' + c, paddingLeft: 10 }}>{name}</span>
                <select style={{ width: 115 }} name={'r' + i} defaultValue={state.ratings[w]?.[i] ?? 0}>
                  {Array.from({ length: 11 }, (_, n) => (
                    <option key={n} value={n}>
                      {n || '—'}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <button className="btn primary" disabled={props.busy}>
              Сохранить оценки
            </button>
          </form>
        </Dialog>
      )
  }
}
