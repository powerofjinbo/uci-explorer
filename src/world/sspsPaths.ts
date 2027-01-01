import type {Path} from './campus'
import {outlineAt,sspsGrid,type XY} from './surveySites'
import {flightX,footZ,lastStep,mouth,spanX,w} from './sspsPlan'

// The map still needs both crossings, but their visible road and walkway
// already come from the graded SSPS geometry. Do not paint another path
// on the grass below them or add the generic arched bridge.
const custom=new WeakSet<Path>()
export const sspsSpan=(path:Path)=>custom.has(path)
export function reconcileSspsPaths(paths:Path[]){
  const local=(...points:XY[])=>outlineAt(sspsGrid,points)
  for(const path of paths){
    const p=path.p,n=p.length
    if(!n||p[0]<400||p[0]>560||p[1]< -209||p[1]> -101)continue
    const match=(x:number,z:number,a:number,b:number)=>p[0]===x&&p[1]===z&&p[n-2]===a&&p[n-1]===b
    if(path.k==='road'&&match(489.67,-146.34,486.24,-132.12)){
      path.p=[...local([1.32,mouth],[1.32,40.48]),...p.slice(-2)]
      path.w=7.92
      path.bridge=true
      custom.add(path)
    }
    if(path.k==='walk'&&match(470.91,-135.8,476.79,-150.98)){
      path.p=[...p.slice(0,2),...local([spanX(43.88),43.88],[spanX(mouth),mouth])]
      path.w=2.48
      path.bridge=true
      custom.add(path)
    }
    if(path.k==='walk'&&match(557.55,-103.86,413.79,-162.27)){
      path.p=[...p.slice(0,16),...local([10.26,36.57],[8.21,36.4],[5.43,footZ(5.43)],
        [flightX,footZ(flightX)],[-25.5,footZ(-25.5)]),...p.slice(-6)]
    }
    if(path.k==='stairs'&&match(467.24,-145.49,465.83,-140.19)){
      path.p=local([flightX,footZ(flightX)],[flightX,lastStep])
      path.w=2.12
    }
    if(path.k==='walk'&&match(422.85,-176.57,399.23,-183.72)){
      path.p=[...local(w.point(-69.46,25.66),w.point(-77.71,25.66)),...p.slice(2)]
      path.w=1.72
    }
  }
}
