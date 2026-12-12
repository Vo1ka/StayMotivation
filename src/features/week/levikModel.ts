import { feathers, sealFor } from './plumage.ts'
import type { Evolution } from './evolution'
import * as T from 'three'
import type { Outfit } from './companion'

// Reference coordinates are in the 512 x 512 illustration, with positive Z toward the viewer.
type XYZ = [number, number, number]
const point = ([x, y, z]: XYZ) => new T.Vector3(x - 256, 256 - y, z)
const blue = '#0da7ba',
  dark = '#123657',
  gold = '#ffa921'
function finish(color: string, metalness = 0) {
  return new T.MeshStandardMaterial({ color, roughness: 0.62, metalness, side: T.DoubleSide })
}
function ear(side: number) {
  // A continuous cupped surface from the inner ear, over the lip and around the back.
  const rings = [
    [0, -14],
    [0.24, -11],
    [0.49, -4],
    [0.64, 6],
    [0.7, 14],
    [0.73, 19],
    [0.77, 23],
    [0.82, 25],
    [0.9, 22],
    [0.98, 14],
    [1, 3],
    [0.99, -10],
    [0.9, -25],
    [0.68, -36],
    [0.36, -44],
    [0, -46],
  ]
  const geom = new T.BufferGeometry(),
    verts: number[] = [],
    triangles: number[] = [],
    colors: number[] = []
  const segments = 56
  for (let i = 0; i < rings.length; i++) {
    const [r, z] = rings[i]
    const color = new T.Color(i < 6 ? '#384f87' : blue)
    for (let j = 0; j < segments; j++) {
      const angle = (2 * Math.PI * j) / segments
      const v = r * Math.sin(angle),
        u = r * Math.cos(angle)
      verts.push(side * (u * 62 * (1 - 0.35 * v) + v * 32), v * 87, z + v * 8)
      colors.push(...color.toArray())
      if (!i) continue
      const a = (i - 1) * segments + j,
        b = (i - 1) * segments + ((j + 1) % segments)
      triangles.push(a, a + segments, b, b, a + segments, b + segments)
    }
  }
  geom.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geom.setIndex(side === 1 ? triangles : triangles.reverse())
  geom.computeVertexNormals()
  return new T.Mesh(
    geom,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: T.DoubleSide }),
  )
}

