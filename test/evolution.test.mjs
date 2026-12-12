import test from 'node:test'
import assert from 'node:assert/strict'
import { change, empty, overview, week } from '../src/features/week/model.ts'
import { companion, respond } from '../src/features/week/companion.ts'
import { activeForm, leadingForm, evolutions } from '../src/features/week/evolution.ts'
import { buildLevik } from '../src/features/week/levikModel.ts'
import { feathers, sealFor } from '../src/features/week/plumage.ts'

const start = week() - 140
const base = change(empty(), { type: 'create', area: 1, name: 'Бег', unit: 1, target: 3 }, start, 1)
const entry = { type: 'log', id: 1, value: 1, note: '' }
const edit = (state, day, value = 1) => change(state, { ...entry, value }, start + day, 100 + day)
const pet = (s) => companion(overview(s))
test('a sign, flight, trim and mastery follow earned talents without spending XP', () => {
  let s = base
  assert.equal(pet(s).form, undefined)
  s = edit(s, 0)
  assert.equal(pet(s).form.rank, 1)
  assert.equal(pet(s).form.area, 1)
  assert.match(respond(entry, overview(base), overview(s)).line, /Здоровье/)
  s = edit(edit(s, 1), 2)
  assert.equal(pet(s).form.rank, 2)
  s = edit(edit(s, 7, 3), 14, 3)
  assert.equal(pet(s).form.rank, 3)
  assert.equal(pet(s).form.secret, false)
  s = edit(edit(s, 28, 3), 49, 3)
  assert.equal(pet(s).form.secret, true)
  s = edit(edit(s, 56, 3), 63, 3)
  assert.equal(pet(s).form.rank, 4)
  assert.deepEqual(companion(overview(s, start + 63)).form, pet(s).form)
})
test('three active days also grant wings even with no completed plans', () => {
  const slow = change(base, { type: 'edit', id: 1, area: 1, name: 'Бег', target: 100 }, start, 1)
  const p = pet(edit(edit(edit(slow, 0), 1), 2))
  assert.equal(p.form.rank, 2)
  assert.equal(p.form.count, 2)
})
test('automatic selection is deterministic and independent of outfit overrides', () => {
  const first = edit(base, 0, 3)
  const both = change(first, { type: 'create', name: 'Чтение', area: 2, unit: 1, target: 1 }, start, 2)
  const s = change(both, { ...entry, id: 2 }, start, 4)
  const list = pet(s).branches
  assert.equal(leadingForm(list).area, 1)
  assert.equal(activeForm(list, 2).area, 2)
  assert.equal(activeForm(list, -1), undefined)
  assert.equal(activeForm(list, 6), undefined)
  const saved = change(s, { type: 'outfit', gear: 'radio', scarf: 'sun', aspect: 2 }, start, 0)
  const undone = change(saved, { type: 'remove', id: 4 }, start, 0)
  assert.equal(pet(undone).form, undefined)
  assert.equal(undone.outfit.aspect, 2)
  assert.equal(pet(change(undone, { ...entry, id: 2 }, start, 5)).form.area, 2)
  assert.deepEqual(pet(saved).outfit, { gear: 'radio', scarf: 'sun' })
  assert.equal(pet(saved).total, pet(s).total)
  assert.equal(
    pet(change(saved, { type: 'outfit', gear: 'radio', scarf: 'sun', aspect: null }, start, 0)).form.area,
    1,
  )
})
test('seven distinct sets of medals and mirrored wings are built from real geometry', () => {
  const list = evolutions(overview(empty()).tree).map((f) => ({ ...f, rank: 4, secret: true }))
  assert.equal(new Set(list.map((f) => JSON.stringify(feathers(f)))).size, 7)
  assert.equal(new Set(list.map((f) => JSON.stringify(sealFor(f.area)))).size, 7)
  for (const form of list) {
    const scene = buildLevik({ gear: 'radio', scarf: 'sun' }, 3, form)
    assert.equal(scene.vanes.length, 2)
    assert.equal(scene.vanes[0].children.length, scene.vanes[1].children.length)
    for (const vane of scene.vanes)
      for (const m of vane.children) {
        assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
        assert.ok(m.geometry.attributes.normal.array.every(Number.isFinite))
      }
  }
})
