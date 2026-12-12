import { analyze, firstDay, monthOf, monthName } from './analytics.ts'
import type { State } from './model.ts'

type Motif = 'snow' | 'bloom' | 'stars' | 'leaves'
type Theme = [
  name: string,
  title: string,
  motif: Motif,
  accent: string,
  tint: number,
  days: number,
  areas: number,
  habits: number,
]
const themes: Theme[] = [
  ['Полярный рейс', 'Полярник', 'snow', '#62b9ed', 36, 8, 2, 7],
  ['Лёд и искры', 'Ледокол', 'snow', '#8e97ef', 58, 7, 3, 6],
  ['Первая оттепель', 'Вестник весны', 'bloom', '#6dcba6', -44, 9, 2, 7],
  ['Сады на крышах', 'Садовник', 'bloom', '#e989ad', 40, 8, 3, 8],
  ['Зелёная линия', 'Следопыт парков', 'bloom', '#99cc76', -76, 10, 3, 6],
  ['Белые ночи', 'Смотритель маяка', 'stars', '#73ced8', -24, 8, 2, 9],
  ['Солнечная станция', 'Ловец солнца', 'stars', '#e7b257', -12, 9, 3, 8],
  ['Метеорный поток', 'Звездочёт', 'stars', '#b095e7', 24, 10, 2, 7],
  ['Янтарный квартал', 'Хранитель янтаря', 'leaves', '#e7a053', -20, 8, 3, 8],
  ['Медные улицы', 'Мастер меди', 'leaves', '#e48261', -32, 9, 2, 9],
  ['Последний лист', 'Проводник тумана', 'leaves', '#bc94dc', 38, 7, 3, 7],
  ['Город огней', 'Хранитель огней', 'snow', '#63c7cc', 8, 8, 3, 6],
]
type Activity = { days: Set<number>; areas: Set<number>; habits: Set<number> }

export function seasonsFor(state: State, now: number) {
  const data = analyze(state, now)
  const months = new Map<number, Activity>()
  function activity(at: number) {
    const month = monthOf(at)
    let row = months.get(month)
    if (!row) {
      row = { days: new Set(), areas: new Set(), habits: new Set() }
      months.set(month, row)
    }
    row.days.add(at)
    return row
  }
  for (const day of data.daily.values()) {
    const row = activity(day.at)
    day.counts.forEach((v, i) => {
      if (v) row.areas.add(i)
    })
  }
  for (const habit of state.habits ?? []) {
    for (const at of habit.checks) {
      if (at > now) continue
      const row = activity(at)
      row.areas.add(habit.area)
      row.habits.add(at)
    }
  }
  const periods = new Set([data.current, data.current - 1, ...months.keys()])
  return [...periods]
    .sort((a, b) => b - a)
    .map((month) => {
      const year = Math.floor(month / 12),
        index = month % 12
      const [name, title, motif, accent, tint, days, areas, habits] = themes[index]
      const row = months.get(month)
      const tasks = [
        {
          name: 'Первый рубеж',
          description: 'Выполни недельный план любой цели.',
          icon: 'cup',
          value: data.summary(month).plans,
          target: 1,
          page: 1,
          action: 'К целям',
        },
        {
          name: 'Ритм города',
          description: 'Делай записи по целям или отмечай привычки в разные дни.',
          icon: 'body',
          value: row?.days.size ?? 0,
          target: days,
          page: 0,
          action: 'В обзор',
        },
        {
          name: 'Новые районы',
          description: 'Удели внимание разным сферам через цели или привычки.',
          icon: 'orbit',
          value: row?.areas.size ?? 0,
          target: areas,
          page: 1,
          action: 'К целям',
        },
        {
          name: 'Традиция месяца',
          description: 'Отмечай привычки в разные дни. Любые привычки можно чередовать.',
          icon: 'flame',
          value: row?.habits.size ?? 0,
          target: habits,
          page: 5,
          action: 'К привычкам',
        },
      ]
      const count = tasks.filter((t) => t.value >= t.target).length
      const finish = firstDay(month + 1) - 1
      const label = monthName(month) + ' ' + year
      return {
        id: 'season-' + year + '-' + String(index + 1).padStart(2, '0'),
        year,
        index,
        month,
        label,
        name,
        title,
        motif,
        accent,
        tint,
        tasks,
        count,
        finish,
        current: month === data.current,
        remaining: Math.max(0, finish - now + 1),
        medal: count === tasks.length,
      }
    })
}
export type Season = ReturnType<typeof seasonsFor>[number]

export function seasonReward(before: Season[], after: Season[]) {
  for (const season of after) {
    const old = before.find((s) => s.id === season.id)?.count ?? 0
    if (old >= season.count) continue
    if (season.medal) return 'Медаль «' + season.name + '»'
    if (old < 2 && season.count >= 2) return 'Открыт фон «' + season.name + '»'
    if (old < 1) return 'Открыт титул «' + season.title + '»'
    return 'Сезон «' + season.name + '» · ' + season.count + ' из ' + season.tasks.length
  }
}
export type SeasonModel = import('./model.ts').Overview & { seasons: Season[] }
