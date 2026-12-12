import assert from 'node:assert/strict'
import test from 'node:test'
import { change, empty, overview, week } from '../src/features/week/model.ts'
import { treePrizes } from '../src/features/week/tree.ts'
import { previewReward, resolveShowcase } from '../src/features/week/showcase.ts'
const start = week() - 140
const create = (area = 2, target = 1) =>
  change(empty(), { type: 'create', area, name: 'Чтение', unit: 1, target }, start, 1)
const log = (s, d, id) => change(s, { type: 'log', id: 1, value: 1, note: '' }, start + d, id)
const data = (s) => overview(s).tree
const opened = (s) => data(s)[2].nodes.map((n) => n.earned)

test('42 nodes start locked or ready, and repeated entries on one day do not bypass the fork', () => {
  assert.equal(data(empty()).flatMap((b) => b.nodes).length, 42)
  assert.deepEqual(treePrizes(data(empty())), [])
  let s = create()
  for (let n = 0; n < 5; n++) s = log(s, 0, 10 + n)
  assert.deepEqual(opened(s), [true, false, true, false, false, false])
  assert.equal(data(s)[2].nodes[1].value, 1)
  assert.equal(data(s)[2].nodes[3].available, false)
  assert.deepEqual(treePrizes(data(s)), [{ slot: 'title', id: 'tree-2', label: 'Знаток' }])
  assert.equal(data(s)[1].count, 0)
})
test('experience alone cannot bypass a missing plan and the secret counts distinct weeks', () => {
  let s = create(2, 100)
  for (let n = 0; n < 14; n++) s = log(s, n, 30 + n)
  assert.deepEqual(opened(s), [true, true, false, false, false, false])
  assert.equal(data(s)[2].nodes[4].hidden, true)
  for (const d of [28, 56, 70]) s = log(s, d, 100 + d)
  assert.deepEqual(opened(s), [true, true, false, false, true, false])
  assert.equal(data(s)[2].nodes[4].name, 'На полях')
})
test('gaps preserve earned branches, and undo hides a selected reward without erasing preferences', () => {
  let s = create()
  for (const d of [0, 14, 42]) s = log(s, d, 200 + d)
  const tree = data(s)
  assert.deepEqual(opened(s), [true, true, true, true, false, false])
  assert.deepEqual(overview(s, start + 42).tree, tree)
  const base = resolveShowcase(undefined, [])
  const chosen = previewReward(base, [], { slot: 'frame', id: 'tree-2' }, tree)
  assert.equal(chosen.frame, 'tree-2')
  assert.deepEqual(previewReward(base, [], { slot: 'frame', id: 'tree-1' }, tree), base)
  const undone = change(s, { type: 'remove', id: 242 }, start + 42, 0)
  assert.deepEqual(resolveShowcase(chosen, [], [], data(undone)), base)
  assert.deepEqual(resolveShowcase(chosen, [], [], tree), chosen)
  assert.equal(overview(s, start + 14).tree[2].nodes[3].earned, false)
})
test('each sphere grants a unique title and frame, with mastery at 250 XP', () => {
  const labels = new Set()
  for (let i = 0; i < 7; i++) {
    let s = create(i)
    for (let n = 0; n < 7; n++) s = log(s, n * 7, 10 + n)
    assert.equal(data(s)[i].nodes[5].earned, false)
    s = log(s, 43, 50)
    assert.equal(data(s)[i].count, 6)
    treePrizes(data(s)).forEach((p) => labels.add(p.label))
  }
  assert.equal(labels.size, 14)
})
