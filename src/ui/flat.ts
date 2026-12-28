import type { Campus } from '../world/campus'
import { Guide, type Place, metres } from '../content/guide'
import type { Profile } from '../sim/profile'
import { line, Pathfinder } from '../sim/pathfinder'
import { Cartography, type Overlay } from './cartography'
import { button, credit, el, esc, icon, kindIcon, link, tool } from './shared'
import { distance } from '../world/campus'

// The searchable campus guide still works when the browser cannot make a
// WebGL 2 context (embedded viewers, remote desktops and older devices).
export function plainMap(world: Campus, profile: Profile, unavailable = true) {
  const guide = new Guide(world),
    map = new Cartography(world, guide)
  const player = { x: -8, z: 71, altitude: 0, eyeHeading: 0, flying: false }
  const overlay: Overlay = { carts: [], target: undefined, waypoints: [], route: [], player }
  const ui = el('interface')
  const retry = new URL(location.href)
  retry.searchParams.delete('flat')
  const options =
    tool('flat-plus', 'Plus', 'Zoom in') +
    tool('flat-minus', 'Minus', 'Zoom out') +
    tool('flat-home', 'House', 'Overview') +
    tool('flat-locate', 'LocateFixed', 'Center on my position')
  function render() {
    const reference = link('https://map.uci.edu/', 'Official campus map' + icon('ArrowUpRight'))
    ui.innerHTML = `<div id="dialog" class="flat">
      <section class="panel map-panel">
        <header><div><img width="32" height="32" alt="" src="./mark.svg"><h2>UC Irvine · Campus map</h2></div>
          ${button('retry', icon('RotateCcw') + '3D', 'Try 3D', 'flat-retry')}</header>
        <div class="panel-body">
          <div class="atlas">
            <canvas id="atlas" aria-label="Campus map. Pan, zoom or select a place."></canvas><div class="map-north glass">↑ N</div>
            <div class="zoomers">${options}</div>${credit()}
          </div>
          <aside class="directory">
            <label class="map-search">${icon('Search')}<input id="search" type="search" autocomplete="off" aria-label="Search places" placeholder="Name, abbreviation or building number"></label>
            <div class="list-meta"><span>Visited <b id="flat-count">${profile.seen.size}</b>/${guide.stops.length}</span>${reference}</div>
            <div id="places"></div>
            <div id="selected" hidden></div>
          </aside>
        </div>
        ${unavailable ? '<small class="flat-info">WebGL 2 is unavailable. You can still search the 2D map, read the guide and plan game routes.</small>' : ''}
      </section></div>`
    map.open(el('atlas'), overlay, choose)
    const search = el<HTMLInputElement>('search')
    search.addEventListener('input', list)
    search.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && results[0]) choose(results[0])
    })
    list()
  }
  let selected: Place | undefined,
    results: Place[] = [],
    finder: Pathfinder | undefined
  function list() {
    selected = undefined
    const term = el<HTMLInputElement>('search').value
    el('selected').hidden = true
    el('places').hidden = false
    results = guide.query(term)
    el('places').innerHTML =
      results
        .map((p) =>
          button(
            'flat-pick:' + p.id,
            '<i data-kind="' +
              p.kind +
              '">' +
              icon(kindIcon[p.kind]) +
              '</i><div><strong>' +
              esc(p.name) +
              '</strong><small>' +
              esc(p.no ? '#' + p.no : '') +
              '</small></div>' +
              icon(profile.seen.has(p.id) ? 'CircleCheck' : 'ChevronRight'),
            p.name,
            'place-row'
          )
        )
        .join('') || '<p class="empty">No matches</p>'
    map.filter(term ? results : undefined)
    map.select()
  }
  function choose(p: Place) {
    selected = p
    el<HTMLInputElement>('search').blur()
    el('places').hidden = true
    el('selected').hidden = false
    const detail = p.description
    const name = p.name
    el('selected').innerHTML = `<article class="place-card">
      ${button('flat-back', icon('ChevronLeft') + 'Back', '', 'back-map')}
      <h3>${esc(name)}</h3>
      <div class="loc">${esc([p.no ? '#' + p.no : '', metres(distance(player, p.entry))].filter(Boolean).join(' · '))}</div>
      <p>${esc(detail)}</p>
      <div class="place-actions">
        ${button('flat-jump', icon('MapPin') + 'Go here', '', 'primary')}
        ${button('flat-route', icon('Route') + 'Route', '', 'light')}
      </div>
      ${p.source ? link(p.source, 'Source' + icon('ExternalLink'), 'source') : ''}
      </article>`
    el('selected').scrollTop = 0
    map.select(p)
  }
  ui.addEventListener('click', (e) => {
    const action = (e.target as Element).closest<HTMLElement>('[data-action]')?.dataset.action
    if (!action) return
    const [k, arg] = action.split(':')
    switch (k) {
      case 'retry':
        location.href = retry.href
        break
      case 'flat-plus':
        map.zoom(1.5)
        break
      case 'flat-minus':
        map.zoom(1 / 1.5)
        break
      case 'flat-home':
        overlay.route = []
        overlay.target = undefined
        list()
        map.home()
        break
      case 'flat-locate':
        map.locate()
        break
      case 'flat-back':
        list()
        break
      case 'flat-pick':
        choose(guide.get(arg)!)
        break
      case 'flat-jump':
        if (selected) {
          Object.assign(player, selected.entry)
          if (selected.featured) profile.visit(selected.id)
          el('flat-count').textContent = String(profile.seen.size)
          overlay.route = []
          overlay.target = undefined
          list()
          map.locate()
        }
        break
      case 'flat-route':
        if (selected) {
          finder ??= new Pathfinder(world)
          const pts = finder.find(player, selected.entry)
          overlay.route = pts ? line(pts) : []
          overlay.target = selected.entry
          map.fit(player, selected.entry)
        }
        break
    }
  })
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') list()
  })
  render()
  const place = guide.get(location.hash.slice(1))
  if (place) choose(place)
  el('splash').hidden = true
}
