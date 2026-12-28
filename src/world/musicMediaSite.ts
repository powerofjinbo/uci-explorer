import {courtSurface} from './highBayGrade'
import {musicMediaGrid as grid,metric} from './surveySites'
import {plazaGrade} from './musicMediaPlaza'
import {studioGrade} from './musicMediaStudioGrade'
import {landingGrade} from './musicMediaLanding'
import {court,upper,underpass} from './musicMediaGrade'

studioGrade()
plazaGrade()
landingGrade()

export {court,upper,underpass,musicMediaBeds,flights} from './musicMediaGrade'

const a=courtSurface(court,grid,93)
const b=courtSurface(upper,grid,93)
const c=courtSurface(underpass,grid,93)
export function underMusicMedia(x:number,z:number,raw:number){
  return a.under(x,z,b.under(x,z,c.under(x,z,raw)))
}

// The bridge, middle gallery and lower slope overlap near the lift.
// Entering from a connected deck must not snap a walker to the roof of
// the next level. With no prior height a map pick gets the upper walk.
export function musicMediaLevel(x:number,z:number,previous?:number,ceiling=Infinity){
  if(Math.abs(x-grid.x)>93||Math.abs(z-grid.z)>93)return
  // The map rotation can put an exact station on the neighbouring side
  // of a two-metre lookup cell. Snap only at floating point precision.
  const [dx,dz]=metric(grid,x,z)
  const u=Math.round(dx*1e9)/1e9,v=Math.round(dz*1e9)/1e9
  const walk=court.level(u,v),landing=upper.level(u,v),bank=underpass.level(u,v)
  if(landing===undefined&&bank===undefined)
    return walk!==undefined&&walk<=ceiling?walk:undefined
  const connected=(h:number|undefined)=>h!==undefined&&h<=ceiling&&
    (previous===undefined||Math.abs(h-previous)<.637)
  if(connected(landing))return landing
  if(connected(walk))return walk
  if(connected(bank))return bank
}
