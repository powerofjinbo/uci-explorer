import type { Section } from './construction'
import { pier } from './craft'
import { ALUMINUM, GLASS, LIGHT, LOUVER, PANTILES, SANDSTONE, TILES, type XYZ } from './mesh'
import { guard } from './kriegerDeck'
import { ash, bronze, ivory, shell, unit, walk } from './kriegerPlan'

type Course=[x:number,v:number,y:number]
const eave:Course=[29.146,5.058,16.732]
const ridge:Course=[24.258,.173,18.022]
const red='#b76448',clay='#c07855'

function roofCourse(s:Section,edge:Course,top:Course,color:string,tile=false){
  for(let i=0;i<4;i++){
    const t=s.turn(0,0,i*Math.PI/2)
    const [u,d,h]=i%2?[edge[1],edge[0],edge[2]]:edge
    const [x,z,y]=i%2?[top[1],top[0],top[2]]:top
    const fall=Math.hypot(d-z,h-y)
    t.g.quad(t.at(-u,h,d),t.at(u,h,d),t.at(x,y,z),t.at(-x,y,z),color,tile?PANTILES:SANDSTONE)
    if(tile)t.g.mapUV(-u,0,u,0,x,fall,-x,fall)
  }
}

function hips(s:Section,detail:boolean){
  // A low, flattened ridge sits over four pitched fields. The tile
  // courses end at a much steeper, folded concrete eave.
  roofCourse(s,[30.342,6.112,15.99],[30.342,6.112,16.129],ivory)
  roofCourse(s,[30.342,6.112,16.129],[29.526,5.39,16.413],shell)
  roofCourse(s,[29.526,5.39,16.413],[29.19,5.121,16.657],ivory)
  roofCourse(s,[29.19,5.121,16.657],eave,ivory)
  roofCourse(s,eave,ridge,red,true)
  s.lid(-ridge[0],ridge[0],-ridge[1],ridge[1],ridge[2],clay)
  s.block(-30.332,30.332,15.897,16.014,-6.101,6.101,'#ada492',SANDSTONE)
  if(detail){
    s.pipe([-ridge[0],18.012,0],[ridge[0],18.012,0],.066,clay,7)
    for(const a of [-1,1])for(const b of [-1,1]){
      s.pipe([eave[0]*a,eave[2]-.004,eave[1]*b],[ridge[0]*a,ridge[2]-.003,ridge[1]*b],.059,clay,7)
    }
  }

  // The one small raised vent is on the shaded north-east pitch.
  const h=(v:number)=>18.068+.264*v
  s.block(-8.675,-7.729,17.437,17.804,-2.021,-1.423,'#91887a',ALUMINUM)
  s.turn(-8.202,-2.025,Math.PI).face(-.404,.404,17.575,17.784,0,bronze,LOUVER)
  s.box(-8.202,17.833,-1.722,1.052,.07,.741,'#bcb5a6',ALUMINUM)
  const cap=(u:number,v:number):XYZ=>s.at(u,h(v)+.044,v)
  s.g.quad(cap(-8.943,-1.22),cap(-7.539,-1.22),cap(-7.539,-2.48),cap(-8.943,-2.48),'#a59b8d',ALUMINUM)
}

export function kriegerRoof(s:Section,detail:boolean){
  // Recessed fourth-floor offices open onto the uncovered gallery.
  s.block(-32.348,32.348,13.405,walk-.007,-6.866,6.866,shell,SANDSTONE)
  s.lid(-32.348,32.348,-6.866,6.866,walk,'#b78b68',TILES)
  s.block(-28.654,28.654,walk-.022,15.953,-4.576,4.576,ash,SANDSTONE)
  for(const sign of [-1,1]){
    const t=sign>0?s:s.turn(0,0,Math.PI)
    guard(t,-32.34,32.34,walk,6.858,detail)
    guard(s.turn(0,0,sign*Math.PI/2),-6.858,6.858,walk,32.349,detail,true,true)
    for(let k=-6;k<=6;k++){
      const x=k*unit*3
      pier(t.g,t.at,x,[[walk,.209,4.297,4.784],[15.671,.209,4.297,4.784],
        [15.889,.225,4.297,5.93],[16.129,.237,4.297,6.119],[16.813,.123,4.297,5.339]],ivory)
      if(k===6)continue
      t.face(x+.337,x+4.227,walk+.707,15.675,4.594,'#494c4e',GLASS,3)
      if(detail){
        t.box(x+2.286,15.883,5.274,.48,.078,.245,bronze,ALUMINUM)
        t.box(x+2.286,15.837,5.274,.437,.036,.197,'#ede2bd',LIGHT)
        t.box(x+4.233,15.163,5.247,.044,.098,.21,ash)
        t.pipe([x+.119,15.147,5.247],[x+4.469,15.147,5.247],.021,bronze)
      }
    }
  }
  hips(s,detail)
}
