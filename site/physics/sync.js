import { angles } from './episode.js'

const first = 60,
  last = 340
const delay = () => (Math.random() < 0.5 ? -1 : 1) * (5 + Math.floor(Math.random() * 26))
export function createReplay() {
  const state = {
    id: 'sync',
    delay: delay(),
    params: [0],
    hits: 0,
    attempts: 0,
    complete: false,
    feedback: '',
    cue: 0,
  }
  function check() {
    if (state.complete) return
    state.attempts++
    const delta = state.delay + state.params[0] / 20
    if (delta) {
      state.feedback = delta > 0 ? 'left' : 'right'
      return
    }
    state.hits++
    state.cue++
    state.complete = state.hits === 3
    state.delay = delay()
    state.params[0] = 0
    state.feedback = ''
  }
  return { state, check, dispose() {} }
}
export function plot(canvas, s, t, en) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  const ratio = Math.min(window.devicePixelRatio, 2)
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio)
    canvas.height = Math.round(h * ratio)
  }
  const c = canvas.getContext('2d')
  c.setTransform(ratio, 0, 0, ratio, 0, 0)
  c.clearRect(0, 0, w, h)
  const bottom = h * 0.78,
    top = h * 0.35,
    left = w * 0.086,
    right = w * 0.93
  const delta = s.delay + s.params[0] / 20
  const cursor = Math.round(first + (last - first) * ((t % 5.6) / 5.6))
  const x = (i) => left + ((right - left) * (i - first)) / (last - first),
    y = (i) => bottom - ((bottom - top) * angles[i]) / 0.8
  const line = (a, b, d, e) => {
    c.beginPath()
    c.moveTo(a, b)
    c.lineTo(d, e)
    c.stroke()
  }
  const dot = (a, b, r) => {
    c.beginPath()
    c.arc(a, b, r, 0, Math.PI * 2)
    c.fill()
  }
  c.textAlign = 'right'
  c.font = (w < 460 ? 9 : 12) + 'px monospace'
  c.fillStyle = '#90b6c9'
  c.strokeStyle = '#7daab649'
  for (let i = 0; i <= 4; i++) {
    const row = top + ((bottom - top) * i) / 4
    c.fillText((0.8 - 0.2 * i).toFixed(1), left - 6, row + 3)
    line(left, row, right, row)
  }
  c.textAlign = 'center'
  for (let i = first; i <= last; i += w < 420 ? 70 : 35) {
    line(x(i), top, x(i), bottom)
    c.fillText(((i - first) / 50).toFixed(1) + 's', x(i), bottom + 16)
  }
  c.strokeStyle = '#e4effc66'
  line(x(cursor), top - 6, x(cursor), bottom)
  for (const [index, shift, color] of [
    [0, 0, '#79f8e3'],
    [1, delta, '#ffbf6d'],
  ]) {
    c.save()
    c.strokeStyle = color
    c.fillStyle = color
    c.lineWidth = w < 450 ? 2 : 3
    if (index) c.setLineDash([7, 7])
    c.beginPath()
    for (let i = first; i <= last; i++) c.lineTo(x(i), y(i - shift))
    c.stroke()
    c.setLineDash([])
    dot(x(cursor), y(cursor - shift), 4)
    const r = Math.min(w * 0.065, h * 0.078)
    c.translate(w * (index ? 0.74 : 0.26), h * 0.263)
    c.font = (w < 460 ? 11 : 14) + 'px sans-serif'
    c.fillText(index ? (en ? 'B · shifted' : 'B · 待对齐') : en ? 'A · reference' : 'A · 参考', 0, -r - 9)
    c.lineWidth = 1
    c.strokeStyle = '#98baca91'
    c.beginPath()
    c.arc(0, 0, r, Math.PI, Math.PI * 2)
    c.stroke()
    line(-r, 0, r, 0)
    c.rotate((angles[cursor - shift] - 0.4) * Math.PI)
    c.strokeStyle = color
    c.lineWidth = 3
    line(0, 0, 0, -r)
    dot(0, 0, 4)
    dot(0, -r, 3)
    c.restore()
  }
}
