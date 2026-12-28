import { barVia, via, onAxis, physical } from '../world/terraces'
import { distance, type Point } from '../world/campus'
import type { Weather } from '../world/sky'
import type { TFn } from './guide'

export interface Vista extends Point {
  id: string
  name: string
  cn: string
  // A crossing can have two walkable decks at one plan position.
  y?: number
  yaw: number
  pitch: number
  time: number
  weather: Weather
}

function vista(
  id: string,
  name: string,
  cn: string,
  [x, z]: [number, number],
  yaw: number,
  pitch: number,
  time: number,
  weather: Weather = 'clear'
): Vista {
  return { id, name, cn, x, z, yaw, pitch, time, weather }
}

// All gallery thumbnails are frames rendered from these exact poses in
// the explorable campus. Keep the focal length and eye height in Motion.
export const vistas: Vista[] = [
  vista('gateway', 'Gateway Plaza', 'Gateway 广场', via(154.2, 0.18), 0.642, -0.08, 930),
  vista('roses', 'Wilkening Rose Garden', '玫瑰园', via(365.269, 1.276), 0.656, 0.031, 740),
  vista('barclay', 'Barclay Theatre', '剧院灯火', barVia(-0.8, 22.432), -0.154, -0.245, 1210),
  vista('infinity', 'Infinity Fountain', '无穷喷泉', onAxis(physical, 7.4, 0.126), -2.635, 0.052, 930),
  vista('promenade', 'Library Walk', '图书馆林荫道', via(189.1, 0.33), 0.64, 0.016, 920),
  vista('aldrich', 'Aldrich Hall', '奥德里奇行政楼', via(303.96, -1.178), -0.924, -0.28, 615),
  vista('robots', 'Delivery Robots', '配送机器人', via(271.42, 24.68), -0.626, 0.094, 504),
  vista('watson', 'Watson Bridge', '沃森天桥', via(410.64, 1.548), 0.658, 0.018, 576),
  vista('langson', 'Langson Library', '兰森图书馆', via(205.1, 7.6), 2.16, -0.217, 885),
  vista('study', 'Gateway Study Center', 'Gateway 自习中心', via(154.91, -16.678), -0.122, -0.228, 930),
  vista('park', 'Aldrich Park', '奥德里奇公园', [-8, 71], -0.07, 0.015, 964),
  vista('inner-ring', 'Inner Ring Road', '公园内环道', [32, -136], 1.84, 0.03, 910),
  vista('rowland', 'Rowland Hall', '罗兰楼晨光', onAxis(physical, -38.2, -1.57), -2.17, -0.263, 586),
  vista('reines', 'Frederick Reines Hall', '莱因斯楼', onAxis(physical, -70.12, 19.09), 1.218, -0.296, 930),
  vista('spiral', 'Spiral Ramp', '螺旋坡道', via(499, 8.414), -3.035, -0.069, 693),
  vista('utc', 'University Center', '大学城商业区', via(491.32, 19.911), 2.015, -0.089, 770),
  vista('rain', 'Rain on Ring Mall', '雨中林荫道', via(189.1, 0.33), 0.64, 0.017, 895, 'rain'),
  vista('sunset', 'Gateway at Dusk', '广场暮色', via(154.2, 0.221), 0.642, -0.079, 1155),
  vista('twilight', 'Bridge at Twilight', '晚霞与天桥', via(442.36, 1.67), -2.444, 0.024, 1176),
  vista('lamps', 'Library Lights', '图书馆夜色', via(189.1, 0.33), 0.64, 0.017, 1280),
  vista('science', 'Science Library', '科学图书馆东立面', [-275.847, 6.538], -1.5863, -0.1988, 535),
  vista('rotunda', 'Science Library courtyard', '科学图书馆圆形中庭', [-360.889, 1.318], 2.0003, -0.3141, 775),
  vista('science-dusk', 'Reading rooms', '科学图书馆阅览室', [-269.997, 6.231], -1.6017, -0.1666, 1208),
  vista('alp', 'Anteater Learning Pavilion', 'ALP 露天庭院', [-171.446, -96.953], 0.5364, -0.1697, 789),
  vista('pavilion', 'ALP west stairs', 'ALP 西侧玻璃楼梯', [-193.768, -160.561], 2.0489, -0.2862, 928),
  vista('lecture', 'ALP lecture halls', 'ALP 椭圆讲堂', [-201.732, -107.277], 0.905, -0.2158, 826),
  vista('alp-dusk', 'ALP terrace', 'ALP 连廊灯光', [-174.769, -94.385], 0.7409, -0.1708, 1195),
  vista('social', 'Social Sciences from Ring Mall', '社科区双层广场', [281.262, -18.120], -0.5932, -0.2200, 616),
  vista('tower', 'Social Science Tower', '社科塔与遮阳板', [231.397, -22.692], 0.0785, -0.2827, 911),
  vista('ssh', 'Social Science Hall', '社科讲堂与棕榈庭院', [233.780, -39.688], 2.2649, -0.1443, 845),
  vista('ssl', 'Social Science Laboratory', '社科实验楼东梯', [280.553, -35.936], -2.5744, -0.1588, 589),
  vista('canopies', 'Social Sciences courtyard', '社科区西侧休憩庭院', [183.622, -24.354], 1.0411, -0.1756, 725),
  vista('plaza', 'Social Science Plaza', '社会科学广场', [329.998, -85.967], -0.6004, -0.216, 784),
  vista('schonfeld', 'Schonfeld Memorial Fountain', '舍恩菲尔德纪念喷泉', [318.444, -100.487], -0.9387, -0.1263, 658),
  vista('sslh', 'Social Science Lecture Hall', '社会科学讲堂', [262.458, -123.008], 0.7388, -0.2028, 792),
  vista('sspb', 'Social Science Plaza B', '社科广场 B 座', [318.79, -89.109], 0.6515, -0.24, 808),
  vista('bridges', 'Plaza stair tower and bridges', '广场楼梯塔与三层连桥', [320.214, -93.35], 0.1486, -0.417, 835),
  vista('sbsg', 'Social & Behavioral Sciences Gateway', '社会与行为科学楼', [380.621, -115.162], -0.6792, -0.228, 920),
  vista('sbsg-east', 'Gateway east facade', '弧形东墙与树阵', [400.498, -149.865], -1.8312, -0.1678, 638),
  vista('sbsg-stairs', 'Gateway glass stair tower', '外楼梯与彩色玻璃', [334.003, -139.316], -0.1604, -0.609, 895),
  vista('se', 'Social Ecology', '社会生态楼西庭', [307.156, -16.621], 1.2765, -0.0332, 927),
  vista('se2', 'Social Ecology II', '社会生态二号楼', [290.469, -63.125], 1.3972, -0.0257, 768),
  vista('se2-cross', 'Social Ecology II north bridge', '二号楼北侧连桥', [340.575, -92.828], 2.6952, -0.3212, 770),
  vista('student', 'Student Center terrace entrance', '学生中心露台主入口', [28.115, -336.840], -0.1680, -0.254, 716),
  vista('west-court', 'West Courtyard', '西庭与餐厅外廊', [-16.475, -373.791], 2.2145, -0.0775, 820),
  vista('doheny', 'Doheny Patio', '多亨尼露台', [-15.105, -396.955], -2.4750, -0.0832, 863),
  vista('mesa-bridge', 'Mesa Court Bridge', '梅萨步行桥', [-58.949, -428.710], 2.0652, -0.1642, 894),
  vista('terrace-stage', 'Student Center stage', '学生中心露天舞台', [42.439, -312.057], -1.7687, -0.1017, 637),
  vista('student-south', 'Student Center South', '学生中心南楼', [37.299, -262.390], -0.7616, -0.2335, 661),
  vista('ma-garden', 'Ma Garden', 'Ma Garden 下沉庭院', [59.815, -286.464], 0.6568, -0.0825, 783),
  vista('hill', 'The Hill on Ring Mall', '环路书店 The Hill', [37.241, -254.570], 0.5448, -0.0352, 739),
  vista('hill-stairs', 'Bookstore stairs on Pereira Drive', '书店北侧弧窗与双梯', [134.289, -328.762], -1.4202, 0.1385, 625),
  vista('cafe', 'Café garden', '咖啡店的廊架与花池', [71.594, -262.376], 2.5156, 0.0713, 734),
  vista('ccc', 'Cross-Cultural Center', '跨文化中心入口', [72.144, -238.623], 2.5856, -0.034, 826),
  vista('ccc-studio', 'Cross-Cultural Center studio', '跨文化中心下层门廊', [68.328, -215.507], 2.7608, -0.102, 960),
  vista('ss2', 'Student Services II', '学生服务二号楼', [10.024, -247.253], 2.6358, -0.313, 915),
  vista('counseling', 'Counseling Center', '心理咨询中心', [61.956, -229.143], -1.3064, -0.077, 640),
  vista('career', 'Division of Career Pathways', '职业发展中心', [58.049, -228.959], -2.4990, -0.091, 624),
  vista('croul', 'Croul Hall', '克劳尔楼与圆形露台', [-123.297, 232.615], -1.7629, -0.179, 656),
  vista('croul-lobby', 'Croul Hall lobby stair', '克劳尔楼玻璃楼梯', [-152.221, 237.870], -1.3887, -0.397, 689),
  vista('samueli', 'ISEB west stairs', 'ISEB 西侧折墙', [-174.115, 327.051], 1.4601, -0.376, 892),
  vista('iseb', 'Samueli courtyard', 'ISEB 连桥庭院', [-130.150, 302.949], 2.0506, -0.2227, 1037),
  vista('engineering', 'Engineering Tower', '工程塔', [108.393, 168.551], 0.908, -0.393, 965),
  vista('ics', 'ICS courtyard', '计算机科学楼中庭', [119.908, 158.380], -2.2583, -0.1243, 550),
  vista('engineering-hall', 'Engineering Hall', '工程学院玻璃楼梯', [167.371, 211.124], -2.2331, -0.382, 996),
  vista('calit2', 'Calit2 atrium', 'Calit2 拱顶', [165.993, 313.626], -1.9853, -0.431, 643),
  vista('bren', 'Donald Bren Hall', '布伦楼', [81.331, 241.509], -2.832, -0.342, 651),
  vista('grove', 'Aldrich Park canopy', '奥德里奇公园林下', [87, 23], -1.3308, -0.0636, 1087),
  vista('gateway-ramp', 'Gateway Plaza ramp', 'Gateway 广场坡道', [107.4214, -211.1454], 2.21006, -0.04422, 548),
  vista('jao-bridge', 'Ring Mall underpass', '环路桥下通道', [-20.88, -230.3], -0.03236, 0.02915, 772),
  { ...vista('jao-vault', 'Beneath Ring Mall', '人文桥拱下', [-21.7052, -253.1896], -3.121, -0.121, 761), y: -8.323 },
  vista('jao', 'Jao Family Sculpture Garden', '饶氏雕塑园', [-14.255, -182.14], -1.26827, 0.1332, 718),
  vista('jao-li-bai', 'Li Bai raising a cup', '李白举杯', [-22.0158, -181.1904], -2.92, 0.04954, 934),
  vista('jao-magu', 'Magu offering longevity', '麻姑献寿', [-24.9906, -188.015], -2.3, -0.0052, 569),
  vista('jao-qu-yuan', 'Qu Yuan by the stone stream', '石溪旁的屈原', [-20.1244, -191.7326], -1.77498, 0.268, 713),
  vista('jao-lao-zi', 'Seated Lao Zi', '老子坐像', [-28.95, -197.3074], -1.56999, 0.151, 655),
  vista('bio-steps', 'McGaugh Hall steps', '麦高楼前广场阶梯', [-219, 12.39], 2.46547, -0.14917, 660),
  vista('bio-north', 'BC\'s Cavern terrace', 'BC\'s Cavern 露台阶梯', [-170.5, 15.38], 1.56756, 0.44815, 740),
  vista('bio-cafe', 'Starbucks at Biological Sciences', '生科广场星巴克', [-266.68, 101.09], 2.63074, -0.0102, 816),
  vista('brandywine', 'Brandywine & Middle Earth Towers', 'Brandywine 与中土双塔', [288, 87], 0.97238, -0.309, 949),
  vista('brandywine-hall', 'Brandywine entrance', 'Brandywine 餐厅入口', [298.18, 78.43], 0.90466, -0.17716, 957),
  vista('engineering-entry', 'Engineering Hall entrance', '工程楼金色雨棚', [159.96, 221.08], -1.97976, -0.11683, 692),
]
export const collections = [
  { id: 'all', cn: '全部', name: 'All', tiny: 'All', compact: '全部' },
  { id: 'landmarks', cn: '建筑', name: 'Landmarks', tiny: 'Landmarks', compact: '建筑' },
  { id: 'gardens', cn: '花园与步道', name: 'Gardens & walks', tiny: 'Gardens', compact: '花园' },
  { id: 'life', cn: '校园生活', name: 'Campus life', tiny: 'Life', compact: '生活' },
  { id: 'light', cn: '光影与天气', name: 'Light & weather', tiny: 'Light', compact: '光影' },
] as const
export function collectionOf(id: string) {
  if (id.startsWith('jao-') || ['promenade', 'park', 'roses', 'infinity', 'inner-ring', 'gateway-ramp', 'jao', 'grove', 'canopies', 'mesa-bridge', 'ma-garden'].includes(id)) return 'gardens'
  if (['robots', 'watson', 'spiral', 'utc', 'west-court', 'doheny', 'terrace-stage', 'cafe', 'bio-cafe', 'bio-north', 'brandywine-hall'].includes(id)) return 'life'
  if (['barclay', 'rain', 'sunset', 'twilight', 'lamps', 'science-dusk', 'alp-dusk'].includes(id)) return 'light'
  return 'landmarks'
}
// Several scenes share an identical camera location. Use time and
// weather to disambiguate, without changing the physical search radius.
export function nearestVista(p: Point, limit = 32, minutes?: number, weather?: Weather) {
  let current: Vista | undefined
  let score = Infinity
  for (const v of vistas) {
    const d = distance(v, p)
    if (d >= limit) continue
    const t = minutes == null ? 0 : Math.abs(v.time - minutes)
    const q = d + (weather != null && v.weather !== weather ? 1.01 : 0) + Math.min(t, 1440 - t) * 0.0015
    if (q < score) {
      score = q
      current = v
    }
  }
  return current
}
export function vistaName(v: Vista, t: TFn) {
  return t(v.cn, v.name)
}
export function campusImage(name: string) {
  const files = (globalThis as { uciLocalFiles?: Record<string, string> }).uciLocalFiles
  return files?.[name] ? 'data:image/webp;base64,' + files[name] : './data/' + name
}
