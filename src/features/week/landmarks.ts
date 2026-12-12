import * as T from 'three'

type Point = [number, number, number]
type Paint = string | T.Color
const ink = '#101a27',
  slate = '#344860',
  silver = '#9baebc',
  brass = '#c28c54',
  light = '#ffe0a2',
  ivory = '#ffefd1'
const tint = (paint: Paint, k: number) => new T.Color(paint).multiplyScalar(k)

// Bake each rigid assembly to one vertex-coloured mesh, including its smallest fittings.
export function forge() {
  const positions: number[] = [],
    normals: number[] = [],
    colors: number[] = []
  function add(shape: T.BufferGeometry, paint: Paint, x: number, y: number, z: number) {
    shape.translate(x, y, z)
    const p = shape.getAttribute('position'),
      n = shape.getAttribute('normal'),
      index = shape.index
    const c = new T.Color(paint)
    for (let i = 0; i < (index?.count ?? p.count); i++) {
      const j = index ? index.getX(i) : i
      positions.push(p.getX(j), p.getY(j), p.getZ(j))
      normals.push(n.getX(j), n.getY(j), n.getZ(j))
      const ao = 0.61 + 0.39 * T.MathUtils.smoothstep(p.getZ(j), -10, 32)
      colors.push(c.r * ao, c.g * ao, c.b * ao)
    }
    shape.dispose()
  }
  function block(
    c: Paint,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    h: number,
    spin = 0,
    tilt = 0,
    lean = 0,
  ) {
    add(new T.BoxGeometry(w, d, h).rotateY(lean).rotateX(tilt).rotateZ(spin), c, x, y, z)
  }
  function drum(
    c: Paint,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    n = 12,
    base = r,
    spin = 0,
    tilt = 0,
  ) {
    add(new T.CylinderGeometry(r, base, h, n).rotateX(Math.PI / 2 + tilt).rotateZ(spin), c, x, y, z)
  }
  function hoop(
    c: Paint,
    x: number,
    y: number,
    z: number,
    r: number,
    width: number,
    tilt = 0,
    spin = 0,
    length = Math.PI * 2,
  ) {
    add(
      new T.TorusGeometry(r, width, 6, Math.max(14, Math.round((r * 0.68 * length) / Math.PI)), length)
        .rotateX(tilt)
        .rotateZ(spin),
      c,
      x,
      y,
      z,
    )
  }
  function beam(c: Paint, from: Point, to: Point, width: number, tip = width) {
    const a = new T.Vector3(...from),
      b = new T.Vector3(...to),
      dir = b.clone().sub(a)
    const stick = new T.CylinderGeometry(tip, width, dir.length(), 6)
    stick.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()))
    add(stick, c, ...a.lerp(b, 0.5).toArray())
  }
  function stone(c: Paint, x: number, y: number, z: number, w: number, d = w, h = w, spin = 0) {
    add(new T.IcosahedronGeometry(1).rotateZ(spin).scale(w, d, h), c, x, y, z)
  }
  function mesh() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    return new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.18, roughness: 0.5 }),
    )
  }
  return { add, block, drum, hoop, beam, stone, mesh }
}

