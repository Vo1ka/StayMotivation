import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { areas } from '../src/features/week/model.ts'
import { buildSpheres, mapTilt } from '../src/features/week/sphereModel.ts'

function setup() {
  const view = buildSpheres()
  const camera = new T.OrthographicCamera(-245, 245, 245, -245, 1, 3000)
  camera.position.z = 1100
  camera.updateMatrixWorld()
  const sectors = view.stations.map((s) => s.part)
  const heights = () => view.stations.map(({ lift }) => lift.position.z)
  return { ...view, camera, sectors, heights }
}

test('platform heights are linear and selection preserves the scale and geometry', () => {
  const { update, sectors, heights } = setup()
  assert.equal(sectors.length, areas.length)
  const geometry = sectors.map((s) => s.children.map((m) => m.geometry?.uuid))
  const values = [null, 0, 0.25, 0.5, 0.75, 1, 1]
  update(values, 0)
  const [missing, zero, quarter, half, threeQuarters, full] = heights()
  assert.equal(missing, zero)
  assert.ok(full > zero)
  assert.ok(Math.abs(half - (full + zero) / 2) < 1e-8)
  assert.ok(Math.abs(quarter - (half + zero) / 2) < 1e-8)
  assert.ok(Math.abs(threeQuarters - (full + half) / 2) < 1e-8)
  const before = heights()
  update(values, 4)
  assert.deepEqual(heights(), before)

  update([...values].reverse(), 2)
  assert.deepEqual(heights(), before.reverse())
  assert.deepEqual(
    sectors.map((s) => s.children.map((m) => m.geometry?.uuid)),
    geometry,
  )
})

test('camera rays identify all seven landmarks after rotation, including absent values', () => {
  const { update, group, camera, pick, sectors, rotate } = setup()
  const values = [0.75, 0.66, 0.8, 0.5, 1, null, 0]
  for (const angle of [0, 1.3, -2.5]) {
    rotate(angle, mapTilt)
    update(values, 1)
    group.updateMatrixWorld(true)
    sectors.forEach((sector, i) => {
      const point = sector.localToWorld(new T.Vector3(0, 151, 16 + 42 * (values[i] ?? 0))).project(camera)
      assert.equal(pick(new T.Vector2(point.x, point.y), camera), i)
    })
    assert.equal(pick(new T.Vector2(-0.99, 0.99), camera), undefined)
  }
})

test('filled map stays inside the viewport throughout the tilt range', () => {
  const { update, group, rotate } = setup()
  update(
    areas.map(() => 1),
    4,
  )
  for (const tilt of [0, -0.36, mapTilt, -0.85]) {
    for (const angle of [0, 1, 2, 3]) {
      rotate(angle, tilt)
      group.updateMatrixWorld(true)
      // A rotated bounding box around all the ticks includes empty corners.
      // Measure each mesh instance in view space instead.
      const bounds = new T.Box3()
      group.traverseVisible((mesh) => {
        if (!mesh.isMesh) return
        const proxy = new T.Mesh(mesh.geometry, mesh.material)
        for (let i = 0; i < (mesh.isInstancedMesh ? mesh.count : 1); i++) {
          if (mesh.isInstancedMesh) mesh.getMatrixAt(i, proxy.matrix)
          proxy.matrix.premultiply(mesh.matrixWorld)
          proxy.matrixAutoUpdate = false
          proxy.matrixWorldNeedsUpdate = true
          bounds.expandByObject(proxy, true)
        }
      })
      assert.ok(bounds.min.x >= -245 && bounds.max.x <= 245)
      assert.ok(bounds.min.y >= -245 && bounds.max.y <= 245)
    }
  }
})

test('lights distinguish no data from zero and face the viewer through rotations', () => {
  const { stations, update, rotate, heights } = setup()
  const scores = [null, 0, 1, 2, 3, 8, 10]
  update(scores, 0, 10)
  const reference = heights()
  const color = (i, j) => {
    const c = new T.Color()
    stations[i].lights.getColorAt(j, c)
    return c
  }
  assert.notDeepEqual(color(0, 0), color(1, 0))
  assert.notDeepEqual(color(4, 2), color(4, 3))
  assert.deepEqual(color(4, 3), color(4, 9))
  assert.deepEqual(color(6, 0), color(6, 9))
  assert.deepEqual(
    stations.map((s) => s.rim.visible),
    [true, false, false, false, false, false, false],
  )
  update(
    scores.map((v) => (v === null ? null : v * 10)),
    3,
    100,
  )
  assert.deepEqual(heights(), reference)
  assert.equal(stations[3].rim.visible, true)
  assert.equal(stations[0].rim.visible, false)
  for (const angle of [1, -2, 7]) {
    rotate(angle, mapTilt)
    for (const { lights } of stations) {
      const xAxis = new T.Vector3(1, 0, 0).applyQuaternion(lights.getWorldQuaternion(new T.Quaternion()))
      assert.ok(Math.abs(xAxis.x - 1) < 1e-8)
    }
  }
})

test('all seven miniatures have distinct, finite, single-mesh geometry', () => {
  const { stations } = setup()
  const models = stations.map(({ model }) => model.geometry)
  assert.equal(new Set(models.map((m) => m.attributes.position.count)).size, 7)
  for (const model of models) {
    for (const attribute of Object.values(model.attributes)) assert.ok(attribute.array.every(Number.isFinite))
    assert.equal(model.attributes.position.count, model.attributes.color.count)
  }
})
