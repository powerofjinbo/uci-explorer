import type { Game } from '../sim/game'
import { metres } from '../content/guide'
import { bearing, deltaAngle, distance } from '../world/campus'
import type { Input } from '../sim/motion'
import { Course, type CourseId } from './course'
import { FreeThrows } from './shoot'
import { ingredients, orders, questions, sample, type Question } from './quiz'
import { button, el, esc, fmtTime, icon, type Icon, key, tool } from '../ui/shared'
import '../ui/play.css'

export type ChallengeId = CourseId | 'shoot' | 'quiz' | 'cafe'
interface Option {
  title: string
  note: string
  icon: Icon
  lower: boolean
}
function catalogue(): Record<ChallengeId, Option> {
  return {
    ring: {
      title: 'Inner Ring sprint',
      note: 'Pedal a full lap through 16 gates',
      icon: 'Bike',
      lower: true,
    },
    sky: {
      title: 'Irvine from above',
      note: 'Control your altitude through 14 hoops',
      icon: 'Navigation',
      lower: true,
    },
    hunt: {
      title: 'Park scavenger hunt',
      note: 'Find 7 golden gems on foot',
      icon: 'Sparkles',
      lower: true,
    },
    shoot: {
      title: 'Bren free throws',
      note: 'Time five shots at Bren Events Center',
      icon: 'Dribbble',
      lower: false,
    },
    cafe: {
      title: 'Boba break',
      note: 'Mix five drinks in order',
      icon: 'GlassWater',
      lower: true,
    },
    quiz: {
      title: 'Know your UCI?',
      note: 'Five questions from the campus guide',
      icon: 'GraduationCap',
      lower: false,
    },
  }
}

