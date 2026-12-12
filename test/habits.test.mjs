import test from 'node:test'
import assert from 'node:assert/strict'
import { change, empty, monday, overview } from '../src/features/week/model.ts'
import { habitStats, planned, dayBit } from '../src/features/week/habitModel.ts'

const start = monday(20500)
const create = (mask = 21) => change(empty(), { type: 'habit', name: 'Музыка', area: 0, mask }, start, 1)
const habit = (s) => s.habits[0]
const tick = (s, offset, done = true, now = offset) =>
  change(s, { type: 'tick', at: start + offset, id: 1, version: habit(s).version, done }, start + now, 0)
const revise = (s, mask, offset) =>
  change(
    s,
    { type: 'reviseHabit', id: 1, version: habit(s).version, name: 'Гитара', area: 0, mask },
    start + offset,
    0,
  )
const stats = (s, offset) => habitStats(habit(s), start + offset)

test('planned weekdays only, streak survives rest days and the open day', () => {
  const s = tick(tick(tick(create(), 0), 2), 4)
  assert.deepEqual(stats(s, 7), { current: 3, best: 3, total: 3 })
  assert.deepEqual(stats(s, 8), { current: 0, best: 3, total: 3 })
  assert.deepEqual(stats(tick(s, 7, true, 8), 8), { current: 4, best: 4, total: 4 })
  assert.equal(dayBit(start + 6), 64)
  assert.equal(planned(habit(s), start - 3), false)
  assert.throws(() => tick(s, 5))
  assert.throws(() => tick(s, 7, true, 6))
  assert.throws(() => tick(s, -7, true, 7))
})
test('history follows the rule in effect that day, including same-day edits and pauses', () => {
  let s = revise(tick(create(), 0), 127, 0)
  assert.deepEqual(habit(s).schedules, [
    { fromDay: start + 1, mask: 127 },
    { fromDay: start, mask: 21 },
  ])
  s = revise(s, 0, 0)
  assert.equal(planned(habit(s), start), true)
  assert.equal(planned(habit(s), start + 2), false)
  s = revise(s, 127, 7)
  assert.deepEqual(stats(tick(s, 7), 7), { current: 2, best: 2, total: 2 })
  assert.throws(() => tick(s, 4, true, 7))
  const changed = revise(s, 2, 7)
  assert.equal(planned(habit(changed), start + 7), false)
  assert.equal(planned(habit(changed), start + 8), true)
  assert.equal(planned(habit(changed), start), true)
})
test('backfill, undo, duplicates and retrospective XP use the check date', () => {
  const s = tick(tick(tick(create(127), 0), 2), 1, true, 8)
  assert.equal(stats(s, 2).current, 3)
  assert.equal(overview(s, start).xp.total, 15)
  assert.equal(overview(s, start + 7).xp.weekly, 0)
  assert.equal(overview(s, start + 7).xp.total, 15)
  assert.equal(overview(tick(s, 1, true, 8), start).xp.total, 15)
  assert.equal(overview(tick(s, 7, true, 8), start).xp.total, 15)
  const undo = tick(s, 1, false, 8)
  assert.equal(overview(undo, start).xp.total, 10)
  assert.deepEqual(stats(undo, 2), { current: 1, best: 1, total: 2 })
  assert.equal(overview(undo, start).skills[0].total, 0)
  assert.throws(() => change(undo, { type: 'tick', id: 1, version: 1, at: start, done: false }, start + 8, 0))
  assert.deepEqual(habit(s).checks, [start, start + 1, start + 2])
})
