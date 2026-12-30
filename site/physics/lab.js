import { createWorld, inverse, DT, clamp } from './engine.js'
import { createReplay, plot } from './sync.js'

const el = (id) => document.getElementById(id)
const write = (id, value) => {
  if (el(id).textContent !== value) el(id).textContent = value
}
const ids = ['arm', 'tilt', 'shot', 'sync']
const routes = [...document.querySelectorAll('.missions a')]
const labels = [...document.querySelectorAll('[data-zh]')].map((node) => [node, node.textContent])
let en = true
const best = {}
try {
  en = localStorage.getItem('ridge-language') !== 'zh'
  for (const id of ids) best[id] = Number(localStorage.getItem('ridge-lab-1-' + id)) || 0
} catch {}
const tr = (zh, english) => (en ? english : zh)
const missions = {
  arm: {
    task: [
      '把探针移进发光的圆环，停留 0.45 秒。依次点亮三盏灯。',
      'Hold the probe in each glowing ring for 0.45 s. Light all three in order.',
    ],
    tip: [
      '点按或拖动台面瞄准，也可以用滑杆微调关节。第一次移动时开始计时。',
      'Tap or drag on the table to aim, or tune the joints below. The clock starts on your first move.',
    ],
    sliders: [
      [['肩关节', 'Shoulder'], -90, 90, 1, '°'],
      [['肘关节', 'Elbow'], 0, 159, 1, '°'],
    ],
    info: [
      '两个关节由位置执行器驱动。转动越快，越能感受到惯性。',
      'Two position actuators drive the arm. Try a fast turn to feel its inertia.',
    ],
  },
  tilt: {
    task: [
      '绕过两道挡板，让钢珠在右上角的光圈里停留 0.45 秒。',
      'Roll past both barriers. Hold the ball in the top-right ring for 0.45 s.',
    ],
    tip: [
      '按住方向键或 WASD 倾斜台面，也可以在台面上拖动。提前松手，给钢珠留出减速的距离。',
      'Hold arrows or WASD, or drag on the board to tilt. Release early to slow the ball down.',
    ],
    info: [
      '倾斜改变重力相对台面的方向。松手回正后，阻力会帮助钢珠减速。',
      'Tilt changes the direction of gravity relative to the board. Damping increases when you let go.',
    ],
  },
  shot: {
    task: [
      '调好角度和初速度，从三个越来越远的位置各投进一球。出手次数越少越好。',
      'Set the angle and speed. Score from three increasing distances in as few shots as possible.',
    ],
    tip: [
      '虚线提示出手方向。点击投篮或按空格键出手，打板入筐也算得分。',
      'Dots show the start of the arc. Click Shoot or press Space. Bank shots count too.',
    ],
    sliders: [
      [['出手角度', 'Angle'], 30, 75, 1, '°'],
      [['初速度', 'Speed'], 4, 8, 0.05, ' m/s'],
    ],
    info: [
      '球沿竖直平面运动。重力、篮筐和篮板碰撞都由 MuJoCo 计算。',
      'The ball moves in a vertical plane. MuJoCo simulates gravity, the rim and the backboard.',
    ],
  },
  sync: {
    task: [
      '左右移动橙色虚线，让它与青色实线重合。连续完成三组对时。',
      'Slide the dashed orange signal onto the teal reference. Align all three pairs.',
    ],
    tip: [
      '橙线的峰值在右侧时，向左调整。每格为 20 毫秒，可用左右方向键微调。',
      'If the orange peaks sit to the right, shift left. Use the arrow keys for 20 ms steps.',
    ],
    sliders: [[['时间补偿', 'Time offset'], -600, 600, 20, ' ms']],
    info: [
      'MuJoCo 关节角度记录回放 · 50 Hz · 每轮对比 281 个采样点，纵轴单位为弧度。',
      'Recorded MuJoCo joint angles in radians · 50 Hz · 281 samples per round.',
    ],
  },
}
let current,
  world,
  stage,
  engine,
  epoch = 0,
  previous = 0,
  lag = 0
let dirty = true,
  lastPaint = 0,
  cue = 0,
  flashUntil = 0,
  finished = false
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const pressed = new Set(),
  touches = new Map()
let drag = null
const timeMode = () => current === 'tilt' || current === 'arm'
const unit = (value) =>
  timeMode() ? value.toFixed(2) + ' s' : value + tr(' 次', value === 1 ? ' try' : ' tries')
