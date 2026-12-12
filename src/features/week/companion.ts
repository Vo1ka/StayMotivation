import { activeForm, evolutions, forms } from './evolution.ts'
import type { Change, Overview } from './model'

export type Outfit = { gear: string; scarf: string; aspect?: number | null }
export type Mood = 'calm' | 'ready' | 'happy' | 'party' | 'sleep' | 'wave'
export type Reaction = { mood: Mood; line: string }
const levels = [
  { xp: 0, name: 'Новичок', perk: 'Классический образ' },
  { xp: 100, name: 'Курьер', perk: 'Световой маяк' },
  { xp: 400, name: 'Пилот', perk: 'Реактивные крылья' },
  { xp: 1000, name: 'Штурман', perk: 'Персональный дрон' },
]
export function companion(model: Overview) {
  const total = model.xp.total
  const stage = levels.filter((l) => total >= l.xp).length - 1
  const next = levels[stage + 1]
  const level = levels[stage]
  const earned = (id: string) => model.badges.some((b) => b[3] === id && b[2])
  const checks = model.habitCount
  const catalog = {
    gear: [
      { id: 'studio', name: 'Классика', hint: 'Без гарнитуры', open: true },
      { id: 'radio', name: 'Связист', hint: 'Сделай первую запись', open: earned('spark') },
      { id: 'pilot', name: 'Авиатор', hint: 'Набери 400 XP', open: total >= 400 },
      { id: 'crown', name: 'Корона', hint: 'Набери 1 000 XP', open: total >= 1000 },
    ],
    scarf: [
      { id: 'mint', name: 'Без шарфа', hint: 'Классический образ', open: true },
      { id: 'sun', name: 'Закат', hint: 'Выполни план одной цели', open: earned('cup') },
      { id: 'wave', name: 'Прибой', hint: 'Сделай 7 отметок привычек', open: checks >= 7 },
      {
        id: 'comet',
        name: 'Комета',
        hint: 'Пройди этап большой цели',
        open: model.journeys.some((j) => j.dates.length > 0),
      },
    ],
  }
  function resolve(slot: keyof typeof catalog) {
    return catalog[slot].find((o) => o.id === model.outfit?.[slot] && o.open)?.id ?? catalog[slot][0].id
  }
  const outfit = { gear: resolve('gear'), scarf: resolve('scarf') }
  const branches = evolutions(model.tree)
  const choice = model.outfit?.aspect ?? null
  const form = activeForm(branches, choice)
  const progress = next ? Math.floor((100 * (total - level.xp)) / (next.xp - level.xp)) : 100
  return { stage, level, next, progress, total, catalog, outfit, branches, choice, form }
}
export function residentMood(model: Overview, quiet: boolean): Reaction {
  if (model.trials.complete) return { mood: 'party', line: 'Все испытания недели пройдены!' }
  if (quiet) return { mood: 'sleep', line: 'Я на ночной смене. Отдыхай!' }
  if (model.goals.length && model.finished === model.goals.length)
    return { mood: 'happy', line: 'Все планы недели выполнены!' }
  if (model.xp.weekly) return { mood: 'ready', line: 'За эту неделю уже +' + model.xp.weekly + ' XP!' }
  return { mood: 'calm', line: 'Я Лёвик. Готов к первому шагу!' }
}
export function respond(change: Change, before: Overview, after: Overview): Reaction | undefined {
  const a = companion(before),
    b = companion(after)
  if (b.stage > a.stage) return { mood: 'party', line: 'Я теперь ' + b.level.name + '!' }
  const upgrade = b.branches.find(
    (f) => f.rank > a.branches[f.area].rank || (f.secret && !a.branches[f.area].secret),
  )
  if (upgrade) {
    if (upgrade.secret && !a.branches[upgrade.area].secret)
      return { mood: 'party', line: 'Звёздные кристаллы · ' + upgrade.sphere + '!' }
    if (upgrade.rank === 1) return { mood: 'party', line: 'Новый знак · ' + upgrade.sphere + '!' }
    return { mood: 'party', line: upgrade.name + ' · ' + forms[upgrade.area][1] }
  }
  if (after.trials.complete && !before.trials.complete)
    return { mood: 'party', line: 'Три испытания из трёх!' }
  if (
    after.journeys.some(
      (j) => j.dates.length > (before.journeys.find((old) => old.path.id === j.path.id)?.dates.length ?? 0),
    )
  )
    return { mood: 'party', line: 'Ещё один этап позади!' }
  if (after.finished > before.finished) return { mood: 'party', line: 'Ура, план выполнен!' }
  if (after.badges.some((badge, i) => badge[2] && !before.badges[i][2]))
    return { mood: 'party', line: 'Новая медаль в коллекции!' }
  if (change.type === 'tick' && change.done) return { mood: 'happy', line: 'Ещё одна отметка!' }
  if (change.type === 'log') {
    const area = after.goal(change.id)?.area
    return { mood: 'happy', line: area === undefined ? 'Шаг записан. Так держать!' : forms[area][1] }
  }
  if (change.type === 'outfit') return { mood: 'wave', line: 'Как тебе мой новый образ?' }
  if (change.type === 'create' || change.type === 'habit' || change.type === 'journey')
    return { mood: 'ready', line: 'Новая задача. Я с тобой!' }
  if (change.type === 'review') return { mood: 'happy', line: 'Итоги подведены!' }
}
