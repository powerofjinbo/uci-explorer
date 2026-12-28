import type { Guide } from './guide'
import { distance, type Point } from '../world/campus'

// Direct, publicly shareable links from the UCI Admissions virtual tour.
// The original player and imagery stay on the university's site. A place
// associates an area with a campus tour stop, not an exact camera pose.
const entries: [number, string, string, string][] = [
  [0, 'park', 'Aldrich Park', 'campus-highlights/aldrich-park'],
  [0, '', 'Experiential Learning', 'campus-highlights/experiential-learning'],
  [0, 'alp', 'Anteater Learning Pavilion', 'campus-highlights/anteater-learning-pavilion'],
  [0, '', 'Founders Court', 'campus-highlights/founders-court'],
  [
    0,
    'iseb',
    'Interdisciplinary Science & Engineering Building',
    'campus-highlights/interdisciplinary-science-engineering-building',
  ],
  [0, 'science-library', 'Science Library', 'campus-highlights/science-library'],
  [0, 'student-center', 'Student Center Plaza', 'campus-highlights/student-center-plaza'],
  [0, '', 'RISE Suite', 'campus-highlights/rise-suite'],
  [0, 'hill', 'The Hill Bookstore', 'campus-highlights/the-hill-bookstore'],
  [0, 'esports', 'Esports Arena', 'campus-highlights/esports-arena'],
  [0, '', 'ANTrepreneur Center', 'campus-highlights/antrepreneur-center'],
  [0, 'flagpoles', 'Anteater Plaza', 'campus-highlights/anteater-plaza'],
  [0, 'basic-needs', 'Basic Needs Center', 'campus-highlights/basic-needs-center'],
  [0, '', 'UCI Ecological Preserve', 'campus-highlights/uci-ecological-preserve'],
  [0, 'utc', 'University Center', 'campus-highlights/university-center'],
  [0, '', 'Newport Beach', 'campus-highlights/newport-beach'],
  [1, 'middle-earth', 'Middle Earth Towers', 'residence-life/middle-earth-towers'],
  [1, 'brandywine', 'Brandywine', 'residence-life/brandywine'],
  [1, 'mesa', 'Mesa Court Housing', 'residence-life/mesa-court-housing'],
  [1, 'anteatery', 'Anteatery', 'residence-life/anteatery'],
  [1, 'arroyo', 'Ants in Your Plants Garden', 'residence-life/ants-in-your-plants-garden'],
  [1, 'arc', 'Anteater Recreation Center', 'residence-life/anteater-recreation-center'],
  [1, '', 'Mock Dorm Room', 'residence-life/mock-dorm-room'],
  [2, '', 'Interdisciplinary Study', 'anteater-academics/interdisciplinary-study'],
  [
    2,
    'arts-plaza',
    'Claire Trevor School of the Arts',
    'anteater-academics/claire-trevor-school-of-the-arts',
  ],
  [
    2,
    'bio3',
    'Charlie Dunlop School of Biological Sciences',
    'anteater-academics/charlie-dunlop-school-of-school-of-biological-sciences',
  ],
  [2, 'merage', 'Paul Merage School of Business', 'anteater-academics/paul-merage-school-of-business'],
  [2, 'education', 'School of Education', 'anteater-academics/school-of-education'],
  [
    2,
    'engineering',
    'Henry Samueli School of Engineering',
    'anteater-academics/henry-samueli-school-of-engineering',
  ],
  [2, 'humanities', 'School of Humanities', 'anteater-academics/school-of-humanities'],
  [
    2,
    'bren-hall',
    'Donald Bren School of Information & Computer Sciences',
    'anteater-academics/donald-bren-school-of-information-computer-sciences',
  ],
  [2, '', 'Sue & Bill Gross School of Nursing', 'anteater-academics/sue-bill-gross-school-of-nursing'],
  [
    2,
    '',
    'School of Pharmacy & Pharmaceutical Sciences',
    'anteater-academics/school-of-pharmacy-pharmaceutical-sciences',
  ],
  [2, 'rowland', 'School of Physical Sciences', 'anteater-academics/school-of-physical-sciences'],
  [2, 'social-ecology', 'School of Social Ecology', 'anteater-academics/school-of-pharmaceutical-sciences'],
  [2, 'sst', 'School of Social Sciences', 'anteater-academics/school-of-social-sciences'],
  [2, 'law', 'School of Law', 'anteater-academics/school-of-law'],
  [
    3,
    '',
    'Albrecht Pharmaceutical Sciences Laboratory',
    'undergraduate-research-experiential-learning/albrecht-lab',
  ],
  [
    3,
    '',
    'Interactive Graphics & Visualization ICS Lab',
    'undergraduate-research-experiential-learning/interactive-graphics-visualization-lab',
  ],
  [3, '', 'Nicholas Biological Sciences Lab', 'undergraduate-research-experiential-learning/nicholas-lab'],
  [3, '', 'Chaput Pharmaceutical Sciences Lab', 'undergraduate-research-experiential-learning/chaput-lab'],
  [
    3,
    '',
    'Evans Group Chemistry Research Lab',
    'undergraduate-research-experiential-learning/evans-groups-research-lab',
  ],
  [
    3,
    '',
    'Lara-Gonzalez Biological Sciences Lab',
    'undergraduate-research-experiential-learning/lara-gonzalez-lab',
  ],
  [3, '', 'Nowick Group Chemistry Lab', 'undergraduate-research-experiential-learning/nowick-lab'],
]

export const panoramas = entries.map(([group, place, title, path], index) => ({
  index,
  group,
  place,
  title,
  url: 'https://tour.admissions.uci.edu/uci/' + path,
}))
export function closestPanorama(guide: Guide, point: Point, place?: string) {
  let best = panoramas[0],
    nearest = Infinity
  for (const view of panoramas) {
    if (!view.place) continue
    if (view.place === place) return view
    const stop = guide.get(view.place)
    if (!stop) continue
    const d = Math.min(distance(stop.entry, point), distance(stop, point))
    if (d < nearest) {
      best = view
      nearest = d
    }
  }
  return best
}
