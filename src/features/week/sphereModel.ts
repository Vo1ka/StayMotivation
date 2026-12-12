import * as T from 'three'
import { areas } from './model.ts'
import { forge, landmark } from './landmarks.ts'

const step = (2 * Math.PI) / areas.length,
  radius = 151
export const mapTilt = -0.76
const iron = '#1e2d40',
  obsidian = '#101924',
  nickel = '#718aa2',
  bronze = '#76533b',
  gold = '#ddae6b'
const polar = (r: number, a: number, z: number): [number, number, number] => [
  r * Math.sin(a),
  r * Math.cos(a),
  z,
]

function astrolabe() {
  const { drum, stone, beam, hoop, block, mesh } = forge()
  for (const [r, w, c] of [
    [225, 1.3, bronze],
    [219, 2.4, iron],
    [208, 1, nickel],
    [114, 2, bronze],
    [95, 1, gold],
    [71, 2, nickel],
    [63, 3, iron],
  ] as const)
    hoop(c, 0, 0, -12, r, w)
  for (let j = 0; j < areas.length * 24; j++) {
    const a = (j * step) / 24,
      major = j % 12 === 0
    block(
      major ? gold : nickel,
      ...polar(221, a, -10),
      major ? 3 : 1.35,
      major ? 16 : j % 3 === 0 ? 9 : 4,
      2,
      -a,
    )
  }
  areas.forEach(([, c], i) => {
    const a = step * i,
      b = a + step / 2
    for (const s of [-1, 1]) {
      beam(bronze, polar(46, a + s * 0.21, -10), polar(155, a + s * 0.06, -12), 3)
      beam(nickel, polar(46, a + s * 0.18, -6), polar(148, a + s * 0.04, -7), 1)
      beam(iron, polar(90, b, -14), polar(195, b + s * 0.13, -14), 3)
    }
    block(iron, ...polar(144, b, -13), 6, 139, 5, -b)
    block(gold, ...polar(156, b, -10), 1.2, 110, 1, -b)
    for (const r of [78, 114, 200]) {
      drum(bronze, ...polar(r, b, -8), 7, 8, 8)
      drum(iron, ...polar(r, b, -3), 5, 4, 8)
      stone(gold, ...polar(r, b, 0), 3)
    }
    drum(iron, ...polar(radius, a, -11), 48, 12, 10, 37, -a)
    drum(bronze, ...polar(radius, a, -4), 45, 3, 10, 46, -a)
    stone(c, ...polar(226, a, -6), 5, 5, 7)
  })
  // Brass gimbals around the floating star
  drum(iron, 0, 0, -3, 53, 18, 14, 43)
  drum(gold, 0, 0, 7, 49, 3, 14)
  drum(obsidian, 0, 0, 11, 45, 6, 14)
  for (let i = 0; i < 28; i++)
    block(i % 2 ? bronze : gold, ...polar(49, (i * step) / 4, 4), 5, 10, 7, (-i * step) / 4)
  hoop(gold, 0, 0, 43, 50, 2.2, 1.12, -0.64)
  hoop(bronze, 0, 0, 43, 48, 2.7, 0.95, 0.83)
  hoop(gold, 0, 0, 43, 37, 1.2, 0.25, 0.6)
  for (let j = 0; j < 4; j++) stone('#fff1bd', ...polar(37, (Math.PI * j) / 2, 43), 4)
  return mesh()
}

function carriage(paint: string) {
  const { drum, block, mesh } = forge()
  drum(iron, 0, 0, -15, 44, 10, 10, 35)
  drum(paint, 0, 0, -11, 48, 4, 10, 43)
  drum(obsidian, 0, 0, -7, 51, 6, 10, 48)
  drum(nickel, 0, 0, -4, 52, 2, 10, 51)
  drum(iron, 0, 0, -2, 49, 4, 10)
  drum(obsidian, 0, 0, 0, 42, 1, 10)
  for (let j = 0; j < 20; j++)
    block(paint, ...polar(43, (j * Math.PI) / 10, 0), 7, 1.8, 1, (-j * Math.PI) / 10)
  for (let j = 0; j < 10; j++) {
    const a = ((j + 0.5) * Math.PI) / 5
    block(bronze, ...polar(48, a, -4), 13, 5, 8, -a)
    block(gold, ...polar(48, a, 0.4), 5, 3, 1, -a)
  }
  return mesh()
}

function gauge() {
  const lights = new T.InstancedMesh(new T.BoxGeometry(7.5, 4, 5), new T.MeshBasicMaterial(), 10)
  const lamp = new T.Object3D()
  for (let j = 0; j < 10; j++) {
    const a = Math.PI - (j - 4.5) * 0.177
    lamp.position.set(...polar(52, a, -6))
    lamp.rotation.z = -a
    lamp.updateMatrix()
    lights.setMatrixAt(j, lamp.matrix)
  }
  return lights
}

