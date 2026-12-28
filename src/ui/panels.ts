import { dayWheel, wireDayWheel } from './daylight'
import { campusImage, vistas, nearestVista, collections, collectionOf } from '../content/vistas'
import { closestPanorama, panoramas } from '../content/panoramas'
import { busMap } from '../content/transit'
import type { Game } from '../sim/game'
import { categories, type Kind, kindLabel, metres, type Place, tours } from '../content/guide'
import { roomFor, roomTitle } from '../content/rooms'
import { distance } from '../world/campus'
import type { Quality } from '../world/render'
import { type Weather } from '../world/sky'
import { at, button, credit, el, esc, icon, type Icon, key, kindIcon, link, timeStr, tool } from './shared'
import './panels.css'

type Filter = Kind | 'all' | 'seen' | 'indoor'
export class Panels {
  current = ''
  private filter: Filter = 'all'
  private term = ''
  private selected?: Place
  private results: Place[] = []
  private previousFocus?: HTMLElement
  constructor(readonly game: Game) {}
  private get guide() {
    return this.game.guide
  }
  private get profile() {
    return this.game.profile
  }
  private get chart() {
    return this.game.hud.map
  }
  private get sky() {
    return this.game.stage.sky
  }
  get closeBtn() {
    return tool('close', 'X', 'Close', 'close')
  }
  private header(title: string, i: Icon, extra = '') {
    return (
      '<header><div><i class="title-icon">' +
      icon(i) +
      '</i><h2>' +
      esc(title) +
      '</h2></div>' +
      extra +
      this.closeBtn +
      '</header>'
    )
  }
  close() {
    this.chart.close()
    for (const id of ['dialog', 'pop']) {
      const e = el(id)
      e.hidden = true
      e.replaceChildren()
    }
    this.current = ''
    el('hud').inert = false
    this.game.controls.reset()
    this.previousFocus?.focus({ preventScroll: true })
    this.previousFocus = undefined
  }
  open(id: string, title: string, i: Icon, html: string, small = false, cls = '') {
    if (!this.current && document.activeElement instanceof HTMLElement)
      this.previousFocus = document.activeElement
    this.current = id
    el('toast').hidden = true
    el('hud').inert = true
    this.game.controls.reset()
    this.chart.close()
    const div = el(small ? 'pop' : 'dialog'),
      other = el(small ? 'dialog' : 'pop')
    other.hidden = true
    other.replaceChildren()
    div.hidden = false
    div.innerHTML =
      '<section class="panel ' +
      (small ? 'popover ' : '') +
      cls +
      '" role="dialog" aria-modal="true" aria-label="' +
      esc(title) +
      '" tabindex="-1">' +
      this.header(title, i) +
      '<div class="panel-body">' +
      html +
      '</div></section>'
    at('.panel', div).focus({ preventScroll: true })
  }
  private map() {
    const search =
      '<label class="map-search">' +
      icon('Search') +
      '<input id="search" autocomplete="off" type="search" spellcheck="false" value="' +
      esc(this.term) +
      '" placeholder="Name, abbreviation or building number" aria-label="Search places"></label>'
    const controls =
      tool('plus', 'Plus', 'Zoom in') +
      tool('minus', 'Minus', 'Zoom out') +
      tool('locate', 'LocateFixed', 'Center on my position') +
      tool('map-home', 'House', 'Overview')
    this.open(
      'map',
      'Campus map',
      'Map',
      `
      <div class="atlas">
        <canvas id="atlas" aria-label="Pan, zoom or click to select a point"></canvas>
        <div class="map-north glass">↑ N</div>
        <div class="zoomers">${controls}</div>
        ${credit()}
      </div>
      <aside class="directory">
        ${search}
        <div id="map-filters" class="chips"></div>
        <div class="list-meta"><span id="found"></span>${link('https://map.uci.edu/', 'Official map' + icon('ArrowUpRight'))}</div>
        <div id="places"></div>
        <div id="selected" hidden></div>
      </aside>`,
      false,
      'map-panel'
    )
    this.selected = undefined
    this.chart.open(el<HTMLCanvasElement>('atlas'), this.game.overlay(), (p) => this.POI(p))
    const input = el<HTMLInputElement>('search')
    input.addEventListener('input', () => {
      this.term = input.value
      this.select()
      this.list()
    })
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && this.results[0] && !e.isComposing) {
        e.preventDefault()
        input.blur()
        this.POI(this.results[0])
      }
    })
    this.list()
    if (innerWidth > 760 && !matchMedia('(pointer: coarse)').matches) input.focus()
  }
  private POI(p: Place) {
    this.game.remember(p)
    this.select(p)
  }
  private list() {
    const cats: Filter[] = ['all', 'indoor', ...categories, 'seen']
    el('map-filters').innerHTML = cats
      .map((k) =>
        button(
          'filter:' + k,
          k === 'all' ? 'All' : k === 'seen' ? 'Visited' : k === 'indoor' ? 'Interiors' : kindLabel(k),
          '',
          '',
          'aria-pressed="' + (this.filter === k) + '"'
        )
      )
      .join('')
    this.results = this.guide.query(this.term, this.filter, this.profile.seen)
    this.chart.filter(this.term || this.filter !== 'all' ? this.results : undefined)
    el('found').textContent = this.results.length + (this.results.length === 1 ? ' place' : ' places')
    const here = this.game.overlay().player
    el('places').innerHTML =
      this.results.map((p) => this.row(p, here)).join('') ||
      '<div class="empty">' +
        icon('MapPin') +
        '<p>No places found</p>' +
        button('map-reset', 'Show all places', '', 'plain') +
        '</div>'
    el('places').scrollTop = 0
  }
  private row(p: Place, here: { x: number; z: number }) {
    const done = this.profile.seen.has(p.id)
    const room = roomFor(p.id)
    const detail = this.filter === 'indoor' && room ? roomTitle(room) : ''
    const info = [p.no ? '#' + p.no : '', detail, metres(distance(p.entry, here))].filter(Boolean).join(' · ')
    return button(
      'select:' + p.id,
      '<i data-kind="' +
        p.kind +
        '">' +
        icon(kindIcon[p.kind]) +
        '</i><div><strong>' +
        esc(p.name) +
        '</strong><small>' +
        esc(info) +
        '</small></div>' +
        icon(done ? 'CircleCheck' : 'ChevronRight'),
      p.name,
      'place-row' + (done ? ' visited' : '')
    )
  }
  private select(p?: Place) {
    this.selected = p
    this.chart.select(p)
    el('selected').hidden = !p
    const section = at('.directory')
    section.classList.toggle('chosen', !!p)
    if (!p) return
    el('selected').innerHTML =
      button('back-map', icon('ChevronLeft') + 'All places', '', 'back-map') + this.card(p, true)
    el('selected').scrollTop = 0
    el<HTMLInputElement>('search').blur()
  }
  private card(p: Place, fromMap = false) {
    const name = p.name
    const desc = p.description
    const visited = this.profile.seen.has(p.id)
    const room = roomFor(p.id)
    const meta = (p.no ? '#' + p.no + ' · ' : '') + metres(distance(this.game.overlay().player, p.entry))
    const url = p.source
      ? link(
          p.source,
          (p.featured || (p.building && desc) ? 'Source' : 'Map data') + icon('ExternalLink'),
          'source'
        )
      : ''
    const label = kindLabel(p.kind)
    const visit = visited ? '<span class="done">' + icon('CircleCheck') + 'Visited</span>' : ''
    const copy =
      p.id !== 'pin' && location.protocol !== 'file:' ? tool('share:' + p.id, 'Copy', 'Copy place link') : ''
    return `<article class="place-card">
      <div class="place-meta"><i data-kind="${p.kind}">${icon(kindIcon[p.kind])}${label}</i>${visit}${url}</div>
      <h3>${esc(name)}</h3><div class="loc">${esc(meta)}</div>
      ${desc ? '<p>' + esc(desc) + '</p>' : ''}
      ${p.lineIndex != null ? button('ride:' + p.id, icon('BusFront') + 'Ride the campus loop', '', 'gold board') : ''}
      ${panoramas.some((v) => v.place === p.id) ? button('panorama:' + p.id, icon('View') + 'View UCI 360° panorama', '', 'pano-link') : ''}
      <div class="place-actions">
        ${button('jump:' + p.id, icon('MapPin') + 'Jump here', '', 'primary')}
        ${button('route:' + p.id, icon('Route') + 'Route', '', 'light')}
      </div>
      <div class="place-options">
        ${room ? button('enter:' + p.id, icon('DoorOpen') + roomTitle(room), 'Explore a sample room', 'plain') : ''}
        ${button('flyto:' + p.id, icon('Navigation') + 'Fly to', '', 'plain')}
        ${!fromMap ? button('show-map:' + p.id, icon('Map') + 'Map', '', 'plain') : ''}${copy}
      </div>
      ${room ? '<small class="note">This interior is an illustrative model.</small>' : ''}
      </article>`
  }
  place(p: Place) {
    if (this.current === 'map') {
      this.POI(p)
      return
    }
    this.open('place', 'Explore a place', 'MapPin', this.card(p), true, 'place-panel')
  }
  private tour() {
    const { profile, guide } = this
    const list = tours
      .map((q, index) => {
        const icons: Icon[] = ['MapPinned', 'GraduationCap', 'Coffee', 'Palette', 'Waypoints']
        const done = profile.tours.has(q.id)
        const next = q.ids.map((i) => guide.get(i)!.short)
        return `<div class="tour">
        <i data-kind="${['park', 'study', 'life', 'arts', 'housing'][index]}">${icon(icons[index])}</i>
        <div><h3>${q.name}${done ? icon('CircleCheck') : ''}</h3>
        <p>${q.ids.length} stops · ${esc(next[0])} → ${esc(next[next.length - 1])}</p></div>
        ${button('tour-start:' + q.id, icon('Play') + 'Go', '', 'light')}
      </div>`
      })
      .join('')
    const stamps = guide.stops
      .map((p) => {
        const got = profile.seen.has(p.id)
        return button(
          'place:' + p.id,
          icon(got ? 'CircleCheck' : kindIcon[p.kind]) + '<span>' + esc(p.short) + '</span>',
          p.name,
          got ? 'stamped' : ''
        )
      })
      .join('')
    this.open(
      'tour',
      'Campus tours',
      'BookMarked',
      `
      <div class="passport"><div><b>My passport</b><strong>${profile.seen.size} <small>/ ${guide.stops.length}</small></strong></div>
      <progress value="${profile.seen.size}" max="${guide.stops.length}"></progress>
      <p>Tours walk between stops and pause for each story. Move or drag to take over, or use the flag to jump ahead. Visit a spot to earn a stamp.</p></div>
      <section class="shuttle-card">
        <div><h3>${icon('BusFront')}Campus shuttle</h3>
        <p>11 stops · Simulated loop · ${link(busMap, 'UCI map' + icon('ArrowUpRight'), 'source')}</p>
        </div>${button('ride:first', icon('Play') + 'Ride', '', 'light')}
      </section>
      <div class="tour-list">${list}</div>
      <div class="tour-shortcuts">${button('interiors', icon('DoorOpen') + 'Explore interiors', '', 'light')}</div>
      <h4>Collect all the stamps</h4>
      <div class="stamps">${stamps}</div>`,
      false,
      'tours-panel'
    )
  }
  private nature() {
    return button(
      'ambience',
      '<span>' + icon('Trees') + 'Campus sounds</span><i></i>',
      '',
      'switch nature',
      'role="switch" aria-checked="' + this.game.ambience.enabled + '"'
    )
  }
  private time() {
    const { sky } = this
    const press = (yes: boolean) => 'aria-pressed="' + yes + '"'
    const weather = (id: Weather, i: Icon, title: string) =>
      button('weather:' + id, icon(i) + title, '', '', press(sky.weather === id))
    const speed = (v: number, title: string) =>
      button('rate:' + v, title, '', '', press(!sky.live && sky.rate === v))
    this.open(
      'time',
      'Time & weather',
      'Sun',
      `
      ${dayWheel(sky)}
      <h4>Clock speed</h4>
      <div class="options">${speed(0, 'Fixed')}${speed(1, '60×')}${speed(6, '360×')}${speed(24, '1440×')}</div>
      <h4>Weather</h4>
      <div class="options">
        ${weather('clear', 'Sun', 'Clear')}${weather('cloudy', 'CloudSun', 'Clouds')}${weather('rain', 'CloudRain', 'Rain')}
      </div>
      ${this.nature()}`,
      true,
      'time-panel'
    )
    wireDayWheel(
      sky,
      () => this.time(),
      () => this.game.invalidate()
    )
  }
  private views() {
    const {
      sky,
      game: { motion },
    } = this
    const focus = nearestVista(motion, 6, sky.minutes, sky.weather)
    const filters = collections
      .map(({ id, name, tiny }) =>
        button(
          'view-group:' + id,
          `<span>${esc(name)}</span><span>${esc(tiny)}</span>`,
          name,
          'collection',
          `aria-pressed="${id === 'all'}" aria-controls="view-list"`
        )
      )
      .join('')
    const cards = vistas
      .map((v) => {
        const light =
          v.weather === 'rain'
            ? 'CloudRain'
            : v.time >= 1200
              ? 'Moon'
              : v.time >= 1080
                ? 'Sunset'
                : v.time < 630
                  ? 'Sunrise'
                  : 'Sun'
        const time = timeStr(v.time)
        const title = v.name
        const current = focus?.id === v.id
        const here = current ? 'Here' : ''
        return button(
          'vista:' + v.id,
          `
        <img src="${campusImage('view-' + v.id + '.webp')}" width="512" height="288" alt="">
        <span>${icon(light)}${time}</span>
        ${current ? ' <em>' + icon('LocateFixed') + here + '</em>' : ''}
        <b>${esc(title)}${icon('ArrowUpRight')}</b>`,
          [title, time, here].filter(Boolean).join(' · '),
          'vista',
          `data-collection="${collectionOf(v.id)}" ${current ? 'aria-current="location"' : ''}`
        )
      })
      .join('')
    this.open(
      'views',
      'Starting points',
      'Footprints',
      `
      <div class="views-toolbar">
        <div class="view-filter" role="group" aria-label="Collections">${filters}</div>
        <label class="keep-light"><input id="preserve-light" type="checkbox"><i></i>Keep my time and weather</label>
      </div>
      <div id="view-list" class="views-grid">${cards}</div>
      <div class="views-footer">
        <div>${button('map', icon('Map') + 'Map')}${button('tour', icon('BookMarked') + 'Tours')}
        ${button('panorama', icon('View') + '360° photos')}</div>
        ${credit()}
      </div>
      `,
      false,
      'views'
    )
    const section = at('.panel.views')
    const header = at('header', section)
    const body = at('.panel-body', section)
    const count = document.createElement('span')
    count.id = 'views-count'
    count.setAttribute('role', 'status')
    count.textContent = this.viewCount(vistas.length)
    at('header > div', section).append(count)
    header.after(at('.views-toolbar', section))
    body.after(at('.views-footer', section))
  }
  private viewCount(n: number) {
    return n + (n === 1 ? ' view' : ' views')
  }
  private showCollection(filter: string) {
    if (this.current !== 'views') return
    const section = at('.panel.views')
    const body = at('.panel-body', section)
    let count = 0
    for (const node of section.querySelectorAll<HTMLElement>('[data-collection]')) {
      node.hidden = filter !== 'all' && node.dataset.collection !== filter
      if (!node.hidden) count++
    }
    for (const node of section.querySelectorAll<HTMLButtonElement>('.collection')) {
      const selected = node.dataset.action === 'view-group:' + filter
      node.setAttribute('aria-pressed', String(selected))
      if (selected) node.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    el('views-count').textContent = this.viewCount(count)
    body.scrollTop = 0
  }
  private viewKey(code: string) {
    if (code === 'KeyX') {
      this.game.close()
      return true
    }
    if (!code.startsWith('Arrow') && !['Home', 'End'].includes(code)) return false
    const filter = document.activeElement?.classList.contains('collection')
    const first = at<HTMLButtonElement>('.vista:not([hidden])')
    if (filter && code === 'ArrowDown') {
      first.focus({ preventScroll: true })
      first.scrollIntoView({ block: 'nearest' })
      return true
    }
    const targets = Array.from(
      at('.views').querySelectorAll<HTMLButtonElement>(filter ? '.collection' : '.vista:not([hidden])')
    )
    if (!targets.length) return false
    const selected = targets.indexOf(document.activeElement as HTMLButtonElement)
    const columns = filter ? 1 : getComputedStyle(el('view-list')).gridTemplateColumns.split(' ').length
    if (!filter && selected >= 0 && selected < columns && code === 'ArrowUp') {
      at<HTMLButtonElement>('.collection[aria-pressed="true"]').focus()
      return true
    }
    const step =
      code === 'ArrowLeft' ? -1 : code === 'ArrowRight' ? 1 : code === 'ArrowUp' ? -columns : columns
    const next =
      code === 'Home'
        ? 0
        : code === 'End'
          ? targets.length - 1
          : selected < 0
            ? 0
            : Math.max(0, Math.min(targets.length - 1, selected + step))
    targets[next].focus({ preventScroll: true })
    targets[next].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    return true
  }

  private panorama(stop?: Place) {
    const { game: g } = this
    const view = stop ?? g.stage.interior?.place
    const chosen = closestPanorama(this.guide, g.overlay().player, view?.id)
    const names = ['Highlights', 'Residence life', 'Academics', 'Research']
    const contents = names
      .map(
        (name, i) =>
          '<optgroup label="' +
          name +
          '">' +
          panoramas
            .filter((s) => s.group === i)
            .map(
              (s) =>
                '<option value="' +
                s.index +
                '" ' +
                (s === chosen ? ' selected' : '') +
                '>' +
                esc(s.title) +
                '</option>'
            )
            .join('') +
          '</optgroup>'
      )
      .join('')
    this.open(
      'panorama',
      'UCI 360° panoramas',
      'View',
      `
      <div class="pano-nav">
        ${tool('prev-view', 'ChevronLeft', 'Previous')}
        <select id="pano-scene" aria-label="Select a panorama">${contents}</select>
        ${tool('next-view', 'ChevronRight', 'Next')}
        <div id="pano-source"></div>
      </div>
      <div class="pano-stage"><span>Opening the UCI online tour…</span>
        <iframe title="UCI Admissions virtual tour" referrerpolicy="no-referrer" allow="fullscreen; autoplay 'none'; camera 'none'; microphone 'none'; geolocation 'none'" sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"></iframe>
      </div>
      <div class="pano-foot"><span>Provided by UCI Admissions. If blocked, open the university site.</span>
        <div id="pano-walk"></div>
      </div>`,
      false,
      'panorama'
    )
    const select = el<HTMLSelectElement>('pano-scene')
    const update = () => {
      const scene = panoramas[+select.value]
      el('pano-source').innerHTML = link(scene.url, 'Open UCI tour' + icon('ExternalLink'), 'pano-external')
      const linkPlace = scene.place && this.guide.get(scene.place)
      el('pano-walk').innerHTML = linkPlace
        ? button('pano-walk:' + linkPlace.id, icon('Footprints') + 'Walk nearby', '', 'primary')
        : ''
      const frame = at<HTMLIFrameElement>('.pano-stage iframe')
      if (navigator.onLine) frame.src = scene.url
      else {
        frame.hidden = true
        at('.pano-stage span').textContent =
          'Connect to the internet to view UCI panoramas. The 3D campus works offline.'
      }
    }
    select.onchange = update
    const step = (n: number) => {
      select.selectedIndex = (select.selectedIndex + n + panoramas.length) % panoramas.length
      update()
    }
    at('[data-action="prev-view"]').onclick = () => step(-1)
    at('[data-action="next-view"]').onclick = () => step(1)
    update()
  }
  private settings() {
    const { profile: p } = this
    const quality = (id: Quality, text: string) =>
      '<option value="' +
      id +
      '"' +
      (this.game.stage.quality === id ? ' selected' : '') +
      '>' +
      text +
      '</option>'
    const row = (id: string, title: string, on: boolean) =>
      button(
        'toggle:' + id,
        '<span>' + title + '</span><i></i>',
        '',
        'switch',
        'role="switch" aria-checked="' + on + '"'
      )
    const music = this.game.music
    this.open(
      'settings',
      'Settings',
      'Settings',
      `
      <label class="set-line"><b>${icon('Layers')}Graphics</b>
        <select id="quality">
          ${quality('auto', 'Auto')}${quality('low', 'Low')}${quality('medium', 'Medium')}${quality('high', 'High')}${quality('ultra', '4K UHD')}
        </select></label>
      <p id="resolution" class="resolution"></p>
      <div class="switches">
        ${row('labels', 'Show landmarks', p.labels)}
        ${row('first', 'First-person view on foot', p.first)}
        ${row('students', 'Pedestrians', p.students)}
        ${row('motion', 'Ambient motion', p.motion)}
      </div>
      ${this.nature()}
      <div class="sound-line">${tool('music', music.paused ? 'VolumeX' : 'Volume2', 'Music', 'settings-music')}<input id="volume" type="range" min="0" max="100" aria-label="Volume" value="${Math.round(p.volume * 100)}"></div>
      <div class="set-bottom">${button('home', icon('House') + 'Overview')}${button('help', icon('CircleHelp') + 'Controls')}${button('about', icon('Info') + 'About')}</div>`,
      true,
      'settings'
    )
    const resolution = () => {
      const { canvas } = this.game.stage
      el('resolution').textContent =
        'Rendering at ' + canvas.width + ' × ' + canvas.height + ' · 4K available in Photo mode'
    }
    resolution()
    el<HTMLSelectElement>('quality').onchange = (e) => {
      p.quality = (e.target as HTMLSelectElement).value as Quality
      p.save()
      this.game.stage.setQuality(p.quality)
      resolution()
      this.game.invalidate()
    }
    el<HTMLInputElement>('volume').oninput = (e) => {
      p.volume = Number((e.target as HTMLInputElement).value) / 100
      music.volume = p.volume
      p.save()
    }
  }
  private help() {
    const rows = [
      ['Click', 'Click or tap the ground to walk. Press Esc to stop.'],
      ['W A S D', 'Move or steer a vehicle'],
      ['↑ ↓ ← →', 'Look around or drag the scene'],
      ['Shift', 'Move faster'],
      ['1 2 3', 'Walk, fly or bike'],
      ['Space C', 'Ascend and descend. Press Space to brake on a bike or cart'],
      ['E', 'Inspect a place, sit or use a nearby cart'],
      ['U', 'Board at the nearest shuttle stop. Press E to get off'],
      ['N', 'Chat with a nearby student'],
      ['I', 'Enter, leave or browse sample interiors'],
      ['T Q', 'Time and weather, earthquake replays'],
      ['M J G', 'Map, tours, games'],
      ['V L', 'First-person view, show landmarks'],
      ['F', 'Immersive walk with minimal controls'],
      ['X', 'Pick a scenic starting point'],
      ['Y', 'Open UCI panoramas online'],
      ['K', 'Toggle 4K or Auto'],
      ['P Enter', 'Photo mode, save a 4K picture'],
      ['Shift+Enter', 'Save the current resolution in Photo mode'],
      ['H Esc', 'Help, close a panel or end navigation'],
    ]
    this.open(
      'help',
      'How to explore',
      'CircleHelp',
      `
      <p class="intro">Select a label or building for details. Open the map to search by name or building number. Scroll or pinch to change your altitude in flight.</p>
      <div class="touch-help">${icon('Smartphone')}<p>On touchscreens, steer with the left stick, drag the view to look around and hold the buttons on the right to climb, descend, boost or brake.</p></div>
      <div class="keys">${rows.map(([k, s]) => '<div><div>' + k.split(' ').map(key).join('') + '</div><span>' + s + '</span></div>').join('')}</div>
      <div class="set-bottom">${button('settings', icon('Settings') + 'Settings')}${button('about', icon('Info') + 'About')}${button('close', icon('Play') + 'Resume', '', 'light')}</div>`,
      false,
      'help-panel'
    )
  }
  private about() {
    this.open(
      'about',
      'About Explorer',
      'Info',
      `
      <div class="byline"><img src="./mark.svg" alt=""><b>UC Irvine Explorer</b></div>
      <section class="creator" aria-labelledby="creator-name">
        <h3 id="creator-name">Created by Jinbo Zhang</h3>
        <p>B.S. Physics with Honors, Class of 2027<br>University of California, Irvine</p>
        <p>An independent student project.</p>
        <div class="creator-links">
          ${link('https://powerofjinbo.github.io/', 'Personal website' + icon('ExternalLink'))}
          ${link('https://github.com/powerofjinbo', 'GitHub' + icon('ExternalLink'))}
        </div>
      </section>
      <p>The campus layout and terrain use geographic data. Facades, landscaping, interiors and characters are artistic interpretations. For directions on campus, use the official UCI map.</p>
      <p>Choose from ${vistas.length} starting points and search ${this.guide.places.length} places. Press X to change your view or Y to see ${panoramas.length} UCI panoramas online.</p>
      <p>Stamps, settings and records are stored in this browser.</p>
      <h4>Map and sources</h4>
      <ul class="sources">
        <li>${link('https://www.openstreetmap.org/copyright', '© OpenStreetMap contributors')} · ${link('https://opendatacommons.org/licenses/odbl/1-0/', 'ODbL 1.0')}</li>
        <li>${link('https://www.usgs.gov/3d-elevation-program', 'USGS 3DEP')} · ${link('https://registry.opendata.aws/usgs-lidar/', 'USGS LiDAR')} · ${link('https://registry.opendata.aws/terrain-tiles/', 'Terrain Tiles')}</li>
        <li>${link('https://planetarycomputer.microsoft.com/dataset/naip', 'USDA NAIP · 2024')} · ${link('https://tour.admissions.uci.edu/uci/home/', 'UCI virtual tours')}</li>
        <li>${link('https://map.uci.edu/', 'UCI Campus Map')} · ${link('https://ce.uci.edu/uci/media/Documents/campus-map.pdf', 'Campus directory PDF')}</li>
        <li>${link(busMap, 'Anteater Express · M Line')} · Simulated bus ride</li>
        <li>${button('data', icon('Download') + 'Download derived map data', '', 'plain')}</li>
      </ul>
      <h4>Credits</h4>
      <p>Inspired by ${link('https://github.com/Robertboy18/caltech-explorer', 'Caltech Explorer')} · Three.js · Lucide · Manrope · Original score and ambience (Sound)</p>
      <p>Surface, sky and character assets · ${link('https://polyhaven.com/', 'Poly Haven')} · ${link('https://ambientcg.com/', 'ambientCG')} · ${link('https://static.makehumancommunity.org/about/license.html', 'MakeHuman')} · CC0</p>
      <a class="source" href="./credits.txt" download="irvine-credits.txt">${icon('Download')}Credits and licenses</a>
      <div class="set-bottom">${button('settings', icon('Settings') + 'Settings')}${button('help', icon('CircleHelp') + 'Controls')}</div>`,
      false,
      'about'
    )
  }
  private async copy(p: Place) {
    const url = new URL(location.href)
    url.hash = p.id
    url.search = ''
    try {
      await navigator.clipboard.writeText(url.href)
      this.game.hud.toast('Link copied', 'Copy')
    } catch {
      const input = document.createElement('input')
      input.readOnly = true
      input.value = url.href
      input.className = 'share-field'
      at('.place-card').append(input)
      input.select()
    }
  }
  key(code: string, e: KeyboardEvent) {
    if (this.current === 'views' && this.viewKey(code)) return true
    if (code === 'Tab') {
      const items = Array.from(
        document.querySelectorAll<HTMLElement>('.panel :is(button,input,a,select):not(:disabled)')
      ).filter((v) => v.getClientRects().length > 0)
      if (!items.length) return true
      if (e.shiftKey && document.activeElement === items[0]) {
        items.at(-1)!.focus()
        return true
      }
      if (!e.shiftKey && document.activeElement === items.at(-1)) {
        items[0].focus()
        return true
      }
    }
    if (code === 'Escape' && this.current === 'map' && this.selected) {
      this.select()
      return true
    }
    return false
  }
  async action(k: string, arg: string, p?: Place) {
    const { game: g, sky, profile, chart } = this
    switch (k) {
      case 'view-group':
        this.showCollection(arg)
        break
      case 'views':
        this.views()
        break
      case 'panorama':
        this.panorama(p)
        break
      case 'interiors':
        this.term = ''
        this.filter = 'indoor'
        this.map()
        break
      case 'map':
        this.map()
        break
      case 'show-map':
        this.map()
        if (p) this.POI(p)
        break
      case 'map-reset':
        this.filter = 'all'
        this.term = ''
        el<HTMLInputElement>('search').value = ''
        this.list()
        break
      case 'select':
        if (p) this.POI(p)
        break
      case 'back-map':
        this.select()
        break
      case 'filter':
        this.filter = arg as Filter
        this.select()
        this.list()
        break
      case 'plus':
        chart.zoom(1.5)
        break
      case 'minus':
        chart.zoom(1 / 1.5)
        break
      case 'map-home':
        this.select()
        chart.home()
        break
      case 'locate':
        this.select()
        chart.locate()
        break
      case 'tour':
        this.tour()
        break
      case 'time':
        this.time()
        break
      case 'weather':
        sky.weather = arg as Weather
        this.time()
        break
      case 'day':
        sky.minutes = Number(arg)
        sky.rate = 0
        sky.live = false
        this.time()
        break
      case 'rate':
        sky.rate = Number(arg)
        sky.live = false
        this.time()
        break
      case 'live':
        if (!sky.live) sky.setInstant(Date.now())
        sky.live = !sky.live
        sky.rate = 0
        this.time()
        break
      case 'settings':
        this.settings()
        break
      case 'toggle':
        if (arg === 'first') g.motion.first = profile.first = !profile.first
        if (arg === 'labels') profile.labels = !profile.labels
        if (arg === 'students') profile.students = !profile.students
        if (arg === 'motion') profile.motion = !profile.motion
        profile.save()
        this.settings()
        break
      case 'help':
        this.help()
        break
      case 'about':
        this.about()
        break
      case 'share':
        if (p) await this.copy(p)
        break
      case 'data': {
        const url = URL.createObjectURL(
          new Blob([JSON.stringify(g.world.data)], { type: 'application/json' })
        )
        const a = document.createElement('a')
        a.download = 'uci-campus-ODbL-1.0.json'
        a.href = url
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 15000)
        break
      }
    }
  }
}
