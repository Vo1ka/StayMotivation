import test from 'node:test'
import assert from 'node:assert/strict'
import { change, empty, monday, overview, levelFor, ranks } from '../src/features/week/model.ts'

const w = monday(20000)
const create = { type: 'create', name: 'Чтение', unit: 1, area: 2, target: 20 }
const first = change(empty(), create, w, 1)
const xp = (state, at = w) => overview(state, at).xp
const log = (s, day, value, id, goal = 1) => change(s, { type: 'log', id: goal, value, note: '' }, day, id)

test('Day XP is shared across goals and unaffected by splitting entries', () => {
  const two = change(first, { ...create, name: 'Чтение на английском' }, w, 2)
  const part = log(two, w, 5, 10)
  const split = log(log(part, w, 15, 11), w, 1, 12, 2)
  assert.equal(xp(empty()).total, 0)
  assert.equal(xp(two).total, 0)
  assert.equal(xp(part).total, 10)
  assert.equal(xp(split).total, 35)
  assert.deepEqual(xp(split), xp(log(first, w, 20, 1)))
  const both = log(split, w, 19, 13, 2)
  assert.equal(xp(both).total, 60)
  assert.equal(xp(log(both, w, 500, 14, 2)).total, 60)
  assert.equal(xp(log(both, w + 1, 1, 15)).total, 70)
})

test('A review earns XP once, ratings and focus changes do not increase XP', () => {
  let s = change(first, { type: 'focus', id: 1 }, w, 0)
  s = change(s, { type: 'ratings', ratings: [7, null, 6, null, null, null, null] }, w, 0)
  assert.equal(xp(s).total, 0)
  s = change(s, { type: 'review', note: 'Спасибо' }, w, 0)
  s = change(s, { type: 'review', note: 'Исправлено' }, w + 1, 0)
  assert.equal(xp(s).total, 15)
  assert.equal(xp(s, w + 7).weekly, 0)
  s = change(s, { type: 'review', note: 'Готово' }, w + 7, 0)
  assert.equal(xp(s, w + 7).total, 30)
  assert.equal(xp(s, w + 7).weekly, 15)
})

test('Historical plans contribute once even outside the last eight weeks', () => {
  let s = first
  for (let i = 0; i < 12; i++) s = log(s, w + 7 * i, 20, i + 1)
  const last = w + 77
  assert.equal(xp(s, last).total, 420)
  assert.equal(xp(s, last).weekly, 35)
  assert.equal(xp(s, last).rank.name, 'Искатель')
  const changed = change(s, { type: 'edit', id: 1, name: 'Чтение', target: 25, area: 2 }, last, 0)
  assert.equal(xp(changed, last).total, 395)
  assert.equal(xp(changed, last).weekly, 10)
  assert.equal(xp(changed, last).rank.name, 'Новичок')
  const undo = change(s, { type: 'remove', id: 12 }, last, 0)
  assert.equal(xp(undo, last).total, 385)
  assert.equal(xp(undo, last).weekly, 0)
  assert.equal(xp(undo, last).sources[1].count, 11)
  assert.deepEqual(xp(JSON.parse(JSON.stringify(s)), last), xp(s, last))
})

test('One XP short, level up, rank promotion and uncapped levels', () => {
  assert.equal(levelFor(99).remaining, 1)
  assert.equal(levelFor(100).level, 2)
  assert.equal(levelFor(100).earned, 0)
  assert.equal(levelFor(100).remaining, 100)
  for (const [index, rank] of ranks.entries()) {
    const threshold = (rank.level - 1) * 100
    assert.equal(levelFor(threshold).rankIndex, index)
    if (index) {
      assert.equal(levelFor(threshold - 1).rankIndex, index - 1)
      assert.equal(levelFor(threshold - 1).toNextRank, 1)
    }
  }
  assert.equal(levelFor(4500).level, 46)
  assert.equal(levelFor(4500).rank.name, 'Легенда')
  assert.equal(levelFor(4500).nextRank, undefined)
})

test('Deleting a bonus step retains XP for the day until the last record goes', () => {
  const partial = log(first, w, 10, 4)
  const full = log(partial, w, 10, 5)
  const undo = change(full, { type: 'remove', id: 5 }, w, 0)
  assert.equal(xp(full).total, 35)
  assert.equal(xp(undo).total, 10)
  assert.equal(xp(change(undo, { type: 'remove', id: 4 }, w, 0)).total, 0)
})
