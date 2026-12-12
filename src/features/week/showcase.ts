import { treePrizes, type Tree } from './tree.ts'
import type { Season } from './seasons.ts'
import type { Badge } from './model'

export const slots = { background: 'Фон', frame: 'Рамка', title: 'Титул' }
export type Slot = keyof typeof slots
export type Showcase = Record<Slot, string> & { pins: string[] }
export const pinLimit = 3

// Reward IDs match the symbols of the medals that unlock them.
export const rewardsBySlot: Record<Slot, Record<string, string>> = {
  background: {
    base: 'Графит',
    spark: 'Ночной город',
    cup: 'Синий перевал',
    triple: 'Полярное сияние',
    orbit: 'Затмение',
  },
  frame: { base: 'Сталь', book: 'Импульс', body: 'Пульс', target: 'Спектр', prism: 'Семь граней' },
  title: {
    base: 'Без титула',
    spark: 'Первопроходец',
    cup: 'Покоритель вершин',
    music: 'Второе дыхание',
    flame: 'Хранитель ритма',
    peak: 'Мастер дела',
    crown: 'Легенда дистанции',
  },
}

export function rewardsFor(id: string) {
  return (Object.keys(slots) as Slot[])
    .filter((slot) => rewardsBySlot[slot][id])
    .map((slot) => slots[slot] + ' «' + rewardsBySlot[slot][id] + '»')
}

// Eligibility is derived again after every edit or undo, without deleting the saved choices.
export function resolveShowcase(
  input: Showcase | undefined,
  badges: Badge[],
  seasons: Season[] = [],
  tree: Tree = [],
): Showcase {
  const earned = new Set(badges.filter((b) => b[2]).map((b) => b[3]))
  const prizes = treePrizes(tree)
  function pick(slot: Slot) {
    const id = input?.[slot]
    if (id && prizes.some((p) => p.id === id && p.slot === slot)) return id
    if (id && seasons.some((s) => s.id === id && s.count >= (slot === 'title' ? 1 : 2)) && slot !== 'frame')
      return id
    return id && earned.has(id) && rewardsBySlot[slot][id] ? id : 'base'
  }
  for (const s of seasons) if (s.medal) earned.add(s.id)
  const pins = Array.isArray(input?.pins)
    ? [...new Set(input.pins)].filter((id) => earned.has(id)).slice(0, pinLimit)
    : []
  return { background: pick('background'), frame: pick('frame'), title: pick('title'), pins }
}

export type SeasonPick = { slot: 'background' | 'title' | 'pins'; id: string }
export type RewardPick = SeasonPick | { slot: 'frame'; id: string }
export function previewReward(
  value: Showcase,
  seasons: Season[],
  pick?: RewardPick,
  tree: Tree = [],
): Showcase {
  if (!pick) return value
  if (treePrizes(tree).some((p) => p.id === pick.id && p.slot === pick.slot))
    return { ...value, [pick.slot]: pick.id }
  if (pick.slot === 'frame') return value
  const s = seasons.find((s) => s.id === pick.id)
  if (!s) return value
  if (pick.slot === 'pins') {
    if (!s.medal || value.pins.length >= pinLimit || value.pins.includes(s.id)) return value
    return { ...value, pins: [...value.pins, s.id] }
  }
  if (s.count < (pick.slot === 'title' ? 1 : 2)) return value
  return { ...value, [pick.slot]: s.id }
}

export function withSeasonMedals(badges: Badge[], seasons: Season[]): Badge[] {
  return [
    ...badges,
    ...seasons
      .filter((s) => s.medal)
      .map(
        (s): Badge => [
          s.name + ' · ' + s.label,
          'Пройдены все испытания сезона.',
          true,
          s.id,
          s.accent,
          '4 из 4',
          3,
        ],
      ),
  ]
}
