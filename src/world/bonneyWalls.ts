import {Section} from './construction'
import type {Inscriptions} from './craft'
import type {XY} from './surveySites'
import {heritageLetters} from './bonneyLetters'
import {AGED_BRONZE,ALUMINUM,GLASS,LIGHT,LOUVER,SANDED} from './mesh'
import {east,flat,hallY,labNorth,labSouth,lobby,parapet,plantWest,recess,west} from './bonneyPlan'

const concrete='#e1c397',joint='#978267',coping='#e9d9bc',shadow='#856d54'
export const bronze='#544740',glass='#33474c'
const quarter=Math.PI/2

// A continuous shadow joint on each side of the centre band. Vertical
// control joints stop at the band, including either side of the lettering.
function panel(t:Section,w:number,bottom:number,top:number,end:number,detail:boolean,divisions=0){
  const pt=t.at
  t.g.quad(pt(0,bottom,0),pt(w,bottom,0),pt(w,end,0),pt(0,top,0),concrete,SANDED)
  if(detail&&bottom<5.86){
    for(const y of [5.93,6.54]){
      t.face(0,w,y-.014,y+.014,.005,joint)
      t.face(0,w,y+.014,y+.023,.006,'#f4deba')
    }
    const n=divisions||Math.max(1,Math.round(w/2.92))
    for(let i=1;i<n;i++){
      const a=i*w/n
      t.face(a-.009,a+.009,bottom,5.913,.004,joint)
      t.face(a-.009,a+.009,6.56,top+(end-top)*i/n-.05,.004,joint)
    }
  }
  if(Math.abs(top-end)<.001){
    t.box(w/2,top-.023,-.143,w+.024,.046,.319,coping,ALUMINUM)
    t.face(0,w,top-.072,top-.046,.004,shadow)
    t.turn(w,-.292,Math.PI).face(0,w,top-.56,top-.046,0,'#be9e7f',SANDED)
  }else{
    t.g.quad(pt(0,top,-.31),pt(0,top,.015),pt(w,end,.015),pt(w,end,-.31),coping,ALUMINUM)
    t.g.quad(pt(0,top-.053,.015),pt(w,end-.053,.015),pt(w,end,.015),pt(0,top,.015),coping,ALUMINUM)
    t.g.quad(pt(w,end-.55,-.31),pt(0,top-.55,-.31),pt(0,top,-.31),pt(w,end,-.31),'#bc9979',SANDED)
  }
}
export function lamp(t:Section,x:number,y:number){
  t.box(x,y,.049,.133,.163,.102,bronze,AGED_BRONZE)
  t.box(x,y+.07,.086,.16,.025,.178,'#746459',ALUMINUM)
  t.box(x,y-.036,.107,.104,.048,.03,'#ffdda1',LIGHT)
}

// Narrow bronze sashes continue up the raked glass to a second wall
// 1.34 m behind the facade. A dark kick plate meets the planting bed.
export const slitDepth=1.34
function slot(t:Section,w:number,n:number,detail:boolean){
  const p=t.at,d=slitDepth,h=6.67,k=7.95
  panel(t.turn(0,-d),w,k-.04,parapet,parapet,false)
  t.block(0,w,3.1,4.78,-.185,-.1,bronze,AGED_BRONZE)
  t.face(0,w,4.76,h,-.108,glass,GLASS,n)
  t.g.quad(p(w,h,-.108),p(w,k,-d),p(0,k,-d),p(0,h,-.108),'#364b5b',GLASS,n,1)
  for(const [x,sign] of [[0,-1],[w,1]]){
    const f=t.turn(x,sign<0?0:-d,sign*quarter)
    panel(f,d,3.1,parapet,parapet,false)
  }
  for(const y of [4.76,h])t.box(w/2,y,-.077,w,.071,.141,bronze,AGED_BRONZE)
  if(!detail)return
  for(let i=0;i<=n;i++){
    const x=i*w/n
    t.box(x,5.26,-.063,.05,2.87,.116,bronze,AGED_BRONZE)
    t.pipe([x,h,-.058],[x,k+.036,-d],.042,'#80746a',4)
  }
  t.box(w/2,k,-d+.016,w,.064,.112,'#948376',ALUMINUM)
}

