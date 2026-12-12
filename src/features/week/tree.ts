// Every branch is projected from the journal. Nothing is spent and missed days never expire.
const lore = [
  ['Проба пера', 'Репетиция', 'Премьера', 'Мастерская', 'На бис', 'Свой почерк', 'Виртуоз', 'Звуковая волна'],
  [
    'Разминка',
    'Ровный пульс',
    'Финиш',
    'Второй круг',
    'Запас прочности',
    'Стальной ритм',
    'Атлет',
    'Кардиограмма',
  ],
  ['Первая строка', 'Конспект', 'Зачёт', 'Библиотека', 'На полях', 'Своя школа', 'Знаток', 'Фолиант'],
  ['Эскиз', 'Практика', 'Первый проект', 'Механизм', 'Часовой мастер', 'Архитектура', 'Инженер', 'Латунь'],
  ['Знакомство', 'Диалог', 'Встреча', 'Доверие', 'Тайный союз', 'Близкий круг', 'Дипломат', 'Рубин'],
  ['Семя', 'Побег', 'Первые листья', 'Корни', 'Годовые кольца', 'Крона', 'Садовник', 'Аметист'],
  [
    'Первый вклад',
    'Учёт',
    'Баланс',
    'Капитал',
    'Сложный процент',
    'Независимость',
    'Казначей',
    'Монетный двор',
  ],
]
type Skill = {
  area: number
  name: string
  color: string
  icon: string
  days: number
  plans: number
  weeks: number
  total: number
}
type Prize = { slot: 'frame' | 'title'; id: string; label: string }
export type Talent = {
  name: string
  icon: string
  parents: number[]
  hint: string
  unit: string
  value: number
  target: number
  earned: boolean
  available: boolean
  hidden: boolean
  prize?: Prize
}
export function growTree(skills: Skill[]) {
  return skills.map((skill) => {
    const { area, days, plans, total, weeks } = skill
    const names = lore[area],
      id = 'tree-' + area
    const nodes: Talent[] = []
    function add(
      icon: string,
      parents: number[],
      value: number,
      target: number,
      unit: string,
      hint: string,
      prize?: Prize,
    ) {
      const index = nodes.length
      const available = parents.every((p) => nodes[p].earned)
      const earned = available && value >= target
      const hidden = index === 4 && !earned
      nodes.push({
        icon: hidden ? 'unknown' : icon,
        parents,
        value,
        target,
        unit,
        hint,
        name: hidden ? 'Тайный навык' : names[index],
        earned,
        available,
        hidden,
        prize,
      })
    }
    add(skill.icon, [], days, 1, 'Активные дни', 'Сделай первую запись по цели этой сферы.')
    add('flame', [0], days, 3, 'Активные дни', 'Запиши прогресс в три разных дня. Перерывы допустимы.')
    add('cup', [0], plans, 1, 'Планы', 'Выполни недельный план любой цели этой сферы.', {
      id,
      slot: 'title',
      label: names[6],
    })
    add(
      'prism',
      [1, 2],
      total,
      100,
      'Опыт сферы',
      'Набери 100 XP в этой сфере. Активный день даёт 10 XP, выполненный план — 25 XP.',
      { id, slot: 'frame', label: names[7] },
    )
    add(
      'orbit',
      [1],
      weeks,
      5,
      'Недели',
      weeks >= 5
        ? 'Записи в пяти разных неделях.'
        : 'Возвращайся к этой сфере в разные недели. Перерывы допустимы.',
    )
    add('crown', [3], total, 250, 'Опыт сферы', 'Набери 250 XP в этой сфере, чтобы завершить основную ветку.')
    return {
      skill: { area, name: skill.name, icon: skill.icon, color: skill.color, total },
      nodes,
      count: nodes.filter((node) => node.earned).length,
    }
  })
}
export type Tree = ReturnType<typeof growTree>
export function treePrizes(tree: Tree) {
  return tree.flatMap((branch) =>
    branch.nodes.flatMap((node) => (node.earned && node.prize ? [node.prize] : [])),
  )
}
