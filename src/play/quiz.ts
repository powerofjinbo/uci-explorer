export interface Question {
  q: string
  choices: string[]
  answer: number
  source: string
}
export function questions(): Question[] {
  return [
    {
      q: 'Which library has sections called the Drum and the Bar?',
      choices: ['Langson Library', 'Science Library', 'Gateway Study Center'],
      answer: 1,
      source: 'science-library',
    },
    {
      q: 'Which bridge crosses Campus Drive on the way to University Center?',
      choices: ['Mesa Court Bridge', 'Engineering Gateway', 'Watson Bridge'],
      answer: 2,
      source: 'watson',
    },
    {
      q: 'What is the building number for Donald Bren Hall?',
      choices: ['314', '303', '102'],
      answer: 0,
      source: 'bren-hall',
    },
    {
      q: 'What can you find in Physical Sciences Plaza?',
      choices: ['Jao Family Sculpture Garden', 'Infinity Fountain', 'The Hill'],
      answer: 1,
      source: 'infinity',
    },
    {
      q: 'Which dining hall sits below the Middle Earth towers?',
      choices: ['Brandywine', 'The Anteatery', 'University Center'],
      answer: 0,
      source: 'brandywine',
    },
    {
      q: 'Which tower has distinctive cross-bracing up high?',
      choices: ['Aldrich Hall', 'Social Science Tower', 'Engineering Tower'],
      answer: 2,
      source: 'engineering',
    },
    {
      q: 'What was Aldrich Park originally called?',
      choices: ['Anteater Park', 'Central Park', 'Ring Park'],
      answer: 1,
      source: 'park',
    },
    {
      q: 'Where are the climbing wall and Aquatics Plaza?',
      choices: ['ARC', 'Bren Events Center', 'Student Center'],
      answer: 0,
      source: 'arc',
    },
    {
      q: 'Which building houses the Esports Arena?',
      choices: ['Donald Bren Hall', 'Student Center', 'Calit2'],
      answer: 1,
      source: 'esports',
    },
    {
      q: 'Which loop winds through the lawns and trees inside Aldrich Park?',
      choices: ['Campus Drive', 'Ring Mall', 'Inner Ring'],
      answer: 2,
      source: 'inner',
    },
    {
      q: 'Which plaza between two rows of trees is next to Langson Library?',
      choices: ['Gateway Plaza', 'Arts Plaza', 'Social Sciences Plaza'],
      answer: 0,
      source: 'gateway-plaza',
    },
    {
      q: 'Which venue was originally called Village Theatre?',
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

export const ingredients = () => ['Tea', 'Milk', 'Boba', 'Ice']
export function orders(rng = Math.random) {
  // Each round includes a fresh sequence without duplicate ingredients.
  return [2, 3, 3, 4, 4].map((n) => sample([0, 1, 2, 3], n, rng))
}
