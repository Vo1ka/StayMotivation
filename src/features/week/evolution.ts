import type { Tree } from './tree'

export const forms = [
  ['Камертон', 'Сыграем ещё один такт?'],
  ['Пульсар', 'Я поймал твой ритм!'],
  ['Летописец', 'У нас новая страница!'],
  ['Механик', 'Ещё одна деталь на месте!'],
  ['Хранитель', 'Вместе теплее!'],
  ['Садовник', 'Смотри, ещё один росток!'],
  ['Казначей', 'Пополняем запас!'],
]
export const ranks = ['Закрыто', 'Знак', 'Крылья', 'Золотая оправа', 'Мастерство']

export function evolutions(tree: Tree) {
  return tree.map(({ skill, nodes, count }) => {
    const [start, rhythm, plan, forge, secret, master] = nodes
    const rank = master.earned
      ? 4
      : forge.earned
        ? 3
        : rhythm.earned || plan.earned
          ? 2
          : start.earned
            ? 1
            : 0
    const next = [
      'Сделай первую запись по цели этой сферы.',
      'Выполни план или запиши прогресс в три разных дня.',
      'Открой навык «' + forge.name + '» в древе.',
      'Открой навык «' + master.name + '» в древе.',
      secret.earned ? 'Собраны все детали образа.' : 'Осталось найти тайный навык ветки.',
    ][rank]
    return {
      ...skill,
      rank,
      count,
      secret: secret.earned,
      name: forms[skill.area][0],
      sphere: skill.name,
      next,
    }
  })
}
export type Evolution = ReturnType<typeof evolutions>[number]
export function leadingForm(list: Evolution[]) {
  return list
    .filter((f) => f.rank > 0)
    .sort((a, b) => b.rank - a.rank || b.count - a.count || b.total - a.total || a.area - b.area)[0]
}
export function activeForm(list: Evolution[], choice?: number | null): Evolution | undefined {
  if (choice === -1) return
  if (choice == null) return leadingForm(list)
  const form = list[choice]
  return form?.rank ? form : undefined
}
