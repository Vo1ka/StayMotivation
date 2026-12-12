import { port } from './world'
import { WorldPage } from './WorldPage'
import { SkillTree, TreeLink } from './SkillTree'
import { seasonReward, seasonsFor } from './seasons.ts'
import { SeasonPage, SeasonLink, CityDecor } from './SeasonPage'
import { HeroLevik } from './CompanionRoom'
import { Levik } from './Levik'
import { companion, respond, type Reaction } from './companion'
import { HabitBoard, TodayHabits } from './Habits'
import { JourneyBoard, JourneyShortcut } from './Journeys'
import { Analytics } from './AnalyticsPage'
import { Rarity, Skills, SkillStats, Trials } from './Challenges'
import { WeekStrip } from './Activity'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { logout } from '../auth/model/authSlice'
import { read, write, SessionExpired } from './journal'
import {
  areas,
  rarities,
  units,
  empty,
  overview,
  range,
  today,
  week,
  nextStep,
  howMany,
  monday,
  type Change,
  type State,
} from './model'
import { Panels, type Panel } from './Panels'
import { color } from './colors'
import { Icon, Arrow, Plus, Bar, Medal, Wheel } from './Visuals'
import scene from './city.svg'
import './week.css'
import { AchievementProfile, ProfileShortcut } from './Progression'

