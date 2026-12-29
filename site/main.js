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
const titles = Array.from(document.querySelectorAll('[data-en]'))
titles.forEach((t) => (t.dataset.zh = t.textContent))
const strings = {
  games: ['独立游戏作品', 'Indie games'],
  menu: ['菜单', 'Menu'],
  back: ['上一个游戏', 'Previous game'],
  nextGame: ['下一个游戏', 'Next game'],
  rail: ['选择游戏', 'Choose a game'],
  filter: ['按游戏筛选', 'Filter by game'],
  closePlayer: ['关闭视频', 'Close player'],
}
let locale = 0,
  current = 0,
  expanded = false,
  loadSeq = 0
const T = (pair) => pair[locale]
try {
  locale = localStorage.getItem('ridge-language') === 'en' ? 1 : 0
} catch {}
const data = games.map((g) => g.clips.map((c) => ({ game: g, id: c[0], length: c[1], label: c.slice(2) })))
const library = [...data.map((list) => list[0]), ...data.flatMap((list) => list.slice(1))]
function setArt(game) {
  const stage = el('stage')
  stage.style.setProperty('--mob', game.mobile)
  stage.style.setProperty('--pos', game.position)
  const existing = stage.lastElementChild
  const path = 'art/' + game.id + '.webp'
  const seq = ++loadSeq
  if (existing.getAttribute('src') === path) return
  const next = new Image()
  next.alt = ''
  next.onload = () => {
    if (seq !== loadSeq) return
    next.classList.add('show')
    stage.append(next)
    setTimeout(
      () => {
        if (next.isConnected) while (next.previousElementSibling) next.previousElementSibling.remove()
      },
      reduced.matches ? 0 : 590,
    )
  }
  next.onerror = () => {
    if (!next.src.endsWith('-sm.webp')) next.src = 'art/' + game.id + '-sm.webp'
  }
  next.src = path
}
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
function choose(i, { update = true, animate = true } = {}) {
  const changed = i !== current
  current = (i + games.length) % games.length
  const game = games[current]
  el('games').dataset.game = game.id
  setArt(game)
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
    T(game.theme)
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
    button.innerHTML =
      '<span class="mask"><img src="art/' +
      g.id +
      '-sm.webp" alt=""></span><strong>' +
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
      : library.slice(0, games.length)
  el('gallery').replaceChildren()
  filtered.forEach((c) => {
    const item = document.createElement('button')
    item.className = 'film'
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
  el('expand').hidden = !!id
  el('expand').setAttribute('aria-expanded', expanded)
  el('expand').firstElementChild.textContent = expanded
    ? T(['收起', 'Show fewer'])
    : T(['查看全部 ' + library.length + ' 段', 'View all ' + library.length + ' films'])
}
function showFilm(id) {
  const clip = library.find((c) => c.id === id)
  if (!clip) return
  el('filmName').textContent = T(clip.game.title)
  el('clipName').textContent = T(clip.label)
  el('filmTry').href = url(clip.game)
  el('queue').replaceChildren()
  const related = library.filter((c) => c.game.id === clip.game.id)
  for (const other of related) {
    const b = document.createElement('button')
    b.innerHTML = T(other.label) + ' <span>' + duration(other.length) + '</span>'
    b.setAttribute('aria-pressed', other.id === id)
    b.onclick = () => showFilm(other.id)
    el('queue').append(b)
  }
  el('error').hidden = true
  video.poster = 'posters/' + id + '.jpg'
  video.src = 'films/' + id + '.mp4'
  video.setAttribute('aria-label', T(clip.game.title) + ' · ' + T(clip.label))
  if (!player.open) player.showModal()
  el('queue')
    .querySelector('[aria-pressed=true]')
    .scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  video.play().catch(() => {})
}
function language() {
  langAttr.lang = locale ? 'en' : 'zh-Hans'
  document.title = T(['Saint Ridge · 独立游戏与交互实验', 'Saint Ridge · Indie Games & Experiments'])
  for (const e of titles) e.textContent = locale ? e.dataset.en : e.dataset.zh
  for (const [key, pair] of Object.entries(strings)) el(key).setAttribute('aria-label', T(pair))
  document.querySelector('.to-top').setAttribute('aria-label', T(['回到顶部', 'Back to top']))
  el('lang').lastElementChild.textContent = locale ? '中' : 'EN'
  el('lang').setAttribute('aria-label', locale ? '切换到中文' : 'Switch to English')
  const old = el('filter').value
  el('filter').replaceChildren(new Option(T(['全部游戏', 'All games']), ''))
  games.forEach((g) => el('filter').append(new Option(T(g.title), g.id)))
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
function scrollState() {
  const midway = Math.min(innerHeight * 0.36, 260)
  const active =
    el('about').getBoundingClientRect().top < midway ||
    scrollY + innerHeight >= document.documentElement.scrollHeight - 3
      ? 'about'
      : el('films').getBoundingClientRect().top < midway
        ? 'films'
        : 'games'
  for (const a of el('nav').children) {
    if (a.dataset.block === active) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  }
  el('top').classList.toggle('scrolled', scrollY > 26)
}
function route() {
  const i = games.findIndex((g) => g.slug === location.hash.slice(1))
  if (i >= 0) {
    choose(i, { animate: false, update: false })
    window.scrollTo(0, 0)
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
el('watch').onclick = () => showFilm(games[current].id)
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
  if (!video.getAttribute('src')) return
  el('error').hidden = false
  el('error').textContent = T([
    '这段视频暂时无法载入。请检查网络或本地文件。',
    'Unable to load this clip. Check your connection or local files.',
  ])
}
player.addEventListener('close', () => {
  video.pause()
  video.removeAttribute('src')
  video.removeAttribute('poster')
  video.load()
})
el('back').onclick = () => choose(current - 1)
el('nextGame').onclick = () => choose(current + 1)
el('filter').onchange = () => {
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
    el('games').getBoundingClientRect().bottom < innerHeight * 0.48 ||
    e.target.closest('select,input,textarea,video')
  )
    return
  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    choose(current + (e.key === 'ArrowLeft' ? -1 : 1))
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
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.7 * Math.abs(dy)) choose(current + (dx > 0 ? -1 : 1))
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
