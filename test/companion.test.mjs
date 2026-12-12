import test from 'node:test'
import assert from 'node:assert/strict'
import { empty, change, overview, today } from '../src/features/week/model.ts'
import { companion, respond, residentMood } from '../src/features/week/companion.ts'

const day = today()
const base = change(empty(), { type: 'create', name: 'Музыка', area: 0, unit: 0, target: 5 }, day, 1)
const step = { type: 'log', id: 1, value: 5, note: '' }
const active = change(base, step, day, 2)
const outfit = { type: 'outfit', gear: 'radio', scarf: 'sun' }

test('companion stages change at actual profile XP thresholds', () => {
  const m = overview(base)
  for (const [total, stage] of [
    [0, 0],
    [99, 0],
    [100, 1],
    [399, 1],
    [400, 2],
    [999, 2],
    [1000, 3],
    [4500, 3],
  ]) {
    const pet = companion({ ...m, xp: { ...m.xp, total } })
    assert.equal(pet.stage, stage)
    assert.equal(pet.catalog.gear[2].open, stage >= 2)
    assert.equal(pet.catalog.gear[3].open, stage === 3)
    assert.ok(pet.progress >= 0 && pet.progress <= 100)
  }
})
test('outfits neither grant XP nor bypass locks, undo hides and re-earning restores them', () => {
  const selected = change(active, outfit, day, 0)
  const worn = (s) => companion(overview(s)).outfit
  assert.deepEqual(worn(selected), { gear: 'radio', scarf: 'sun' })
  assert.equal(overview(selected).xp.total, overview(active).xp.total)
  const undone = change(selected, { type: 'remove', id: 2 }, day, 0)
  assert.deepEqual(worn(undone), { gear: 'studio', scarf: 'mint' })
  assert.deepEqual(worn(change(undone, step, day, 3)), worn(selected))
  assert.deepEqual(worn({ ...selected, outfit: { gear: 'crown', scarf: 'wave' } }), worn(base))
})
test('sleep, weekly plans, habit marks and new stages have distinct reactions', () => {
  const a = overview(base),
    b = overview(active)
  assert.equal(residentMood(a, true).mood, 'sleep')
  assert.equal(residentMood(a, false).mood, 'calm')
  assert.equal(respond(step, a, b).mood, 'party')
  assert.equal(respond({ type: 'tick', done: true }, b, b).mood, 'happy')
  assert.equal(respond({ type: 'tick', done: false }, b, a), undefined)
  assert.equal(respond(step, a, { ...b, xp: { ...b.xp, total: 100 } }).line, 'Я теперь Курьер!')
})
test('scarves track habit check-ins and journey milestones independently', () => {
  const m = overview(base)
  const selected = { ...m, outfit: { gear: 'studio', scarf: 'wave' } }
  assert.equal(companion({ ...selected, habitCount: 6 }).outfit.scarf, 'mint')
  assert.equal(companion({ ...selected, habitCount: 7 }).outfit.scarf, 'wave')
  const journey = { ...m, outfit: { gear: 'studio', scarf: 'comet' } }
  assert.equal(companion({ ...journey, journeys: [{ dates: [] }] }).outfit.scarf, 'mint')
  assert.equal(companion({ ...journey, journeys: [{ dates: [day] }] }).outfit.scarf, 'comet')
})
