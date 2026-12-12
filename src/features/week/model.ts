import { growTree } from './tree.ts'
import type { Outfit } from './companion'
import { changeHabits, dayBit, type Habit, type HabitChange } from './habitModel.ts'
import type { Showcase } from './showcase'

export type Plan = { week: number; target: number }
type Preferences = { quickStep?: number | null; motivation?: string | null }
export type Goal = Preferences & { id: number; name: string; area: number; unit: number; plans: Plan[] }
export type Entry = { id: number; g: number; d: number; v: number; note: string }
export type Stage = { name: string; threshold: number | null; reward: string }
type JourneyFields = { name: string; due: number; stages: Stage[] }
type Revision = { id: number; version: number }
export type Journey = JourneyFields &
  Revision & { area: number; goalId: number | null; start: number; checks: number[] }
export type State = {
  outfit?: Outfit
  habits?: Habit[]
  journeys?: Journey[]
  showcase?: Showcase
  goals: Goal[]
  logs: Entry[]
  focus: number | null
  reviews: Record<number, string>
  ratings: Record<number, (number | null)[]>
}
export type Change =
  | ({ type: 'outfit' } & Outfit)
  | HabitChange
  | (JourneyFields & { type: 'journey'; area: number; goalId: number | null })
  | (JourneyFields & Revision & { type: 'reviseJourney' })
  | (Revision & { type: 'milestone'; done: boolean })
  | (Revision & { type: 'deleteJourney' })
  | { type: 'showcase'; showcase: Showcase }
  | (Preferences & { type: 'create'; name: string; area: number; unit: number; target: number })
  | (Preferences & { type: 'edit'; id: number; name: string; area: number; target: number })
  | { type: 'log'; id: number; value: number; note: string }
  | { type: 'remove' | 'focus'; id: number }
  | { type: 'review'; note: string }
  | { type: 'ratings'; ratings: (number | null)[] }
export type Badge = [
  title: string,
  description: string,
  unlocked: boolean,
  symbol: string,
  color: string,
  progress: string,
  tier: Tier,
]

export const areas = [
  ['Хобби', '#34b38a', 'music'],
  ['Здоровье', '#e08245', 'body'],
  ['Образование', '#4d94db', 'book'],
  ['Работа', '#d4ab44', 'work'],
  ['Отношения', '#d6607f', 'heart'],
  ['Рост', '#9872db', 'leaf'],
  ['Финансы', '#36aabe', 'money'],
]
export const units = ['мин', 'стр.', 'раз', 'км', 'шт.']
export const howMany = (v: number, u: number) =>
  u === 2
    ? v + ' ' + (v % 10 >= 2 && v % 10 <= 4 && !(v % 100 >= 12 && v % 100 <= 14) ? 'раза' : 'раз')
    : v + ' ' + units[u]

export const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000,
  today = () => day(new Date()),
  monday = (d: number) => d - ((((d + 3) % 7) + 7) % 7)
export const date = (n: number) =>
  new Date(n * 86400000)
    .toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', timeZone: 'UTC' })
    .replace('.', '')
export const week = () => monday(today()),
  range = (w: number) => date(w) + ' — ' + date(w + 6)

export const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0)
export const empty = (): State => ({ goals: [], logs: [], focus: null, reviews: {}, ratings: {} })
export function seed() {
  const s = empty(),
    now = today(),
    d = (i: number) => Math.min(now, week() + i)
  const samples: [string, number, number, number, number[]][] = [
    ['Практика на гитаре', 0, 60, 0, [15, 15, 15]],
    ['Тренировки', 1, 3, 2, [1, 1]],
    ['Чтение книг', 2, 100, 1, [20, 15, 25, 20]],
    ['Работа над проектом', 3, 180, 0, [30, 60]],
    ['Время с близкими', 4, 2, 2, [1, 1]],
    ['Дневник', 5, 5, 2, [1, 1, 1]],
  ]
  samples.forEach(([name, area, target, unit, values], i) => {
    s.goals.push({ id: i, name, area, plans: [{ week: week() - 63, target }], unit })
    values.forEach((v, j) => s.logs.push({ id: s.logs.length + 1, g: i, v, d: d(j * 2), note: '' }))
  })
  for (let i = 0; i < 9; i++)
    s.logs.push({ id: s.logs.length + 1, g: 0, v: 60, d: week() - 60 + 3 * i, note: '' })
  s.goals[0].motivation = 'Сыграть любимую песню для друзей'
  s.habits = [
    { name: 'Утренняя разминка', area: 1, mask: 127 },
    { name: 'Чтение перед сном', area: 2, mask: 127 },
    { name: 'Практика на гитаре', area: 0, mask: 21 },
  ].map(({ name, area, mask }, id) => ({
    id,
    version: 1,
    name,
    area,
    schedules: [{ fromDay: now - 42, mask }],
    checks: Array.from({ length: 43 }, (_, i) => now - 42 + i).filter(
      (d) => mask & dayBit(d) && (d === now ? id === 0 : (now - d + id * 3) % 11 !== 0),
    ),
  }))
  s.focus = 0
  s.ratings[week()] = [8, 7, 9, 6, 8, 7, null]
  return s
}

