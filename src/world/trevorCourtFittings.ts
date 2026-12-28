import {type Section} from './construction'
import {ALUMINUM,ARTS_PAVING,CONCRETE,EXPOSED,LIGHT,MOWN,MULCH,SANDED,WOOD} from './mesh'
import type {Finish} from './studentGradeField'
import {beallDisc} from './beallDisc'
import {forecourtLamps,lightBoxes} from './trevorCourtEntry'
import {gardenGrade} from './trevorCourtSite'
import {paving} from './trevorCourtPaving'

const gardenSurface:Record<Finish,[string,number]>={
  stone:['#d4cec2',ARTS_PAVING],red:['#8d8983',ARTS_PAVING],earth:['#74593f',MULCH],
  walk:['#d2c7b7',CONCRETE],road:['#b4a996',EXPOSED],step:['#c9c6bc',SANDED],
  curb:['#bdb19e',SANDED],stall:['#839451',MOWN],gutter:['#968878',EXPOSED],
}
const ground=(x:number,z:number)=>gardenGrade.level(x,z)!

// A box of horizontal cedar courses with a flush-backlit acrylic square.
// The boards continue as short lengths around the inner silver trim.
function lightBox(s:Section,y:number,i:number){
  const radius=.844,top=y+.435
  s.box(0,top-.264,0,1.60,.464,1.60,'#665344')
  const colors=['#a16a41','#b68051','#ac7549','#bb8554','#bf895e']
  for(let j=0;j<3;j++){
    const size=radius-.006*j
    s.box(0,top-.083-j*.131,0,2*size,.124,2*size,colors[(i+j)%4],WOOD)
  }
  s.box(0,top-.02,0,1.687,.025,1.687,'#80583d')
  for(let j=0;j<15;j++){
    const a=-radius+j*.1125,b=a+.109
    const plank=(v:number,d:number)=>s.lid(a,b,v,d,top,colors[1+(j*13+i*7)%4],WOOD)
    if(j>=5&&j<=9){plank(-radius,-.282);plank(.282,radius)}
    else plank(-radius,radius)
  }
  s.lid(-.282,.282,-.282,.282,top+.002,'#919086',ALUMINUM)
  s.block(-.255,.255,top,top+.017,-.255,.255,'#fff3ce',LIGHT)
}

function racks(s:Section){
  for(const u of [-24.85,-23.91,-22.97]){
    const v=-20.66,y=ground(u,v)
    const a=s.turn(u,v),tube='#929593'
    for(const k of [-1,1]){
      a.post(0,y-.06,.269*k,.025,.712,tube,8)
      a.post(0,y-.013,.269*k,.069,.037,'#777976',8,.068,ALUMINUM)
      for(let j=0;j<3;j++){
        const t=j*Math.PI/6,r=t+Math.PI/6
        a.pipe([0,y+.65+.105*Math.sin(t),k*(.164+.105*Math.cos(t))],
          [0,y+.65+.105*Math.sin(r),k*(.164+.105*Math.cos(r))],.025,tube)
      }
    }
    a.pipe([0,y+.755,-.164],[0,y+.755,.164],.025,tube)
  }
}

export function galleryPaving(s:Section){
  paving(s,gardenGrade,(_u,_v,f)=>gardenSurface[f])
  for(const [i,[u,v]] of lightBoxes.entries())lightBox(s.turn(u,v),ground(u,v),i)
  for(const [u,v] of forecourtLamps){
    const y=ground(u,v)
    beallDisc(s.turn(u,v),y,y+4.89,0)
  }
  racks(s)
}
