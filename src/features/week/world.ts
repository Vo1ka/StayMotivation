import type { Overview } from './model'

// Positions are the centres of the landing decks in the 1200 × 700 harbour.
const sites = [
  ['Эфир', 'Музыкальная станция', 221, 224],
  ['Пульс', 'Крытый стадион', 147, 502],
  ['Меридиан', 'Обсерватория', 600, 198],
  ['Литейная', 'Часовой завод', 439, 462],
  ['Алый сад', 'Павильон встреч', 763, 515],
  ['Крона', 'Дерево света', 978, 230],
  ['Монетный двор', 'Казначейство', 1056, 461],
] as const
const fleet = [
  { at: 0, name: 'Пустая пристань' },
  { at: 1, name: 'Почтовый аэростат' },
  { at: 3, name: 'Дирижабль' },
  { at: 7, name: 'Воздушный караван' },
  { at: 12, name: 'Золотой флагман' },
]
export function port(model: Pick<Overview, 'tree' | 'badges'>, preview = false) {
  const islands = model.tree.map(({ nodes, skill, count }) => {
    const [name, monument, x, y] = sites[skill.area]
    const buildings = [
      'Сигнальный маяк',
      'Жилой квартал',
      monument,
      'Паровые турбины',
      'Созвездие',
      'Золотой шпиль',
    ]
    const upgrades = nodes.map((node, k) => ({ node, building: buildings[k], built: preview || node.earned }))
    const next = [0, 2, 1, 3, 5, 4].map((k) => upgrades[k]).find((u) => u.node.available && !u.node.earned)
    return { skill, name, x, y, upgrades, count, next }
  })
  const medals = model.badges.filter((b) => b[2]).length
  const ships = preview ? fleet.length - 1 : fleet.filter((s) => medals >= s.at).length - 1
  const built = islands.reduce((total, island) => total + island.count, 0)
  return {
    islands,
    medals,
    ships,
    fleet: fleet[ships],
    nextShip: fleet[ships + 1],
    built,
    capacity: islands.reduce((sum, i) => sum + i.upgrades.length, 0),
    populated: islands.filter((i) => i.count > 0).length,
    home: [...islands].sort((a, b) => b.count - a.count || b.skill.total - a.skill.total)[0].skill.area,
  }
}
export type Port = ReturnType<typeof port>
export type Island = Port['islands'][number]
