import { writeFileSync, mkdirSync } from 'node:fs'
import { modules, createCampus } from '../tests/load.mjs'

const [{ Campus }, { Guide, tours, kindLabel }, { codes }, { roomFor, roomTitle }] = await modules(
  'world/campus',
  'content/guide',
  'content/directory',
  'content/rooms'
)
const guide = new Guide(createCampus(Campus))
const zh = (s) => s
const table = (titles, rows) => {
  const line = (items) =>
    '| ' + items.map((s) => String(s || '—').replaceAll('|', '&#124;')).join(' | ') + ' |'
  return [line(titles), line(titles.map(() => '---')), ...rows.map(line)].join('\n')
}
const fragment = (id) => '`#' + id + '`'
const lines = [
  '# UC Irvine Explorer · 校园目录',
  '[回到项目](../README.md) · [地图制作与资料](data.md) · [校方地图](https://map.uci.edu/)',
  '本版有 ' +
    guide.places.length +
    ' 个可搜索地点，包含校园周边的建筑和交通站点。按 `M` 后输入中文、英文、简称或楼号。也可以把下表中的 `#` 片段加到游戏地址末尾，直接前往。已有片段时，请先替换原片段。',
  '例如 `#bren-hall` 到达 Donald Bren Hall 门口，`#inside/bren-hall` 进入示意教室。中文名用于游戏检索，查实地位置请以学校地图为准。',
  '## 导览',
  ...tours.map(
    (t) =>
      '### ' +
      t.cn +
      ' · ' +
      t.en +
      ' ' +
      fragment('tour/' + t.id) +
      '\n\n' +
      t.ids.map((id) => guide.get(id).short).join(' → ')
  ),
  '## 打卡地点',
  table(
    ['楼号', '简称', '名称和出处', '中文', '类别', '可进入的示意空间', '地址片段'],
    guide.stops.map((p) => [
      p.no,
      codes[p.no],
      '[' + p.name + '](' + p.source + ')',
      p.cn,
      kindLabel(zh, p.kind),
      roomFor(p.id) ? roomTitle(zh, roomFor(p.id)) : '',
      fragment(p.id),
    ])
  ),
]
const transit = guide.places
  .filter((p) => p.id.startsWith('stop-'))
  .sort((a, b) => (a.lineIndex ?? 99) - (b.lineIndex ?? 99))
const rest = guide.places.filter((p) => !p.featured && !transit.includes(p))
const numbered = rest.filter((p) => p.no).sort((a, b) => a.no.localeCompare(b.no, 'en', { numeric: true }))
const other = rest.filter((p) => !p.no).sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))
lines.push(
  '## 校车站',
  '游戏中的环线从大学中心南站出发，绕行一圈后回到原站。没有序号的站点只在地图上标记。按 `U` 从附近的环线站上车，实际乘车请查 [Anteater Express](https://shuttle.uci.edu/)。',
  table(
    ['游戏站序', '名称', '中文', '地址片段'],
    transit.map((p) => [p.lineIndex == null ? '' : p.lineIndex + 1, p.short, p.cn, fragment(p.id)])
  ),
  '## 其他有楼号的地点',
  table(
    ['楼号', '简称', '名称', '中文', '地址片段'],
    numbered.map((p) => [p.no, codes[p.no], p.name, p.cn, fragment(p.id)])
  ),
  '## 其他建筑和周边地点',
  table(
    ['名称', '中文', '地址片段'],
    other.map((p) => [p.name, p.cn, fragment(p.id)])
  ),
  '地图数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。本文件由 `node scripts/directory.mjs` 根据游戏中的地点表生成。'
)
mkdirSync('docs', { recursive: true })
writeFileSync('docs/directory.md', lines.join('\n\n') + '\n')
