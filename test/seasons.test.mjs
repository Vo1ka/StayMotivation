import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { empty, day, monday } from '../src/features/week/model.ts'
import { seasonsFor, seasonReward } from '../src/features/week/seasons.ts'
import { resolveShowcase, previewReward } from '../src/features/week/showcase.ts'
import { buildLevik } from '../src/features/week/levikModel.ts'
import { buildDistrict } from '../src/features/week/districtModel.ts'

const iso = (s) => day(new Date(s + 'T00:00:00Z'))
const dec = iso('2026-12-01')
const habit = (area, checks) => ({
  id: area,
  name: 'Утро',
  area,
  version: 1,
  schedules: [{ fromDay: dec, mask: 127 }],
  checks,
})
const state = {
  ...empty(),
  goals: [{ name: 'Шаги', id: 1, area: 2, unit: 2, plans: [{ week: monday(dec - 1), target: 3 }] }],
  logs: [
    { g: 1, id: 1, d: dec - 1, v: 2, note: '' },
    { g: 1, id: 2, d: dec, v: 1, note: '' },
  ],
  habits: [
    habit(
      1,
      Array.from({ length: 8 }, (_, i) => dec + i),
    ),
    habit(3, [dec, dec + 1]),
  ],
}
test('seasons use calendar boundaries and count the day of a plan crossing', () => {
  const [now, prev] = seasonsFor(state, dec + 11)
  assert.equal(now.id, 'season-2026-12')
  assert.equal(now.remaining, 20)
  assert.equal(now.tasks[0].value, 1)
  assert.equal(prev.tasks[0].value, 0)
  assert.equal(now.tasks[1].value, 8)
  assert.equal(now.tasks[2].value, 3)
  assert.equal(now.tasks[3].value, 8)
  assert.equal(now.medal, true)
  assert.equal(seasonsFor(state, dec)[0].tasks[3].value, 1)
  assert.equal(seasonsFor(empty(), iso('2024-02-01'))[0].remaining, 29)
  assert.equal(seasonsFor(empty(), iso('2024-02-29'))[0].remaining, 1)
})
test('new year starts fresh and archives earned items under a year-specific key', () => {
  const book = seasonsFor(state, iso('2027-01-03'))
  const [now, prev] = book
  assert.equal(prev.medal, true)
  assert.equal(now.count, 0)
  assert.equal(now.id, 'season-2027-01')
  assert.equal(seasonReward(seasonsFor(empty(), dec), book), 'Медаль «Город огней»')
  const values = { background: prev.id, title: prev.id, frame: 'base', pins: [prev.id] }
  assert.deepEqual(resolveShowcase(values, [], book), values)
  assert.deepEqual(resolveShowcase({ ...values, frame: prev.id }, [], book), values)
  const undone = seasonsFor({ ...state, logs: [] }, iso('2027-01-03'))
  assert.deepEqual(resolveShowcase(values, [], undone), { ...values, pins: [] })
  assert.deepEqual(resolveShowcase(values, [], []), resolveShowcase(undefined, []))
  const full = { ...values, pins: ['a', 'b', 'c'] }
  assert.deepEqual(previewReward(full, book, { slot: 'pins', id: prev.id }), full)
  assert.deepEqual(previewReward(full, book, { slot: 'title', id: now.id }), full)
})
test('all months have different scenes and titles', () => {
  const archive = Array.from(
    { length: 12 },
    (_, i) => seasonsFor(empty(), day(new Date(Date.UTC(2026, i, 1))))[0],
  )
  for (const key of ['name', 'title', 'id']) assert.equal(new Set(archive.map((s) => s[key])).size, 12)
  assert.equal(new Set(archive.map((s) => s.motif)).size, 4)
})
test('Three.js builds four readable progress towers and finite mascot geometry for every accessory', () => {
  const season = seasonsFor(state, dec + 11)[0]
  const district = buildDistrict(season)
  assert.deepEqual(
    district.towers.map((t) => t.userData.fraction),
    [1, 1, 1, 1],
  )
  for (const gear of ['studio', 'radio', 'pilot', 'crown'])
    for (const scarf of ['mint', 'sun', 'wave', 'comet']) {
      const pet = buildLevik({ gear, scarf }, 3)
      const size = new Box3().setFromObject(pet.group).getSize(new Vector3())
      assert.ok(size.x > 400 && size.y > 400 && size.z > 200)
      assert.equal(pet.arms.length, 2)
      assert.ok(pet.drone.children.length > 0)
    }
})
