import { validDate } from '../world/ephemeris'
import type { Sky } from '../world/sky'
import { button, el, icon, timeStr, type Icon } from './shared'

const y = (h: number) => (48.5 - 42 * h).toFixed(2)
const x = (m: number) => ((m / 1439) * 300).toFixed(2)

export function dayWheel(sky: Sky) {
  const { minutes, day } = sky
  const { rise, noon, set } = day.daylight
  const path = day.track.map((h, i) => (i === 0 ? 'M' : 'L') + x(i * 15) + ' ' + y(h)).join('')
  const dayButton = (m: number, name: string, i: Icon) =>
    button(
      'day:' + m,
      icon(i) + name + '<small>' + timeStr(m) + '</small>',
      '',
      '',
      'aria-pressed="' + (!sky.live && !sky.rate && Math.floor(minutes) === m) + '"'
    )
  return `
  <div class="date-line">
    <input type="date" aria-label="Campus date" id="scene-date" min="1965-01-01" max="2100-12-31" value="${sky.date}" required>
    ${button('live', icon('Clock3') + 'Irvine time', '', 'toggle', 'aria-pressed="' + sky.live + '"')}
  </div>
  <div class="dial-head">
    <div><b id="time-value">${timeStr(minutes)}</b> <small id="time-zone"></small></div>
    <div class="solar-label" id="solar-label"></div>
  </div>
  <div class="sun-track">
    <svg aria-hidden="true" viewBox="0 0 300 60" preserveAspectRatio="none" fill="none">
      <defs>
        <linearGradient id="sky-strip">
          <stop stop-color="#122640"/>
          <stop offset="${rise / 1440 - 0.054}" stop-color="#455481"/>
          <stop offset="${rise / 1440}" stop-color="#d59069"/>
          <stop offset="${rise / 1440 + 0.07}" stop-color="#76acc9"/>
          <stop offset="${noon / 1440}" stop-color="#377db0"/>
          <stop offset="${set / 1440 - 0.09}" stop-color="#77aac4"/>
          <stop offset="${set / 1440}" stop-color="#ce7b54"/>
          <stop offset="${set / 1440 + 0.053}" stop-color="#4c4c75"/>
          <stop offset="1" stop-color="#122640"/>
        </linearGradient>
      </defs>
      <rect width="300" height="60" fill="url(#sky-strip)" />
      <path d="M0 48.5h300" stroke="#fff" opacity=".37"/>
      <path d="M75 0v60M150 0v60M225 0v60" stroke="#fff" opacity=".29" stroke-dasharray="2 3"/>
      <path d="${path}" stroke="#fff9dc" stroke-width="1.4" />
      <path id="solar-guide" stroke="white" stroke-width="1.2" opacity=".93"/>
      <circle id="solar-point" r="4.15" fill="#ffe392" stroke="#fffae2" stroke-width="1.6" />
    </svg>
    <input id="minutes" aria-label="Time of day" type="range" min="0" max="1439" value="${Math.floor(minutes)}">
  </div>
  <div class="options times">
    ${dayButton(rise, 'Sunrise', 'Sunrise')}${dayButton(noon, 'Noon', 'Sun')}${dayButton(set, 'Sunset', 'Sunset')}${dayButton(set + 95, 'Night', 'Moon')}
  </div>`
}

function updateDial(sky: Sky) {
  const orbit = sky.orbit
  orbit.update(sky.utc)
  const { sun } = orbit
  const degrees = 180 / Math.PI
  const altitude = Math.asin(sun.y) * degrees
  const azimuth = Math.round(degrees * Math.atan2(sun.x, -sun.z) + 360) % 360
  const day = sun.y > -0.009
  const value = timeStr(sky.minutes)
  el('time-value').textContent = value
  const shift = (sky.utc - Date.parse(sky.date + 'T00:00:00Z')) / 3600000 - sky.minutes / 60
  el('time-zone').textContent = shift > 7.5 ? 'PST' : 'PDT'
  el('minutes').setAttribute('aria-valuetext', value)
  const label = day
    ? 'Sun altitude ' + altitude.toFixed(1) + '° · Az ' + azimuth + '°'
    : 'Illumination ' +
      Math.round(100 * orbit.illumination) +
      '% · Alt ' +
      Math.round(degrees * Math.asin(orbit.moon.y)) +
      '°'
  el('solar-label').textContent = label
  const u = x(sky.minutes)
  el('solar-guide').setAttribute('d', 'M' + u + ' 0v60')
  const marker = el('solar-point')
  marker.setAttribute('cx', u)
  marker.setAttribute('cy', y(day ? sun.y : 0))
  marker.setAttribute('fill', day ? '#ffdf83' : '#d6eaff')
}

export function wireDayWheel(sky: Sky, refresh: () => void, redraw: () => void) {
  const range = el<HTMLInputElement>('minutes')
  const date = el<HTMLInputElement>('scene-date')
  date.onchange = () => {
    if (!date.validity.valid || !validDate(date.value)) return
    sky.date = date.value
    sky.live = false
    sky.rate = 0
    refresh()
    redraw()
  }
  date.onblur = () => {
    if (!date.validity.valid) date.value = sky.date
  }
  range.oninput = () => {
    sky.live = false
    sky.rate = 0
    sky.minutes = Number(range.value)
    updateDial(sky)
    document
      .querySelectorAll('[data-action^="day:"],[data-action="live"],[data-action^="rate:"]')
      .forEach((e) => {
        const a = e.getAttribute('data-action')
        e.setAttribute('aria-pressed', String(a === 'rate:0' || a === 'day:' + sky.minutes))
      })
    redraw()
  }
  range.onchange = () => (range.value = String(Math.floor(sky.minutes)))
  updateDial(sky)
}