export class Challenges {
  course?: Course
  shoot?: FreeThrows
  private quiz: Question[] = []
  private order: number[][] = []
  private step = 0
  private count = 0
  private points = 0
  private seconds = 0
  private answered = false
  private lastHUD = ''
  private shakeTimer = 0
  constructor(readonly game: Game) {}
  get active() {
    return !!this.course || !!this.shoot
  }
  get id() {
    return this.course?.id ?? (this.shoot ? 'shoot' : undefined)
  }
  private format(n: number, id: ChallengeId) {
    return catalogue()[id].lower ? fmtTime(n) : n + ' / 5'
  }
  menu() {
    const { game: g } = this
    const list = catalogue()
    const options = (Object.keys(list) as ChallengeId[]).map((id) => {
      const item = list[id]
      const best = g.profile.best[id]
      const score = best != null ? icon('Trophy') + ' ' + this.format(best, id) : ''
      return button(
        'play:' + id,
        '<i>' +
          icon(item.icon) +
          '</i><strong>' +
          item.title +
          '</strong><small>' +
          item.note +
          '</small><span>' +
          score +
          '</span><b>' +
          icon('ArrowUpRight') +
          '</b>',
        '',
        'challenge ' + id
      )
    })
    const resume = this.active
      ? '<div class="pause-row">' +
        button('close', icon('Play') + 'Resume', '', 'primary') +
        button('stop-game', icon('X') + 'End game', '', 'light') +
        '</div>'
      : ''
    g.panels.open(
      'games',
      'Campus games',
      'Gamepad2',
      resume + '<div class="challenge-list">' + options.join('') + '</div>',
      false,
      'challenge-panel'
    )
  }
  start(id: ChallengeId) {
    const { game: g } = this
    this.stop()
    g.close()
    g.cancel()
    this.count = this.step = this.points = this.seconds = 0
    this.answered = false
    if (id === 'quiz') {
      this.quiz = sample(questions(), 5)
      this.drawQuestion()
      return
    }
    if (id === 'cafe') {
      this.order = orders()
      this.drawDrink()
      return
    }
    g.exit()
    if (id === 'shoot') {
      g.enter(g.guide.get('bren-events')!)
      g.motion.teleport({ x: 0, z: -5.27, y: 0, mode: 'walk', pitch: -0.186, yaw: 0 })
      this.shoot = new FreeThrows(g.stage.interior!.scene)
    } else {
      this.course = new Course(id, g.world, g.stage.scene)
      g.motion.teleport(this.course.layout.start)
    }
    this.lastHUD = ''
    g.hud.active = true
    el('interface').classList.add('playing')
    el('interface').classList.toggle('shooting', !!this.shoot)
    el('session').hidden = false
    el('toast').hidden = true
    g.controls.reset()
    this.draw()
    g.invalidate()
  }
  stop() {
    this.course?.remove()
    this.course = undefined
    this.shoot?.dispose()
    this.shoot = undefined
    this.game.hud.active = false
    el('interface').classList.remove('playing', 'shooting')
    el('session').hidden = true
    el('session').replaceChildren()
    el('shot')?.remove()
    this.game.invalidate()
  }
  private complete(id: ChallengeId, value: number) {
    const { game: g } = this
    const item = catalogue()[id]
    const record = g.profile.record(id, value, item.lower)
    this.stop()
    g.panels.open(
      'results',
      item.title,
      item.icon,
      `
      <div class="medal">${icon('Trophy')}<strong>${this.format(value, id)}</strong>
        <p>${record ? 'A new personal best' : 'Personal best · ' + this.format(g.profile.best[id], id)}</p>
      </div>
      <div class="result-controls">
        ${button('play:' + id, icon('RotateCcw') + 'Play again', '', 'primary')}
        ${button('games', icon('Gamepad2') + 'Other games', '', 'light')}
        ${button('close', 'Explore campus', '', 'plain')}
      </div>`,
      false,
      'results'
    )
  }
  private drawQuestion() {
    const { game: g } = this,
      q = this.quiz[this.step]
    const options = q.choices
      .map((name, k) => button('answer:' + k, '<span>' + (k + 1) + '</span>' + esc(name), '', 'choice'))
      .join('')
    g.panels.open(
      'quiz',
      catalogue().quiz.title,
      'GraduationCap',
      `
      <div class="play-meta"><b>Question ${this.step + 1} / 5</b><span>${icon('Check')} ${this.points}</span></div>
      <h3 class="question">${esc(q.q)}</h3>
      <div class="choices">${options}</div>
      <div id="explain" hidden></div>`,
      false,
      'quiz-panel'
    )
    this.answered = false
  }
  private answer(n: number) {
    if (this.answered || n > 2 || n < 0 || this.game.panels.current !== 'quiz') return
    const q = this.quiz[this.step],
      { game: g } = this
    this.answered = true
    if (q.answer === n) this.points++
    document.querySelectorAll<HTMLButtonElement>('.choice').forEach((button, i) => {
      button.disabled = true
      if (i === q.answer) button.classList.add('yes')
      else if (i === n) button.classList.add('no')
    })
    const p = g.guide.get(q.source)!
    el('explain').hidden = false
    el('explain').innerHTML =
      '<p>' +
      esc(p.description) +
      '</p>' +
      button('next-question', (this.step === 4 ? 'See results' : 'Next') + icon('ArrowRight'), '', 'primary')
  }
  private drawDrink() {
    const { game: g } = this,
      names = ingredients()
    const list = this.order[this.step]
    const cups = list
      .map((v, j) => '<b data-flavour="' + v + '" data-step="' + j + '">' + names[v] + '</b>')
      .join('<i>→</i>')
    const options = names
      .map((v, i) =>
        button(
          'mix:' + i,
          '<i data-flavour="' +
            i +
            '">' +
            icon((['Coffee', 'GlassWater', 'Sparkles', 'CloudRain'] as const)[i]) +
            '</i>' +
            v +
            key(String(i + 1)),
          '',
          'ingredient'
        )
      )
      .join('')
    g.panels.open(
      'cafe',
      'Boba break',
      'GlassWater',
      `
      <div class="play-meta"><b>Order ${this.step + 1} / 5</b><span>${icon('Timer')} <strong id="order-time">${fmtTime(this.seconds)}</strong></span></div>
      <div class="recipe">${cups}</div>
      <div class="boba"><div class="straw"></div><div class="glass-cup"><i id="liquid"></i><b></b></div></div>
      <div class="mix-note" id="mix-note">Mix from left to right. A wrong ingredient adds 2 seconds.</div>
      <div class="ingredients">${options}</div>`,
      false,
      'drink-panel'
    )
    this.count = 0
  }
  private mix(n: number) {
    if (this.game.panels.current !== 'cafe') return

    if (this.order[this.step][this.count] !== n) {
      this.seconds += 2
      const note = el('mix-note')
      note.textContent = 'Out of order  +2 seconds'
      note.classList.add('wrong')
      clearTimeout(this.shakeTimer)
      this.shakeTimer = window.setTimeout(() => {
        note.classList.remove('wrong')
        note.textContent = 'Keep mixing in order'
      }, 900)
      return
    }
    const cell = document.querySelector<HTMLElement>('[data-step="' + this.count + '"]')!
    cell.classList.add('added')
    this.count++
    el('liquid').style.height = (90 * this.count) / this.order[this.step].length + '%'
    el('liquid').dataset.flavour = String(n)
    if (this.count >= this.order[this.step].length) {
      if (++this.step === this.order.length) this.complete('cafe', Math.max(0.1, this.seconds))
      else this.drawDrink()
    }
  }
  updateDrink(dt: number) {
    if (this.game.panels.current !== 'cafe' || (!this.count && !this.step)) return
    this.seconds += dt
    const node = el('order-time'),
      text = fmtTime(this.seconds)
    if (node.textContent !== text) node.textContent = text
  }
  key(code: string) {
    const menu = this.game.panels.current
    if (menu === 'quiz') {
      if (code === 'Enter' && this.answered) {
        this.action('next-question', '')
        return true
      }
      if (/^Digit[1-3]$/.test(code)) {
        this.answer(+code.slice(-1) - 1)
        return true
      }
    }
    if (menu === 'cafe' && /^Digit[1-4]$/.test(code)) {
      this.mix(+code.slice(-1) - 1)
      return true
    }
    if (!this.active || this.game.blocked) return false
    if (code === 'Escape' || code === 'KeyG') {
      this.menu()
      return true
    }
    if (code === 'KeyR' && this.course) {
      this.course.recover(this.game.motion)
      return true
    }
    if (this.shoot && (code === 'Space' || code === 'Enter')) {
      this.shoot.shoot()
      return true
    }
    return ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'KeyI', 'KeyP', 'KeyE', 'KeyN'].includes(code)
  }
  action(k: string, arg: string) {
    switch (k) {
      case 'games':
        this.menu()
        break
      case 'play':
        this.start(arg as ChallengeId)
        break
      case 'stop-game':
        this.stop()
        this.game.close()
        break
      case 'recover':
        this.course?.recover(this.game.motion)
        this.game.invalidate()
        break
      case 'throw':
        this.shoot?.shoot()
        break
      case 'mix':
        this.mix(+arg)
        break
      case 'answer':
        this.answer(+arg)
        break
      case 'next-question':
        if (!this.answered || this.game.panels.current !== 'quiz') return true
        if (++this.step >= 5) this.complete('quiz', this.points)
        else this.drawQuestion()
        break
      default:
        return false
    }
    return true
  }
  update(dt: number) {
    const { course, shoot, game: g } = this
    if (course) {
      const result = course.update(g.motion, dt)
      if (result === 'complete') this.complete(course.id, course.time)
    }
    if (shoot?.update(dt) === 'complete') this.complete('shoot', shoot.made)
  }
  control(input: Input, dt: number) {
    if (this.course) this.course.control(this.game.motion, input, dt)
  }
  draw() {
    if (!this.active) return
    const { game: g, course, shoot } = this,
      m = g.motion
    const node = el('session')
    const pause = tool('games', 'Pause', 'Pause')
    if (shoot) {
      if (!el('shot')) {
        const shot = document.createElement('div')
        shot.id = 'shot'
        shot.className = 'glass float'
        shot.innerHTML =
          '<div class="shot-range"><i id="green"></i><b id="power"></b></div>' +
          button('throw', icon('Dribbble') + 'Shoot' + key('Space'), '', 'gold') +
          '<small>Shoot when the pointer is in the green zone</small>'
        el('hud').append(shot)
      }
      el('power').style.left = shoot.marker * 100 + '%'
      el('green').style.left = shoot.target * 100 + '%'
      const fire = el('shot').querySelector('button')!
      fire.disabled = shoot.flying
      const label = shoot.result == null ? 'Free throws' : shoot.result ? 'Swish!' : 'Missed'
      const tag = [label, shoot.attempt, shoot.made].join()
      if (this.lastHUD === tag) return
      this.lastHUD = tag
      node.innerHTML =
        '<div class="round glass">' +
        icon('Dribbble') +
        '<b>' +
        label +
        ' · ' +
        Math.min(shoot.attempt + (shoot.result == null ? 1 : 0), 5) +
        '/5</b><strong>' +
        shoot.made +
        ' pts</strong>' +
        pause +
        '</div>'
    } else if (course) {
      const sky = course.id === 'sky',
        bike = course.id === 'ring'
      const tag = course.id + 'en'
      if (this.lastHUD !== tag) {
        this.lastHUD = tag
        const hint = bike
          ? 'Pedal forward. Release steering to follow the bend.'
          : sky
            ? 'Fly forward. Adjust altitude to pass through each hoop.'
            : 'Collect all 7 gold gems on the mini map.'
        node.innerHTML = `<div class="round glass"><i id="turn">${icon('ArrowUp')}</i>
          <span id="next-goal"></span><b id="taken"></b><strong id="split"></strong>
          ${tool('recover', 'RotateCcw', 'Reset to checkpoint, +3s R')}${pause}
          </div><div class="course-guide glass" id="course-guide">${hint}</div>`
      }
      const p = course.target,
        d = distance(m, p)
      const h = Math.round(p.y - m.y)
      el('turn').style.transform = 'rotate(' + deltaAngle(m.eyeHeading, bearing(m, p)) + 'rad)'
      el('next-goal').textContent =
        metres(d) + (sky && Math.abs(h) > 4 ? (h > 0 ? ' ↑' : ' ↓') + Math.abs(h) + ' m' : '')
      el('taken').textContent = course.taken.size + '/' + course.count
      el('split').textContent = fmtTime(course.time)
      el('course-guide').hidden = course.time > 5
    }
  }
}