export function buildSpheres() {
  const group = new T.Group()
  const star = new T.Mesh(
    new T.IcosahedronGeometry(23),
    new T.MeshStandardMaterial({ flatShading: true, roughness: 0.26 }),
  )
  star.scale.z = 1.38
  star.position.z = 45
  const needle = forge()
  for (const sign of [-1, 1]) {
    needle.beam(gold, [sign * 14, 47, 24], [0, 92, 24], 2, 0.65)
    needle.beam(gold, [sign * 14, 47, 24], [0, 58, 24], 2, 1)
  }
  needle.stone('#fff0c8', 0, 69, 24, 7, 17, 5)
  const hand = needle.mesh()
  group.add(astrolabe(), star, hand)
  const stations = areas.map(([, paint], i) => {
    const part = new T.Group(),
      lift = new T.Group()
    part.rotation.z = -i * step
    const enamel = new T.Color(paint)
    const ram = new T.Mesh(
      new T.CylinderGeometry(33, 40, 1, 10).rotateX(Math.PI / 2),
      new T.MeshStandardMaterial({ color: iron, metalness: 0.45 }),
    )
    const lights = gauge(),
      deck = carriage(paint),
      model = landmark(i, paint)
    const rim = new T.Mesh(
      new T.TorusGeometry(54, 1.65, 6, 10),
      new T.MeshBasicMaterial({ color: '#fff0c4' }),
    )
    rim.rotation.z = Math.PI / 10
    rim.position.z = 0
    const rails = new T.InstancedMesh(
      new T.BoxGeometry(7, 3, 1),
      new T.MeshStandardMaterial({ color: enamel }),
      10,
    )
    const rail = new T.Object3D()
    for (let j = 0; j < 10; j++) {
      const a = ((j + 0.5) * Math.PI) / 5
      rail.position.set(...polar(35, a, 0))
      rail.rotation.z = -a
      rail.updateMatrix()
      rails.setMatrixAt(j, rail.matrix)
    }
    lift.add(deck, model, rim, lights)
    lift.position.y = radius
    part.add(ram, rails, lift)
    part.traverse((obj) => {
      obj.userData.area = i
    })
    group.add(part)
    return { part, lift, enamel, lights, model, rim, ram, rails }
  })
  function update(values: readonly (number | null)[], selected: number, maximum = 1) {
    hand.rotation.z = -selected * step
    hand.userData.area = selected
    stations.forEach(({ lift, enamel, lights, model, rim, ram, rails }, i) => {
      const raw = values[i],
        fraction = T.MathUtils.clamp((raw ?? 0) / Math.max(1, maximum), 0, 1)
      const height = 16 + 42 * fraction
      lift.position.z = height
      ram.position.set(0, radius, (height - 17) / 2)
      ram.scale.z = height - 13
      rails.position.copy(ram.position)
      rails.scale.z = ram.scale.z
      const active = i === selected
      rim.visible = active
      if (active) {
        star.material.color.copy(enamel)
        star.material.emissive.copy(enamel).multiplyScalar(0.23)
      }
      model.material.color.setScalar(raw === null ? 0.46 : 1)
      model.material.emissive.copy(enamel).multiplyScalar(active ? 0.042 : 0)
      rails.material.color.copy(enamel).multiplyScalar(0.3 + 0.7 * fraction)
      const off = new T.Color(raw === null ? '#122032' : '#495668')
      for (let j = 0; j < 10; j++) {
        const k = T.MathUtils.clamp(fraction * 10 - j, 0, 1)
        lights.setColorAt(j, off.clone().lerp(enamel, k * 1.55))
      }
      lights.instanceColor!.needsUpdate = true
    })
  }
  function rotate(angle: number, tilt = mapTilt) {
    group.rotation.set(tilt, 0, angle)
    group.position.y = 35 * Math.sin(tilt)
    star.rotation.z = angle * 0.5 + 0.35
    // The exhibits turn on their own bearings as the instrument rotates.
    for (const { part, model, lights } of stations) {
      const bearing = angle + part.rotation.z
      lights.rotation.z = -bearing
      model.rotation.z = -bearing + 0.23 + 0.3 * Math.sin(bearing)
    }
  }
  rotate(0, 0)
  const raycaster = new T.Raycaster()
  function pick(point: T.Vector2, camera: T.Camera): number | undefined {
    raycaster.setFromCamera(point, camera)
    return raycaster.intersectObject(group, true).find((hit) => hit.object.visible)?.object.userData.area
  }
  return { group, update, rotate, pick, stations }
}
