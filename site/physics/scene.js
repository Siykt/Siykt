import * as T from './vendor/three.module.min.js'
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js'
import { goals, goal, pivot, L, maze, rim, halfHoop, ballRadius, RAD } from './engine.js'

const PI = Math.PI,
  tau = PI * 2,
  up = new T.Vector3(0, 0, 1)
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
function surface(color, metalness = 0.22, roughness = 0.42) {
  return new T.MeshStandardMaterial({ color, metalness, roughness })
}
const flat = (color) => new T.MeshBasicMaterial({ color })
function mesh(parent, geo, mat, x, y, z) {
  const obj = new T.Mesh(geo, mat)
  obj.position.set(x, y, z)
  parent.add(obj)
  obj.castShadow = obj.receiveShadow = !mat.isMeshBasicMaterial
  return obj
}
function box(p, m, x, y, z, w, d, h, r = 0) {
  return mesh(p, r ? new RoundedBoxGeometry(w, d, h, 2, r) : new T.BoxGeometry(w, d, h), m, x, y, z)
}
function disc(p, m, x, y, z, r, h, top = r) {
  const obj = mesh(p, new T.CylinderGeometry(top, r, h, 48), m, x, y, z)
  obj.rotation.x = PI / 2
  return obj
}
function ring(p, m, x, y, z, r, t) {
  return mesh(p, new T.TorusGeometry(r, t, 8, 72), m, x, y, z)
}
function sphere(p, m, x, y, z, r) {
  return mesh(p, new T.SphereGeometry(r, 40, 28), m, x, y, z)
}
function pipe(p, m, points, r) {
  const path = new T.CatmullRomCurve3(points.map((pt) => new T.Vector3(...pt)))
  return mesh(p, new T.TubeGeometry(path, Math.max(8, points.length * 2), r, 6), m, 0, 0, 0)
}
function texture(w, h, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d'))
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
// Large softboxes around the tabletop give the steel ball a readable reflection.
function studio() {
  const map = texture(512, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256)
    ;['#7992aa', '#283544', '#b2d7df', '#172734', '#070d15'].forEach((v, i) => g.addColorStop(i / 4, v))
    c.fillStyle = g
    c.fillRect(0, 0, 512, 256)
    for (const x of [21, 93, 250, 397]) {
      c.fillStyle = '#fff'
      c.fillRect(x, 55, 40, 52)
      c.fillRect(x + 43, 55, 4, 52)
    }
  })
  map.mapping = T.EquirectangularReflectionMapping
  return map
}
function finish(obj) {
  const materials = new Set()
  obj.traverse((child) => {
    child.geometry?.dispose()
    if (child.material) materials.add(child.material)
  })
  for (const m of materials) {
    m.map?.dispose()
    m.dispose()
  }
  obj.removeFromParent()
}
function deck(g, m, w, h, court = false) {
  const bottom = box(g, m.black, 0, 0, -0.13, w - 0.07, h - 0.07, 0.15, 0.06)
  bottom.castShadow = false
  box(g, m.alloy, 0, 0, -0.075, w, h, 0.125, 0.048)
  box(g, m.black, 0, 0, -0.038, w - 0.028, h - 0.028, 0.066, 0.028)
  const plate = surface('#ffffff', 0.09, 0.67)
  plate.map = texture(1536, 1024, (c) => {
    c.translate(768, 512)
    c.scale(1536 / w, 1024 / h)
    c.fillStyle = court ? '#254957' : '#1a364a'
    c.fillRect(-w / 2, -h / 2, w, h)
    const line = (x, y, a, b) => {
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(a, b)
      c.stroke()
    }
    const circle = (x, y, r) => {
      c.beginPath()
      c.arc(x, y, r, 0, tau)
      c.stroke()
    }
    c.lineWidth = 0.003
    c.strokeStyle = '#b7e1ff38'
    if (court) {
      for (let i = -1.4; i < 1.5; i += 0.11) line(-2.35, i, 2.35, i)
      c.lineWidth = 0.019
      c.strokeStyle = '#e3fcfbab'
      c.fillStyle = '#cd915686'
      c.fillRect(0.48, -0.58, 1.49, 1.16)
      c.strokeRect(-1.97, -1.07, 3.94, 2.14)
      c.strokeRect(0.48, -0.58, 1.49, 1.16)
      circle(0.48, 0, 0.57)
      circle(1.38, 0, 1.48)
      c.fillStyle = '#ffce7a'
      c.save()
      c.scale(0.001, 0.001)
      c.font = 'bold 122px monospace'
      c.fillText('SAINT RIDGE', -1580, 800)
      c.restore()
    } else {
      for (let i = -9; i <= 9; i++) line(i * 0.2, -1, i * 0.2, 1)
      for (let i = -5; i <= 5; i++) line(-2, i * 0.2, 2, i * 0.2)
      c.lineWidth = 0.004
      c.strokeStyle = '#a6ceda85'
      for (let i = -3; i <= 3; i++)
        for (let j = -2; j <= 2; j++) {
          line(i * 0.4 - 0.016, j * 0.4, i * 0.4 + 0.016, j * 0.4)
          line(i * 0.4, j * 0.4 - 0.016, i * 0.4, j * 0.4 + 0.016)
        }
      if (w < 3.2) {
        c.setLineDash([0.024, 0.023])
        c.strokeStyle = '#a6ceda77'
        for (let r of [0.68, 1.34]) circle(0, -pivot, r)
        c.setLineDash([])
        for (let i = -12; i <= 12; i++) {
          const a = (PI * i) / 24,
            r = i % 3 === 0 ? 1.41 : 1.385
          line(1.359 * Math.sin(a), -pivot - 1.359 * Math.cos(a), r * Math.sin(a), -pivot - r * Math.cos(a))
        }
      } else {
        c.strokeStyle = '#86e9db90'
        c.lineWidth = 0.016
        for (const [x, y, angle] of [
          [-1.21, -0.23, -PI / 2],
          [-1.21, -0.09, -PI / 2],
          [0, 0, PI / 2],
          [0, 0.14, PI / 2],
          [1.22, -0.53, -PI / 2],
          [1.22, -0.39, -PI / 2],
        ]) {
          c.save()
          c.translate(x, y)
          c.rotate(angle)
          line(-0.034, -0.06, 0.02, 0)
          line(0.02, 0, -0.034, 0.06)
          c.restore()
        }
      }
    }
    c.strokeStyle = '#99c9d485'
    c.lineWidth = 0.006
    c.strokeRect(0.078 - w / 2, 0.078 - h / 2, w - 0.156, h - 0.156)
  })
  mesh(g, new T.PlaneGeometry(w - 0.09, h - 0.09), plate, 0, 0, 0)
  for (const k of [-1, 1]) {
    box(g, m.gold, k * (w / 2 - 0.26), -h / 2, -0.079, 0.23, 0.008, 0.028)
    box(g, m.cyan, k * (w / 2 - 0.45), -h / 2, -0.079, 0.07, 0.008, 0.013)
    if (w < 3.2)
      for (const j of [-1, 1]) {
        disc(g, m.black, k * (w / 2 - 0.14), j * (h / 2 - 0.14), 0.008, 0.04, 0.015)
        disc(g, m.alloy, k * (w / 2 - 0.14), j * (h / 2 - 0.14), 0.015, 0.023, 0.012)
      }
  }
}
function target(g, m, [x, y], r) {
  const base = group(g, x, y, 0.009)
  const glow = texture(128, 128, (c) => {
    let f = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    f.addColorStop(0, '#2bf7cbae')
    f.addColorStop(1, '#2bf7cb00')
    c.fillStyle = f
    c.fillRect(0, 0, 128, 128)
  })
  const light = mesh(
    base,
    new T.PlaneGeometry(r * 4, r * 4),
    new T.MeshBasicMaterial({
      map: glow,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    0,
    0,
    0.003,
  )
  const outline = ring(base, m.cyan, 0, 0, 0.012, r, 0.011)
  const pulse = ring(base, m.cyan, 0, 0, 0.012, r, 0.004)
  const center = disc(base, m.cyan, 0, 0, 0.01, 0.026, 0.014)
  const cross = group(base)
  for (let i = 0; i < 4; i++) {
    const tick = group(cross)
    tick.rotation.z = (i * PI) / 2
    box(tick, m.cyan, 0, r + 0.04, 0.012, 0.01, 0.033, 0.008)
  }
  return (stage, t) => {
    const active = stage === 0
    cross.visible = pulse.visible = active
    center.visible = light.visible = stage >= 0
    outline.material = stage < 0 ? m.dim : stage === 0 ? m.cyan : m.gold
    center.material = outline.material
    pulse.scale.setScalar(1.05 + 0.2 * (1 + Math.sin(4 * t)))
    cross.rotation.z = t * 0.5
    light.material.opacity = active ? 0.68 + 0.22 * Math.sin(t * 4) : 0.19
  }
}
function arm(g, m) {
  deck(g, m, 3.08, 2.04)
  const pads = goals.map((p) => target(g, m, p, 0.105))
  const base = group(g, 0, pivot)
  disc(base, m.black, 0, 0, 0.04, 0.245, 0.08, 0.22)
  disc(base, m.alloy, 0, 0, 0.085, 0.217, 0.045, 0.2)
  disc(base, m.black, 0, 0, 0.144, 0.173, 0.09)
  ring(base, m.cyan, 0, 0, 0.14, 0.174, 0.005)
  const a = group(base, 0, 0, 0.26)
  const b = group(a, 0, L[0], 0.09)
  for (const [i, joint] of [a, b].entries()) {
    const len = L[i],
      w = i ? 0.143 : 0.19
    box(joint, m.black, 0, len / 2, -0.012, w + 0.027, len, 0.11, 0.032)
    box(joint, m.gold, 0, len / 2, 0.026, w, len, 0.114, 0.037)
    box(joint, m.black, 0, len / 2, 0.081, w * 0.53, len * 0.52, 0.012, 0.006)
    box(joint, m.alloy, 0, len * 0.56, 0.088, w * 0.35, len * 0.27, 0.008)
    for (let k = -1; k <= 1; k++) box(joint, m.cyan, k * 0.017, len * 0.333, 0.09, 0.008, 0.04, 0.006)
    disc(joint, m.gold, 0, 0, 0, w * 0.88, 0.16, w * 0.81)
    disc(joint, m.black, 0, 0, 0.084, w * 0.75, 0.044)
    disc(joint, m.alloy, 0, 0, 0.112, w * 0.58, 0.018)
    disc(joint, m.black, 0, 0, 0.126, w * 0.36, 0.021)
    ring(joint, m.cyan, 0, 0, 0.14, w * 0.23, 0.005)
    for (let k = 0; k < 6; k++)
      disc(
        joint,
        m.black,
        Math.sin((k * tau) / 6) * w * 0.48,
        Math.cos((k * tau) / 6) * w * 0.48,
        0.125,
        0.008,
        0.012,
      )
  }
  const tool = group(b, 0, L[1])
  disc(tool, m.black, 0, 0, -0.04, 0.092, 0.22)
  disc(tool, m.gold, 0, 0, 0.043, 0.103, 0.081)
  disc(tool, m.alloy, 0, 0, 0.09, 0.065, 0.023)
  disc(tool, m.alloy, 0, 0, -0.19, 0.05, 0.087, 0.081)
  ring(tool, m.cyan, 0, 0, -0.104, 0.092, 0.01)
  disc(tool, m.gold, 0, 0, -0.26, 0.024, 0.08, 0.05)
  disc(tool, m.cyan, 0, 0, -0.314, 0.009, 0.04)
  const spot = ring(g, m.gold, 0, 0, 0.016, 0.057, 0.008)
  return (s, t) => {
    a.rotation.z = -s.angles[0]
    b.rotation.z = -s.angles[1]
    spot.position.set(...s.tip, 0.016)
    pads.forEach((draw, i) => draw(s.hits - i, t))
  }
}
function tilt(g, m) {
  deck(g, m, 3.34, 2.06)
  const beacon = target(g, m, goal, 0.165)
  const ball = sphere(g, surface('#f4fbff', 0.87, 0.13), 0, 0, 0, 0.09)
  ring(ball, m.black, 0, 0, 0, 0.089, 0.0035)
  for (const [i, [x, y, w, h]] of maze.entries()) {
    box(g, m.black, x, y, 0.078, w, h, 0.156, 0.018)
    box(g, i < 4 ? m.alloy : m.gold, x, y, 0.162, w, 0.998 * h, 0.032, 0.012)
    if (i > 3) for (let k of [-1, 1]) disc(g, m.black, x, y + k * 0.5, 0.182, 0.021, 0.01)
  }
  return (s, t) => {
    beacon(0, t)
    const [x, y, z, qw, qx, qy, qz] = s.ball
    ball.position.set(x, y, z)
    ball.quaternion.set(qx, qy, qz, qw)
    g.rotation.set(s.tilt[1] * -0.13, s.tilt[0] * 0.13, 0)
  }
}
function shot(g, m) {
  deck(g, m, 4.26, 2.5, true)
  const [x, z] = rim
  box(g, m.black, 1.86, 0, 0.62, 0.096, 0.12, 1.22, 0.02)
  box(g, m.alloy, 1.78, 0, 1.19, 0.19, 0.09, 0.07)
  box(g, m.gold, 1.86, 0, 0.068, 0.24, 0.36, 0.136, 0.034)
  const glass = surface('#9dd9de')
  glass.transparent = true
  glass.opacity = 0.35
  box(g, glass, 1.665, 0, 1.4, 0.05, 0.86, 0.68)
  for (const k of [-1, 1]) {
    box(g, m.alloy, 1.665, k * 0.425, 1.4, 0.063, 0.026, 0.68)
    box(g, m.alloy, 1.665, 0, 1.4 + k * 0.33, 0.063, 0.86, 0.026)
    box(g, m.white, 1.636, 0.19 * k, 1.31, 0.008, 0.015, 0.26)
    box(g, m.white, 1.636, 0, 1.31 + k * 0.13, 0.008, 0.394, 0.014)
  }
  const orange = surface('#ff601e', 0.08, 0.5)
  ring(g, orange, x, 0, z, halfHoop, 0.016)
  box(g, orange, 1.607, 0, z, 0.089, 0.1, 0.03)
  for (let i = 0; i < 12; i++) {
    for (const sign of [1, -1]) {
      const points = [0, 1, 2, 3, 4].map((j) => {
        const a = (i * tau) / 12 + (sign * j * PI) / 12,
          r = halfHoop - 0.08 * Math.sin(j * 0.5)
        return [x + Math.cos(a) * r, Math.sin(a) * r, z - j * 0.078]
      })
      pipe(g, m.white, points, 0.0035)
    }
  }
  const ball = group(g)
  sphere(ball, orange, 0, 0, 0, ballRadius)
  for (const a of [-0.18, PI / 2 - 0.18]) ring(ball, m.black, 0, 0, 0, ballRadius, 0.003).rotation.x = a
  for (const k of [-1, 1]) ring(ball, m.black, k * 0.06, 0, 0, 0.078, 0.003).rotation.y = PI / 2
  const pad = ring(g, m.cyan, 0, 0, 0.015, 0.16, 0.008)
  const dots = Array.from({ length: 30 }, (_, i) => sphere(g, i % 3 ? m.gold : m.white, 0, 0, 0, 0.015))
  return (s) => {
    const [bx, bz, angle] = s.ball
    ball.position.set(bx, 0, bz)
    ball.rotation.y = angle
    const [a, v] = s.params
    const flying = s.moving || s.timer > 0
    if (!flying) pad.position.x = bx
    for (let i = 0; i < dots.length; i++) {
      const obj = dots[i],
        t = (i + 1) * 0.031
      obj.visible = flying ? i < s.trail.length : i < 11
      if (!obj.visible) continue
      const [px, pz] = flying
        ? s.trail[i]
        : [bx + t * v * Math.cos(a * RAD), bz + t * v * Math.sin(a * RAD) - 4.905 * t * t]
      obj.position.set(px, 0, pz)
      obj.scale.setScalar(flying ? 0.24 + i * 0.02 : 1 - i * 0.047)
    }
  }
}
export function createStage(canvas) {
  const options = { alpha: true, antialias: true }
  const gl = canvas.getContext('webgl2', options)
  if (!gl) return null
  const renderer = new T.WebGLRenderer({ canvas, context: gl, ...options })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.01, 30)
  scene.environment = studio()
  scene.environmentIntensity = 0.66
  camera.up.copy(up)
  scene.add(new T.HemisphereLight(0xf4faff, 0x829ebc, 1.28))
  const key = new T.DirectionalLight(0xffedcd, 2.15)
  key.position.set(-3, -2, 6)
  key.castShadow = true
  Object.assign(key.shadow.camera, { top: 2.8, left: -2.8, bottom: -2.8, right: 2.8, near: 0.2, far: 16 })
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.bias = -0.0003
  key.shadow.normalBias = 0.004
  scene.add(key)
  const fill = new T.DirectionalLight(0x8ccfff, 1.86)
  fill.position.set(1, 4, 2)
  scene.add(fill)
  const ground = new T.Plane(up),
    ray = new T.Raycaster()
  let root, update, id, width, height
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (w === width && h === height) return
    width = w
    height = h
    renderer.setSize(w, h, false)
    const court = id === 'shot'
    const span = Math.max(
      court ? 3.69 : id === 'tilt' ? 2.66 : 2.5,
      ((court ? 5.55 : id === 'tilt' ? 3.88 : 3.63) * h) / w,
    )
    const z = court ? 0.86 : 0.08
    camera.position.set(court ? -2.85 : 0, -7, court ? 2.74 : id === 'tilt' ? 12 : 9.5)
    camera.lookAt(0, 0, z)
    camera.top = span / 2
    camera.bottom = -span / 2
    camera.left = (-span * w) / h / 2
    camera.right = -camera.left
    camera.updateProjectionMatrix()
  }
  return {
    select(name) {
      if (root) finish(root)
      id = name
      width = 0
      root = group(scene)
      const materials = {
        black: surface('#16212f', 0.53, 0.35),
        alloy: surface('#97adbb', 0.68, 0.31),
        gold: surface('#ffad38', 0.46, 0.32),
        white: flat('#fff1d8'),
        cyan: flat('#72fff0'),
        dim: flat('#5e849c'),
      }
      update = { arm, tilt, shot }[id](root, materials)
    },
    draw(s, t) {
      resize()
      if (id === 'shot') {
        // Follow unusually high shots without changing the projection during aiming.
        const rise = Math.max(0, s.ball[1] - camera.top - 0.45)
        camera.position.z = 2.74 + rise
      }
      update(s, t)
      renderer.render(scene, camera)
    },
    point(x, y) {
      ray.setFromCamera({ x: x * 2 - 1, y: 1 - y * 2 }, camera)
      return ray.ray.intersectPlane(ground, new T.Vector3())
    },
  }
}
