import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,SANDED,type Batch} from './mesh'
import {
  cornerX,cornerZ,courtZ,linkX,linkZ,officeL,officeNorth,officeR,officeSouth,
  officeTurn,parkX,parkZ,redEnd,stepZ,upperGrade,wingC,wingD,
} from './servicesPlan'
import {serviceBays} from './servicesBays'
import {storefront} from './servicesShopfront'
import {
  bone,cream,frame,offwhite,openings,plaster,right,scores,stone,trim,type Bay,
} from './servicesFabric'

// The roof and the upper office project well past the lower ribbons.
// The grade below the long angled wall changes by 1.4 m. The two ends
// have separate datums and no exterior sill runs straight through it.
function sheltered(t:Section,w:number,runs:Bay[],detail:boolean){
  openings(t.turn(0,-.376),-.14,w+.14,-1.293,4.096,runs,detail,stone,SANDED,.318)
  if(detail){
    for(const [l,r,b,h,n] of runs){
      if(b>.825)continue
      t.box((l+r)/2,h-.807,-.454,r-l,.064,.11,trim,ALUMINUM)
      if(n===2)for(const k of [-1,1])t.box((l+r)/2+k*.086,b+1.075,-.372,.039,.357,.091,trim)
    }
  }
}

function northOffice(s:Section,detail:boolean){
  const t=s.turn(officeR,officeNorth,Math.PI),w=officeR-officeL
  const a=t.turn(0,-.016)
  openings(a,0,w,-1.332,3.779,[
    [.915,2.992,1.343,3.314,2],[4.104,6.207,1.348,3.314,2],
    [7.137,9.239,1.276,3.329,2],[10.213,12.31,1.23,3.307,2],
    [14.812,16.76,.612,2.879,2],[17.933,19.837,.416,2.847,2],
    [21.127,23.056,.362,2.818,2],[25.047,26.572,.547,2.572,2],
  ],detail,plaster)
  const upper:Bay[]=[]
  for(let i=0;i<8;i++){
    const u=i*3.075+1.112
    upper.push([u,u+1.922,5.091,6.867,2])
  }
  openings(t,0,w,3.779,7.722,upper,detail,plaster)
  if(detail){
    scores(t,0,w,[3.632,3.742,7.486,7.627])
    for(const x of [1.018,7.159,13.315,19.456,25.619])
      t.box(x,4.21,.039,.117,.191,.091,trim,ALUMINUM)
  }
}

function counseling(s:Section,text?:Inscriptions,film?:Batch){
  const v=s.turn(0,0,officeTurn)
  northOffice(v,!!text)
  const east=v.turn(officeR,officeSouth,-right)
  serviceBays(east,officeSouth-officeNorth,8,!!text)
  storefront(east,officeSouth-officeNorth,false,text,film)
  // Five recessed bays turn into the shaded corner of the court.
  const k=v.turn(-17.134,officeSouth)
  serviceBays(k,officeR+17.134,5,!!text)
  // A pair of divided windows looks onto the raised bed. A narrow
  // last light runs to the pier beneath the rotated office wall.
  const u=wingC[0],w=courtZ-wingC[1],bay=s.turn(u,courtZ,-right)
  openings(bay,-.675,w,-.227,4.532,[
    [.343,2.304,1.153,2.979,2],[3.275,5.216,1.153,2.979,2],[5.401,w-.074,1.153,2.979],
  ],!!text,plaster,SANDED,.308,'#474440')
  if(text){
    bay.box(.166,.536,.027,.094,.131,.052,trim,ALUMINUM)
    bay.box(.166,.546,.057,.072,.065,.011,frame,ALUMINUM)
  }
  const end=s.turn(wingD[0],stepZ,-right)
  end.block(0,stepZ-wingD[1],4.129,7.919,-.247,0,plaster,SANDED)
  s.block(linkX,wingD[0],4.146,8.047,stepZ,stepZ+.287,plaster,SANDED)
  s.block(linkX,linkX+.213,4.261,8.112,stepZ-.06,linkZ,plaster,SANDED)
}

// The four corners are square notches rather than diagonal mitres. A
// plain blade joins the edges of two splayed concrete window bands.
function notch(t:Section,a:number,b:number){
  t.block(-.426,.017,.064,7.85,0,a,bone,SANDED)
  t.block(-.426,b,.06,7.851,a-.441,a,offwhite,SANDED)
  t.block(-.436,.028,4.077,4.273,-.028,a+.027,cream,SANDED)
  t.block(-.429,b,4.079,4.271,a-.45,a+.027,cream,SANDED)
}

function parkWing(s:Section,detail:boolean){
  const d=cornerZ-stepZ,w=cornerX-wingD[0]
  const a=s.turn(parkX,cornerZ,-right)
  const rear=s.turn(wingD[0],parkZ)
  const left=s.turn(linkX,stepZ,right)
  serviceBays(a,d,16,detail)
  serviceBays(rear,w,16,detail)
  serviceBays(left,d,16,detail)
  sheltered(a,d,[
    [1.271,7.427,1.362,3.728,5],[8.912,12.113,1.374,3.728,3],
    [13.722,18.152,1.366,3.728,4],[19.619,22.072,upperGrade,3.691,2],
  ],detail)
  sheltered(rear,w,[
    [1.574,5.96,1.362,3.728,4],[6.308,10.744,1.366,3.729,4],
    [12.167,16.651,1.366,3.724,4],[17.008,19.994,1.336,3.725,3],[21.37,23.158,.483,3.637,2],
  ],detail)
  sheltered(left,d,[
    [9.991,13.037,1.372,3.694,3],[14.553,18.86,1.376,3.713,4],[20.056,22.477,upperGrade,3.692,2],
  ],detail)
  const e=parkX-cornerX,z=parkZ-cornerZ
  const j=wingD[0]-linkX
  notch(s.turn(cornerX,courtZ),stepZ-courtZ,e)
  notch(s.turn(parkX,cornerZ,right),e,z)
  notch(s.turn(wingD[0],parkZ,Math.PI),z,j)
  notch(s.turn(linkX,stepZ,-right),j,stepZ-courtZ)
}

export function servicesOffices(s:Section,text?:Inscriptions,film?:Batch){
  const t=s.turn(cornerX,courtZ,Math.PI)
  serviceBays(t,cornerX-wingD[0],16,!!text)
  storefront(t,cornerX-wingD[0],true,text,film)
  counseling(s,text,film)
  parkWing(s,!!text)
  const link=s.turn(redEnd,linkZ)
  openings(link,0,linkX-redEnd,3.892,7.964,[[1.204,4.76,5.068,6.88,3]],!!text)
  if(text)scores(link,0,linkX-redEnd,[7.42,7.537])
}
