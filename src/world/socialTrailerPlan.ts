import type {XY} from './surveySites'

// OIT's SSTR plan reads from Ring Mall towards the park (east to west).
// Rooms 102/103 are in the roadside trailer, rooms 100/101 on the bank.
// The two records share a directory number but have separate footprints.
export const west=-8.24,east=10.05,floor=5.292
export const north=-6.99,near=.33,far=2.73,south=10.05
export const northTrailer={
  id:157979889,a:north,b:near,split:-2.166,ridge:.682,peak:8.698,pitch:.0201,top:8.91,
}
export const southTrailer={
  id:157979890,a:far,b:south,split:.94,ridge:1.197,peak:8.714,pitch:.0212,top:8.714,
}
export type Trailer=typeof northTrailer
export const trailers=[northTrailer,southTrailer]
export const trailerOutline=({a,b}:Trailer):XY[]=>[[west,a],[east,a],[east,b],[west,b]]
export const roofHeight=(t:Trailer,u:number)=>t.peak-t.pitch*Math.abs(u-t.ridge)
export const panels={u:-7.802,v:-5.337,width:1.69,length:1.006,pitch:2.148,gap:.045}