export function change(state: State, c: Change, day: number, newId: number): State {
  const w = monday(day)
  switch (c.type) {
    case 'outfit':
      return {
        ...state,
        outfit: {
          gear: c.gear,
          scarf: c.scarf,
          aspect: c.aspect === undefined ? state.outfit?.aspect : c.aspect,
        },
      }
    case 'habit':
    case 'reviseHabit':
    case 'tick':
      return { ...state, habits: changeHabits(state.habits ?? [], c, day, newId) }
    case 'journey': {
      const path: Journey = {
        id: newId,
        version: 1,
        start: day,
        name: c.name,
        area: c.area,
        goalId: c.goalId,
        due: c.due,
        stages: c.stages,
        checks: [],
      }
      return { ...state, journeys: [path, ...(state.journeys ?? [])] }
    }
    case 'deleteJourney':
    case 'milestone':
    case 'reviseJourney': {
      const paths = state.journeys ?? []
      const path = paths.find((p) => p.id === c.id)
      if (!path || path.version !== c.version) throw new Error('Цель изменилась. Обнови страницу.')
      if (c.type === 'deleteJourney') return { ...state, journeys: paths.filter((p) => p !== path) }
      let updated: Journey = { ...path, version: path.version + 1 }
      if (c.type === 'milestone') {
        if (path.goalId !== null || (c.done ? path.checks.length >= path.stages.length : !path.checks.length))
          throw new Error('Проверь этап')
        updated.checks = c.done ? [...path.checks, day] : path.checks.slice(0, -1)
      } else {
        if (c.stages.length < path.checks.length) throw new Error('Сначала отмени отметки этапов')
        updated = { ...updated, name: c.name, due: c.due, stages: c.stages }
      }
      return { ...state, journeys: paths.map((p) => (p === path ? updated : p)) }
    }
    case 'showcase':
      return { ...state, showcase: c.showcase }
    case 'create':
      return {
        ...state,
        goals: [
          {
            id: newId,
            name: c.name,
            area: c.area,
            unit: c.unit,
            quickStep: c.quickStep ?? null,
            motivation: c.motivation ?? null,
            plans: [{ week: w, target: c.target }],
          },
          ...state.goals,
        ],
      }
    case 'edit':
      return {
        ...state,
        goals: state.goals.map((g) =>
          g.id !== c.id
            ? g
            : {
                ...g,
                name: c.name,
                area: c.area,
                motivation: c.motivation === undefined ? g.motivation : c.motivation,
                quickStep:
                  c.quickStep === undefined
                    ? g.quickStep
                      ? Math.min(g.quickStep, c.target)
                      : null
                    : c.quickStep,
                plans: [{ week: w, target: c.target }, ...g.plans.filter((p) => p.week !== w)],
              },
        ),
      }
    case 'log':
      return { ...state, logs: [...state.logs, { id: newId, g: c.id, v: c.value, note: c.note, d: day }] }
    case 'remove':
      return { ...state, logs: state.logs.filter((l) => l.id !== c.id) }
    case 'focus':
      return { ...state, focus: c.id }
    case 'ratings':
      return { ...state, ratings: { ...state.ratings, [w]: c.ratings } }
    case 'review':
      return { ...state, reviews: { ...state.reviews, [w]: c.note } }
  }
}

export function defaultStep(unit: number) {
  return [15, 10, 1, 1, 1][unit]
}

