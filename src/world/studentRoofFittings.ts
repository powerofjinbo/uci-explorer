import type {Section} from './construction'
import type {XY} from './surveySites'
import {rect} from './plazaPlan'
import {ALUMINUM,LOUVER,PERFORATED_STEEL,type XYZ} from './mesh'
import {falls,membrane,membraneY} from './studentMembrane'
import {ink,graphite} from './studentDetails'

const aluminium='#acaba4',flashing='#857d72',silver='#cecdc4',grey='#72797c'
type Net=typeof falls.west

// Long, flat strips of protection board. Stop the walks at the curbs.
// Each line follows the same drainage planes as the surface below.
export function roofWalks(t:Section){
  const pads=(grid:Net,runs:number[][])=>{
    for(const [a,z,b,v] of runs)membrane(t,grid,rect(a,z,b,v),'#8c8780',[],.016)
  }
  pads(falls.office,[
    [-62.731,10.011,-57.728,10.915],[-58.639,6.713,-57.728,10.011],
    [-58.639,4.756,-57.728,6.713],[-57.728,4.756,-49.493,5.708],
    [-49.493,-22.138,-48.555,10.318],[-48.555,9.417,-43.546,10.318],
    [-51.793,-8.798,-49.493,-7.885],[-53.487,-10.647,-50.958,-8.798],
    [-53.487,-8.798,-51.793,-7.065],[-51.793,-7.885,-50.958,-7.065],
    [-48.555,-6.818,-35.185,-5.945],[-37.666,-13.612,-36.735,-6.818],
    [-48.555,-13.612,-37.666,-12.673],[-44.387,-22.116,-43.488,-13.612],
    [-48.555,-22.618,-38.532,-21.689],[-39.442,-21.689,-38.532,-18.977],
    [-38.894,-16.111,-37.666,-13.612],[-45.377,-15.254,-44.387,-13.612],
    [-50.185,-23.441,-46.391,-22.618],[-50.185,-22.618,-49.493,-20.01],
  ])
  pads(falls.link,[
    [-59.088,-28.906,-27.061,-27.983],[-27.603,-33.622,-26.627,-17.422],
    [-31.731,-33.687,-24.692,-32.747],[-59.777,-28.906,-59.088,-26.193],
    [-59.777,-26.193,-50.977,-25.258],[-58.883,-25.258,-57.897,-22.081],
    [-58.883,-22.081,-52.965,-21.043],[-59.026,-17.99,-56.794,-16.981],
    [-60.829,-17.99,-59.026,-16.981],[-56.568,-25.258,-55.663,-22.081],
  ])
  membrane(t,falls.link,[[-26.627,-28.841],[-10.694,-17.901],[-11.186,-17.181],
    [-26.627,-27.733]],'#88837c',[],.016)
  // Two staggered conduit runs on the red membrane.
  const chase=(a:XY,b:XY)=>{
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.616)
    const pos=(j:number):XYZ=>{
      const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n
      return [x,membraneY(falls.east,x,z)+.143,z]
    }
    for(let j=0;j<n;j++){
      const p=pos(j),[x,y,z]=p
      t.pipe(p,pos(j+1),.046,silver,7)
      t.box(x,y-.074,z,.169,.168,.146,flashing)
    }
  }
  chase([-3.813,1.204],[41.585,23.69])
  chase([18.125,1.113],[18.125,5.947])
  chase([18.125,5.947],[39.822,5.947])
}

export const pyramid={x:-65.032,z:-11.874,top:5.56,half:2.248,slope:.5425}
function fourSlopes(t:Section,detail:boolean){
  const {x,z,top,half:r,slope}=pyramid
  const y=top-r*slope
  t.block(x-r,x+r,3.497,y,z-r,z+r,grey,LOUVER)
  const centre=t.at(x,top,z)
  for(let j=0;j<4;j++){
    const s=t.turn(x,z,j*Math.PI/2)
    t.g.tri(s.at(-r,y,r),s.at(r,y,r),centre,j%2?'#899396':'#939da0',ALUMINUM)
    s.box(0,y-.012,r,2*r+.09,.073,.136,aluminium,ALUMINUM)
    if(!detail)continue
    s.pipe([-r,y+.013,r],[0,top+.008,0],.036,silver)
    for(let k=-2;k<=2;k++){
      const u=k*r/3
      s.pipe([u,y+.006,r],[u,top-slope*Math.abs(u)+.009,Math.abs(u)],.012,'#707b7c',5)
    }
  }
  t.post(x,top-.073,z,.127,.096,silver,8,.108,ALUMINUM)
}

// Centres and upper levels follow the individual clusters of returns.
// Radial blades and duct covers are representative details.
const vents=[
  [-72.053,-27.193,5.028,.691],[-75.45,-23.884,5.273,.465],
  [-78.273,-24.007,4.994,.483],[-80.451,-16.531,4.757,.453],
  [-81.514,-15.135,4.692,.398],[-74.597,-16.26,4.835,.536],
  [-51.381,-8.966,8.519,.539],[-47.461,-22.336,8.958,.662],
  [25.692,2.39,5.024,.535],[4.841,2.351,4.986,.471],[22.23,4.48,4.737,.325],
  [-58.012,-13.663,5.189,.53],[-53.651,-21.012,4.943,.511],
  [-55.617,-21.137,4.663,.442],[-57.566,-21.009,4.651,.421],
]
function extractor(t:Section,x:number,z:number,y:number,r:number,detail:boolean){
  const net=y>8?falls.office:x<-61.35?falls.west:x<0?falls.link:falls.east
  const floor=membraneY(net,x,z)
  const h=y-.35*r
  t.box(x,floor+.038,z,2.022*r,.162,2.063*r,flashing,ALUMINUM)
  t.post(x,floor+.054,z,.569*r,h-floor-.102,aluminium,12,.464*r,ALUMINUM)
  t.post(x,h-.066,z,.693*r,r*.274,grey,14,r,ALUMINUM)
  t.post(x,h+r*.274-.067,z,r,.089,silver,14,.889*r,ALUMINUM)
  if(!detail)return
  t.post(x,h+r*.274+.024,z,r*.733,.011,ink,14,r*.733,PERFORATED_STEEL)
  t.post(x,h+r*.274+.032,z,r*.197,.024,aluminium,8)
  for(let i=0;i<6;i++){
    const s=t.turn(x,z,i*Math.PI/3)
    const f=h+r*.274+.041
    s.pipe([0,f,0],[.756*r,f,0],.012,grey,5)
    s.pipe([.582*r,floor+.03,0],[.726*r,h,0],.023,graphite)
  }
}
export function airExtracts(t:Section,detail:boolean){
  fourSlopes(t,detail)
  for(const [x,z,y,r] of vents)extractor(t,x,z,y,r,detail)
  for(const [x,z,w,d,h] of [[-37.78,-21.553,2.237,1.624,8.267],[-40.112,-8.936,2.352,2.424,8.004],
    [-38.631,-14.966,1.156,1.074,7.831],[-36.214,-13.157,.799,.698,7.888]]){
    const base=membraneY(falls.office,x,z)-.079
    t.box(x,(base+h)/2,z,w,h-base,d,grey,LOUVER)
    t.box(x,h-.019,z,w+.065,.061,d+.064,silver,ALUMINUM)
    if(detail)for(const side of [-1,1])
      t.box(x+w*.336*side,h+.021,z,.037,.045,d+.084,flashing,ALUMINUM)
  }
}
