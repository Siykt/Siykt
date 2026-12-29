// Same simulation and controls on devices without WebGL 2.
import { goals, goal, pivot, L, maze, rim, halfHoop, ballRadius, RAD } from './engine.js'
export function createDiagram(canvas) {
  const c = canvas.getContext('2d')
  const cyan = '#75fff0',
    orange = '#ffc065',
    white = '#dceef6',
    dark = '#0c1924',
    steel = '#86a6b9'
  let scale, center, id
  function rect(x, y, w, h, color) {
    c.fillStyle = color
    c.fillRect(x - w / 2, y - h / 2, w, h)
  }
  function line(a, b, width, color) {
    c.beginPath()
    c.moveTo(...a)
    c.lineTo(...b)
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke()
  }
  function circle(x, y, r, color, width = 0) {
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    if (width) {
      c.lineWidth = width
      c.strokeStyle = color
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
  }
  function pad(x, y, r, phase, t) {
    circle(x, y, r, phase === 0 ? cyan : phase > 0 ? orange : steel, 0.014)
    if (phase === 0) {
      circle(x, y, r + 0.04 + 0.02 * Math.sin(t * 4), cyan, 0.007)
      circle(x, y, 0.025, cyan)
    }
  }
  function table(w, h) {
    rect(0, 0, w, h, steel)
    rect(0, 0, w - 0.04, h - 0.04, '#203d4e')
    for (let i = -7; i <= 7; i++) rect(i * 0.2, 0, 0.005, h, '#365468')
    for (let i = -4; i <= 4; i++) rect(0, i * 0.2, w, 0.005, '#365468')
  }
  function arm(s, t) {
    table(3.1, 2)
    goals.forEach(([x, y], i) => pad(x, y, 0.105, s.hits - i, t))
    let a = [0, pivot],
      theta = 0
    circle(...a, 0.22, dark)
    s.angles.forEach((angle, i) => {
      theta += angle
      const b = [a[0] + Math.sin(theta) * L[i], a[1] + Math.cos(theta) * L[i]]
      line(a, b, 0.19 - i * 0.05, dark)
      line(a, b, 0.14 - i * 0.05, orange)
      circle(...a, 0.13 - i * 0.02, steel)
      circle(...a, 0.092 - i * 0.02, dark)
      circle(...a, 0.042, cyan, 0.01)
      a = b
    })
    circle(...a, 0.063, white, 0.023)
  }
  function tilt(s, t) {
    table(3.27, 1.98)
    maze.forEach((box, i) => rect(...box, i < 4 ? steel : orange))
    pad(...goal, 0.165, 0, t)
    const [x, y] = s.ball
    circle(x, y, 0.09, steel)
    circle(x - 0.025, y + 0.026, 0.045, white)
    line([x, y], [x + s.tilt[0] * 0.27, y + s.tilt[1] * 0.27], 0.016, cyan)
  }
  function shot(s) {
    const [x, z] = rim,
      [bx, bz, a] = s.ball
    rect(0, 0, 4.22, 0.03, steel)
    rect(1.8, 0.65, 0.064, 1.3, steel)
    rect(1.665, 1.4, 0.05, 0.68, white)
    for (const k of [-1, 1]) {
      const p = [x + k * halfHoop, z]
      line(p, [x + k * 0.155, z - 0.3], 0.009, white)
      circle(...p, 0.024, orange)
    }
    rect(x, z, halfHoop * 2, 0.015, '#ff8648')
    const [angle, v] = s.params
    if (s.moving || s.timer) s.trail.forEach(([x, y]) => circle(x, y, 0.013, orange))
    else
      for (let i = 1; i <= 11; i++) {
        const t = i * 0.031
        circle(
          bx + t * v * Math.cos(angle * RAD),
          bz + t * v * Math.sin(angle * RAD) - 4.905 * t * t,
          0.015,
          white,
        )
      }
    c.save()
    c.translate(bx, bz)
    c.rotate(-a)
    circle(0, 0, ballRadius, '#ff8245')
    rect(0, 0, 2 * ballRadius, 0.009, dark)
    rect(0, 0, 0.009, 2 * ballRadius, dark)
    c.restore()
  }
  return {
    select(name) {
      id = name
    },
    point(x, y) {
      return { x: ((x - 0.5) * canvas.width) / scale, y: center + ((0.5 - y) * canvas.height) / scale }
    },
    draw(s, t) {
      const d = Math.min(devicePixelRatio, 2),
        w = Math.round(canvas.clientWidth * d),
        h = Math.round(canvas.clientHeight * d)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      c.resetTransform()
      c.clearRect(0, 0, w, h)
      const court = id === 'shot'
      scale = Math.min(w / (court ? 4.75 : 3.7), h / (court ? 3.32 : 2.83))
      center = court ? Math.max(1.08, s.ball[1] - 1.15) : 0
      c.translate(w / 2, h / 2 + center * scale)
      c.scale(scale, -scale)
      c.lineCap = 'round'
      ;({ arm, tilt, shot })[id](s, t)
    },
  }
}