// A missed day doesn't affect weekly streaks. Offer a smaller restart only after a full week away.
export function nextStep(g: CurrentGoal, progress: number, lastDay?: number, now = today()) {
  const paused = lastDay !== undefined && now - lastDay >= 7
  const step = g.quickStep ?? defaultStep(g.unit)
  const suggested = paused ? Math.min(step, [5, 5, 1, 1, 1][g.unit]) : step
  const left = g.target - progress
  return { paused, value: left > 0 ? Math.min(left, suggested) : suggested }
}

export const ranks = [
  { name: 'Новичок', level: 1, color: '#8ca6c3' },
  { name: 'Искатель', level: 5, color: '#52bba1' },
  { name: 'Следопыт', level: 10, color: '#539cdb' },
  { name: 'Мастер', level: 20, color: '#a785dc' },
  { name: 'Легенда', level: 40, color: '#d4ab44' },
] as const

export const levelSize = 100
export const rewards = { day: 10, plan: 25, review: 15, stage: 20, habit: 5 } as const

export function levelFor(total: number) {
  const level = 1 + Math.floor(total / levelSize)
  const earned = total % levelSize
  const rankIndex = ranks.filter((r) => r.level <= level).length - 1
  const nextRank = ranks[rankIndex + 1]
  return {
    total,
    level,
    earned,
    remaining: levelSize - earned,
    rankIndex,
    rank: ranks[rankIndex],
    nextRank,
    toNextRank: nextRank ? (nextRank.level - 1) * levelSize - total : 0,
  }
}

// XP is a projection of the journal. Undo, target edits and old accounts need no separate rewards ledger.
function experience(
  days: number[],
  plans: number,
  reviews: number[],
  w: number,
  finished: number,
  earnedStages: number[],
  checks: number[],
) {
  const sources: { name: string; rule: string; points: number; count: number; current: number }[] = [
    {
      name: 'Активные дни',
      rule: 'за день с записями',
      points: rewards.day,
      count: days.length,
      current: days.filter((d) => d >= w).length,
    },
    {
      name: 'Планы целей',
      rule: 'за выполненный план одной цели за неделю',
      points: rewards.plan,
      count: plans,
      current: finished,
    },
    {
      name: 'Итоги недели',
      rule: 'за неделю с итогами',
      points: rewards.review,
      count: reviews.length,
      current: Number(reviews.includes(w)),
    },
  ]
  if (earnedStages.length)
    sources.push({
      name: 'Большие цели',
      rule: 'за пройденный этап',
      points: rewards.stage,
      count: earnedStages.length,
      current: earnedStages.filter((d) => d >= w).length,
    })
  if (checks.length)
    sources.push({
      name: 'Привычки',
      rule: 'за отметку по расписанию',
      points: rewards.habit,
      count: checks.length,
      current: checks.filter((d) => d >= w).length,
    })
  const total = sum(sources.map((s) => s.points * s.count))
  return { ...levelFor(total), sources, weekly: sum(sources.map((s) => s.points * s.current)) }
}

export const rarities = [
  { title: 'Обычная', color: '#9eb0c8' },
  { title: 'Редкая', color: '#70a9e3' },
  { title: 'Эпическая', color: '#b798ed' },
  { title: 'Легендарная', color: '#e4b75a' },
] as const
export type Tier = 0 | 1 | 2 | 3

