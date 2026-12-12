import { areas, day, monday, rewards, sum, type Entry, type State } from './model.ts'

const asDate = (at: number) => new Date(at * 86400000)
export const monthOf = (at: number) => asDate(at).getUTCFullYear() * 12 + asDate(at).getUTCMonth()
export const firstDay = (month: number) => day(new Date(Date.UTC(Math.floor(month / 12), month % 12, 1)))
export const monthName = (month: number) =>
  asDate(firstDay(month)).toLocaleDateString('ru-RU', { month: 'long', timeZone: 'UTC' })
export const fullDate = (at: number) =>
  asDate(at)
    .toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    .replace(' г.', '')

type ActivityDay = {
  at: number
  logs: Entry[]
  counts: number[]
  completions: number[]
}
const zeros = () => areas.map(() => 0)

function summarize(days: ActivityDay[]) {
  const entries = zeros(),
    xp = zeros()
  let plans = 0
  for (const d of days) {
    for (let i = 0; i < areas.length; i++) {
      entries[i] += d.counts[i]
      plans += d.completions[i]
      if (d.counts[i]) xp[i] += rewards.day + d.completions[i] * rewards.plan
    }
  }
  return { entries, xp, plans, active: days.length, total: sum(entries) }
}

type Best = { at: number; value: number }
function better(previous: Best | null, at: number, value: number) {
  return value && value >= (previous?.value ?? 0) ? { at, value } : previous
}

export function analyze(state: State, now: number) {
  const goals = new Map(state.goals.map((g) => [g.id, g]))
  const daily = new Map<number, ActivityDay>()
  const months = new Map<number, ActivityDay[]>()
  const weekTotals = new Map<number, number>()
  let weekStart: number | undefined
  // Attribute each weekly completion to its first crossing, including weeks spanning two months.
  for (const entry of [...state.logs].sort((a, b) => a.d - b.d)) {
    if (entry.d > now) break
    const goal = goals.get(entry.g)
    if (!goal) continue
    const week = monday(entry.d)
    if (week !== weekStart) {
      weekStart = week
      weekTotals.clear()
    }
    const target = goal.plans.find((p) => p.week <= week)?.target
    if (!target) continue
    let d = daily.get(entry.d)
    if (!d) {
      d = { at: entry.d, logs: [], counts: zeros(), completions: zeros() }
      daily.set(d.at, d)
      const month = monthOf(d.at)
      if (!months.has(month)) months.set(month, [])
      months.get(month)!.push(d)
    }
    d.logs.push(entry)
    d.counts[goal.area]++
    const before = weekTotals.get(entry.g) ?? 0
    const after = before + entry.v
    weekTotals.set(entry.g, after)
    if (before < target && after >= target) d.completions[goal.area]++
  }
  let streak: Best | null = null,
    peak: Best | null = null,
    mostDays: Best | null = null,
    bestWeek: Best | null = null
  let last: number | undefined,
    run = 0,
    weeklyPlans = 0
  for (const d of daily.values()) {
    const week = monday(d.at)
    if (last === undefined || monday(last) !== week) weeklyPlans = 0
    weeklyPlans += sum(d.completions)
    run = last === d.at - 1 ? run + 1 : 1
    streak = better(streak, d.at, run)
    peak = better(peak, d.at, d.logs.length)
    bestWeek = better(bestWeek, week, weeklyPlans)
    last = d.at
  }
  const byMonth = new Map<number, ReturnType<typeof summarize>>()
  for (const [month, days] of months) {
    mostDays = better(mostDays, firstDay(month), days.length)
    byMonth.set(month, summarize(days))
  }
  const current = monthOf(now)
  const first = months.keys().next().value ?? current
  const blank = summarize([])
  const summary = (month: number) => byMonth.get(month) ?? blank
  function compare(month: number) {
    const end = Math.min(now, firstDay(month + 1) - 1)
    // Only truncate the reference month when the selected month is still in progress.
    const previousEnd =
      end === firstDay(month + 1) - 1
        ? firstDay(month) - 1
        : Math.min(firstDay(month) - 1, firstDay(month - 1) + end - firstDay(month))
    const previous = summarize((months.get(month - 1) ?? []).filter((d) => d.at <= previousEnd))
    return { selected: summary(month), previous, end, previousEnd }
  }
  function selectMonth(month: number) {
    const days = months.get(month)
    return days?.[days.length - 1]?.at ?? Math.min(now, firstDay(month + 1) - 1)
  }
  return {
    daily,
    first,
    current,
    summary,
    compare,
    selectMonth,
    records: { streak, peak, mostDays, bestWeek },
  }
}
export type AnalyticsData = ReturnType<typeof analyze>