type Notice = {
  construction?: { area: number; building: string }
  reaction?: Reaction
  text: string
  undo?: number
  reward?: string
}
const messages = {
  outfit: 'Образ сохранён',
  habit: 'Привычка создана',
  reviseHabit: 'Привычка обновлена',
  tick: 'Привычка выполнена',
  journey: 'Большая цель создана',
  reviseJourney: 'Маршрут обновлён',
  deleteJourney: 'Большая цель удалена',
  milestone: 'Этап отмечен',
  showcase: 'Оформление сохранено',
  create: 'Цель создана',
  edit: 'Цель обновлена',
  log: 'Шаг записан',
  remove: 'Запись убрана',
  focus: 'Фокус обновлён',
  ratings: 'Оценки сохранены',
  review: 'Итоги сохранены',
}
export function Weekly({ token }: { token: string | null }) {
  const dispatch = useDispatch()
  const [state, setState] = useState<State | null>(null)
  const [tier, setTier] = useState(-1)
  const [page, setPage] = useState(0),
    [filter, setFilter] = useState(-1)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [busy, setBusy] = useState(false),
    saving = useRef(false)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [localDay, setLocalDay] = useState(today)
  const current = monday(localDay)
  const m = useMemo(() => {
    const journal = state ?? empty()
    return { ...overview(journal, current), seasons: seasonsFor(journal, localDay) }
  }, [state, current, localDay])
  const pet = companion(m)
  const section = page === 4 || page === 5 ? 1 : page === 6 || page === 7 ? 2 : page === 8 ? 4 : page

  useEffect(() => {
    let active = true
    setError('')
    read(token)
      .then((data) => {
        if (active) setState(data)
      })
      .catch((e) => {
        if (!active) return
        if (e instanceof SessionExpired) dispatch(logout())
        else setError('Не удалось загрузить цели. Проверь подключение к серверу.')
      })
    const timer = setInterval(() => setLocalDay(today()), 30000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [token, retry, dispatch])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 5200)
    return () => clearTimeout(timer)
  }, [notice])
  useEffect(() => {
    setPanel(null)
    setNotice(null)
  }, [current])

  function open(p: Panel | null) {
    if (saving.current) return
    setPanel(p)
    setNotice(null)
    setError('')
  }
  function go(i: number, area = -1) {
    if (saving.current) return
    open(null)
    setTier(-1)
    setPage(i)
    setFilter(area)
    window.scrollTo(0, 0)
  }
  async function save(c: Change) {
    if (!state || saving.current) return
    if (current !== week()) {
      setLocalDay(today())
      return
    }
    saving.current = true
    setBusy(true)
    setError('')
    setNotice(null)
    try {
      const { next, id } = await write(state, c, today(), token)
      const after = overview(next)
      const won = after.badges.filter((b, i) => b[2] && !m.badges[i][2])
      let text = messages[c.type]
      if (c.type === 'log') {
        const g = after.goal(c.id)!
        text =
          after.pct(g) === 100 && m.pct(g) < 100
            ? 'План недели выполнен!'
            : 'Записано +' + howMany(c.value, g.unit)
        if (after.pct(g) === 100 && m.pct(g) < 100 && after.history(g).streak > 1)
          text += ' · Серия ' + after.history(g).streak + ' нед.'
      }

      if (c.type === 'tick' && !c.done) text = 'Отметка снята'
      if (c.type === 'reviseHabit' && !c.mask) text = 'Привычка на паузе'
      if (c.type === 'journey') {
        setPage(4)
        setFilter(-1)
        window.scrollTo(0, 0)
      }
      if (c.type === 'milestone' && !c.done) text = 'Отметка снята'
      if (c.type === 'milestone' || c.type === 'log' || c.type === 'journey') {
        for (const j of after.journeys) {
          const before = m.journeys.find((x) => x.path.id === j.path.id)?.dates.length ?? 0
          if (j.dates.length <= before) continue
          const stage = j.path.stages[j.dates.length - 1]
          text +=
            ' · ' +
            (j.complete ? 'Цель достигнута! ' : 'Пройден этап ') +
            '«' +
            (j.complete ? j.path.name : stage.name) +
            '»'
          if (stage.reward) text += ' · Награда — ' + stage.reward
        }
      }
      const seasonal = seasonReward(m.seasons, seasonsFor(next, today()))
      if (seasonal) text += ' · ' + seasonal
      if (won.length) text += ' · ' + won.map((b) => '«' + b[0] + '»').join(', ')
      if (after.trials.complete && !m.trials.complete) text += ' · Все испытания пройдены'
      if (c.type === 'focus') setPage(0)
      if (c.type === 'create' && (page === 2 || page === 7 || page === 8)) setPage(1)
      if (['create', 'edit', 'focus'].includes(c.type)) setFilter(-1)
      setState(next)
      setPanel(null)
      const delta = after.xp.total - m.xp.total
      let reward = delta ? (delta > 0 ? '+' : '') + delta + ' XP' : ''
      if (after.xp.level !== m.xp.level) reward += ' · Уровень ' + after.xp.level
      if (after.xp.rankIndex !== m.xp.rankIndex) reward += ' · Ранг «' + after.xp.rank.name + '»'
      const raised = after.skills.filter((s, i) => s.level > m.skills[i].level)
      for (const s of raised) reward += (reward ? ' · ' : '') + s.name + ' · Уровень ' + s.level
      const newSkills = after.tree.flatMap((branch, i) =>
        branch.nodes.filter((node, k) => node.earned && !m.tree[i].nodes[k].earned),
      )
      if (newSkills.length)
        reward += (reward ? ' · ' : '') + 'Древо · ' + newSkills.map((n) => '«' + n.name + '»').join(', ')
      const changedIsland = newSkills.length
        ? port(after).islands.find((island) => island.upgrades.some((u) => newSkills.includes(u.node)))
        : undefined
      const change = changedIsland?.upgrades.filter((u) => newSkills.includes(u.node)).pop()
      setNotice({
        construction:
          changedIsland && change ? { area: changedIsland.skill.area, building: change.building } : undefined,
        text,
        reward,
        reaction: seasonal ? { mood: 'party', line: 'Новый успех в сезоне!' } : respond(c, m, after),
        undo: c.type === 'log' ? id : undefined,
      })
    } catch (e) {
      if (e instanceof SessionExpired) dispatch(logout())
      else
        setError(
          e instanceof TypeError
            ? 'Нет связи с сервером. Обнови страницу, чтобы проверить запись.'
            : e instanceof Error
              ? e.message
              : 'Ошибка сохранения',
        )
    } finally {
      saving.current = false
      setBusy(false)
    }
  }
  if (!state)
    return (
      <div className="weekly">
        <main className="wrap">
          <h1>StayMotivation</h1>
          {error ? (
            <>
              <p role="alert">{error}</p>
              <button className="btn primary" onClick={() => setRetry(retry + 1)}>
                Повторить
              </button>{' '}
              <Link className="mini" to="/demo">
                Демо
              </Link>
            </>
          ) : (
            <p role="status">Загружаю неделю…</p>
          )}
        </main>
      </div>
    )
  const g = m.focus
  const left = g ? g.target - m.amount(g) : 0
  const last = state.logs.reduce<number | undefined>(
    (max, l) => (l.g === g?.id && (!max || l.d > max) ? l.d : max),
    undefined,
  )
  const { value: quick, paused } = g ? nextStep(g, m.amount(g), last, localDay) : { value: 0, paused: false }
  const items = m.goals.filter((x) => filter < 0 || filter === x.area)
  const add = () => open({ kind: 'new' }),
    review = () => open({ kind: 'review' }),
    account = () => open({ kind: 'account' })
  const hero = (
    <section className="card hero">
      <img
        src={scene}
        alt=""
        className="scene"
        style={{ filter: 'saturate(.89) brightness(.93) hue-rotate(' + m.seasons[0].tint + 'deg)' }}
      />
      <CityDecor season={m.seasons[0]} />
      <HeroLevik model={m} reaction={notice?.reaction} open={() => open({ kind: 'companion' })} />
      <div className="kicker">
        <Icon name={g ? 'target' : 'spark'} /> Фокус недели
      </div>
      {!g ? (
        <>
          <h2>Что хочется успеть за эту неделю?</h2>
          <button className="btn" onClick={add}>
            <Plus /> Создать цель
          </button>
        </>
      ) : (
        <>
          <div className="focus-stats">
            <h2>{g.name}</h2>
            <div className="measure">
              <span>
                <b>{m.amount(g)}</b> из {g.target} {units[g.unit]}
              </span>
              <strong>{m.pct(g)}%</strong>
            </div>
            <Bar value={m.pct(g)} />
            <small className="focus-note">
              {left <= 0
                ? 'План выполнен · Серия ' + m.history(g).streak + ' нед.'
                : paused
                  ? 'С возвращением! Можно начать с малого.'
                  : g.motivation || 'За всё время · ' + howMany(m.all(g), g.unit)}
            </small>
          </div>
          <div className="actions">
            {left > 0 ? (
              <button
                className="btn"
                disabled={busy}
                onClick={() => save({ type: 'log', id: g.id, value: quick, note: '' })}
              >
                <Plus /> {howMany(quick, g.unit)}
              </button>
            ) : (
              <button className="btn" onClick={review}>
                <Icon name="check" /> Итоги недели
              </button>
            )}
            <button className="txt" onClick={() => open({ kind: 'detail', goal: g })}>
              Подробнее <Arrow />
            </button>
          </div>
        </>
      )}
    </section>
  )
  const list = (
    <section className="card goals">
      <div className="row">
        <h2>
          {filter >= 0 ? areas[filter][0] : 'Цели недели'}
          <span className="pill">{filter < 0 ? m.finished + ' / ' + m.goals.length : items.length}</span>
        </h2>
        {page === 0 ? (
          <button className="txt" onClick={() => go(1)}>
            Все цели <Arrow />
          </button>
        ) : (
          <button className="txt" onClick={add}>
            <Plus /> Добавить
          </button>
        )}
      </div>
      {page === 1 && (
        <div className="fields">
          {['Все', ...areas.map((a) => a[0])].map((s, i) => (
            <button
              key={i}
              className={i - 1 === filter ? 'btn primary' : 'mini'}
              onClick={() => setFilter(i - 1)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      {filter >= 0 && <SkillStats model={m} area={filter} />}
      {items.length ? (
        items.slice(0, page === 0 ? 4 : items.length).map((x) => {
          const done = m.pct(x) === 100
          return (
            <div key={x.id} className="goal" data-complete={done} style={color(x.area)}>
              <div className="symbol" title={areas[x.area][0]}>
                <Icon name={areas[x.area][2]} n={22} />
              </div>
              <button className="name" onClick={() => open({ kind: 'detail', goal: x })}>
                <span className="row">
                  <b>{x.name}</b>
                  <span>
                    <strong>{m.amount(x)}</strong> / {x.target} {units[x.unit]}
                  </span>
                </span>
                <Bar value={m.pct(x)} />
              </button>
              <button
                className={'square ' + (done ? 'done' : '')}
                aria-label={(done ? 'История' : 'Записать шаг') + ' · ' + x.name}
                onClick={() => open({ kind: done ? 'detail' : 'log', goal: x })}
              >
                {done ? <Icon name="check" /> : <Plus />}
              </button>
            </div>
          )
        })
      ) : (
        <div className="empty">
          Целей пока нет.
          <br />
          <button className="btn" onClick={add}>
            <Plus /> Новая цель
          </button>
        </div>
      )}
    </section>
  )
  const trials = (
    <Trials
      key={current}
      model={m}
      create={add}
      act={(task) => {
        if (task.kind === 'goal' && task.goalId !== undefined) {
          const chosen = m.goal(task.goalId)
          if (chosen) open({ kind: 'log', goal: chosen })
        } else if (task.kind === 'review') review()
        else go(1, task.area ?? -1)
      }}
    />
  )
  const ordered = m.badges.map((b, i) => ({ b, i })).sort((a, b) => Number(b.b[2]) - Number(a.b[2]))
  const collection = (
    <section className="card trophy">
      <div className="row">
        <h2>
          Коллекция
          <span className="pill">
            {m.badges.filter((b) => b[2]).length} / {m.badges.length}
          </span>
        </h2>
        {page !== 2 && (
          <button className="txt" onClick={() => go(2)}>
            Все <Arrow />
          </button>
        )}
      </div>
      {page === 0 && <TreeLink tree={m.tree} show={() => go(7)} />}
      {page === 0 && <ProfileShortcut xp={m.xp} show={() => go(2)} />}
      {page === 2 && (
        <div className="tier-filter" role="group" aria-label="Редкость наград">
          {['Все', ...rarities.map((r) => r.title)].map((t, index) => (
            <button key={t} aria-pressed={tier === index - 1} onClick={() => setTier(index - 1)}>
              {t}
            </button>
          ))}
        </div>
      )}
      <div className={'badges ' + (page === 2 ? 'big' : '')}>
        {ordered
          .filter(({ b }) => page !== 2 || tier < 0 || b[6] === tier)
          .slice(0, page === 2 ? ordered.length : 4)
          .map(({ b, i }) => (
            <button
              key={i}
              style={{ '--metal': b[4] } as React.CSSProperties}
              className={'badge ' + (b[2] ? '' : 'locked')}
              onClick={() => open({ kind: 'badge', index: i })}
            >
              <Medal b={b} />
              {b[0]}
              {page === 2 && (
                <>
                  <Rarity tier={b[6]} />
                  <small>{b[1]}</small>
                  <span className="badge-state">
                    {b[2] ? (
                      <>
                        <Icon name="check" n={15} /> Получено
                      </>
                    ) : (
                      b[5]
                    )}
                  </span>
                </>
              )}
            </button>
          ))}
      </div>
    </section>
  )
  return (
    <div className="weekly">
      <header>
        <nav className="wrap">
          <button className="brand" onClick={() => go(0)}>
            <svg width="41" height="38" viewBox="0 0 42 38" aria-hidden="true">
              <defs>
                <linearGradient id="lift" x2="1" y2=".3">
                  <stop stopColor="#3d80c0" />
                  <stop offset=".48" stopColor="#389cc3" />
                  <stop offset="1" stopColor="#4bbba2" />
                </linearGradient>
              </defs>
              <path
                fill="url(#lift)"
                d="M1 34Q18 25 29 9l-5-3 16-5-2 16-4-4Q20 29 1 34ZM14 31l6-3v8h-6ZM23 26l6-5v15h-6ZM32 19l5-3 1 3v17h-6Z"
              />
              <path d="M8 24A10 10 0 1 1 23 11" fill="none" stroke="#4697c5" strokeWidth="3.5" />
              <circle cx="14" cy="16" r="3.6" fill="#49a9c5" />
            </svg>
            <span>
              Stay<span>Motivation</span>
            </span>
          </button>
          <div className="links">
            {['Обзор', 'Мои цели', 'Достижения', 'Аналитика', 'Мир'].map((title, i) => (
              <button
                key={i}
                aria-current={section === i ? 'page' : undefined}
                className={section === i ? 'on' : ''}
                onClick={() => go(i === 4 ? 8 : i)}
              >
                <Icon name={['home', 'target', 'cup', 'chart', 'orbit'][i]} n={17} />
                {title}
              </button>
            ))}
          </div>
          <button className="profile" onClick={account}>
            <span className="profile-pixel" aria-hidden="true">
              <Levik portrait form={pet.form} outfit={pet.outfit} />
            </span>
            {token ? 'Мой профиль' : 'Демо-профиль'} &nbsp;⌄
          </button>
        </nav>
      </header>
      <div className="wrap">
        <main>
          <div className="row intro">
            <div>
              <h1>
                {
                  [
                    'Моя неделя',
                    'Мои цели',
                    'Достижения',
                    'Аналитика',
                    'Мои цели',
                    'Мои цели',
                    'Сезоны',
                    'Древо развития',
                    'Мой мир',
                  ][page]
                }
              </h1>
              <p>
                {page === 8
                  ? 'Воздушный порт · Семь островов'
                  : page === 7
                    ? 'Семь сфер · Навыки и награды'
                    : page === 6
                      ? 'Испытания месяца и архив наград'
                      : page === 5
                        ? 'Привычки · Расписание и серии'
                        : page === 4
                          ? 'Большие цели · Этапы и сроки'
                          : page === 3
                            ? 'Активность, динамика и рекорды'
                            : page === 2
                              ? 'За всё время · ' + m.xp.total + ' XP'
                              : range(current) + ' · ' + new Date().getFullYear()}
              </p>
            </div>
            {page === 0 && <WeekStrip logs={state.logs} select={(day) => open({ kind: 'calendar', day })} />}
            <div className="actions">
              <button className="btn ghost" onClick={review}>
                <Icon name="calendar" /> Итоги недели
              </button>
              <button
                className="btn primary"
                onClick={
                  page === 5
                    ? () => open({ kind: 'habit' })
                    : page === 4
                      ? () => open({ kind: 'journey' })
                      : add
                }
              >
                <Plus /> {page === 5 ? 'Привычка' : page === 4 ? 'Большая цель' : 'Новая цель'}
              </button>
            </div>
          </div>
          {page === 0 ? (
            <>
              <div className="grid">
                <div className="stack">
                  {hero}
                  <SeasonLink season={m.seasons[0]} show={() => go(6)} />
                  <TodayHabits
                    habits={state.habits ?? []}
                    now={localDay}
                    busy={busy}
                    save={save}
                    show={() => go(5)}
                  />
                  {list}
                  <JourneyShortcut model={m} show={() => go(4)} />
                </div>
                <div className="stack">
                  <Wheel
                    model={m}
                    levels={<Skills compact model={m} select={(i) => go(1, i)} />}
                    filter={(i) => go(1, i)}
                    rate={() => open({ kind: 'rate' })}
                  />
                  {collection}
                </div>
              </div>
              {trials}
            </>
          ) : page === 1 || page === 4 || page === 5 ? (
            <>
              <div className="tabs journey-nav" role="group" aria-label="Виды целей">
                <button aria-pressed={page === 1} className={page === 1 ? 'on' : ''} onClick={() => go(1)}>
                  На неделю
                </button>
                <button aria-pressed={page === 4} className={page === 4 ? 'on' : ''} onClick={() => go(4)}>
                  Большие цели{m.journeys.length ? ' · ' + m.journeys.length : ''}
                </button>
                <button aria-pressed={page === 5} className={page === 5 ? 'on' : ''} onClick={() => go(5)}>
                  Привычки
                </button>
              </div>
              {page === 5 ? (
                <HabitBoard
                  key={state.habits?.[0]?.id}
                  habits={state.habits ?? []}
                  now={localDay}
                  busy={busy}
                  save={save}
                  open={open}
                />
              ) : page === 1 ? (
                list
              ) : (
                <JourneyBoard model={m} open={open} save={save} busy={busy} now={localDay} />
              )}
            </>
          ) : page === 8 ? (
            <WorldPage
              initialArea={filter}
              model={m}
              go={go}
              visit={(area) => open({ kind: 'companion', area })}
            />
          ) : page === 7 ? (
            <SkillTree
              initialArea={filter}
              visit={(area) => open({ kind: 'companion', area })}
              tree={m.tree}
              go={go}
              choose={(pick) => open({ kind: 'showcase', pick })}
            />
          ) : page === 6 ? (
            <SeasonPage seasons={m.seasons} go={go} choose={(pick) => open({ kind: 'showcase', pick })} />
          ) : page === 3 ? (
            <Analytics state={state} now={localDay} />
          ) : (
            <div className="achievement-page">
              <AchievementProfile
                model={m}
                personal={!!token}
                preferences={state.showcase}
                edit={() => open({ kind: 'showcase' })}
                inspect={(index) => open({ kind: 'badge', index })}
              />
              <TreeLink tree={m.tree} show={() => go(7)} />
              <SeasonLink season={m.seasons[0]} show={() => go(6)} />
              {trials}
              <section className="card skill-card">
                <Skills model={m} select={(i) => go(1, i)} />
              </section>
              {collection}
            </div>
          )}
          <div className="row foot">
            <div>
              {token ? (
                'Личный кабинет · Локальный сервер'
              ) : (
                <>
                  Демо с примерами ·{' '}
                  <button className="txt" onClick={account}>
                    Перейти к своим целям
                  </button>
                </>
              )}
            </div>
            <button className="txt" onClick={review}>
              Подвести итоги недели <Arrow />
            </button>
          </div>
        </main>
      </div>
      {panel && (
        <Panels
          key={panel.kind}
          panel={panel}
          model={m}
          state={state}
          save={save}
          open={open}
          filter={filter}
          showProfile={() => go(2)}
          personal={!!token}
          close={() => open(null)}
          busy={busy}
          error={error}
        />
      )}
      {notice && (
        <div className="toast" role="status">
          {notice.reaction && (
            <div className="companion-reaction">
              <Levik portrait form={pet.form} outfit={pet.outfit} mood={notice.reaction.mood} />
              <span>Лёвик · {notice.reaction.line}</span>
            </div>
          )}
          <span>{notice.text}</span>
          {notice.reward && <strong className="xp-toast">{notice.reward}</strong>}
          {notice.undo !== undefined && (
            <button className="txt" onClick={() => save({ type: 'remove', id: notice.undo! })}>
              Отменить
            </button>
          )}
          {notice.construction && (
            <button className="txt port-launch" onClick={() => go(8, notice.construction?.area)}>
              Мир · {notice.construction.building} <Arrow />
            </button>
          )}
        </div>
      )}
      {!panel && error && (
        <div className="toast" role="alert">
          {error}
          <button onClick={() => setError('')}>Закрыть</button>
        </div>
      )}
    </div>
  )
}
