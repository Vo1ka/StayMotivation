import test from 'node:test'
import assert from 'node:assert/strict'
import { day, empty, monday, overview, change } from '../src/features/week/model.ts'
import { analyze, firstDay, monthOf } from '../src/features/week/analytics.ts'

const at = (iso) => day(new Date(iso + 'T00:00:00Z'))
const goal = (id, area = 0, target = 3) => ({
  id,
  area,
  unit: 2,
  name: 'Цель ' + id,
  plans: [{ week: monday(at('2023-01-01')), target }],
})
const entry = (iso, v = 1, g = 1) => ({ d: at(iso), g, v, note: '' })
const journal = (logs, goals = [goal(1)]) => ({
  ...empty(),
  goals,
  logs: logs.map((l, i) => ({ ...l, id: i + 1 })),
})

test('leap year, year rollover and an empty journal', () => {
  const jan = monthOf(at('2024-01-01'))
  assert.equal(firstDay(jan + 12) - firstDay(jan), 366)
  assert.equal(firstDay(jan + 2) - firstDay(jan + 1), 29)
  assert.equal(firstDay(jan - 1), at('2023-12-01'))
  const a = analyze(empty(), at('2024-01-03'))
  assert.deepEqual(a.records, { peak: null, streak: null, mostDays: null, bestWeek: null })
  assert.equal(a.selectMonth(jan), at('2024-01-03'))
  assert.equal(a.compare(jan).previousEnd, at('2023-12-03'))
})
test('completed months use the full previous month, partial months use equal dates capped at month end', () => {
  const state = journal([entry('2024-01-31'), entry('2024-02-29'), entry('2024-03-30')])
  const a = analyze(state, at('2024-03-30'))
  assert.equal(a.compare(a.current).previousEnd, at('2024-02-29'))
  assert.equal(a.compare(a.current - 1).previous.total, 1)
  assert.equal(analyze(state, at('2024-02-29')).compare(a.current - 1).previous.total, 1)
  const b = analyze(state, at('2024-03-15'))
  assert.equal(b.compare(a.current).previous.total, 0)
  assert.equal(b.summary(a.current).total, 0)
  assert.equal(b.daily.size, 2)
})
test('a week crossing months awards the plan on the completion date only, even after undo', () => {
  const state = journal([entry('2024-03-01'), entry('2024-02-29', 2), entry('2024-03-02', 4)])
  const now = at('2024-03-03')
  const a = analyze(state, now)
  assert.equal(a.summary(a.current - 1).plans, 0)
  assert.equal(a.summary(a.current).plans, 1)
  assert.equal(a.daily.get(at('2024-03-01')).completions[0], 1)
  assert.equal(a.daily.get(at('2024-03-02')).completions[0], 0)
  const undone = change(state, { type: 'remove', id: 1 }, now, 0)
  assert.equal(analyze(undone, now).daily.get(at('2024-03-02')).completions[0], 1)
  assert.equal(analyze(change(undone, { type: 'remove', id: 3 }, now, 0), now).records.bestWeek, null)
  assert.equal(state.logs[0].d, at('2024-03-01'))
})
test('monthly sphere XP matches progression, including target changes and multiple goals on one day', () => {
  const g = goal(1)
  g.plans.unshift({ week: at('2024-03-04'), target: 8 })
  const state = journal(
    [
      entry('2024-03-01', 4),
      entry('2024-03-04', 4),
      entry('2024-03-04', 4, 2),
      entry('2024-03-04', 1, 3),
      entry('2024-03-04', 1, 4),
    ],
    [g, goal(2), goal(3, 4), goal(4, 4, 1)],
  )
  const now = at('2024-03-05')
  const a = analyze(state, now)
  const m = a.summary(a.current)
  assert.equal(m.plans, 3)
  assert.equal(m.active, 2)
  assert.deepEqual(m.entries, [3, 0, 0, 0, 2, 0, 0])
  assert.deepEqual(
    m.xp,
    overview(state, monday(now)).skills.map((s) => s.total),
  )
  assert.equal(a.records.bestWeek.value, 2)
})
test('records span calendar boundaries, tie-break by latest date and exclude unknown goals', () => {
  const a = analyze(
    journal([
      entry('2023-12-31'),
      entry('2024-01-01'),
      entry('2024-01-01'),
      entry('2024-01-02'),
      entry('2024-01-04'),
      entry('2024-01-04'),
      entry('2024-01-05', 5, 9),
    ]),
    at('2024-01-06'),
  )
  assert.deepEqual(a.records.streak, { value: 3, at: at('2024-01-02') })
  assert.deepEqual(a.records.peak, { value: 2, at: at('2024-01-04') })
  assert.deepEqual(a.records.mostDays, { value: 3, at: at('2024-01-01') })
  assert.equal(a.selectMonth(a.current), at('2024-01-04'))
  assert.equal(a.daily.size, 4)
})
