// In the same units as the MJCF below. One fixed physics tick is 4 ms.
export const DT = 0.004
export const RAD = Math.PI / 180
export const L = [0.72, 0.62],
  pivot = -0.51
export const goals = [
  [-64, 43],
  [-31, 83],
  [22, 51],
].map(([a, b]) => [
  L[0] * Math.sin(a * RAD) + L[1] * Math.sin((a + b) * RAD),
  pivot + L[0] * Math.cos(a * RAD) + L[1] * Math.cos((a + b) * RAD),
])
export const launchSites = [-0.82, -1.28, -1.72]
export const rim = [1.33, 1.16],
  halfHoop = 0.244,
  ballRadius = 0.098
export const goal = [1.22, 0.47]
export const maze = [
  [0, -0.94, 3.26, 0.085],
  [0, 0.94, 3.26, 0.085],
  [-1.59, 0, 0.08, 1.8],
  [1.59, 0, 0.08, 1.8],
  [-0.54, -0.34, 0.098, 1.15],
  [0.54, 0.34, 0.098, 1.15],
]
const common = (body, extra = '') => `<mujoco>
  <compiler angle="radian"/>
  <option timestep="${DT}" integrator="implicitfast" iterations="20"/>
  <default><geom friction=".85 .002 .0001" solref=".012 1" /></default>
  <worldbody>${body}</worldbody>${extra}
</mujoco>`

