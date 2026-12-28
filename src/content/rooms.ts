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
export const roomTitle = (k: RoomType) =>
  ({
    library: 'Reading room',
    study: 'Study room',
    lecture: 'Lecture hall',
    computer: 'Computer lab',
    esports: 'Esports floor',
    lounge: 'Student lounge',
    store: 'Bookstore',
    dining: 'Dining commons',
    dorm: 'Residence common room',
    rec: 'Fitness studio',
    gallery: 'Gallery',
    theatre: 'Theater',
    arena: 'Court',
  })[k]
