import test from 'node:test'
import assert from 'node:assert/strict'
import { change, empty, monday, overview, rarities } from '../src/features/week/model.ts'

const w = monday(20000)
const create = (s, id, area, at = w) =>
  change(s, { type: 'create', name: 'Цель ' + id, area, unit: 2, target: 2 }, at, id)
const log = (s, id, at = w, value = 2) =>
  change(s, { type: 'log', id, value, note: '' }, at, s.logs.length + 1)
const review = (s, at = w) => change(s, { type: 'review', note: 'Итоги' }, at, 0)
const first = create(empty(), 1, 1)
const badge = (m, name) => m.badges.find((b) => b[0] === name)[2]

test('No tasks before the first goal. First week creates three, undo rolls back the medal', () => {
  assert.equal(overview(empty(), w).trials.tasks.length, 0)
  const done = review(log(first, 1))
  const m = overview(done, w)
  assert.equal(m.trials.complete, true)
  assert.equal(m.perfectWeeks, 1)
  assert.equal(m.xp.total, 50)
  assert.equal(badge(m, 'Тройной зачёт'), true)
  const next = overview(done, w + 7)
  assert.equal(next.trials.count, 0)
  assert.equal(next.trials.tasks[0].target, 2)
  assert.equal(next.challenges(w).complete, true)
  assert.equal(next.perfectWeeks, 1)
  const undo = overview(change(done, { type: 'remove', id: 1 }, w, 0), w)
  assert.equal(undo.trials.count, 1)
  assert.equal(badge(undo, 'Тройной зачёт'), false)
  assert.equal(undo.perfectWeeks, 0)
})

test('Uses prior activity, prefers the closest unfinished goal and keeps tasks stable within a week', () => {
  let s = create(first, 2, 2)
  for (let i = 0; i < 6; i++) s = log(s, 1, w + i)
  s = log(s, 2, w, 1)
  const m = overview(s, w + 7)
  assert.equal(m.trials.tasks[0].target, 5)
  assert.equal(m.trials.tasks[1].goalId, 2)
  assert.equal(m.trials.tasks[2].kind, 'breadth')
  assert.equal(m.trials.tasks[2].target, 2)
  s = create(s, 3, 3, w + 7)
  for (let i = 0; i < 5; i++) s = log(s, 2, w + 7 + i)
  s = log(s, 3, w + 7)
  const active = overview(s, w + 7)
  assert.equal(active.trials.complete, true)
  assert.equal(active.trials.tasks[1].goalId, 2)
  assert.equal(active.trials.tasks[2].target, 2)
  assert.equal(active.challenges(w).tasks[1].goalId, 1)
  assert.equal(active.perfectWeeks, 1)
})

test('One day counts once per sphere and once globally. Daily XP and plans stay independent', () => {
  let s = create(create(first, 2, 1), 3, 3)
  s = log(log(log(s, 1), 2), 3)
  const m = overview(review(s), w)
  assert.equal(m.xp.total, 100)
  assert.equal(m.skills.length, 7)
  assert.equal(m.skills[1].total, 60)
  assert.equal(m.skills[1].days, 1)
  assert.equal(m.skills[3].weekly, 35)
  assert.equal(m.skills[0].total, 0)
  const next = overview(log(s, 1, w + 7), w + 7)
  assert.equal(next.skills[1].weekly, 35)
  assert.equal(next.skills[1].total, 95)
  assert.equal(next.skills[3].weekly, 0)
  assert.equal(next.skills[3].level, 1)
  const more = log(log(s, 1, w + 7), 1, w + 8)
  const upgraded = overview(more, w + 7)
  assert.equal(upgraded.skills[1].level, 2)
  assert.equal(upgraded.skills[1].earned, 5)
  assert.equal(overview(change(more, { type: 'remove', id: 5 }, w + 8, 0), w + 7).skills[1].level, 1)
})

test('Moving a goal transfers its area totals, without multiplying global XP', () => {
  const s = log(first, 1)
  const moved = change(s, { type: 'edit', id: 1, name: 'Цель', area: 5, target: 2 }, w, 0)
  const m = overview(moved, w)
  assert.equal(m.xp.total, 35)
  assert.equal(m.skills[1].total, 0)
  assert.equal(m.skills[5].total, 35)
})

test('Twelve successful weeks persist in the collection and can unlock legendary rewards', () => {
  let s = first
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 5; j++) s = log(s, 1, w + i * 7 + j)
    s = review(s, w + i * 7)
  }
  const m = overview(s, w + 77)
  assert.equal(m.badges.length, 12)
  assert.equal(m.perfectWeeks, 12)
  for (const label of ['Стабильность', 'Тридцать дней', 'Специалист', 'Дистанция'])
    assert.equal(badge(m, label), true)
  assert.equal(badge(m, 'Семь граней'), false)
  assert.equal(m.badges.filter((b) => b[6] === 3).length, 2)
  assert.equal(new Set(m.badges.map((b) => b[6])).size, rarities.length)
  assert.deepEqual(overview(JSON.parse(JSON.stringify(s)), w + 77).badges, m.badges)
})

test('All seven spheres at level two unlock Seven facets', () => {
  let s = empty()
  for (let i = 0; i < 7; i++) {
    s = create(s, i + 1, i)
    for (let j = 0; j < 3; j++) s = log(s, i + 1, w + j * 7)
  }
  assert.equal(badge(overview(s, w + 14), 'Семь граней'), true)
})