const sides = [-1, 1]
export function landmark(index: number, paint: string) {
  const { block, beam, hoop, drum, stone, mesh, add } = forge()
  const c = new T.Color(paint),
    deep = tint(c, 0.38),
    lit = tint(c, 1.55)
  switch (index) {
    case 0: {
      // A miniature stage with two studio monitors, a keyboard and organ pipes.
      for (let j = -4; j <= 4; j++) {
        const h = [24, 37, 48, 30, 56, 41, 26, 38, 27][j + 4]
        drum(deep, j * 7, 16, h / 2, 2.7, h, 8)
        drum(lit, j * 7, 16, h, 2.7, 4, 8)
        drum(brass, j * 7, 16, h - 5, 3, 2, 8)
      }
      for (const s of sides) {
        const x = s * 28
        block(deep, x, 1, 19, 19, 19, 38)
        block(ink, x, -9, 19, 18, 2, 37)
        for (const [z, r] of [
          [12, 7],
          [28, 4.5],
        ]) {
          drum(silver, x, -11, z, r, 2, 16, r, 0, Math.PI / 2)
          drum(ink, x, -12.5, z, r * 0.82, 3, 16, r * 0.82, 0, Math.PI / 2)
          drum(lit, x, -14, z, r * 0.42, 2, 12, r * 0.42, 0, Math.PI / 2)
        }
      }
      block(c, 0, -21, 6, 52, 18, 11)
      for (let j = -5; j <= 5; j++) {
        block(ivory, j * 4.3, -22, 13, 3.8, 14, 3)
        if (![-3, 0, 4].includes(j)) block(ink, j * 4.3 - 2, -19, 16, 2.4, 8, 2)
      }
      break
    }
    case 1: {
      // A suspended pulse line between two copper inductor coils.
      for (const s of sides) {
        for (let j = 0; j < 3; j++) {
          const x = s * (32 - j * 8)
          block(deep, x, 11, 9 + j * 5, 7, 18, 18 + j * 10)
          block(lit, x, 11, 19 + j * 10, 7, 18, 2)
        }
        drum(brass, s * 30, -8, 8, 7, 16)
        for (let j = 0; j < 4; j++) drum(j % 2 ? c : ink, s * 30, -8, 4 + j * 4, 8, 2)
      }
      hoop(brass, 0, 6, 29, 30, 2, 1.05)
      hoop(c, 0, 6, 29, 25, 3, 1.05)
      const line: Point[] = [
        [-37, -15, 23],
        [-22, -15, 23],
        [-15, -10, 34],
        [-9, -17, 13],
        [0, -3, 58],
        [8, -18, 8],
        [16, -11, 29],
        [21, -15, 23],
        [37, -15, 23],
      ]
      line.slice(1).forEach((p, i) => {
        beam(deep, line[i], p, 4)
        beam(ivory, [line[i][0], line[i][1] - 3, line[i][2] + 2], [p[0], p[1] - 3, p[2] + 2], 2)
      })
      break
    }
    case 2: {
      // Open folio on an angled lectern, gilt binding and folded paper.
      block(deep, 0, 1, 6, 46, 38, 12)
      for (const s of sides) {
        const angle = -s * 0.32
        block(c, s * 19, 0, 16, 41, 50, 5, 0, 0.37, angle)
        block(brass, s * 19, 0, 19, 40, 49, 2, 0, 0.37, angle)
        block('#dfc29b', s * 18, 0, 23, 37, 46, 6, 0, 0.37, angle)
        block(ivory, s * 18, -1, 27, 37, 46, 2, 0, 0.37, angle)
        for (let j = -2; j <= 2; j++)
          block(
            j === 2 ? c : slate,
            s * 18,
            j * 6 - 1,
            29 + j * 2.33,
            j === 2 ? 16 : 25,
            1.8,
            1,
            0,
            0.37,
            angle,
          )
        for (let j = 0; j < 3; j++) {
          const x = s * (24 - j * 10),
            h = 22 + 13 * j
          block(j % 2 ? deep : c, x, 25, h / 2, 8, 11, h)
          block(light, x, 25, h - 5, 9, 12, 2)
        }
      }
      block(brass, 1, -7, 22, 4, 58, 2, 0, 0.37)
      break
    }
    case 3: {
      for (const [x, y, h, w] of [
        [-25, 5, 34, 14],
        [-13, 17, 49, 14],
        [23, 7, 41, 16],
        [3, 1, 63, 22],
        [-13, -16, 23, 14],
        [18, -14, 17, 14],
      ]) {
        block('#213045', x, y, h / 2, w, w, h)
        for (const s of sides) block(brass, x + s * (w / 2 - 1), y - w / 2, h / 2, 2, 2, h)
        for (let j = 5; j < h - 3; j += 6) {
          block(j % 3 === 0 ? c : light, x, y - w / 2, j, w - 6, 1, 2)
          block(deep, x + w / 2, y, j, 1, w - 4, 2)
        }
        block(c, x, y, h, w + 2, w + 2, 3)
        block(deep, x, y, h + 3, w * 0.72, w * 0.72, 4)
        block(light, x, y, h + 6, w * 0.6, w * 0.6, 2)
      }
      beam(brass, [3, 1, 70], [3, 1, 84], 2, 0.7)
      stone(ivory, 3, 1, 84, 2)
      break
    }
    case 4: {
      // Cut a heart as a garnet with a central table, a crown and a pavilion.
      const edge = [
        [0, 14],
        [10, 23],
        [23, 22],
        [31, 12],
        [30, 1],
        [0, -26],
        [-30, 1],
        [-31, 12],
        [-23, 22],
        [-10, 23],
      ]
      const points: number[] = [],
        v = (p: number[], scale: number, d: number) => [
          p[0] * scale,
          p[1] * scale * 0.68 - d * 0.73,
          32 + p[1] * scale * 0.73 + d * 0.68,
        ]
      edge.forEach((p, i) => {
        const q = edge[(i + 1) % edge.length],
          a = v(p, 1, 0),
          b = v(q, 1, 0),
          u = v(p, 0.63, 11),
          w = v(q, 0.63, 11)
        points.push(
          ...a,
          ...u,
          ...b,
          ...u,
          ...w,
          ...b,
          ...u,
          ...v(p, 0, 11),
          ...w,
          ...a,
          ...b,
          ...v(p, 0, -15),
        )
      })
      const gem = new T.BufferGeometry()
      gem.setAttribute('position', new T.Float32BufferAttribute(points, 3))
      gem.computeVertexNormals()
      add(gem, lit, 0, 0, 0)
      for (const s of sides) {
        hoop(brass, 0, 0, 28, 37, 1.5, 0.9, s * 0.6)
        stone(light, s * 34, -4, 20, 4, 4, 9)
      }
      drum(deep, 0, 0, 5, 18, 10, 8, 24)
      break
    }
    case 5: {
      const wood = '#a46b46'
      drum(deep, 0, 0, 5, 23, 10, 8, 16)
      drum(brass, 0, 0, 10, 24, 2, 8)
      beam(wood, [0, 0, 9], [-8, 2, 29], 7, 5)
      beam(wood, [-8, 2, 29], [6, 4, 51], 5, 3)
      const branches: Point[] = [
        [-26, -4, 31],
        [23, -7, 38],
        [-18, 12, 48],
        [18, 11, 54],
        [1, 1, 65],
      ]
      branches.forEach(([x, y, z], i) => {
        beam(wood, [-5, 2, z - 18], [x, y, z], 3, 1)
        stone(i % 2 ? deep : c, x, y, z, 20, 16, 11, i)
        stone(i % 2 ? c : lit, x - 4, y, z + 6, 15, 12, 9, i)
        stone('#d1b4ff', x - 6, y - 2, z + 12, 7, 6, 3, i)
      })
      break
    }
    case 6: {
      for (let j = 0; j < 3; j++) block(j === 1 ? brass : slate, 0, 0, 2 + j * 4, 73 - j * 5, 46 - j * 4, 4)
      for (const x of [-24, -8, 8, 24]) {
        drum(c, x, -10, 27, 4, 30, 8, 5)
        for (const z of [13, 40]) drum(light, x, -10, z, 6, 4, 8)
      }
      block(deep, 0, 0, 44, 68, 31, 6)
      block(brass, 0, 0, 48, 72, 34, 3)
      const pediment = new T.Shape()
      pediment.moveTo(-36, 0)
      pediment.lineTo(0, 17)
      pediment.lineTo(36, 0)
      pediment.closePath()
      add(
        new T.ExtrudeGeometry(pediment, { depth: 29, bevelEnabled: false }).rotateX(Math.PI / 2),
        c,
        0,
        15,
        49,
      )
      stone(light, 0, -15, 55, 7, 4, 6)
      for (let j = -2; j <= 2; j++)
        block(brass, j * 10, 0, 65 - Math.abs(j) * 4.7, 11, 30, 2, 0, 0, Math.sign(j) * 0.44)
      for (let j = 0; j < 5; j++) drum(j % 2 ? light : brass, 19, -22, 2 + j * 3, 9, 3, 12)
    }
  }
  return mesh()
}
