// Bit 0 represents Monday. Schedules are newest first. A zero mask pauses the habit.
export const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
type Fields = { name: string; area: number; mask: number }
type Revision = { id: number; version: number }
export type Habit = Revision & {
  name: string
  area: number
  schedules: { fromDay: number; mask: number }[]
  checks: number[]
}
export type HabitChange =
  | ({ type: 'habit' } & Fields)
  | ({ type: 'reviseHabit' } & Revision & Fields)
  | ({ type: 'tick'; at: number; done: boolean } & Revision)

export const dayBit = (at: number) => 1 << (((at + 3) % 7) + 7) % 7
export function planned(h: Habit, at: number) {
  const rule = h.schedules.find((s) => s.fromDay <= at)
  return !!(rule && rule.mask & dayBit(at))
}
export function habitStats(h: Habit, now: number) {
  const checks = new Set(h.checks)
  let current = 0,
    best = 0,
    total = 0
  // Walk each interval once. Rest days and pauses neither lengthen nor break a run.
  for (let i = h.schedules.length - 1; i >= 0; i--) {
    const { fromDay, mask } = h.schedules[i]
    if (!mask) continue
    const stop = i === 0 ? now + 1 : Math.min(now + 1, h.schedules[i - 1].fromDay)
    for (let at = fromDay; at < stop; at++) {
      if (!(mask & dayBit(at))) continue
      if (checks.has(at)) {
        total++
        current++
        best = Math.max(best, current)
      } else if (at < now) current = 0
    }
  }
  return { current, best, total }
}

export function changeHabits(list: Habit[], c: HabitChange, day: number, newId: number): Habit[] {
  if (c.type === 'habit')
    return [
      {
        id: newId,
        version: 1,
        name: c.name,
        area: c.area,
        schedules: [{ fromDay: day, mask: c.mask }],
        checks: [],
      },
      ...list,
    ]
  const h = list.find((x) => x.id === c.id)
  if (!h || h.version !== c.version) throw new Error('Привычка изменилась. Обнови страницу.')
  const updated = { ...h, version: h.version + 1 }
  if (c.type === 'tick') {
    if (c.at > day || !planned(h, c.at)) throw new Error('На этот день привычка не запланирована')
    const checked = new Set(h.checks)
    if (c.done) checked.add(c.at)
    else checked.delete(c.at)
    updated.checks = [...checked].sort((a, b) => a - b)
  } else {
    updated.name = c.name
    updated.area = c.area
    if (h.schedules[0].mask !== c.mask) {
      const fromDay = h.checks.includes(day) ? day + 1 : day
      updated.schedules = [{ fromDay, mask: c.mask }, ...h.schedules.filter((s) => s.fromDay < fromDay)]
    }
  }
  return list.map((x) => (x === h ? updated : x))
}