// The western path and the small service yard terminate at steel doors.
function service(t:Section,w:number,base:number,detail:boolean,grille=false){
  const y=base+2.35
  panel(t,w,y,parapet,parapet,false)
  t.block(0,w,3.18,base,-.38,.21,'#b8a089',SANDED)
  for(const i of [0,1]){
    t.box(w*i,base+1.175,-.106,.088,2.35,.273,bronze,ALUMINUM)
    t.block(i*w/2,(i+1)*w/2,base,y,-.222,-.152,'#71685d',ALUMINUM)
    if(grille)t.face(i*w/2+.099,(i+1)*w/2-.099,base+.21,y-.13,-.143,'#544c48',LOUVER)
    else if(detail)t.face(i*w/2+.17,(i+1)*w/2-.17,base+1.19,y-.17,-.143,glass,GLASS)
  }
  t.box(w/2,y,-.073,w,.095,.23,bronze)
  t.box(w/2,base+1.175,-.144,.035,2.35,.04,'#282622')
  if(detail){
    lamp(t,w/2,y+.37)
    for(const dx of [-.108,.108])t.pipe([w/2+dx,base+.93,-.077],[w/2+dx,base+1.26,-.077],.021,'#b6aea0')
  }
}

function line(s:Section,points:XY[],detail:boolean){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i],[u,v]=points[i-1]
    const w=Math.hypot(u-x,v-z)
    panel(s.turn(x,z,Math.atan2(v-z,u-x)),w,3.14,parapet,parapet,detail)
  }
}

// The roof edge changes height at every fold and steps back over the
// atrium. Keep the full-depth return visible above both glass slopes.
function flank(s:Section,x:number,a:number,b:number,side:number,detail:boolean,base=3.14){
  const start=side>0?b:a,finish=side>0?a:b
  const t=s.turn(x,start,-side*quarter)
  const top=(z:number)=>hallY(z)+parapet-flat
  panel(t,b-a,base,top(start),top(finish),detail)
}

export function labWalls(s:Section,text?:Inscriptions){
  const near=!!text
  const e=(v:number)=>s.turn(east,v,-quarter)
  const w=(v:number)=>s.turn(west,v,quarter)

  line(s,labNorth.slice(0,3),near)
  // Door at the return of the long northern fabric shelter.
  service(s.turn(-4.14,-35.04,Math.PI),2.29,4.03,near)
  line(s,labNorth.slice(3),near)
  line(s,plantWest,near)
  panel(s.turn(-16.49,-46.72,quarter),27.48,3.14,parapet,parapet,near,9)
  service(s.turn(-16.49,-19.24,quarter),2.08,4.03,near,true)
  panel(s.turn(-16.49,-17.16,quarter),1.64,3.14,parapet,parapet,near)

  // The narrow east notches are visible independently in both ortho years.
  for(const [a,b] of [[-35.04,-26.48],[-23.96,-15.62],[-13.06,-4.54]]){
    panel(e(b),b-a,3.14,parapet,parapet,near,3)
    slot(e(b+2.53),2.53,2,near)
  }
  flank(s,east,-2.01,lobby.back,1,near)
  flank(s,east,lobby.front,26.65,1,near)
  panel(e(27.08),.43,3.14,parapet,parapet,near)
  slot(e(29.61),2.53,2,near)
  const sign=e(37.91)
  panel(sign,8.3,3.14,parapet,parapet,near,4)
  slot(e(39.02),1.11,1,near)
  panel(e(39.4),.38,3.14,parapet,parapet,false)
  if(text){
    const lettering=sign.turn(4.15)
    lamp(lettering,.07,8.44)
    heritageLetters(lettering)
    for(const [words,y,width,height] of [
      ['CENTER FOR THE NEUROBIOLOGY',8.052,4.02,.244],
      ['OF LEARNING AND MEMORY',7.822,3.44,.244],
    ] as const)text.put(lettering.at(0,y,.032),lettering.grid.angle,words,width,height,'#45362f')
    for(const v of [-29.6,-18.27,-7.9,3.4,21.15])lamp(e(v),0,6.93)
  }

  line(s,labSouth.slice(0,6),near)
  const sw=(z:number)=>s.turn(-15.43,z,quarter)
  panel(sw(18.59),8.44,3.14,parapet,parapet,near)
  slot(sw(27.03),2.53,2,near)
  panel(sw(29.56),5.74,3.14,parapet,parapet,near)
  line(s,labSouth.slice(6),near)
  panel(w(-9.76),2.52,3.14,parapet,parapet,near)
  service(w(-7.24),2.14,4.12,near)
  panel(w(-5.1),3.09,3.14,parapet,parapet,near)
  for(const [a,b] of [[-2.01,7.8],[7.8,11.88],[11.88,14.91],[14.91,16.99],[16.99,26.65]]){
    flank(s,west,a,b,-1,near,a<14.91?3.14:flat-.014)
  }
  for(const [a,b] of [[7.4,7.8],[7.8,11.88],[11.88,16.99],[16.99,17.08]]){
    flank(s,recess,a,b,1,false)
  }
  for(const [v,d] of [[lobby.back,0],[lobby.front,Math.PI]]){
    const t=s.turn(d?east:recess,v,d),h=hallY(v)+parapet-flat
    panel(t,east-recess,3.14,h,h,near)
  }
}
