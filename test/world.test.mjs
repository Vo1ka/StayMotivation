import test from 'node:test'
import assert from 'node:assert/strict'
import { change, empty, overview, week } from '../src/features/week/model.ts'
import { port } from '../src/features/week/world.ts'
const start = week() - 140
const create = (area = 0) =>
  change(empty(), { type: 'create', area, name: 'Цель', unit: 1, target: 3 }, start, 1)
const record = (s, d, value = 3) => change(s, { type: 'log', id: 1, value, note: '' }, start + d, 10 + d)
const world = (s) => port(overview(s))

test('the preview builds the whole port without touching the actual journal or achievements', () => {
  const state = empty(),
    model = overview(state)
  const original = structuredClone(state),
    fresh = port(model)
  const preview = port(model, true)
  assert.equal(preview.islands.length, 7)
  assert.ok(preview.islands.every((site) => site.upgrades.every((u) => u.built)))
  assert.equal(preview.ships, 4)
  assert.equal(preview.built, 0)
  assert.equal(preview.capacity, 42)
  assert.deepEqual(port(model), fresh)
  assert.deepEqual(state, original)
  assert.equal(fresh.populated, 0)
  assert.equal(fresh.ships, 0)
})
test('a beacon, housing and the local landmark grow separately and undo only changes the affected island', () => {
  const s = record(create(3), 0, 1)
  const partial = world(s)
  assert.equal(partial.home, 3)
  assert.equal(partial.built, 1)
  assert.equal(partial.islands[3].next.building, 'Часовой завод')
  const completed = record(s, 1, 2)
  const first = world(completed)
  assert.equal(first.built, 2)
  assert.equal(first.islands[3].next.building, 'Жилой квартал')
  assert.equal(first.islands[3].upgrades[2].built, true)
  assert.equal(first.islands[3].upgrades[1].built, false)
  assert.equal(world(record(completed, 3)).built, 3)
  const undo = change(completed, { type: 'remove', id: 11 }, start + 1, 0)
  assert.deepEqual(world(undo), partial)
})
test('a mature island and its secret constellation survive a pause across months', () => {
  let s = create(5)
  for (let i = 0; i < 8; i++) s = record(s, 7 * i)
  const before = port(overview(s, start + 49)),
    after = world(s)
  assert.equal(after.built, 6)
  assert.equal(after.islands[5].next, undefined)
  assert.equal(after.islands[5].upgrades[4].built, true)
  assert.deepEqual(after.islands, before.islands)
  assert.equal(new Set(after.islands.map((site) => site.upgrades[2].building)).size, 7)
})
test('fleet upgrades count earned medals and ignore locked medals', () => {
  const model = overview(empty())
  for (const [medals, stage] of [
    [0, 0],
    [1, 1],
    [2, 1],
    [3, 2],
    [6, 2],
    [7, 3],
    [11, 3],
    [12, 4],
  ]) {
    const badges = model.badges.map((b, i) => {
      const copy = [...b]
      copy[2] = i < medals
      return copy
    })
    assert.equal(port({ ...model, badges }).ships, stage)
  }
})
