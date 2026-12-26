import type { TFn } from './guide'

export const rooms = {
  langson: 'library',
  'science-library': 'library',
  gateway: 'study',
  'engineering-hall': 'lecture',
  'bren-hall': 'computer',
  ics: 'computer',
  alp: 'lecture',
  esports: 'esports',
  'student-center': 'lounge',
  hill: 'store',
  brandywine: 'dining',
  anteatery: 'dining',
  'middle-earth': 'dorm',
  mesa: 'dorm',
  arc: 'rec',
  cac: 'gallery',
  barclay: 'theatre',
  'bren-events': 'arena',
} as const
export type RoomType = (typeof rooms)[keyof typeof rooms]
export const roomFor = (id: string): RoomType | undefined =>
  Object.hasOwn(rooms, id) ? rooms[id as keyof typeof rooms] : undefined
export const roomTitle = (t: TFn, k: RoomType) =>
  ({
    library: t('阅览室', 'Reading room'),
    study: t('自习室', 'Study room'),
    lecture: t('阶梯教室', 'Lecture hall'),
    computer: t('计算机教室', 'Computer lab'),
    esports: t('电竞区', 'Esports floor'),
    lounge: t('学生活动室', 'Student lounge'),
    store: t('校园书店', 'Bookshop'),
    dining: t('餐厅', 'Dining commons'),
    dorm: t('宿舍公共空间', 'Residence common room'),
    rec: t('健身房', 'Fitness studio'),
    gallery: t('展厅', 'Gallery'),
    theatre: t('剧场', 'Theater'),
    arena: t('篮球馆', 'Court'),
  })[k]
