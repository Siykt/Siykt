'use strict'
const el = (id) => document.getElementById(id)
const langAttr = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const rail = el('rail'),
  player = el('player'),
  video = el('movie')
const url = (game) => 'https://' + game.slug + '.saint-ridge.com/'
const symbol = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'
const number = (n) => String(n).padStart(2, '0')
const duration = (n) => Math.floor(n / 60) + ':' + number(n % 60)
const titles = Array.from(document.querySelectorAll('[data-zh]'))
titles.forEach((t) => (t.dataset.en = t.textContent))
const strings = {
  scenes: ['切换背景作品', 'Choose a background'],
  menu: ['菜单', 'Menu'],
  back: ['上一个游戏', 'Previous game'],
  nextGame: ['下一个游戏', 'Next game'],
  rail: ['选择游戏', 'Choose a game'],
  filter: ['按游戏筛选', 'Filter by game'],
  closePlayer: ['关闭视频', 'Close player'],
}
let locale = 1,
  current = 0,
  expanded = false,
  loadSeq = 0
const T = (pair) => pair[locale]
try {
  if (localStorage.getItem('ridge-language') === 'zh') locale = 0
} catch {}
const data = games.map((game) =>
  game.clips.map(([id, length, zh, en, key = 'films/v1/' + id + '.mp4']) => ({
    game,
    id,
    length,
    label: [zh, en],
    key,
  })),
)
const featured = data.map(([first]) => first)
const library = [...featured, ...data.flatMap((list) => list.slice(1))]
el('total').textContent = number(games.length)
// The cover cycles independently of the selected game. Load only the next illustration.
const scenes = ['dust', 'hush', 'drift', 'minute', 'harbor', 'deity', 'blade', 'rift', 'mimic'].map((id) =>
  games.find((game) => game.id === id),
)
let sceneIndex = 0,
  sceneTimer,
  sceneVisible = true,
  paused = reduced.matches || !!navigator.connection?.saveData