const models = {
  arm: common(
    `
    <body pos="0 ${pivot} .26">
      <joint name="shoulder" axis="0 0 -1" range="-1.57 1.57" damping=".5" armature=".04"/>
      <geom type="capsule" size=".08" fromto="0 0 0 0 ${L[0]} 0" mass=".96"/>
      <body pos="0 ${L[0]} .09">
        <joint name="elbow" axis="0 0 -1" range="0 2.79" damping=".2" armature=".012"/>
        <geom type="capsule" size=".065" fromto="0 0 0 0 ${L[1]} 0" mass=".48"/>
        <site name="tip" pos="0 ${L[1]} -.305" size=".03"/>
      </body>
    </body>`,
    `<actuator>
      <position joint="shoulder" kp="68" kv="12" forcerange="-14 14"/>
      <position joint="elbow" kp="34" kv="3.5" forcerange="-7 7"/>
    </actuator>`,
  ),
  tilt: common(`
    <geom type="box" size="1.66 1 .05" pos="0 0 -.05"/>
    ${maze.map(([x, y, w, h]) => `<geom type="box" size="${w / 2} ${h / 2} .085" pos="${x} ${y} .085"/>`).join('')}
    <body pos="-1.21 -.49 .092">
      <freejoint/>
      <geom type="sphere" size=".09" mass=".18" />
    </body>`),
  shot: common(`
    <geom type="plane" size="3 2 .05" solref=".012 .24"/>
    <geom type="box" size=".025 .43 .34" pos="1.665 0 1.40" solref=".009 .3"/>
    ${[-1, 1].map((k) => `<geom type="sphere" size=".016" pos="${rim[0] + k * halfHoop} 0 ${rim[1]}" solref=".009 .4"/>`).join('')}
    <body>
      <joint type="slide" axis="1 0 0"/>
      <joint type="slide" axis="0 0 1"/>
      <joint axis="0 1 0"/>
      <geom type="sphere" size="${ballRadius}" mass=".42" solref=".009 .27" friction=".55 .001 .0001"/>
    </body>`),
}
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
export function inverse(x, y) {
  const [l, r] = L
  const b = Math.acos(clamp((x * x + (y - pivot) ** 2 - l * l - r * r) / (2 * l * r), -1, 1))
  const a = Math.atan2(x, y - pivot) - Math.atan2(r * Math.sin(b), l + r * Math.cos(b))
  return [clamp(Math.round(a / RAD), -90, 90), clamp(Math.round(b / RAD), 0, 159)]
}
export function createWorld(mj, id) {
  const model = mj.MjModel.from_xml_string(models[id])
  const data = new mj.MjData(model)
  const opt = model.opt
  const params = id === 'arm' ? [-28, 113] : id === 'shot' ? [52, 5.2] : [0, 0]
  const state = {
    id,
    params,
    time: 0,
    hold: 0,
    hits: 0,
    attempts: 0,
    started: false,
    complete: false,
    moving: false,
    miss: '',
    timer: 0,
    tilt: [0, 0],
    trail: [],
    cue: 0,
    frames: 0,
  }
  const resetBall = () => {
    mj.mj_resetData(model, data)
    data.qpos[0] = launchSites[Math.min(state.hits, 2)]
    data.qpos[1] = 0.355
    mj.mj_forward(model, data)
    state.moving = false
    state.trail = []
  }
  if (id === 'arm') {
    data.qpos.set(params.map((a) => a * RAD))
    data.ctrl.set(data.qpos)
  }
  if (id === 'shot') resetBall()
  mj.mj_forward(model, data)
  function snapshot() {
    const q = data.qpos
    if (id === 'arm') {
      state.angles = [q[0], q[1]]
      state.tip = [data.site_xpos[0], data.site_xpos[1]]
      const target = goals[Math.min(state.hits, 2)]
      state.distance = Math.hypot(target[0] - state.tip[0], target[1] - state.tip[1])
    } else if (id === 'tilt') {
      state.ball = Array.from(q)
      state.distance = Math.hypot(goal[0] - q[0], goal[1] - q[1])
    } else {
      state.ball = [q[0], q[1], q[2]]
    }
  }
  snapshot()
  function launch() {
    if (state.complete || state.moving || state.timer > 0) return
    state.started = true
    state.moving = true
    state.attempts++
    state.miss = ''
    state.trail = []
    const a = params[0] * RAD
    data.qvel.set([Math.cos(a) * params[1], Math.sin(a) * params[1], -4])
    state.crossing = null
  }
  function resolveShot() {
    const [x, z] = data.qpos
    const previous = state.ball
    if (previous[1] >= rim[1] && z < rim[1]) {
      state.crossing = x - rim[0]
      if (Math.abs(state.crossing) < halfHoop - ballRadius - 0.01) {
        state.hits++
        state.cue++
        state.timer = 0.55
        state.moving = false
        state.complete = state.hits === launchSites.length
        return
      }
    }
    if (z < 0.12 || x > 2.1 || x < -2.1 || data.time > 2.7) {
      state.miss = state.crossing === null ? 'low' : state.crossing > 0 ? 'long' : 'short'
      state.timer = 0.36
      state.moving = false
    }
  }
  function step() {
    if (!state.started || state.complete) return
    state.time += DT
    if (id === 'shot') {
      if (state.timer > 0) {
        state.timer = Math.max(0, state.timer - DT)
        if (!state.timer) {
          resetBall()
          snapshot()
          return
        }
      } else if (!state.moving) return
    }
    if (id === 'arm') data.ctrl.set(params.map((a) => a * RAD))
    if (id === 'tilt') {
      const norm = Math.max(Math.hypot(...params), 1)
      for (let i = 0; i < 2; i++) state.tilt[i] += (params[i] / norm - state.tilt[i]) * 0.053
      const [gx, gy] = state.tilt.map((v) => v * 4.7)
      // Work in board coordinates. A tilt changes the direction, not magnitude, of gravity.
      opt.gravity.set([gx, gy, -Math.sqrt(9.81 ** 2 - gx ** 2 - gy ** 2)])
      const drag = Math.hypot(...params) > 0.02 ? 0.28 : 1.3
      for (let i = 0; i < 2; i++) data.qfrc_applied[i] = -drag * data.qvel[i]
    }
    mj.mj_step(model, data)
    if (id === 'shot' && state.moving) resolveShot()
    snapshot()
    if (id === 'arm' || id === 'tilt') {
      const range = id === 'arm' ? 0.105 : 0.165
      state.hold = state.distance < range ? state.hold + DT : 0
      if (state.hold >= 0.45) {
        state.hits++
        state.cue++
        state.complete = id === 'tilt' || state.hits === goals.length
        state.hold = 0
        snapshot()
      }
    }
    if (id === 'shot' && state.moving && ++state.frames % 6 === 0) {
      state.trail.push(state.ball)
      if (state.trail.length > 29) state.trail.shift()
    }
  }
  return {
    state,
    launch,
    step,
    dispose() {
      opt.delete()
      data.delete()
      model.delete()
    },
  }
}