const state = () => world?.state
// Start on the first move of each attempt, not on navigation, loading or translation.
let attempted = false
function beginAttempt() {
  if (attempted) return
  attempted = true
  window.trackRidge?.('challenge_start', { challenge_id: current })
}
const offsets = { up: [0, 1], left: [-1, 0], down: [0, -1], right: [1, 0] }
const keyMap = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
}
const dpad = Object.keys(offsets).map((dir, i) => {
  const btn = document.createElement('button')
  btn.dataset.control = 'tilt_' + dir
  btn.innerHTML = '<svg style="transform:rotate(' + [-90, 180, 90, 0][i] + 'deg)"><use href="#arrow"/></svg>'
  btn.onpointerdown = (e) => {
    if (!world || state().complete) return
    e.preventDefault()
    btn.setPointerCapture(e.pointerId)
    touches.set(e.pointerId, dir)
    tilt()
  }
  btn.onpointerup =
    btn.onpointercancel =
    btn.onlostpointercapture =
      (e) => {
        if (touches.delete(e.pointerId)) tilt()
      }
  btn.oncontextmenu = (e) => e.preventDefault()
  el('pad').append(btn)
  return btn
})
function tilt() {
  if (current !== 'tilt' || !world || state().complete) return
  const s = state()
  const directions = new Set([...pressed].map((key) => keyMap[key]).concat([...touches.values()]))
  s.params.fill(0)
  Object.keys(offsets).forEach((dir, i) => {
    const active = directions.has(dir)
    dpad[i].classList.toggle('on', active)
    if (active) offsets[dir].forEach((v, j) => (s.params[j] += v))
  })
  if (directions.size) {
    beginAttempt()
    s.started = true
  }
}
function release() {
  pressed.clear()
  touches.clear()
  drag = null
  tilt()
  dpad.forEach((btn) => btn.classList.remove('on'))
}
function progress() {
  routes.forEach((node, i) => {
    node.classList.toggle('cleared', !!best[ids[i]])
    if (ids[i] === current) node.setAttribute('aria-current', 'page')
    else node.removeAttribute('aria-current')
  })
  write('count', ids.filter((id) => best[id]).length + ' / 4')
  write('best', best[current] ? unit(best[current]) : '—')
}
function instruction() {
  const index = ids.indexOf(current)
  const mission = missions[current]
  document.documentElement.lang = en ? 'en' : 'zh-Hans'
  labels.forEach(([node, english]) => (node.textContent = en ? english : node.dataset.zh))
  document.title =
    routes[index].querySelector('strong').textContent +
    ' · ' +
    tr('物理实验室', 'Physics Lab') +
    ' · Saint Ridge'
  el('lang').lastElementChild.textContent = en ? '中' : 'EN'
  el('lang').setAttribute('aria-label', en ? '切换到中文' : 'Switch to English')
  write('number', (current === 'sync' ? 'REPLAY' : 'MISSION') + ' / 0' + (index + 1))
  write('name', routes[index].querySelector('strong').textContent)
  write('task', tr(...mission.task))
  write('tip', tr(...mission.tip))
  write('info', tr(...mission.info))
  write('mode', current === 'sync' ? tr('记录回放', 'REPLAY') : tr('实时仿真', 'LIVE'))
  write(
    'status',
    el('retry').hidden
      ? tr('正在加载物理引擎…', 'Loading physics…')
      : tr('加载失败，请检查网络后重试。', 'Check your connection and retry.'),
  )
  write(
    'metricLabel',
    timeMode() ? tr('用时', 'Time') : current === 'shot' ? tr('出手', 'Shots') : tr('校验', 'Checks'),
  )
  el('pad').hidden = current !== 'tilt'
  dpad.forEach((b, i) => b.setAttribute('aria-label', tr('上左下右'[i], Object.keys(offsets)[i])))
  el('action').hidden = timeMode()
  el('action').dataset.control = current === 'sync' ? 'check_alignment' : 'shoot'
  write('action', current === 'sync' ? tr('校验对齐', 'Check alignment') : tr('投篮', 'Shoot'))
  const sliders = el('sliders')
  sliders.replaceChildren()
  for (const [i, [name, min, max, step]] of (mission.sliders || []).entries()) {
    const label = document.createElement('label')
    label.innerHTML =
      '<span class="line"><span>' +
      tr(...name) +
      '</span><output></output></span><input type="range" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '" aria-label="' +
      tr(...name) +
      '">'
    const input = label.querySelector('input')
    input.oninput = () => {
      const s = state()
      if (!s || s.complete) return
      beginAttempt()
      s.params[i] = Number(input.value)
      if (current === 'arm') s.started = true
      if (current === 'sync') {
        s.feedback = ''
        flashUntil = 0
      }
      dirty = true
      refreshInputs()
    }
    sliders.append(label)
  }
  progress()
  if (world) {
    refreshInputs()
    if (finished) showVictory()
  }
  dirty = true
}
function refreshInputs() {
  const s = state()
  el('sliders')
    .querySelectorAll('input')
    .forEach((input, i) => {
      const v = s.params[i]
      const [, , , step, suffix] = missions[current].sliders[i]
      input.value = v
      input.style.setProperty('--fill', ((v - input.min) / (input.max - input.min)) * 100 + '%')
      input.previousElementSibling.lastElementChild.textContent = (step < 1 ? v.toFixed(2) : v) + suffix
    })
}
function updateHUD(t) {
  const s = state()
  const score =
    current === 'tilt'
      ? tr('距目标 ', 'To goal ') + s.distance.toFixed(2) + ' m'
      : { arm: tr('点亮', 'Lights'), shot: tr('命中', 'Goals'), sync: tr('对齐', 'Aligned') }[current] +
        '  ' +
        s.hits +
        ' / 3'
  write('score', score)
  write('metric', unit(timeMode() ? s.time : s.attempts))
  if (s.cue !== cue) {
    cue = s.cue
    flashUntil = t + 0.95
  }
  const good = flashUntil > t && !s.complete
  let hint
  if (good)
    hint =
      current === 'sync'
        ? tr('对齐成功，下一组！', 'Matched! Next pair.')
        : current === 'shot'
          ? tr('命中！退后一步。', 'Swish! Step back.')
          : tr('点亮成功！', 'Light on!')
  else if (current === 'sync') {
    hint =
      s.feedback === 'left'
        ? tr('橙线偏晚，再往左移', 'Too late. Move left.')
        : s.feedback === 'right'
          ? tr('橙线偏早，再往右移', 'Too early. Move right.')
          : tr('调整橙线，与青线重合', 'Align orange with teal')
  } else if (current === 'shot') {
    hint = s.moving
      ? tr('球在空中…', 'In flight…')
      : {
          low: tr('高度不够，试试提高角度或初速度', 'Too low. Add height or speed.'),
          short: tr('差一点，再用点力', 'Short. Add a little speed.'),
          long: tr('投远了，稍微减速', 'Long. Ease off the speed.'),
        }[s.miss] || tr('第 ', 'Spot ') + (s.hits + 1) + tr(' 个投篮点', ' of 3')
  } else if (s.hold > 0) hint = tr('保持稳定  ', 'Hold still  ') + Math.round((s.hold / 0.45) * 100) + '%'
  else if (current === 'arm')
    hint = s.started
      ? tr('探针距目标  ', 'Distance  ') + s.distance.toFixed(2) + ' m'
      : tr('点按发光圆环，移动探针', 'Tap the glowing ring to move')
  else hint = tr('拖动台面或按住方向键', 'Drag the board or hold arrow keys')
  if (current === 'shot' && el('controls').disabled !== !!(s.moving || s.timer > 0))
    el('controls').disabled = !!(s.moving || s.timer > 0)
  write('feedback', s.complete ? '' : hint)
  el('feedback').classList.toggle('good', good || s.hold > 0)
}
let improved = false
function showVictory() {
  const s = state()
  const score = timeMode() ? s.time : s.attempts
  if (!finished) {
    improved = !best[current] || score < best[current]
    if (improved) {
      best[current] = score
      try {
        localStorage.setItem('ridge-lab-1-' + current, score)
      } catch {}
    }
    finished = true
    window.trackRidge?.('challenge_complete', {
      challenge_id: current,
      ...(timeMode() ? { time_seconds: Number(score.toFixed(2)) } : { attempts: score }),
      personal_best: improved ? 1 : 0,
    })
  }
  progress()
  release()
  write(
    'result',
    ids.every((id) => best[id]) && current === 'sync'
      ? tr('全部通关！', 'All challenges cleared!')
      : tr('挑战成功', 'Challenge cleared'),
  )
  write('record', unit(score) + (improved ? tr(' · 个人最佳', ' · Personal best') : ''))
  const next = (ids.indexOf(current) + 1) % ids.length
  el('next').href = '#' + ids[next]
  el('next').firstElementChild.textContent =
    tr('接着玩 · ', 'Next · ') + routes[next].querySelector('strong').textContent
  el('controls').disabled = true
  el('victory').hidden = false
}
function action() {
  if (!world || state().complete || el('controls').disabled) return
  beginAttempt()
  if (current === 'shot') {
    world.launch()
    el('controls').disabled = true
  }
  if (current === 'sync') {
    world.check()
    refreshInputs()
  }
  flashUntil = 0
  dirty = true
}
async function start() {
  const token = ++epoch
  release()
  world?.dispose()
  world = null
  current = ids.find((id) => location.hash === '#' + id) || 'arm'
  lag = previous = cue = flashUntil = 0
  attempted = false
  finished = false
  el('victory').hidden = true
  el('loading').hidden = false
  el('controls').disabled = true
  el('retry').hidden = true
  document.querySelector('.spinner').hidden = false
  const sync = current === 'sync'
  el('world').hidden = sync
  el('chart').hidden = !sync
  el('world').dataset.id = current
  instruction()
  try {
    if (sync) world = createReplay()
    else {
      engine ??= Promise.all([import('./vendor/mujoco.js').then((m) => m.default()), import('./scene.js')])
      const [mj, scene] = await engine
      if (token !== epoch) return
      if (!stage) {
        stage = scene.createStage(el('world'))
        if (!stage) {
          const fallback = await import('./diagram.js')
          if (token !== epoch) return
          stage = fallback.createDiagram(el('world'))
        }
      }
      stage.select(current)
      world = createWorld(mj, current)
      stage.draw(state(), 0)
    }
    refreshInputs()
    el('loading').hidden = true
    updateHUD(performance.now() / 1000)
    el('controls').disabled = false
    dirty = true
  } catch (error) {
    if (token !== epoch) return
    console.error(error)
    window.trackRidge?.('challenge_error', { challenge_id: current })
    world?.dispose()
    world = null
    document.querySelector('.spinner').hidden = true
    write('status', tr('加载失败，请检查网络后重试。', 'Check your connection and retry.'))
    el('retry').hidden = false
  }
}
function frame(now) {
  requestAnimationFrame(frame)
  const t = now / 1000
  if (!world || document.hidden || finished) return
  const s = state()
  const delta = previous ? Math.min(t - previous, 0.1) : 0
  previous = t
  if (flashUntil && t >= flashUntil) {
    flashUntil = 0
    dirty = true
  }
  const active = current === 'sync' || (s.started && (current !== 'shot' || s.moving || s.timer > 0))
  if (active && current !== 'sync') {
    lag += delta
    while (lag >= DT) {
      world.step()
      lag -= DT
    }
  }
  if (!dirty && !active && (reduced.matches || current === 'shot' || t - lastPaint < 1 / 30)) return
  if (current === 'sync') plot(el('chart'), s, reduced.matches ? 0 : t, en)
  else if (dirty || active || (!reduced.matches && current !== 'shot')) stage.draw(s, reduced.matches ? 0 : t)
  updateHUD(t)
  if (s.complete) showVictory()
  dirty = false
  lastPaint = t
}
function point(e) {
  if (!drag || e.pointerId !== drag.id || !world || state().complete) return
  beginAttempt()
  const s = state()
  const bounds = el('world').getBoundingClientRect()
  if (current === 'arm') {
    const v = stage.point((e.clientX - bounds.left) / bounds.width, (e.clientY - bounds.top) / bounds.height)
    const a = inverse(v.x, v.y)
    s.params.splice(0, 2, ...a)
    refreshInputs()
  } else {
    const scale = Math.min(90, bounds.width * 0.17)
    s.params[0] = clamp((e.clientX - drag.x) / scale, -1, 1)
    s.params[1] = clamp((drag.y - e.clientY) / scale, -1, 1)
  }
  s.started = true
}
el('world').onpointerdown = (e) => {
  if (!world || !timeMode() || state().complete || drag || e.button !== 0) return
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
  el('world').setPointerCapture(e.pointerId)
  point(e)
}
el('world').onpointermove = point
el('world').onlostpointercapture = () => {
  drag = null
  tilt()
}
window.addEventListener('keydown', (e) => {
  if (!world || state().complete || e.metaKey || e.ctrlKey || e.altKey) return
  if (current === 'tilt' && keyMap[e.code]) {
    e.preventDefault()
    pressed.add(e.code)
    tilt()
  } else if (current === 'shot' && e.code === 'Space' && !e.target.closest('button:not(#action)')) {
    e.preventDefault()
    if (!e.repeat) action()
  } else if (
    current === 'sync' &&
    ['ArrowLeft', 'ArrowRight'].includes(e.code) &&
    e.target.tagName !== 'INPUT'
  ) {
    e.preventDefault()
    const input = document.querySelector('input')
    if (e.code === 'ArrowRight') input.stepUp()
    else input.stepDown()
    input.dispatchEvent(new Event('input'))
  }
})
window.addEventListener('keyup', (e) => {
  if (pressed.delete(e.code)) tilt()
})
window.addEventListener('blur', release)
document.addEventListener('visibilitychange', () => {
  previous = 0
  release()
})
new ResizeObserver(() => (dirty = true)).observe(el('viewport'))
window.addEventListener('hashchange', start)
el('restart').onclick = start
el('action').onclick = action
el('lang').onclick = () => {
  en = !en
  try {
    localStorage.setItem('ridge-language', en ? 'en' : 'zh')
  } catch {}
  instruction()
}
el('retry').onclick = () => location.reload()
start()
requestAnimationFrame(frame)
