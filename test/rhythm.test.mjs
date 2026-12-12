import test from 'node:test'
import assert from 'node:assert/strict'
import { change, empty, monday, overview, nextStep } from '../src/features/week/model.ts'

const start = monday(20000)
const create = {
  type: 'create',
  name: 'Чтение',
  area: 2,
  unit: 1,
  target: 30,
  quickStep: 8,
  motivation: 'Для учёбы',
}
const base = change(empty(), create, start, 1)
const log = (s, i, value = 30) => change(s, { type: 'log', id: 1, value, note: '' }, start + i * 7, 100 + i)
const stats = (s, i) => overview(s, start + i * 7).history(s.goals[0])

test('Custom quick step, one-week pause, return and remaining amount', () => {
  const goal = overview(base, start).goals[0]
  assert.deepEqual(nextStep(goal, 0, undefined, start), { value: 8, paused: false })
  assert.deepEqual(nextStep(goal, 0, start, start + 6), { value: 8, paused: false })
  assert.deepEqual(nextStep(goal, 0, start, start + 7), { value: 5, paused: true })
  assert.deepEqual(nextStep(goal, 28, start, start + 8), { value: 2, paused: true })
  assert.deepEqual(nextStep(goal, 5, start + 8, start + 8), { value: 8, paused: false })
  assert.equal(nextStep({ ...goal, quickStep: null }, 0).value, 10)
  assert.equal(nextStep({ ...goal, quickStep: 2 }, 0, start, start + 7).value, 2)
})

test('Personal goal settings survive edits and can be reset', () => {
  const edit = { type: 'edit', id: 1, name: 'Книги', area: 2, target: 15 }
  const updated = change(base, edit, start + 7, 0)
  assert.equal(updated.goals[0].quickStep, 8)
  assert.equal(updated.goals[0].motivation, 'Для учёбы')
  const reset = change(updated, { ...edit, quickStep: null, motivation: null }, start + 7, 0)
  assert.equal(reset.goals[0].quickStep, null)
  assert.equal(reset.goals[0].motivation, null)
})

test('Incomplete current week keeps streak, missed week ends it, return starts another', () => {
  const two = log(log(base, 0), 1)
  const partial = log(two, 2, 15)
  assert.equal(stats(partial, 2).streak, 2)
  assert.equal(stats(partial, 3).streak, 0)
  assert.equal(stats(partial, 3).best, 2)
  const back = log(partial, 3)
  assert.equal(stats(back, 3).streak, 1)
  assert.equal(stats(back, 3).best, 2)
  assert.equal(stats(back, 3).weeks[3].target, undefined)
  assert.equal(stats(back, 3).weeks[6].done, 15)
})

test('Keeps more than eight weeks, uses historical plans and recalculates on undo', () => {
  let data = base
  for (let i = 0; i < 10; i++) data = log(data, i)
  data = change(data, { type: 'edit', id: 1, name: 'Чтение', area: 2, target: 45 }, start + 70, 0)
  data = log(data, 10, 45)
  const history = stats(data, 10)
  assert.equal(history.streak, 11)
  assert.equal(history.weeks.length, 8)
  assert.equal(history.weeks[6].target, 30)
  assert.equal(history.weeks[7].target, 45)
  const undone = change(data, { type: 'remove', id: 109 }, start + 70, 0)
  assert.equal(stats(undone, 10).streak, 1)
  assert.equal(stats(undone, 10).best, 9)
})

test('Two goals cannot contribute to each other’s streak', () => {
  let data = change(base, create, start, 2)
  data = log(data, 0)
  data = change(data, { type: 'log', id: 2, value: 50, note: '' }, start + 7, 125)
  const m = overview(data, start + 7)
  assert.deepEqual(
    m.goals.map((g) => m.history(g).best),
    [1, 1],
  )
})
