import test from 'node:test'
import assert from 'node:assert/strict'
import { empty, change, overview, today } from '../src/features/week/model.ts'
import { rewardsFor, resolveShowcase, rewardsBySlot } from '../src/features/week/showcase.ts'

const day = today()
const initial = change(empty(), { type: 'create', name: 'Чтение', area: 2, unit: 1, target: 1 }, day, 1)
const logged = change(initial, { type: 'log', id: 1, value: 1, note: '' }, day, 2)
const style = { background: 'spark', frame: 'base', title: 'cup', pins: ['cup', 'spark'] }
const base = { background: 'base', frame: 'base', title: 'base', pins: [] }

test('older profiles use the default style and undo hides rewards until they are earned again', () => {
  const saved = change(logged, { type: 'showcase', showcase: style }, day, 0)
  const visible = (s) => resolveShowcase(s.showcase, overview(s).badges)
  assert.deepEqual(visible(logged), base)
  assert.deepEqual(visible(saved), style)
  const undone = change(saved, { type: 'remove', id: 2 }, day, 0)
  assert.deepEqual(visible(undone), base)
  assert.deepEqual(undone.showcase, style)
  assert.deepEqual(visible(change(undone, { type: 'log', id: 1, value: 1, note: '' }, day, 3)), style)
  assert.deepEqual(overview(logged).xp, overview(saved).xp)
})
test('unearned, duplicate and invalid preferences never grant a reward', () => {
  const badges = overview(logged).badges
  assert.deepEqual(
    resolveShowcase(
      {
        background: 'orbit',
        frame: 'cup',
        title: '__proto__',
        pins: ['cup', 'cup', 'peak', 'other', 'spark'],
      },
      badges,
    ),
    { ...base, pins: style.pins },
  )
  assert.deepEqual(resolveShowcase({ pins: null }, badges), base)
  assert.deepEqual(
    resolveShowcase(
      { ...style, pins: ['book', 'spark', 'body', 'cup'] },
      badges.map((b) => [b[0], b[1], true, ...b.slice(3)]),
    ).pins,
    ['book', 'spark', 'body'],
  )
})
test('each medal unlocks an item and each item has a known unlock condition', () => {
  const ids = overview(initial).badges.map((b) => b[3])
  for (const id of ids) assert.ok(rewardsFor(id).length)
  for (const options of Object.values(rewardsBySlot))
    for (const key of Object.keys(options)) assert.ok(key === 'base' || ids.includes(key))
})
