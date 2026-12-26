import type { TFn } from '../content/guide'

export interface Question {
  q: string
  choices: string[]
  answer: number
  source: string
}
export function questions(t: TFn): Question[] {
  return [
    {
      q: t(
        '哪座图书馆的两部分被称作“鼓”和“长条”？',
        'Which library has sections called the Drum and the Bar?'
      ),
      choices: ['Langson Library', 'Science Library', 'Gateway Study Center'],
      answer: 1,
      source: 'science-library',
    },
    {
      q: t(
        '想走到 UTC 买点心，哪座天桥可以跨过 Campus Drive？',
        'Which bridge crosses Campus Drive on the way to University Center?'
      ),
      choices: ['Mesa Court Bridge', 'Engineering Gateway', 'Watson Bridge'],
      answer: 2,
      source: 'watson',
    },
    {
      q: t('Donald Bren Hall 的楼号是哪一个？', 'What is the building number for Donald Bren Hall?'),
      choices: ['314', '303', '102'],
      answer: 0,
      source: 'bren-hall',
    },
    {
      q: t('物理科学广场上是哪一处景点？', 'What can you find in Physical Sciences Plaza?'),
      choices: ['Jao Family Sculpture Garden', 'Infinity Fountain', 'The Hill'],
      answer: 1,
      source: 'infinity',
    },
    {
      q: t(
        '在 Middle Earth 的宿舍塔楼下能找到哪家餐厅？',
        'Which dining hall sits below the Middle Earth towers?'
      ),
      choices: ['Brandywine', 'The Anteatery', 'University Center'],
      answer: 0,
      source: 'brandywine',
    },
    {
      q: t('哪栋楼的高处能看到标志性的交叉支撑？', 'Which tower has distinctive cross-bracing up high?'),
      choices: ['Aldrich Hall', 'Social Science Tower', 'Engineering Tower'],
      answer: 2,
      source: 'engineering',
    },
    {
      q: t('Aldrich Park 以前叫什么？', 'What was Aldrich Park originally called?'),
      choices: ['Anteater Park', 'Central Park', 'Ring Park'],
      answer: 1,
      source: 'park',
    },
    {
      q: t('想去攀岩或游泳，可以去哪座活动中心？', 'Where are the climbing wall and Aquatics Plaza?'),
      choices: ['ARC', 'Bren Events Center', 'Student Center'],
      answer: 0,
      source: 'arc',
    },
    {
      q: t('UCI 的电竞馆藏在哪座建筑里？', 'Which building houses the Esports Arena?'),
      choices: ['Donald Bren Hall', 'Student Center', 'Calit2'],
      answer: 1,
      source: 'esports',
    },
    {
      q: t(
        '哪条环路在公园草地与树林之间穿行？',
        'Which loop winds through the lawns and trees inside Aldrich Park?'
      ),
      choices: ['Campus Drive', 'Ring Mall', 'Inner Ring'],
      answer: 2,
      source: 'inner',
    },
    {
      q: t(
        '图书馆旁两排树中间的广场叫什么？',
        'Which plaza between two rows of trees is next to Langson Library?'
      ),
      choices: ['Gateway Plaza', 'Arts Plaza', 'Social Sciences Plaza'],
      answer: 0,
      source: 'gateway-plaza',
    },
    {
      q: t('哪座剧场的前身是 Village Theatre？', 'Which venue was originally called Village Theatre?'),
      choices: ['Winifred Smith Hall', 'Irvine Barclay Theatre', 'Claire Trevor Theatre'],
      answer: 2,
      source: 'trevor',
    },
  ]
}
export function sample<T>(list: T[], n: number, rng = Math.random) {
  const deck = [...list]
  for (let j = 0; j < n; j++) {
    const i = Math.floor(rng() * (deck.length - j)) + j
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck.slice(0, n)
}

export const ingredients = (t: TFn) => [
  t('茶底', 'Tea'),
  t('鲜奶', 'Milk'),
  t('珍珠', 'Boba'),
  t('冰块', 'Ice'),
]
export function orders(rng = Math.random) {
  // Each round includes a fresh sequence without duplicate ingredients.
  return [2, 3, 3, 4, 4].map((n) => sample([0, 1, 2, 3], n, rng))
}
