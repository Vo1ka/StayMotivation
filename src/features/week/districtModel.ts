import * as T from 'three'
import type { Season } from './seasons.ts'

export function buildDistrict(season: Season) {
  const group = new T.Group()
  const cube = new T.BoxGeometry()
  const shade = new T.MeshStandardMaterial({ color: '#162942', roughness: 0.65, metalness: 0.22 })
  const lip = new T.MeshStandardMaterial({ color: '#34516b' })
  const unlit = new T.MeshBasicMaterial({ color: '#334761' })
  const lamp = new T.MeshBasicMaterial({ color: season.accent })
  const gold = new T.MeshBasicMaterial({ color: '#ffc36c' })
  function block(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    material: T.Material,
  ) {
    const object = new T.Mesh(cube, material)
    object.scale.set(w, h, d)
    object.position.set(x, y, z)
    parent.add(object)
  }
  block(group, 0, -94, 0, 476, 10, 148, shade)
  block(group, 0, -90, 74, 472, 2, 2, lamp)
  const towers = season.tasks.map((task, i) => {
    const tower = new T.Group()
    tower.position.x = (i - 1.5) * 116
    group.add(tower)
    const pct = Math.min(1, task.value / task.target)
    tower.userData.fraction = pct
    block(tower, 0, -84, 0, 91, 9, 92, lip)
    block(tower, 0, 6, 0, 76, 172, 78, shade)
    for (let floor = 0; floor < 10; floor++) {
      const y = -71 + floor * 17
      const lights = floor < Math.round(pct * 10) ? (pct === 1 ? gold : lamp) : unlit
      for (const side of [-1, 1]) {
        block(tower, 0, y, 39.5 * side, 62, 7, 1, lights)
        block(tower, 38.5 * side, y, 0, 1, 7, 62, lights)
      }
    }
    for (const offset of [-19, 0, 19]) {
      for (const side of [-1, 1]) {
        block(tower, offset, 6, 40 * side, 4, 172, 1, shade)
        block(tower, 39 * side, 6, offset, 1, 172, 4, shade)
      }
    }
    block(tower, 0, 94, 0, 80, 5, 81, lip)
    block(tower, 0, 100, 0, 54, 9, 48, shade)
    block(tower, 12, 116, 0, 3, 27, 3, lip)
    block(tower, 12, 130, 0, 6, 6, 6, pct === 1 ? gold : lamp)
    return tower
  })
  // Share geometry and merge repeated windows into a handful of draw calls.
  for (const material of [shade, lip, unlit, lamp, gold]) {
    const blocks: T.Mesh[] = []
    group.traverse((o) => {
      if (o instanceof T.Mesh && o.material === material) blocks.push(o)
    })
    if (!blocks.length) continue
    group.updateMatrixWorld()
    const batch = new T.InstancedMesh(cube, material, blocks.length)
    blocks.forEach((b, i) => {
      batch.setMatrixAt(i, b.matrixWorld)
      b.removeFromParent()
    })
    group.add(batch)
  }
  return { group, towers }
}
