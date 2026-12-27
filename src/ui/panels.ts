import { campusImage, vistas, vistaName, nearestVista, collections, collectionOf } from '../content/vistas'
import { closestPanorama, panoramas } from '../content/panoramas'
import { busMap } from '../content/transit'
import type { Game } from '../sim/game'
import { categories, type Kind, kindLabel, metres, type Place, tours } from '../content/guide'
import { roomFor, roomTitle } from '../content/rooms'
import { distance } from '../world/campus'
import type { Quality } from '../world/render'
import { irvineMinutes, type Weather } from '../world/sky'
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
  private get t() {
    return this.game.t
  }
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
    return tool('close', 'X', this.t('关闭', 'Close'), 'close')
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
    const t = this.t
    const search =
      '<label class="map-search">' +
      icon('Search') +
      '<input id="search" autocomplete="off" type="search" spellcheck="false" value="' +
      esc(this.term) +
      '" placeholder="' +
      t('搜地点、简称或楼号，如 DBH、314', 'Place, initials or building number') +
      '" aria-label="' +
      t('搜索地点', 'Search places') +
      '"></label>'
    const controls =
      tool('plus', 'Plus', t('放大地图', 'Zoom in')) +
      tool('minus', 'Minus', t('缩小地图', 'Zoom out')) +
      tool('locate', 'LocateFixed', t('我的位置', 'Locate me')) +
      tool('map-home', 'House', t('全景', 'Overview'))
    this.open(
      'map',
      t('校园地图', 'Campus map'),
      'Map',
      `
      <div class="atlas">
        <canvas id="atlas" aria-label="${t('拖动、缩放或点击地图选点', 'Pan, zoom or click to select a point')}"></canvas>
        <div class="map-north glass">↑ N</div>
        <div class="zoomers">${controls}</div>
        ${credit()}
      </div>
      <aside class="directory">
        ${search}
        <div id="map-filters" class="chips"></div>
        <div class="list-meta"><span id="found"></span>${link('https://map.uci.edu/', t('学校地图', 'Official map') + icon('ArrowUpRight'))}</div>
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
    const t = this.t
    const cats: Filter[] = ['all', 'indoor', ...categories, 'seen']
    el('map-filters').innerHTML = cats
      .map((k) =>
        button(
          'filter:' + k,
          k === 'all'
            ? t('全部', 'All')
            : k === 'seen'
              ? t('已打卡', 'Visited')
              : k === 'indoor'
                ? t('室内', 'Interiors')
                : kindLabel(t, k),
          '',
          '',
          'aria-pressed="' + (this.filter === k) + '"'
        )
      )
      .join('')
    this.results = this.guide.query(this.term, this.filter, this.profile.seen)
    this.chart.filter(this.term || this.filter !== 'all' ? this.results : undefined)
    el('found').textContent = t(this.results.length + ' 个地点', this.results.length + ' places')
    const here = this.game.overlay().player
    el('places').innerHTML =
      this.results.map((p) => this.row(p, here)).join('') ||
      '<div class="empty">' +
        icon('MapPin') +
        '<p>' +
        t('没有匹配的地点', 'No places found') +
        '</p>' +
        button('map-reset', t('查看全部地点', 'Show all places'), '', 'plain') +
        '</div>'
    el('places').scrollTop = 0
  }
  private row(p: Place, here: { x: number; z: number }) {
    const done = this.profile.seen.has(p.id)
    const room = roomFor(p.id)
    const detail =
      this.filter === 'indoor' && room ? roomTitle(this.t, room) : !this.profile.english ? p.cn : ''
    const info = [p.no ? '#' + p.no : '', detail, metres(distance(p.entry, here))].filter(Boolean).join(' · ')
    return button(
      'select:' + p.id,
      '<i data-kind="' +
        p.kind +
        '">' +
        icon(kindIcon[p.kind]) +
        '</i>' +
        '<div><strong>' +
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
      button('back-map', icon('ChevronLeft') + this.t('地点列表', 'All places'), '', 'back-map') +
      this.card(p, true)
    el('selected').scrollTop = 0
    el<HTMLInputElement>('search').blur()
  }
  private card(p: Place, fromMap = false) {
    const t = this.t
    const name = this.game.title(p)
    const desc = t(p.zh, p.en)
    const visited = this.profile.seen.has(p.id)
    const room = roomFor(p.id)
    const cn = p.cn && p.id !== 'pin' && !this.profile.english ? p.cn + ' · ' : ''
    const meta = cn + (p.no ? '#' + p.no + ' · ' : '') + metres(distance(this.game.overlay().player, p.entry))
    const url = p.source
      ? link(
          p.source,
          (p.featured ? t('查看资料', 'Source') : t('地图数据', 'Map data')) + icon('ExternalLink'),
          'source'
        )
      : ''
    const label = kindLabel(t, p.kind)
    const visit = visited
      ? '<span class="done">' + icon('CircleCheck') + t('已打卡', 'Visited') + '</span>'
      : ''
    const copy =
      p.id !== 'pin' && location.protocol !== 'file:'
        ? tool('share:' + p.id, 'Copy', t('复制此地点链接', 'Copy place link'))
        : ''
    return `<article class="place-card">
      <div class="place-meta"><i data-kind="${p.kind}">${icon(kindIcon[p.kind])}${label}</i>${visit}${url}</div>
      <h3>${esc(name)}</h3><div class="loc">${esc(meta)}</div>
      ${desc ? '<p>' + esc(desc) + '</p>' : ''}
      ${p.lineIndex != null ? button('ride:' + p.id, icon('BusFront') + t('搭乘环校巴士', 'Ride the campus loop'), '', 'gold board') : ''}
      ${panoramas.some((v) => v.place === p.id) ? button('panorama:' + p.id, icon('View') + t('查看 UCI 360° 实景', 'View UCI 360° panorama'), '', 'pano-link') : ''}
      <div class="place-actions">
        ${button('jump:' + p.id, icon('MapPin') + t('直接前往', 'Jump here'), '', 'primary')}
        ${button('route:' + p.id, icon('Route') + t('导航', 'Route'), '', 'light')}
      </div>
      <div class="place-options">
        ${room ? button('enter:' + p.id, icon('DoorOpen') + roomTitle(t, room), t('探索示意室内', 'Explore a sample room'), 'plain') : ''}
        ${button('flyto:' + p.id, icon('Navigation') + t('飞往', 'Fly to'), '', 'plain')}
        ${!fromMap ? button('show-map:' + p.id, icon('Map') + t('地图', 'Map'), '', 'plain') : ''}${copy}
      </div>
      ${room ? '<small class="note">' + t('室内为创作场景，仅供漫游。', 'Interiors are illustrative scenes.') + '</small>' : ''}
      </article>`
  }
  place(p: Place) {
    if (this.current === 'map') {
      this.POI(p)
      return
    }
    this.open('place', this.t('探索地点', 'Explore a place'), 'MapPin', this.card(p), true, 'place-panel')
  }
  private tour() {
    const { t, profile, guide } = this
    const list = tours
      .map((q, index) => {
        const icons: Icon[] = ['MapPinned', 'GraduationCap', 'Coffee', 'Palette', 'Waypoints']
        const done = profile.tours.has(q.id)
        const next = q.ids.map((i) => guide.get(i)!.short)
        return `<div class="tour">
        <i data-kind="${['park', 'study', 'life', 'arts', 'housing'][index]}">${icon(icons[index])}</i>
        <div><h3>${t(q.cn, q.en)}${done ? icon('CircleCheck') : ''}</h3>
        <p>${t(q.ids.length + ' 站', q.ids.length + ' stops')} · ${esc(next[0])} → ${esc(next[next.length - 1])}</p></div>
        ${button('tour-start:' + q.id, icon('Play') + t('出发', 'Go'), '', 'light')}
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
      t('校园导览', 'Campus tours'),
      'BookMarked',
      `
      <div class="passport"><div><b>${t('我的足迹', 'My passport')}</b><strong>${profile.seen.size} <small>/ ${guide.stops.length}</small></strong></div>
      <progress value="${profile.seen.size}" max="${guide.stops.length}"></progress>
      <p>${t('出发后会自动步行，到站稍停。拖动或移动即可接管，点旗帜直达下一站。走近地点就能打卡。', 'Tours walk between stops and pause for each story. Move or drag to take over, or use the flag to jump ahead. Visit a spot to earn a stamp.')}</p></div>
      <section class="shuttle-card">
        <div><h3>${icon('BusFront')}${t('环校巴士', 'Campus shuttle')}</h3>
        <p>${t('11 站 · 游戏环线', '11 stops · Simulated loop')} · ${link(busMap, t('校方地图', 'UCI map') + icon('ArrowUpRight'), 'source')}</p>
        </div>${button('ride:first', icon('Play') + t('上车', 'Ride'), '', 'light')}
      </section>
      <div class="tour-list">${list}</div>
      <div class="tour-shortcuts">${button('interiors', icon('DoorOpen') + t('浏览室内空间', 'Explore interiors'), '', 'light')}</div>
      <h4>${t('全部打卡点', 'Collect all the stamps')}</h4>
      <div class="stamps">${stamps}</div>`,
      false,
      'tours-panel'
    )
  }
  private nature() {
    const t = this.t
    return button(
      'ambience',
      '<span>' + icon('Trees') + t('校园环境声', 'Campus sounds') + '</span><i></i>',
      '',
      'switch nature',
      'role="switch" aria-checked="' + this.game.ambience.enabled + '"'
    )
  }
  private time() {
    const t = this.t,
      { sky } = this
    const press = (yes: boolean) => 'aria-pressed="' + yes + '"'
    const weather = (id: Weather, i: Icon, title: string) =>
      button('weather:' + id, icon(i) + title, '', '', press(sky.weather === id))
    const day = (m: number, title: string, i: Icon) =>
      button('day:' + m, icon(i) + title, '', '', press(!sky.live && !sky.rate && sky.minutes === m))
    const speed = (v: number, title: string) =>
      button('rate:' + v, title, '', '', press(!sky.live && sky.rate === v))
    this.open(
      'time',
      t('时间与天气', 'Time & weather'),
      'Sun',
      `
      <div class="dial-head"><b id="time-value">${timeStr(sky.minutes)}</b>${button('live', icon('Clock3') + t('尔湾当地时间', 'Irvine time'), '', 'toggle', press(sky.live))}</div>
      <input id="minutes" aria-label="${t('时间', 'Time of day')}" type="range" min="0" max="1439" value="${Math.round(sky.minutes)}">
      <div class="options times">
        ${day(425, t('清晨', 'AM'), 'Sunrise')}${day(870, t('午后', 'PM'), 'Sun')}${day(1181, t('日落', 'Dusk'), 'Sunset')}${day(1280, t('夜晚', 'Night'), 'Moon')}
      </div>
      <h4>${t('时间流速', 'Time flow')}</h4>
      <div class="options">${speed(0, t('固定', 'Fixed'))}${speed(1, '60×')}${speed(6, '360×')}${speed(24, '1440×')}</div>
      <h4>${t('天气', 'Weather')}</h4>
      <div class="options">
        ${weather('clear', 'Sun', t('晴天', 'Clear'))}${weather('cloudy', 'CloudSun', t('多云', 'Clouds'))}${weather('rain', 'CloudRain', t('下雨', 'Rain'))}
      </div>
      ${this.nature()}`,
      true,
      'time-panel'
    )
    const range = el<HTMLInputElement>('minutes')
    range.oninput = () => {
      sky.live = false
      sky.rate = 0
      sky.minutes = Number(range.value)
      el('time-value').textContent = timeStr(sky.minutes)
      document
        .querySelectorAll('[data-action^="day:"],[data-action="live"],[data-action^="rate:"]')
        .forEach((e) => e.setAttribute('aria-pressed', String(e.getAttribute('data-action') === 'rate:0')))
      this.game.invalidate()
    }
  }
  private views() {
    const t = this.t
    const {
      sky,
      game: { motion },
    } = this
    const focus = nearestVista(motion, 6, sky.minutes, sky.weather)
    const filters = collections
      .map(({ id, cn, name, tiny, compact }) =>
        button(
          'view-group:' + id,
          `<span>${esc(t(cn, name))}</span><span>${esc(t(compact, tiny))}</span>`,
          t(cn, name),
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
        const title = esc(vistaName(v, t))
        const current = focus?.id === v.id
        const here = current ? t('当前位置', 'Here') : ''
        return button(
          'vista:' + v.id,
          `
        <img src="${campusImage('view-' + v.id + '.webp')}" width="512" height="288" alt="">
        <span>${icon(light)}${time}</span>
        ${current ? ' <em>' + icon('LocateFixed') + here + '</em>' : ''}
        <b>${title}${icon('ArrowUpRight')}</b>`,
          [title, time, here].filter(Boolean).join(' · '),
          'vista',
          `data-collection="${collectionOf(v.id)}" ${current ? 'aria-current="location"' : ''}`
        )
      })
      .join('')
    this.open(
      'views',
      t('选择漫游起点', 'Starting points'),
      'Footprints',
      `
      <div class="views-toolbar">
        <div class="view-filter" role="group" aria-label="${t('场景分类', 'Collections')}">${filters}</div>
        <label class="keep-light"><input id="preserve-light" type="checkbox"><i></i>${t('保留当前时间和天气', 'Keep my time and weather')}</label>
      </div>
      <div id="view-list" class="views-grid">${cards}</div>
      <div class="views-footer">
        <div>${button('map', icon('Map') + t('地图', 'Map'))}${button('tour', icon('BookMarked') + t('导览', 'Tours'))}
        ${button('panorama', icon('View') + t('360° 实景', '360° photos'))}</div>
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
    return this.t(n + ' 个场景', n + ' views')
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
    const { game: g, t } = this
    const view = stop ?? g.stage.interior?.place
    const chosen = closestPanorama(this.guide, g.overlay().player, view?.id)
    const names = [
      t('校园风光', 'Highlights'),
      t('学生生活', 'Residence life'),
      t('学院', 'Academics'),
      t('实验室', 'Research'),
    ]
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
                esc(s.title(t)) +
                '</option>'
            )
            .join('') +
          '</optgroup>'
      )
      .join('')
    this.open(
      'panorama',
      t('UCI 官方实景 · 360°', 'UCI 360° panoramas'),
      'View',
      `
      <div class="pano-nav">
        ${tool('prev-view', 'ChevronLeft', t('上一处', 'Previous'))}
        <select id="pano-scene" aria-label="${t('选择实拍地点', 'Select a panorama')}">${contents}</select>
        ${tool('next-view', 'ChevronRight', t('下一处', 'Next'))}
        <div id="pano-source"></div>
      </div>
      <div class="pano-stage"><span>${t('正在打开 UCI 在线导览…', 'Opening the UCI online tour…')}</span>
        <iframe title="${t('UCI 招生办全景导览', 'UCI Admissions virtual tour')}" referrerpolicy="no-referrer" allow="fullscreen; autoplay 'none'; camera 'none'; microphone 'none'; geolocation 'none'" sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"></iframe>
      </div>
      <div class="pano-foot"><span>${t('由 UCI 招生办提供。未能显示时可在官网打开。', 'Provided by UCI Admissions. If blocked, open the university site.')}</span>
        <div id="pano-walk"></div>
      </div>`,
      false,
      'panorama'
    )
    const select = el<HTMLSelectElement>('pano-scene')
    const update = () => {
      const scene = panoramas[+select.value]
      el('pano-source').innerHTML = link(
        scene.url,
        t('官网打开', 'Open on UCI') + icon('ExternalLink'),
        'pano-external'
      )
      const linkPlace = scene.place && this.guide.get(scene.place)
      el('pano-walk').innerHTML = linkPlace
        ? button(
            'pano-walk:' + linkPlace.id,
            icon('Footprints') + t('漫游附近', 'Walk nearby'),
            '',
            'primary'
          )
        : ''
      const frame = at<HTMLIFrameElement>('.pano-stage iframe')
      if (navigator.onLine) frame.src = scene.url
      else {
        frame.hidden = true
        at('.pano-stage span').textContent = t(
          '请联网后再打开实景全景。离线时可继续三维漫游。',
          'Connect to view live panoramas. The 3D campus works offline.'
        )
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
    const { t, profile: p } = this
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
      t('漫游设置', 'Settings'),
      'Settings',
      `
      <div class="set-line"><b>${icon('Languages')} 语言 / Language</b>${button('language', p.english ? '中文' : 'English', '', 'light')}</div>
      <label class="set-line"><b>${icon('Layers')}${t('画面质量', 'Graphics')}</b>
        <select id="quality">
          ${quality('auto', t('自动', 'Auto'))}${quality('low', t('流畅', 'Low'))}${quality('medium', t('均衡', 'Medium'))}${quality('high', t('高清', 'High'))}${quality('ultra', t('超清 4K', '4K UHD'))}
        </select></label>
      <p id="resolution" class="resolution"></p>
      <div class="switches">
        ${row('labels', t('显示地标', 'Show landmarks'), p.labels)}
        ${row('first', t('地面第一人称', 'First-person on the ground'), p.first)}
        ${row('students', t('校园行人', 'Pedestrians'), p.students)}
        ${row('motion', t('环境动画', 'Ambient motion'), p.motion)}
      </div>
      ${this.nature()}
      <div class="sound-line">${tool('music', music.paused ? 'VolumeX' : 'Volume2', t('音乐', 'Music'), 'settings-music')}<input id="volume" type="range" min="0" max="100" aria-label="${t('音量', 'Volume')}" value="${Math.round(p.volume * 100)}"></div>
      <div class="set-bottom">${button('home', icon('House') + t('返回全景', 'Overview'))}${button('help', icon('CircleHelp') + t('操作', 'Controls'))}${button('about', icon('Info') + t('关于', 'About'))}</div>`,
      true,
      'settings'
    )
    const resolution = () => {
      const { canvas } = this.game.stage
      el('resolution').textContent =
        t('渲染尺寸 ', 'Rendering at ') +
        canvas.width +
        ' × ' +
        canvas.height +
        ' · ' +
        t('拍照可单独输出 4K', '4K available in Photo mode')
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
    const { t } = this
    const rows = [
      [
        t('点地面', 'Tap ground'),
        t(
          '沉浸漫游时，点击前方地面即可行走，按 Esc 停下',
          'On an immersive walk, click or tap to walk. Esc stops you.'
        ),
      ],
      ['W A S D', t('移动，骑行时控制车速与转向', 'Move or steer a vehicle')],
      ['↑ ↓ ← →', t('环顾四周，也可以拖动画面', 'Look around or drag the scene')],
      ['Shift', t('加速', 'Move faster')],
      ['1 2 3', t('步行、飞行、骑行', 'Walk, fly or bike')],
      ['Space C', t('飞行时升降。骑车时空格刹车', 'Ascend and descend. Space brakes on wheels')],
      ['E', t('查看附近地点、坐下、上车或下车', 'Inspect a place, sit or use a nearby cart')],
      ['U', t('在最近的环线站上车，按 E 到站下车', 'Ride from the nearest loop stop. E to get off')],
      ['N', t('与附近的行人交谈', 'Chat with a nearby student')],
      ['I', t('进入室内、回到校园或浏览室内列表', 'Enter, exit or browse interiors')],
      ['T Q', t('时间与天气、地震回放', 'Time and weather, earthquake replays')],
      ['M J G', t('地图、导览、挑战', 'Map, tours, games')],
      ['V L', t('第一人称、显示地标', 'First-person view, show landmarks')],
      ['F', t('沉浸式步行，隐藏大部分界面', 'Immersive walk with minimal controls')],
      ['X', t('从校园场景开始漫游', 'Pick a scenic starting point')],
      ['Y', t('查看 UCI 实拍全景，需联网', 'Open UCI panoramas online')],
      ['K', t('切换 4K 和自动画质', 'Toggle 4K or Auto')],
      ['P Enter', t('拍照模式、保存 4K 照片', 'Photo mode, save a 4K picture')],
      ['Shift+Enter', t('拍照时保存屏幕尺寸的照片', 'Save the current resolution in Photo mode')],
      ['H Esc', t('帮助、关闭面板或结束导航', 'Help, close a panel or end navigation')],
    ]
    this.open(
      'help',
      t('操作指南', 'How to explore'),
      'CircleHelp',
      `
      <p class="intro">${t('点击地标或建筑查看介绍。点左侧的小地图，可按楼号搜索。飞行时滚轮或双指缩放能改变高度。', 'Select a label or a building to learn more. Use the mini map to search by building number. Scroll or pinch to change your altitude in flight.')}</p>
      <div class="touch-help">${icon('Smartphone')}<p>${t('手机上用左侧摇杆移动，拖动空白处转向，用右侧按钮升降、加速或刹车。', 'On touchscreens, steer with the left stick, drag the view to look around and hold the buttons on the right to climb, descend, boost or brake.')}</p></div>
      <div class="keys">${rows.map(([k, s]) => '<div><div>' + k.split(' ').map(key).join('') + '</div><span>' + s + '</span></div>').join('')}</div>
      <div class="set-bottom">${button('settings', icon('Settings') + t('设置', 'Settings'))}${button('about', icon('Info') + t('关于', 'About'))}${button('close', icon('Play') + t('继续', 'Resume'), '', 'light')}</div>`,
      false,
      'help-panel'
    )
  }
  private about() {
    const t = this.t
    this.open(
      'about',
      t('关于漫游', 'About Explorer'),
      'Info',
      `
      <div class="byline"><img src="./mark.svg" alt=""><b>UC Irvine Explorer</b></div>
      <p>${t('这是一个非官方、单人校园漫游项目。以实地数据为基础，还原了校园的大致比例和地形。建筑细节、植被、室内和人物均为艺术化表现。游戏路线仅供探索，实地出行请查阅学校地图。', 'An independent, single-player campus experience. The terrain and layout use geographic data. Facades, foliage, rooms and characters are artistic interpretations. For real-world travel, consult the university map.')}</p>
      <p>${t(
        `可从 ${vistas.length} 个场景开始漫游，在地图上查找 ${this.guide.places.length} 个地点。按 X 换景，按 Y 查看校方提供的 ${panoramas.length} 处实拍全景。实拍全景需要联网。`,
        `Choose from ${vistas.length} starting points and search ${this.guide.places.length} places. Press X to change your view or Y to see ${panoramas.length} UCI panoramas online.`
      )}</p>
      <p>${t('足迹、设置与挑战纪录只保存在本机浏览器。', 'Stamps, settings and records are stored in this browser.')}</p>
      <h4>${t('地图与资料', 'Map and sources')}</h4>
      <ul class="sources">
        <li>${link('https://www.openstreetmap.org/copyright', '© OpenStreetMap contributors')} · ${link('https://opendatacommons.org/licenses/odbl/1-0/', 'ODbL 1.0')}</li>
        <li>${link('https://www.usgs.gov/3d-elevation-program', 'USGS 3DEP')} · ${link('https://registry.opendata.aws/usgs-lidar/', 'USGS LiDAR')} · ${link('https://registry.opendata.aws/terrain-tiles/', 'Terrain Tiles')}</li>
        <li>${link('https://planetarycomputer.microsoft.com/dataset/naip', 'USDA NAIP · 2024')} · ${link('https://tour.admissions.uci.edu/uci/home/', t('UCI 实景导览', 'UCI virtual tours'))}</li>
        <li>${link('https://map.uci.edu/', 'UCI Campus Map')} · ${link('https://ce.uci.edu/uci/media/Documents/campus-map.pdf', t('校园地图 PDF', 'Campus directory PDF'))}</li>
        <li>${link(busMap, 'Anteater Express · M Line')} · ${t('校车仅模拟行程', 'Simulated bus ride')}</li>
        <li>${button('data', icon('Download') + t('下载衍生地图数据', 'Download derived map data'), '', 'plain')}</li>
      </ul>
      <h4>${t('创作', 'Credits')}</h4>
      <p>${t('灵感来自', 'Inspired by')} ${link('https://github.com/Robertboy18/caltech-explorer', 'Caltech Explorer')} · Three.js · Lucide · Manrope · ${t('原创配乐和环境声', 'Original score and ambience')} (Sound)</p>
      <p>${t('材质、天空和角色素材', 'Surface, sky and character assets')} · ${link('https://polyhaven.com/', 'Poly Haven')} · ${link('https://ambientcg.com/', 'ambientCG')} · ${link('https://static.makehumancommunity.org/about/license.html', 'MakeHuman')} · CC0</p>
      <a class="source" href="./credits.txt" download="irvine-credits.txt">${icon('Download')}${t('下载署名与许可', 'Credits and licenses')}</a>
      <div class="set-bottom">${button('settings', icon('Settings') + t('设置', 'Settings'))}${button('help', icon('CircleHelp') + t('帮助', 'Controls'))}</div>`,
      false,
      'about'
    )
  }
  private async copy(p: Place) {
    const url = new URL(location.href)
    url.hash = p.id
    url.search = this.profile.english ? '?en' : ''
    try {
      await navigator.clipboard.writeText(url.href)
      this.game.hud.toast(this.t('已复制地点链接', 'Link copied'), 'Copy')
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
        sky.minutes = irvineMinutes()
        sky.live = !sky.live
        sky.rate = 0
        this.time()
        break
      case 'settings':
        this.settings()
        break
      case 'language': {
        this.close()
        profile.english = !profile.english
        profile.save()
        const url = new URL(location.href)
        if (url.searchParams.has('en') || url.searchParams.has('zh') || url.searchParams.has('lang')) {
          for (const k of ['lang', 'en', 'zh']) url.searchParams.delete(k)
          try {
            history.replaceState(null, '', url)
          } catch {}
        }
        g.hud.mount()
        el('session').hidden = !g.games.active
        g.hud.setMusic(!g.music.paused)
        this.settings()
        break
      }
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