export type Trial = {
  kind: 'pace' | 'goal' | 'breadth' | 'review'
  title: string
  task: string
  reason: string
  current: number
  target: number
  goalId?: number
  area?: number
}
type WeekActivity = { days: Set<number>; spheres: Set<number> }
function weeklyTrials(
  at: number,
  goals: Goal[],
  activity: Map<number, WeekActivity>,
  reviews: Set<number>,
  amount: (g: Goal, at: number) => number,
  targetAt: (g: Goal, at: number) => number | undefined,
) {
  const last = at - 7
  const current = activity.get(at),
    prev = activity.get(last)
  // Only prior plans select the challenge. Adding goals midweek must not change it.
  const established = goals.filter((g) => targetAt(g, last) !== undefined)
  const candidates = established.length ? established : goals.filter((g) => targetAt(g, at) !== undefined)
  if (!candidates.length) return []
  const previousDays = prev?.days.size ?? 0
  const dayTarget = Math.min(5, previousDays + 1)
  const trials: Trial[] = [
    {
      kind: 'pace',
      title: 'Свой ритм',
      task:
        dayTarget === 1
          ? 'Сделай первый шаг на этой неделе.'
          : 'Добавляй записи в разные дни. Нужно дней — ' + dayTarget + '.',
      reason: 'Активных дней на прошлой неделе — ' + previousDays + '. Добавляем один, максимум до пяти.',
      current: current?.days.size ?? 0,
      target: dayTarget,
    },
  ]
  // Prefer the closest unfinished goal. Otherwise rotate among established goals by week.
  const ordered = [...candidates].sort((a, b) => a.id - b.id)
  let chosen = ordered[established.length ? Math.abs(Math.floor(at / 7)) % ordered.length : 0]
  let closest = 0
  for (const g of ordered) {
    const ratio = amount(g, last) / (targetAt(g, last) ?? Infinity)
    if (ratio > closest && ratio < 1) {
      chosen = g
      closest = ratio
    }
  }
  const target = targetAt(chosen, at)!
  trials.push({
    kind: 'goal',
    title: closest ? 'Ещё попытка' : 'Цель недели',
    task: '«' + chosen.name + '» · ' + howMany(target, chosen.unit),
    reason: closest
      ? 'Среди незавершённых целей на прошлой неделе эта была ближе всего к плану.'
      : established.length
        ? 'Каждую неделю выбираем одну из твоих прошлых целей.'
        : 'Начни с первой созданной цели.',
    current: amount(chosen, at),
    target,
    goalId: chosen.id,
    area: chosen.area,
  })
  const available = [...new Set(established.map((g) => g.area))]
  if (available.length >= 2) {
    const count = Math.min(3, available.length)
    trials.push({
      kind: 'breadth',
      title: 'Смена фокуса',
      task: 'Отметь шаги в разных сферах. Нужно сфер — ' + count + '.',
      reason: 'Берём до трёх сфер по числу сфер с планами на прошлой неделе. Учитываем шаги в любой сфере.',
      current: current?.spheres.size ?? 0,
      target: count,
      area: available.find((i) => !current?.spheres.has(i)),
    })
  } else
    trials.push({
      kind: 'review',
      title: 'Короткий разбор',
      task: 'Сохрани итоги недели.',
      reason: 'Пока в прошлых планах меньше двух сфер, предлагаем подвести итоги.',
      current: Number(reviews.has(at)),
      target: 1,
    })
  return trials
}

// Recompute crossings from dated logs so undo and edits cannot duplicate stage rewards.
function journeyProgress(state: State, end: number) {
  const paths = (state.journeys ?? []).filter((p) => p.start <= end)
  const linked = new Map<number, Entry[]>()
  for (const p of paths) if (p.goalId !== null) linked.set(p.goalId, [])
  if (linked.size) {
    for (const entry of state.logs) if (entry.d <= end) linked.get(entry.g)?.push(entry)
    for (const rows of linked.values()) rows.sort((a, b) => a.d - b.d)
  }
  return paths.map((path) => {
    let amount = 0
    const dates = path.goalId === null ? path.checks.filter((d) => d <= end) : []
    if (path.goalId !== null) {
      for (const row of linked.get(path.goalId) ?? []) {
        if (row.d < path.start) continue
        amount += row.v
        while (
          dates.length < path.stages.length &&
          amount >= (path.stages[dates.length].threshold ?? Infinity)
        )
          dates.push(row.d)
      }
    }
    const target = path.stages[path.stages.length - 1].threshold
    const percent = Math.min(
      100,
      Math.floor(100 * (target ? amount / target : dates.length / path.stages.length)),
    )
    return { path, dates, amount, target, percent, complete: dates.length === path.stages.length }
  })
}
export type JourneyProgress = ReturnType<typeof journeyProgress>[number]