export function buildLevik(outfit: Outfit, stage: number, form?: Evolution) {
  const group = new T.Group()
  function mesh(geo: T.BufferGeometry, color: string, pos: XYZ, metal = 0) {
    const obj = new T.Mesh(geo, finish(color, metal))
    obj.position.copy(point(pos))
    group.add(obj)
    return obj
  }
  function oval(color: string, pos: XYZ, dims: XYZ, rotation = 0) {
    const obj = mesh(new T.SphereGeometry(1, 36, 26), color, pos)
    obj.scale.set(...dims)
    obj.rotation.z = rotation
    return obj
  }
  function tube(color: string, points: XYZ[], radius: number) {
    const geo = new T.TubeGeometry(new T.CatmullRomCurve3(points.map(point)), 24, radius, 14, false)
    return mesh(geo, color, [256, 256, 0])
  }
  function panel(color: string, path: T.Shape, pos: XYZ) {
    return mesh(
      new T.ExtrudeGeometry(path, { depth: 2, bevelSegments: 3, bevelSize: 1, bevelThickness: 1 }),
      color,
      pos,
    )
  }
  const tail = tube(
    blue,
    [
      [329, 381, -66],
      [377, 378, -66],
      [405, 365, -69],
      [415, 341, -63],
    ],
    13,
  )
  oval(blue, [372, 376, -63], [38, 17, 18], 0.42)
  oval(blue, [415, 341, -63], [14, 14, 14])
  oval(blue, [253, 333, 0], [113, 104, 97])
  oval(gold, [249, 358, 85], [76, 64, 32])
  const arms: T.Group[] = []
  for (const side of [-1, 1]) {
    const joint = new T.Group()
    joint.position.copy(point([255 + side * 87, 275, -12]))
    group.add(joint)
    const start = group.children.length
    const x = 255 + side * 186
    tube(
      blue,
      [
        [255 + side * 71, 281, -20],
        [255 + side * 123, 252, -19],
        [x, 194, 4],
      ],
      39,
    )
    oval(blue, [x, 191, 6], [37, 39, 33], -side * 0.45)
    for (const [dx, dy, angle] of [
      [-17, -14, -0.36],
      [5, -26, 0.46],
      [25, -12, 0.78],
      [34, 6, 1.05],
    ]) {
      oval(blue, [x + side * dx, 192 + dy, 13], [12, 31, 15], -side * angle)
    }
    for (const obj of group.children.slice(start)) joint.attach(obj)
    arms.push(joint)
    const left = side < 0
    oval(blue, [252 + side * 90, left ? 391 : 408, left ? 42 : -21], [40, 56, 43], side * 0.69)
    const footX = left ? 131 : 372,
      footY = left ? 414 : 437
    oval(blue, [footX, footY, left ? 73 : -20], [38, 49, 32], side * 0.7)
    for (let i = -1; i <= 1; i++)
      oval(
        blue,
        [footX + i * 17 + (left ? -17 : 4), footY + (left ? -17 : 22) + i * (left ? -6 : -5), left ? 84 : 0],
        [13, 22, 18],
        side * 0.56,
      )
  }
  const head = new T.Group()
  head.position.copy(point([247, 189, 25]))
  group.add(head)
  const startHead = group.children.length
  for (const sign of [-1, 1]) {
    const shell = ear(sign)
    shell.position.copy(point([250 + sign * 128, 105, -14]))
    group.add(shell)
    oval(blue, [250 + sign * 122, 134, 15], [12, 26, 13], -sign * 0.7)
  }
  const face = oval(blue, [246, 185, 20], [136, 111, 113])
  const points = face.geometry.getAttribute('position')
  for (let i = 0; i < points.count; i++) {
    const y = points.getY(i)
    points.setX(i, points.getX(i) * (1 - 0.115 * y + 0.08 * Math.exp(-((y + 0.23) ** 2) / 0.024)))
  }
  face.geometry.computeVertexNormals()
  oval(blue, [226, 61, 23], [22, 49, 21], 0.78)
  oval(blue, [212, 82, 27], [13, 30, 17], 1.28)
  const eyes: T.Mesh[] = []
  for (const side of [-1, 1]) {
    const x = 236 + side * 68,
      y = 180 - side * 2,
      z = side < 0 ? 111 : 123
    eyes.push(oval('#142436', [x, y - 2, z], [31, 34, 16]))
    eyes.push(oval('#f5faf9', [x, y, z + 1], [31, 33, 18]))
    eyes.push(oval('#102438', [x - side * 8, y + 2, z + 17], [21, 22, 9]))
    const light = oval('#ffffff', [x - side * 14, y - 10, z + 26], [5, 5, 3])
    light.material.emissive.set('#ffffff')
    eyes.push(light)
    tube(
      '#0e5c7e',
      [
        [x - 15, y - 51, 99],
        [x - 3, y - 62, 101],
        [x + 10, y - 63, 100],
        [x + 15, y - 57, 100],
      ],
      4.8,
    )
  }
  oval(gold, [235, 223, 129], [42, 43, 24])
  oval('#f89c1d', [230, 201, 151], [17, 13, 9])
  const smile = new T.Shape()
  smile.moveTo(-29, 4)
  smile.quadraticCurveTo(0, -10, 30, 7)
  smile.bezierCurveTo(30, -34, -25, -44, -29, 4)
  panel('#611d16', smile, [235, 224, 153])
  oval('#d9612b', [236, 246, 157], [18, 6, 2])
  if (outfit.gear === 'radio') {
    tube(
      dark,
      [
        [378, 186, 45],
        [393, 77, 51],
      ],
      4,
    )
    oval('#ff9341', [393, 77, 51], [10, 10, 10])
    oval(dark, [378, 187, 45], [20, 33, 28])
    oval('#52e2bd', [391, 187, 49], [11, 22, 20])
    tube(
      dark,
      [
        [380, 202, 67],
        [351, 248, 99],
        [309, 251, 127],
      ],
      4,
    )
    oval(dark, [309, 251, 127], [12, 7, 8])
  }
  if (outfit.gear === 'pilot') {
    tube(
      dark,
      [
        [118, 130, 38],
        [240, 97, 96],
        [367, 130, 47],
      ],
      11,
    )
    for (const x of [180, 306]) {
      oval(dark, [x, 103, 87], [49, 32, 14])
      oval('#4bcbd6', [x, 103, 97], [40, 25, 10])
    }
  }
  if (outfit.gear === 'crown') {
    const crown = new T.Shape()
    crown.moveTo(-65, 0)
    crown.lineTo(-80, 71)
    crown.lineTo(-31, 34)
    crown.lineTo(0, 89)
    crown.lineTo(31, 34)
    crown.lineTo(80, 71)
    crown.lineTo(65, 0)
    crown.closePath()
    panel(gold, crown, [243, 93, 76])
    oval('#dc4462', [243, 68, 82], [12, 16, 6])
  }
  for (const part of group.children.slice(startHead)) head.attach(part)
  head.position.z += 19
  head.position.y -= 4
  const scarf = ({ sun: '#ff9038', wave: '#428bf7', comet: '#ad69e8' } as Record<string, string>)[
    outfit.scarf
  ]
  if (scarf) {
    const collar = mesh(new T.TorusGeometry(99, 16, 18, 56), scarf, [250, 290, 8])
    collar.rotation.x = Math.PI * 0.54
    oval(scarf, [346, 318, 64], [19, 49, 16], 0.62)
  }
  if (stage >= 1) {
    oval(dark, [250, 327, -97], [70, 72, 25])
    oval('#52f9ed', [250, 325, -119], [42, 12, 8])
  }
  if (stage >= 2 && (!form || form.rank < 2))
    for (const side of [-1, 1]) {
      for (let j = 0; j < 2; j++)
        oval(
          j ? '#5ddeff' : '#4889cf',
          [250 + side * 130, 316 + j * 34, -80],
          [103 - j * 28, 17, 13],
          side * 0.43,
        )
    }
  const vanes: T.Group[] = []
  if (form) {
    const metal = form.rank >= 3 ? '#ffc365' : '#94bddc'
    function cut(points: number[][], color: string, pos: XYZ, depth: number, metalness = 0) {
      const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, -y)))
      shape.closePath()
      return mesh(
        new T.ExtrudeGeometry(shape, { depth, bevelSegments: 1, bevelSize: 1, bevelThickness: 1 }),
        color,
        pos,
        metalness,
      )
    }
    const panels = feathers(form)
    for (const side of [-1, 1]) {
      if (panels.length) {
        const vane = new T.Group()
        vane.position.copy(point([256 + side * 90, 330, -66]))
        group.add(vane)
        vanes.push(vane)
        const mirror = (points: number[][]) => points.map(([x, y]) => [side * x, y])
        for (const { points, inlay } of panels) {
          vane.attach(cut(mirror(points), metal, [256, 330, -79], 10, 0.43))
          vane.attach(cut(mirror(inlay), form.color, [256, 330, -68], 3))
          vane.attach(cut(mirror(inlay), form.color, [256, 330, -83], 3))
          const ridge = [inlay[0], inlay[1], inlay[2]]
          vane.attach(
            cut(
              mirror(ridge),
              new T.Color(form.color).lerp(new T.Color('#fff7e2'), 0.25).getStyle(),
              [256, 330, -64],
              0.4,
            ),
          )
        }
        for (const x of [115, 137]) {
          const hub = mesh(new T.CylinderGeometry(11, 11, 22, 10), dark, [256 + side * x, 352, -74], 0.3)
          hub.rotation.x = Math.PI / 2
          vane.attach(hub)
          vane.attach(oval(metal, [256 + side * x, 352, -61], [6, 6, 3]))
        }
      }
      if (form.secret) {
        for (const [x, y, size] of [
          [244, 99, 13],
          [230, 125, 6],
        ]) {
          const spark = mesh(new T.OctahedronGeometry(size), form.color, [256 + side * x, y, 56])
          spark.scale.y = 1.6
          spark.material.emissive.set(form.color).multiplyScalar(0.42)
        }
      }
    }
    const seal = mesh(new T.CylinderGeometry(27, 25, 9, 8), metal, [249, 323, 117], 0.42)
    seal.rotation.x = Math.PI / 2
    const enamel = mesh(new T.CylinderGeometry(22, 22, 4, 8), form.color, [249, 323, 123])
    enamel.rotation.x = Math.PI / 2
    for (const points of sealFor(form.area)) cut(points, '#ffefcc', [249, 323, 126], 2)
    if (form.rank >= 4)
      for (const side of [-1, 1]) {
        const gem = mesh(new T.OctahedronGeometry(9), metal, [249 + side * 35, 325, 111])
        gem.scale.x = 1.5
      }
  }
  const drone = new T.Group()
  group.add(drone)
  if (stage >= 3) {
    drone.position.copy(point([46, 54, 30]))
    drone.attach(oval('#92cee9', [46, 54, 30], [37, 25, 26]))
    drone.attach(oval(dark, [46, 54, 45], [29, 17, 15]))
    for (const x of [36, 56]) drone.attach(oval('#6cfee9', [x, 54, 60], [4, 7, 3]))
  }
  return { group, head, arms, tail, eyes, drone, vanes }
}
