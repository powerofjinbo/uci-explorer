import type { Guide, TFn } from './guide'
import { distance, type Point } from '../world/campus'

// Direct, publicly shareable links from the UCI Admissions virtual tour.
// The original player and imagery stay on the university's site. A place
// associates an area with a campus tour stop, not an exact camera pose.
const entries: [number, string, string, string, string][] = [
  [0, 'park', '奥德里奇公园', 'Aldrich Park', 'campus-highlights/aldrich-park'],
  [0, '', '体验式学习', 'Experiential Learning', 'campus-highlights/experiential-learning'],
  [0, 'alp', '食蚁兽学习馆', 'Anteater Learning Pavilion', 'campus-highlights/anteater-learning-pavilion'],
  [0, '', '创校庭院', 'Founders Court', 'campus-highlights/founders-court'],
  [
    0,
    'iseb',
    '跨学科科学与工程楼',
    'Interdisciplinary Science & Engineering Building',
    'campus-highlights/interdisciplinary-science-engineering-building',
  ],
  [0, 'science-library', '科学图书馆', 'Science Library', 'campus-highlights/science-library'],
  [0, 'student-center', '学生活动中心广场', 'Student Center Plaza', 'campus-highlights/student-center-plaza'],
  [0, '', 'RISE 中心', 'RISE Suite', 'campus-highlights/rise-suite'],
  [0, 'hill', 'The Hill 校园书店', 'The Hill Bookstore', 'campus-highlights/the-hill-bookstore'],
  [0, 'esports', '电竞馆', 'Esports Arena', 'campus-highlights/esports-arena'],
  [0, '', '创业中心', 'ANTrepreneur Center', 'campus-highlights/antrepreneur-center'],
  [0, 'flagpoles', '食蚁兽广场', 'Anteater Plaza', 'campus-highlights/anteater-plaza'],
  [0, 'basic-needs', '基本生活服务中心', 'Basic Needs Center', 'campus-highlights/basic-needs-center'],
  [0, '', '生态保护区', 'UCI Ecological Preserve', 'campus-highlights/uci-ecological-preserve'],
  [0, 'utc', '大学商业中心', 'University Center', 'campus-highlights/university-center'],
  [0, '', '纽波特海滩', 'Newport Beach', 'campus-highlights/newport-beach'],
  [1, 'middle-earth', '中土宿舍塔楼', 'Middle Earth Towers', 'residence-life/middle-earth-towers'],
  [1, 'brandywine', 'Brandywine 餐厅', 'Brandywine', 'residence-life/brandywine'],
  [1, 'mesa', 'Mesa Court 宿舍', 'Mesa Court Housing', 'residence-life/mesa-court-housing'],
  [1, 'anteatery', 'Anteatery 餐厅', 'Anteatery', 'residence-life/anteatery'],
  [1, 'arroyo', '学生花园', 'Ants in Your Plants Garden', 'residence-life/ants-in-your-plants-garden'],
  [1, 'arc', '校园运动中心', 'Anteater Recreation Center', 'residence-life/anteater-recreation-center'],
  [1, '', '宿舍样板间', 'Mock Dorm Room', 'residence-life/mock-dorm-room'],
  [2, '', '跨学科学习', 'Interdisciplinary Study', 'anteater-academics/interdisciplinary-study'],
  [
    2,
    'arts-plaza',
    '艺术学院',
    'Claire Trevor School of the Arts',
    'anteater-academics/claire-trevor-school-of-the-arts',
  ],
  [
    2,
    'bio3',
    '生物科学学院',
    'Charlie Dunlop School of Biological Sciences',
    'anteater-academics/charlie-dunlop-school-of-school-of-biological-sciences',
  ],
  [
    2,
    'merage',
    '商学院',
    'Paul Merage School of Business',
    'anteater-academics/paul-merage-school-of-business',
  ],
  [2, 'education', '教育学院', 'School of Education', 'anteater-academics/school-of-education'],
  [
    2,
    'engineering',
    '工程学院',
    'Henry Samueli School of Engineering',
    'anteater-academics/henry-samueli-school-of-engineering',
  ],
  [2, 'humanities', '人文学院', 'School of Humanities', 'anteater-academics/school-of-humanities'],
  [
    2,
    'bren-hall',
    '信息与计算机科学学院',
    'Donald Bren School of Information & Computer Sciences',
    'anteater-academics/donald-bren-school-of-information-computer-sciences',
  ],
  [
    2,
    '',
    '护理学院',
    'Sue & Bill Gross School of Nursing',
    'anteater-academics/sue-bill-gross-school-of-nursing',
  ],
  [
    2,
    '',
    '药学院',
    'School of Pharmacy & Pharmaceutical Sciences',
    'anteater-academics/school-of-pharmacy-pharmaceutical-sciences',
  ],
  [
    2,
    'rowland',
    '物理科学学院',
    'School of Physical Sciences',
    'anteater-academics/school-of-physical-sciences',
  ],
  [
    2,
    'social-ecology',
    '社会生态学院',
    'School of Social Ecology',
    'anteater-academics/school-of-pharmaceutical-sciences',
  ],
  [2, 'sst', '社会科学学院', 'School of Social Sciences', 'anteater-academics/school-of-social-sciences'],
  [2, 'law', '法学院', 'School of Law', 'anteater-academics/school-of-law'],
  [
    3,
    '',
    'Albrecht 药学实验室',
    'Albrecht Pharmaceutical Sciences Laboratory',
    'undergraduate-research-experiential-learning/albrecht-lab',
  ],
  [
    3,
    '',
    '交互图形与可视化实验室',
    'Interactive Graphics & Visualization ICS Lab',
    'undergraduate-research-experiential-learning/interactive-graphics-visualization-lab',
  ],
  [
    3,
    '',
    'Nicholas 生物科学实验室',
    'Nicholas Biological Sciences Lab',
    'undergraduate-research-experiential-learning/nicholas-lab',
  ],
  [
    3,
    '',
    'Chaput 药学实验室',
    'Chaput Pharmaceutical Sciences Lab',
    'undergraduate-research-experiential-learning/chaput-lab',
  ],
  [
    3,
    '',
    'Evans 化学研究实验室',
    'Evans Group Chemistry Research Lab',
    'undergraduate-research-experiential-learning/evans-groups-research-lab',
  ],
  [
    3,
    '',
    'Lara-Gonzalez 生物科学实验室',
    'Lara-Gonzalez Biological Sciences Lab',
    'undergraduate-research-experiential-learning/lara-gonzalez-lab',
  ],
  [
    3,
    '',
    'Nowick 化学实验室',
    'Nowick Group Chemistry Lab',
    'undergraduate-research-experiential-learning/nowick-lab',
  ],
]

export const panoramas = entries.map(([group, place, cn, en, path], index) => ({
  index,
  group,
  place,
  title: (t: TFn) => t(cn, en),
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