const art = el('stage')
const sceneButtons = scenes.map((game, i) => {
  const button = document.createElement('button')
  button.type = 'button'
  button.dataset.control = 'scene_select'
  button.dataset.gameId = game.slug
  button.onclick = () => setScene(i)
  el('scenes').append(button)
  return button
})
function sceneLabels() {
  const game = scenes[sceneIndex]
  el('sceneName').textContent = T(game.title)
  el('sceneLink').href = url(game)
  el('sceneLink').dataset.gameId = game.slug
  el('cycle').dataset.control = paused ? 'slideshow_play' : 'slideshow_pause'
  sceneButtons.forEach((b, i) => {
    b.setAttribute('aria-label', T(scenes[i].title))
    b.setAttribute('aria-pressed', i === sceneIndex)
    b.title = T(scenes[i].title)
  })
  el('cycle').innerHTML = symbol(paused ? 'play' : 'pause')
  el('cycle').setAttribute(
    'aria-label',
    paused ? T(['播放背景轮播', 'Play slideshow']) : T(['暂停背景轮播', 'Pause slideshow']),
  )
}
function schedule() {
  clearTimeout(sceneTimer)
  if (!paused && sceneVisible && !document.hidden && !player.open)
    sceneTimer = setTimeout(() => setScene((sceneIndex + 1) % scenes.length), 9500)
}
function setScene(i) {
  const game = scenes[i],
    seq = ++loadSeq
  const path = 'art/' + game.id + '.webp'
  clearTimeout(sceneTimer)
  if (art.lastElementChild.getAttribute('src') === path) {
    schedule()
    return
  }
  const img = new Image()
  img.alt = ''
  img.style.setProperty('--pos', game.position)
  img.style.setProperty('--mob', game.mobile)
  img.onload = () => {
    if (seq !== loadSeq) return
    sceneIndex = i
    sceneLabels()
    img.classList.add('show')
    art.append(img)
    setTimeout(
      () => {
        if (img.isConnected) while (img.previousElementSibling) img.previousElementSibling.remove()
      },
      reduced.matches ? 0 : 1250,
    )
    schedule()
  }
  img.onerror = () => {
    if (!img.src.endsWith('-sm.webp')) img.src = 'art/' + game.id + '-sm.webp'
    else if (seq === loadSeq) schedule()
  }
  img.src = path
}
el('cycle').onclick = () => {
  paused = !paused
  if (paused) loadSeq++
  sceneLabels()
  schedule()
}
reduced.addEventListener('change', () => {
  if (reduced.matches) {
    paused = true
    sceneLabels()
    schedule()
  }
})
new IntersectionObserver(([entry]) => {
  sceneVisible = entry.isIntersecting
  schedule()
}).observe(el('about'))
document.addEventListener('visibilitychange', schedule)
el('sceneLink').addEventListener('focus', () => clearTimeout(sceneTimer))
el('sceneLink').addEventListener('blur', schedule)
el('sceneLink').addEventListener('mouseenter', () => clearTimeout(sceneTimer))
el('sceneLink').addEventListener('mouseleave', schedule)
function alignRail(smooth) {
  const item = rail.children[current]
  if (rail.scrollWidth > rail.clientWidth) {
    const left = item.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft
    rail.scrollTo({
      left: left - (rail.clientWidth - item.offsetWidth) / 2,
      behavior: smooth && !reduced.matches ? 'smooth' : 'instant',
    })
  }
}
function choose(i, { update = true, animate = true, input } = {}) {
  const changed = i !== current
  current = (i + games.length) % games.length
  const game = games[current]
  el('games').dataset.game = game.id
  const clip = data[current][0]
  if (input) window.trackRidge?.('game_select', { game_id: game.slug, control_id: input, ui_area: 'games' })
  el('back').dataset.gameId = games.at(current - 1).slug
  el('nextGame').dataset.gameId = games[(current + 1) % games.length].slug
  el('try').dataset.gameId = game.slug
  for (const id of ['preview', 'watch']) {
    el(id).dataset.gameId = game.slug
    el(id).dataset.clipId = clip.id
  }
  el('tip').textContent = T(game.tip)
  el('poster').src = 'posters/' + clip.id + '.jpg'
  el('preview').setAttribute('aria-label', T(['观看', 'Watch ']) + T(game.title) + ' · ' + T(clip.label))
  el('take').textContent = T(clip.label)
  el('duration').textContent = duration(clip.length)
  el('name').textContent = T(game.title)
  el('alias').textContent = game.title[1 - locale].toUpperCase()
  el('hook').textContent = T(game.hook)
  el('try').href = url(game)
  el('try').setAttribute('aria-label', T(['立即试玩', 'Play ']) + T(game.title))
  el('number').textContent = number(current + 1)
  document.querySelector('.count').style.setProperty('--progress', ((current + 1) / games.length) * 100 + '%')
  el('meta').innerHTML =
    '<svg class="gameIcon" aria-hidden="true"><use href="#diamond"/></svg>' +
    T(game.genre) +
    '<i></i>' +
    T(game.theme) +
    '<span class="version">v' +
    game.version +
    '</span>'
  Array.from(rail.children).forEach((e, n) => e.setAttribute('aria-pressed', n === current))
  alignRail(animate)
  if (animate && changed && !reduced.matches)
    el('copy').animate(
      [
        { opacity: 0.3, transform: 'translateY(9px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 360, easing: 'ease-out' },
    )
  if (update && el('games').getBoundingClientRect().top > innerHeight * 0.38) el('games').scrollIntoView()
  if (update)
    try {
      history.replaceState(null, '', '#' + game.slug)
    } catch {}
}
function buildRail() {
  rail.replaceChildren()
  games.forEach((g, i) => {
    const button = document.createElement('button')
    button.className = 'tile'
    button.dataset.control = 'game_tile'
    button.dataset.gameId = g.slug
    button.innerHTML =
      '<span class="mask"><img src="art/' +
      g.id +
      '-sm.webp" alt="" draggable="false"></span><strong>' +
      T(g.title) +
      '</strong>'
    button.onclick = () => choose(i)
    rail.append(button)
  })
}
function gallery() {
  const id = el('filter').value
  const filtered = id
    ? library.filter((c) => c.game.id === id)
    : expanded
      ? library
      : featured
  el('gallery').replaceChildren()
  filtered.forEach((c) => {
    const item = document.createElement('button')
    item.className = 'film'
    item.dataset.control = 'film_tile'
    item.dataset.gameId = c.game.slug
    item.dataset.clipId = c.id
    item.innerHTML =
      '<span class="still"><img loading="lazy" src="posters/' +
      c.id +
      '.jpg" alt=""><span class="playIcon">' +
      symbol('play') +
      '</span><span class="runtime">' +
      duration(c.length) +
      '</span></span><b>' +
      T(c.game.title) +
      '</b><span class="sub">' +
      T(c.label) +
      '</span>'
    item.onclick = () => showFilm(c.id)
    el('gallery').append(item)
  })
  el('expand').hidden = !!id || featured.length === library.length
  el('expand').dataset.control = expanded ? 'films_collapse' : 'films_expand'
  el('expand').setAttribute('aria-expanded', expanded)
  el('expand').firstElementChild.textContent = expanded
    ? T(['收起', 'Show fewer'])
    : T(['查看全部 ' + library.length + ' 段', 'View all ' + library.length + ' films'])
}
// Buffering and seeking can fire 'playing' repeatedly. Only count real play transitions.
let playback
function trackFilm(event) {
  if (!playback || !player.open) return
  window.trackRidge?.(event, {
    game_id: playback.clip.game.slug,
    clip_id: playback.clip.id,
    video_current_time: Math.floor(video.currentTime),
    video_duration: playback.clip.length,
  })
}
video.addEventListener('playing', () => {
  if (!playback || playback.playing) return
  trackFilm(playback.started ? 'video_resume' : 'video_start')
  playback.started = playback.playing = true
})
video.addEventListener('pause', () => {
  if (!playback?.playing || video.ended) return
  playback.playing = false
  trackFilm('video_pause')
})
video.addEventListener('ended', () => {
  if (!playback) return
  trackFilm('video_complete')
  playback.started = playback.playing = false
})
function showFilm(id) {
  const clip = library.find((c) => c.id === id)
  if (!clip) return
  el('filmName').textContent = T(clip.game.title)
  el('clipName').textContent = T(clip.label)
  el('filmTry').href = url(clip.game)
  playback = { clip, started: false, playing: false, retried: false }
  for (const control of [el('filmTry'), el('closePlayer')]) {
    control.dataset.gameId = clip.game.slug
    control.dataset.clipId = id
  }
  el('queue').replaceChildren()
  const related = library.filter((c) => c.game.id === clip.game.id)
  for (const other of related) {
    const b = document.createElement('button')
    b.dataset.control = 'film_queue'
    b.dataset.gameId = other.game.slug
    b.dataset.clipId = other.id
    b.innerHTML = T(other.label) + ' <span>' + duration(other.length) + '</span>'
    b.setAttribute('aria-pressed', other.id === id)
    b.onclick = () => showFilm(other.id)
    el('queue').append(b)
  }
  el('error').hidden = true
  video.poster = 'posters/' + id + '.jpg'
  video.src = 'https://cdn.saint-ridge.com/' + clip.key
  video.setAttribute('aria-label', T(clip.game.title) + ' · ' + T(clip.label))
  if (!player.open) player.showModal()
  schedule()
  el('queue')
    .querySelector('[aria-pressed=true]')
    .scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  video.play().catch(() => {})
}
function language() {
  langAttr.lang = locale ? 'en' : 'zh-Hans'
  sceneLabels()
  document.querySelector('.labStill').setAttribute('aria-label', T(['机械臂点灯', 'Robot Arm']))
  for (const e of titles) e.textContent = locale ? e.dataset.en : e.dataset.zh
  for (const [key, pair] of Object.entries(strings)) el(key).setAttribute('aria-label', T(pair))
  document.querySelector('.to-top').setAttribute('aria-label', T(['回到顶部', 'Back to top']))
  el('lang').lastElementChild.textContent = locale ? '中' : 'EN'
  el('lang').setAttribute('aria-label', locale ? '切换到中文' : 'Switch to English')
  const old = el('filter').value
  el('filter').replaceChildren(new Option(T(['全部游戏', 'All games']), ''))
  featured.forEach(({ game }) => el('filter').append(new Option(T(game.title), game.id)))
  el('filter').value = old
  buildRail()
  choose(current, { animate: false, update: false })
  gallery()
}
function menu(open) {
  el('top').classList.toggle('open', open)
  el('menu').setAttribute('aria-expanded', open)
  el('menu').innerHTML = symbol(open ? 'cross' : 'hamburger')
}
const sections = Array.from(document.querySelectorAll('main > section'))
function scrollState() {
  const midway = Math.min(innerHeight * 0.36, 260)
  let active = 'about'
  for (const section of sections) if (section.getBoundingClientRect().top < midway) active = section.id
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) active = 'films'
  for (const a of el('nav').children) {
    if (a.dataset.block === active) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  }
  el('top').classList.toggle('scrolled', scrollY > 26)
}
function route() {
  const key = location.hash.slice(1)
  const i = games.findIndex((g) => g.slug === key || g.aliases?.includes(key))
  if (i >= 0) {
    choose(i, { animate: false, update: false })
    el('games').scrollIntoView({ block: 'start', behavior: 'instant' })
  }
}
el('menu').onclick = () => menu(el('menu').getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', (e) => {
  if (!e.composedPath().includes(el('menu')) && el('top').classList.contains('open')) menu(false)
})
el('lang').onclick = () => {
  locale = 1 - locale
  language()
  try {
    localStorage.setItem('ridge-language', locale ? 'en' : 'zh')
  } catch {}
}
el('preview').onclick = el('watch').onclick = () => showFilm(data[current][0].id)
el('closePlayer').onclick = () => player.close()
player.addEventListener('click', (e) => {
  const b = player.getBoundingClientRect()
  if (
    e.target === player &&
    (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
  )
    player.close()
})
video.onerror = () => {
  if (!player.open || !playback || !video.getAttribute('src')) return
  // Retry a failed initial CDN connection once. Never restart a different or closed clip.
  if (!playback.started && !playback.retried) {
    const pending = playback
    pending.retried = true
    setTimeout(() => {
      if (playback !== pending || !player.open) return
      video.load()
      video.play().catch(() => {})
    }, 800)
    return
  }
  trackFilm('video_error')
  el('error').hidden = false
  el('error').textContent = T([
    '这段视频暂时无法载入。请检查网络连接后重试。',
    'Unable to load this clip. Check your connection and try again.',
  ])
}
player.addEventListener('close', () => {
  playback = null
  schedule()
  video.pause()
  video.removeAttribute('src')
  video.removeAttribute('poster')
  video.load()
})
el('back').onclick = () => choose(current - 1)
el('nextGame').onclick = () => choose(current + 1)
// Touch and trackpads scroll natively. Capture mouse drags only after a small click tolerance.
let railDrag
rail.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button === 0)
    railDrag = { id: e.pointerId, x: e.clientX, left: rail.scrollLeft }
})
rail.addEventListener('pointermove', (e) => {
  if (e.pointerId !== railDrag?.id) return
  const dx = e.clientX - railDrag.x
  if (!rail.hasPointerCapture(e.pointerId)) {
    if (Math.abs(dx) < 5) return
    rail.setPointerCapture(e.pointerId)
    rail.classList.add('dragging')
  }
  rail.scrollLeft = railDrag.left - dx
})
function endRailDrag(e) {
  if (e.pointerId !== railDrag?.id) return
  railDrag = null
  rail.classList.remove('dragging')
}
for (const event of ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture'])
  rail.addEventListener(event, endRailDrag)
el('filter').onchange = () => {
  const selected = games.find((g) => g.id === el('filter').value)
  window.trackRidge?.('film_filter', { game_id: selected?.slug || 'all' })
  expanded = false
  gallery()
}
el('expand').onclick = () => {
  expanded = !expanded
  gallery()
  if (!expanded) el('films').scrollIntoView()
}
window.addEventListener('keydown', (e) => {
  if (player.open || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === 'Escape') {
    menu(false)
    return
  }
  if (
    el('games').getBoundingClientRect().top > innerHeight * 0.54 ||
    el('games').getBoundingClientRect().bottom < innerHeight * 0.38 ||
    e.target.closest('select,input,textarea,video')
  )
    return
  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    choose(current + (e.key === 'ArrowLeft' ? -1 : 1), { input: 'keyboard' })
    if (rail.contains(e.target)) rail.children[current].focus({ preventScroll: true })
  }
})
let start = null
const touch = el('games')
touch.addEventListener(
  'touchstart',
  (e) => {
    start = e.touches.length === 1 && !e.target.closest('#rail,button,a') ? e.touches[0] : null
  },
  { passive: true },
)
touch.addEventListener(
  'touchend',
  (e) => {
    if (!start) return
    const dx = e.changedTouches[0].clientX - start.clientX,
      dy = e.changedTouches[0].clientY - start.clientY
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.7 * Math.abs(dy))
      choose(current + (dx > 0 ? -1 : 1), { input: 'swipe' })
    start = null
  },
  { passive: true },
)
for (let i = 0; i < 42; i++) {
  const a = document.createElement('i')
  a.style.cssText =
    'left:' +
    ((i * 31.12) % 99) +
    '%;top:' +
    ((i * 71.7) % 88) +
    '%;width:' +
    (1 + (i % 3) * 0.7) +
    'px;aspect-ratio:1;animation-delay:-' +
    ((i * 17.67) % 18) +
    's;animation-duration:' +
    (9 + (i % 10)) +
    's'
  el('specks').append(a)
}
window.addEventListener('scroll', scrollState, { passive: true })
window.addEventListener('resize', () => {
  alignRail(false)
  scrollState()
  if (innerWidth > 760) menu(false)
})
window.addEventListener('hashchange', route)
window.addEventListener('pagehide', () => video.pause())
language()
route()
scrollState()
