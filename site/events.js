'use strict'

// The Google tag in GTM consumes gtag commands from dataLayer. Send each event only once.
function trackRidge(event, fields = {}) {
  window.gtag?.('event', event, {
    site_page: document.getElementById('world') ? 'lab' : 'home',
    site_language: document.documentElement.lang === 'en' ? 'en' : 'zh',
    ...fields,
  })
}

// Read the original control in capture phase, before language and gallery changes rebuild it.
function trackControl(e) {
  const control = e.target.closest('button, a[href]')
  if (!control || control.disabled || (e.type === 'auxclick' && (e.button !== 1 || !control.href))) return
  const { dataset, id } = control
  const area = control.closest('header, section, dialog, footer')
  const fields = {
    control_id: dataset.control || id,
    ui_area: area?.id || area?.localName || 'lab',
  }
  let event = control.href ? 'link_click' : 'button_click'
  const mission = document.getElementById('world')?.dataset.id
  if (mission) fields.challenge_id = mission
  if (dataset.gameId) fields.game_id = dataset.gameId
  if (dataset.clipId) fields.clip_id = dataset.clipId
  if (dataset.block) fields.nav_target = dataset.block
  if (control.hash && /^#(arm|tilt|shot|sync)$/.test(control.hash))
    fields.target_challenge = control.hash.slice(1)

  if (id === 'lang') {
    event = 'language_change'
    fields.target_language = document.documentElement.lang === 'en' ? 'zh' : 'en'
  } else if (['sceneLink', 'try', 'filmTry'].includes(id)) {
    event = 'game_play'
  } else if (['back', 'nextGame', 'game_tile'].includes(fields.control_id)) {
    event = 'game_select'
  }
  trackRidge(event, fields)
}

document.addEventListener('click', trackControl, true)
document.addEventListener('auxclick', trackControl, true)
