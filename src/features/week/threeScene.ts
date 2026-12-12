import * as T from 'three'
import { buildLevik } from './levikModel'
import { buildDistrict } from './districtModel'
import { buildSpheres, mapTilt } from './sphereModel'
import type { Model } from './Viewer'

export function mount(canvas: HTMLCanvasElement, model: Model, onSelect?: (index: number) => void) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) throw new Error('WebGL 2 unavailable')
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
  const scene = new T.Scene()
  const pet = model.kind === 'levik' ? buildLevik(model.outfit, model.stage, model.form) : null
  const map = model.kind === 'spheres' ? buildSpheres() : null
  const group = model.kind === 'district' ? buildDistrict(model.season).group : (map ?? pet)!.group
  scene.add(group)
  const camera = new T.OrthographicCamera(-280, 280, 280, -280, 1, 3000)
  camera.position.z = 1100
  const key = new T.DirectionalLight('#fff8eb', 2.2)
  key.position.set(-180, 420, 500)
  const rim = new T.DirectionalLight('#9feaff', 1.8)
  rim.position.set(300, 100, -300)
  scene.add(key, rim, new T.HemisphereLight('#e9fcff', '#b3bdd3', 1.6))
  const initial = pet || map ? 0 : -0.18
  const initialTilt = map ? mapTilt : pet ? 0 : 0.22
  let angle = initial,
    tilt = initialTilt,
    drag: number | undefined,
    x = 0,
    y = 0,
    frame = 0,
    waveAt = -10000
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  function render() {
    group.rotation.order = 'XYZ'
    if (map) map.rotate(angle, tilt)
    else group.rotation.set(tilt, angle, 0)
    renderer.render(scene, camera)
  }
  function turn(by: number) {
    if (!by) {
      angle = initial
      tilt = initialTilt
    } else angle += by
    if (model.kind === 'district') angle = T.MathUtils.clamp(angle, -0.68, 0.68)
    render()
  }
  let lastFrame = -Infinity
  function animate(now: number) {
    if (!pet) return
    if (!motion.matches && now - lastFrame < 1000 / 32) {
      frame = requestAnimationFrame(animate)
      return
    }
    lastFrame = now
    const time = now / 1000,
      elapsed = now - waveAt
    const moving = !motion.matches
    const wave =
      moving && elapsed < 1550 ? Math.sin(elapsed * 0.016) * Math.sin((Math.PI * elapsed) / 1550) : 0
    pet.arms[0].rotation.z = 0.34 * wave
    pet.arms[1].rotation.z = moving ? 0.035 * Math.sin(time * 2) : 0
    pet.vanes.forEach((vane, i) => {
      const side = i === 0 ? -1 : 1
      vane.rotation.y = side * (0.14 + (moving ? 0.05 * Math.sin(time * 2.6) : 0))
      vane.rotation.z = side * (0.14 * wave + (moving ? 0.035 * Math.sin(time * 2.6) : 0))
    })
    pet.head.rotation.z = moving ? 0.028 * Math.sin(time * 1.6) - 0.09 * wave : 0
    pet.tail.rotation.y = moving ? 0.14 * Math.sin(time * 2.7) : 0
    pet.group.position.y = moving ? 3 * Math.sin(time * 2.6) + Math.abs(12 * wave) : 0
    pet.drone.position.y = 202 + (moving ? 9 * Math.sin(time * 2) : 0)
    render()
    if (moving) frame = requestAnimationFrame(animate)
  }
  function play() {
    cancelAnimationFrame(frame)
    if (pet) frame = requestAnimationFrame(animate)
  }
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!h || !w) return
    renderer.setSize(w, h, false)
    const half = map ? Math.max(245, (248 * h) / w) : Math.max(pet ? 286 : 153, ((pet ? 290 : 265) * h) / w)
    camera.left = (-half * w) / h
    camera.right = -camera.left
    camera.top = half
    camera.bottom = -half
    camera.updateProjectionMatrix()
    render()
  })
  resize.observe(canvas)
  let moved = false
  const down = (e: PointerEvent) => {
    if (e.button !== 0 || drag !== undefined) return
    moved = false
    drag = e.pointerId
    x = e.clientX
    y = e.clientY
    canvas.setPointerCapture(drag)
  }
  const move = (e: PointerEvent) => {
    if (drag !== e.pointerId) return
    if (map && !moved && Math.hypot(e.clientX - x, e.clientY - y) < 5) return
    moved = true
    const nextTilt = tilt + (e.clientY - y) * 0.008
    tilt = map
      ? T.MathUtils.clamp(nextTilt, -0.85, 0)
      : T.MathUtils.clamp(nextTilt, pet ? -0.42 : 0.02, pet ? 0.42 : 0.6)
    const dx = e.clientX - x
    if (dx) turn(dx * 0.012)
    else render()
    x = e.clientX
    y = e.clientY
  }
  const stop = (e: PointerEvent) => {
    if (e.pointerId !== drag) return
    drag = undefined
    if (!map || moved || e.type !== 'pointerup' || Math.hypot(e.clientX - x, e.clientY - y) >= 5) return
    const box = canvas.getBoundingClientRect()
    const hit = map.pick(
      new T.Vector2(
        ((e.clientX - box.left) * 2) / box.width - 1,
        1 - ((e.clientY - box.top) * 2) / box.height,
      ),
      camera,
    )
    if (hit !== undefined) onSelect?.(hit)
  }
  const press = (e: KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)) return
    e.preventDefault()
    turn(e.key === 'Home' ? 0 : e.key === 'ArrowLeft' ? -0.25 : 0.25)
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', stop)
  canvas.addEventListener('pointercancel', stop)
  canvas.addEventListener('lostpointercapture', stop)
  canvas.addEventListener('keydown', press)
  motion.addEventListener('change', play)
  play()
  return {
    turn,
    update(values: readonly (number | null)[], selected: number, maximum: number) {
      if (!map) return
      map.update(values, selected, maximum)
      render()
    },
    wave: () => {
      waveAt = performance.now()
    },
    dispose() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      motion.removeEventListener('change', play)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', stop)
      canvas.removeEventListener('pointercancel', stop)
      canvas.removeEventListener('lostpointercapture', stop)
      canvas.removeEventListener('keydown', press)
      const materials = new Set<T.Material>(),
        geometries = new Set<T.BufferGeometry>()
      group.traverse((object) => {
        if (object instanceof T.InstancedMesh) object.dispose()
        if (object instanceof T.Mesh) {
          geometries.add(object.geometry)
          materials.add(object.material)
        }
      })
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      renderer.dispose()
    },
  }
}
