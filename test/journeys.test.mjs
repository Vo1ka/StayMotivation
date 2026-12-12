import test from 'node:test'
import assert from 'node:assert/strict'
import { change, empty, monday, overview, rewards } from '../src/features/week/model.ts'
const start = monday(20500)
const stages = [1, 4, 10].map((n) => ({ name: 'Этап ' + n, threshold: n, reward: 'Кино' }))
const journey = { type: 'journey', area: 0, name: 'Пройти маршрут', goalId: 0, stages, due: start + 15 }
const manual = { ...journey, goalId: null, stages: stages.map((s) => ({ ...s, threshold: null })) }
const base = change(empty(), { type: 'create', name: 'Ходьба', area: 0, target: 5, unit: 3 }, start - 7, 0)
const step = (version, done = true) => ({ type: 'milestone', id: 10, version, done })
const log = (s, d, v, id) => change(s, { type: 'log', id: 0, value: v, note: '' }, d, id)
test('manual stage rewards are derived, scoped to the completion week and reversible', () => {
  const first = change(base, manual, start, 10)
  const second = change(first, step(1), start + 2, 0)
  assert.equal(overview(second, start).xp.total, rewards.stage)
  assert.equal(overview(second, start + 7).xp.weekly, 0)
  assert.equal(overview(second, start + 7).xp.total, rewards.stage)
  assert.throws(() => change(second, step(1), start + 2, 0))
  const undo = change(second, step(2, false), start + 2, 0)
  assert.equal(overview(undo, start).xp.total, 0)
  assert.throws(() => change(undo, step(3, false), start + 3, 0))
  const last = [3, 4, 5].reduce((s, v) => change(s, step(v), start + 18, 0), undo)
  assert.equal(overview(last, start + 14).journeys[0].complete, true)
  assert.equal(overview(last, start + 14).xp.total, rewards.stage * 3)
  assert.throws(() => change(last, step(6), start + 18, 0))
  assert.equal(overview(last, start + 7).journeys[0].dates.length, 0)
})
test('linked goals use the start day inclusively, count across weeks, preserve first crossing dates and undo', () => {
  const old = log(base, start - 1, 12, 1)
  const linked = change(old, journey, start, 10)
  assert.throws(() => change(linked, step(1), start, 0))
  const logs = log(log(linked, start + 9, 6, 3), start, 4, 2)
  const now = overview(logs, start + 7)
  const path = now.journeys[0]
  assert.deepEqual(path.dates, [start, start, start + 9])
  assert.equal(path.percent, 100)
  assert.equal(path.amount, 10)
  assert.equal(now.xp.sources.at(-1).current, 1)
  const removed = change(logs, { type: 'remove', id: 2 }, start + 10, 0)
  const after = overview(removed, start + 7).journeys[0]
  assert.equal(after.percent, 60)
  assert.deepEqual(after.dates, [start + 9, start + 9])
  assert.equal(after.complete, false)
  const revised = change(
    removed,
    { ...journey, type: 'reviseJourney', id: 10, version: 1, stages: [stages[0], stages[2]] },
    start + 10,
    0,
  )
  assert.equal(overview(revised, start + 7).journeys[0].dates.length, 1)
  const deleted = change(revised, { type: 'deleteJourney', id: 10, version: 2 }, start + 11, 0)
  assert.equal(overview(deleted, start + 7).journeys.length, 0)
  assert.deepEqual(deleted.logs, removed.logs)
  assert.equal(overview(revised, start + 7).xp.total - overview(deleted, start + 7).xp.total, 20)
})
test('journals without journeys remain compatible and individual goals are isolated', () => {
  assert.deepEqual(overview(base, start).journeys, [])
  const goal = change(base, { type: 'create', name: 'Чтение', area: 2, unit: 1, target: 40 }, start, 2)
  const withJourney = change(goal, journey, start, 10)
  const unrelated = change(withJourney, { type: 'log', id: 2, value: 40, note: '' }, start, 1)
  assert.equal(overview(unrelated, start).journeys[0].amount, 0)
})