export function overview(state: State, w = week()) {
  const goals = state.goals
    .filter((g) => g.plans.some((p) => p.week <= w))
    .map((g) => ({
      ...g,
      target: (g.plans.find((p) => p.week <= w) ?? g.plans[g.plans.length - 1]).target,
    }))
  const goal = (id: number | null) => goals.find((g) => g.id === id)
  const ids = new Map(goals.map((g) => [g.id, g]))
  const daysSet = new Set<number>(),
    activeAreas = new Set<number>()
  const goalDays = new Map<number, Set<number>>()
  const activity = new Map<number, WeekActivity>()
  const areaDays = areas.map(() => new Set<number>())
  const activeWeeks = new Map<number, Set<number>>()
  const totals = new Map<string, number>(),
    lifetime = new Map<number, number>()
  for (const l of state.logs) {
    const at = monday(l.d)
    const owner = ids.get(l.g)
    if (!owner || at > w) continue
    daysSet.add(l.d)
    activeAreas.add(owner.area)
    areaDays[owner.area].add(l.d)
    if (!activity.has(at)) activity.set(at, { days: new Set(), spheres: new Set() })
    const tracked = activity.get(at)!
    tracked.days.add(l.d)
    tracked.spheres.add(owner.area)
    if (!goalDays.has(l.g)) goalDays.set(l.g, new Set())
    goalDays.get(l.g)!.add(l.d)
    if (!activeWeeks.has(l.g)) activeWeeks.set(l.g, new Set())
    activeWeeks.get(l.g)!.add(at)
    const key = l.g + '/' + at
    totals.set(key, (totals.get(key) ?? 0) + l.v)
    lifetime.set(l.g, (lifetime.get(l.g) ?? 0) + l.v)
  }
  const amount = (g: Goal, at = w) => totals.get(g.id + '/' + at) ?? 0
  const all = (g: Goal) => lifetime.get(g.id) ?? 0
  const pct = (g: CurrentGoal) => Math.min(100, Math.floor((amount(g) / g.target) * 100))
  const finished = goals.filter((g) => pct(g) === 100).length
  const targetAt = (g: Goal, at: number) => g.plans.find((p) => p.week <= at)?.target
  type Stats = {
    weeks: { at: number; target: number | undefined; done: number }[]
    streak: number
    best: number
    completions: number
  }
  const cache = new Map<number, Stats>()
  function history(g: Goal): Stats {
    const cached = cache.get(g.id)
    if (cached) return cached
    const weeks = Array.from({ length: 8 }, (_, i) => {
      const at = w - (7 - i) * 7
      return { at, target: targetAt(g, at), done: amount(g, at) }
    })
    let last: number | undefined
    let completions = 0
    let best = 0,
      run = 0
    // Walk only weeks with entries, including those outside the visible eight.
    const logged = Array.from(activeWeeks.get(g.id) ?? []).sort((a, b) => a - b)
    for (const at of logged) {
      if (at > w || amount(g, at) < (targetAt(g, at) ?? Infinity)) continue
      completions++
      run = last === at - 7 ? run + 1 : 1
      best = Math.max(best, run)
      last = at
    }
    const streak = last === w || last === w - 7 ? run : 0
    const stats = { weeks, streak, best, completions }
    cache.set(g.id, stats)
    return stats
  }
  function metrics(t: number) {
    const recent = state.logs.filter((l) => l.d >= w && l.d < w + 7)
    return areas.map((_, i) => {
      const list = goals.filter((g) => g.area === i)
      if (t === 2) return (state.ratings[w] || [])[i] ?? null
      if (!list.length) return null
      if (t === 1) return recent.filter((l) => goal(l.g)?.area === i).length
      return Math.round(sum(list.map(pct)) / list.length)
    })
  }
  const days = [...daysSet]
  const reviews = Object.keys(state.reviews)
    .map(Number)
    .filter((at) => at <= w && state.reviews[at]?.trim())
  const completedPlans = sum(goals.map((g) => history(g).completions))
  const journeys = journeyProgress(state, w + 6)
  const habitChecks = (state.habits ?? []).flatMap((h) => h.checks.filter((d) => d <= w + 6))
  const xp = experience(
    days,
    completedPlans,
    reviews,
    w,
    finished,
    journeys.flatMap((j) => j.dates),
    habitChecks,
  )
  const returned = Array.from(goalDays.values()).some((entries) =>
    [...entries].sort((a, b) => a - b).some((day, i, list) => i > 0 && day - list[i - 1] >= 30),
  )
  const skills = areas.map(([name, color, icon], area) => {
    const entries = [...areaDays[area]]
    const group = goals.filter((g) => g.area === area)
    const plans = sum(group.map((g) => history(g).completions))
    const weekly =
      entries.filter((d) => d >= w).length * rewards.day +
      group.filter((g) => pct(g) === 100).length * rewards.plan
    return {
      area,
      name,
      color,
      icon,
      days: entries.length,
      weeks: new Set(entries.map(monday)).size,
      plans,
      weekly,
      goals: group.length,
      ...levelFor(entries.length * rewards.day + plans * rewards.plan),
    }
  })
  const reviewWeeks = new Set(reviews)
  function challenges(at: number) {
    const tasks = weeklyTrials(at, goals, activity, reviewWeeks, amount, targetAt)
    const count = tasks.filter((t) => t.current >= t.target).length
    return { at, tasks, count, complete: count === 3 }
  }
  const trials = challenges(w)
  const perfectWeeks = Array.from(activity.keys()).filter((at) =>
    at === w ? trials.complete : challenges(at).complete,
  ).length
  const bestRun = goals.reduce((best, g) => Math.max(best, history(g).best), 0)
  const bestLevel = Math.max(...skills.map((s) => s.level))
  const developed = skills.filter((s) => s.level >= 2).length
  const badges: Badge[] = [
    [
      'Первый шаг',
      'Запиши первое действие по любой цели.',
      days.length > 0,
      'spark',
      '#539cdb',
      'Записей пока нет',
      0,
    ],
    [
      'В ритме',
      'Добавь записи в три разных дня.',
      days.length >= 3,
      'body',
      '#34b38a',
      'Активных дней · ' + days.length + ' / 3',
      0,
    ],
    [
      'Возвращение',
      'Продолжи ту же цель после паузы от 30 дней.',
      returned,
      'music',
      '#9778cf',
      'За возвращение к цели',
      1,
    ],
    [
      'На вершине',
      'Выполни план одной цели за неделю.',
      completedPlans > 0,
      'cup',
      '#d4ab44',
      'Лучший прогресс недели · ' + Math.max(0, ...goals.map(pct)) + '%',
      1,
    ],
    [
      'Кругозор',
      'Занимайся в четырёх разных сферах.',
      activeAreas.size >= 4,
      'target',
      '#d6607f',
      'Сфер с записями · ' + activeAreas.size + ' / 4',
      1,
    ],
    [
      'Итоги',
      'Сохрани первый обзор недели.',
      reviews.length > 0,
      'book',
      '#36aabe',
      'Итоги ещё не сохранены',
      0,
    ],
    [
      'Тройной зачёт',
      'Заверши все три испытания в одну неделю.',
      perfectWeeks > 0,
      'triple',
      '#539cdb',
      'На этой неделе · ' + trials.count + ' / 3',
      1,
    ],
    [
      'Стабильность',
      'Выполняй план одной цели четыре недели подряд.',
      bestRun >= 4,
      'flame',
      '#9872db',
      'Лучшая серия · ' + bestRun + ' / 4 нед.',
      2,
    ],
    [
      'Тридцать дней',
      'Сделай записи в 30 разных дней.',
      days.length >= 30,
      'orbit',
      '#36aabe',
      'Активных дней · ' + days.length + ' / 30',
      2,
    ],
    [
      'Специалист',
      'Достигни 5-го уровня в одной сфере.',
      bestLevel >= 5,
      'peak',
      '#d6607f',
      'Лучший уровень · ' + bestLevel + ' / 5',
      2,
    ],
    [
      'Семь граней',
      'Подними каждую из семи сфер до 2-го уровня.',
      developed === areas.length,
      'prism',
      '#d4ab44',
      'Развито сфер · ' + developed + ' / 7',
      3,
    ],
    [
      'Дистанция',
      'Закрой все испытания в 12 разных неделях.',
      perfectWeeks >= 12,
      'crown',
      '#e08245',
      'Полных недель · ' + perfectWeeks + ' / 12',
      3,
    ],
  ]

  return {
    xp,
    outfit: state.outfit,
    habitCount: habitChecks.length,
    journeys,
    skills,
    tree: growTree(skills),
    trials,
    challenges,
    perfectWeeks,
    goals,
    goal,
    amount,
    all,
    pct,
    finished,
    metrics,
    history,
    badges,
    focus: goal(state.focus) ?? goals[goals.length - 1],
  }
}
export type CurrentGoal = Goal & { target: number }
export type Overview = ReturnType<typeof overview>
