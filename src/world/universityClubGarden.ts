import type {Section} from './construction'
import {CONCRETE, LOUVER, PANTILES, WOOD, shade} from './mesh'
import {ivory,trim} from './universityClubPlan'
import {
  archDepth,archWidth,clubHedges,gazebo,lowerR,lowerY,padR,padY,postHalf,postR,trellis,
} from './universityClubSite'

const angle=Math.PI/4,half=Math.tan(angle/2),fascia=12.971
const white='#f4eee1',shakes='#897462',pad='#dacdb9'

// The fitted distances are the perpendicular distances to each octagonal
// face. The eight piers are on a smaller octagon than either step.
function stage(s:Section){
  const {at:p,g}=s
  for(const [r,h,base] of [[lowerR,lowerY,10.084],[padR,padY,lowerY]]){
    const x=half*r
    s.face(-x,x,base,h,r,pad,CONCRETE)
    g.tri(p(0,h,0),p(-x,h,r),p(x,h,r),pad,CONCRETE)
  }
}

function gazeboRoof(t:Section,detail:boolean){
  const {at:p,g}=t,top=14.517,pitch=.582,r=2.427
  const width=half*r,y=top-pitch*r
  const count=detail?10:1,step=(r-.174)/count
  for(let j=0;j<count;j++){
    const a=.174+j*step,b=a+step,l=half*a,w=half*b
    const lip=detail?.016:0
    const hi=top-a*pitch-lip*.5,lo=top-b*pitch+lip*.5
    g.quad(p(-l,hi,a),p(-w,lo,b),p(w,lo,b),p(l,hi,a),shade(shakes,j%2?.956:1),PANTILES)
    g.mapUV(-l,1.428*a,-w,1.428*b,w,1.428*b,l,1.428*a)
    if(detail)t.face(-w,w,lo-lip,lo,b,'#634f41',WOOD)
  }
  t.face(-width,width,fascia,y+.011,r,trim,WOOD)
  g.tri(p(-width,fascia,r),p(0,fascia,0),p(width,fascia,r),ivory,WOOD)
  // Louvered cupola and small pointed cap.
  t.face(-half*.214,half*.214,14.367,14.644,.214,white,WOOD)
  g.tri(p(-half*.276,14.645,.276),p(half*.276,14.645,.276),p(0,14.913,0),shakes,WOOD)
  if(!detail)return
  t.pipe([width,y+.022,r],[half*.21,14.42,.21],.032,'#78614e',4)
  t.box(0,y-.018,r,2*width+.033,.038,.061,white,WOOD)
  t.face(-.054,.054,14.436,14.577,.217,'#988c79',LOUVER)
  t.box(0,14.625,.228,.202,.045,.052,white,WOOD)
}

function rail(t:Section,j:number,detail:boolean){
  const x=postHalf,h=fascia,y=padY
  t.box(x,(y+h)/2,0,.103,h-y,.103,white,WOOD)
  t.box(0,h-.056,0,2*x,.149,.139,white,WOOD)
  if(detail){
    t.box(x,y+.096,0,.155,.191,.155,ivory,WOOD)
    t.box(x,h-.154,0,.156,.074,.156,white,WOOD)
    for(const k of [-1,1]){
      t.pipe([x*k,h-.455,0],[(x-.104)*k,h-.233,0],.045,white,4)
      t.pipe([(x-.104)*k,h-.233,0],[(x-.326)*k,h-.102,0],.045,white,4)
    }
  }
  if(j<2||j>6)return
  for(const a of [.168,.902])t.box(0,y+a,0,2*x,.064,.077,white,WOOD)
  if(!detail)return
  for(let n=-6;n<=6;n++){
    const u=.11*n
    t.pipe([u,y+.169,0],[u,y+.891,0],.023,white,4)
  }
}

// Follow the shallow crown above the lawn path with two curved beams.
// Three columns of lattice fill each cheek, leaving an open arched head.
function arbor(t:Section,detail:boolean){
  const {g,at:p}=t,a=archWidth,d=archDepth
  const crown=(u:number)=>13.103-.049*u*u
  const underside=(u:number)=>12.991-.148*u*u
  const n=detail?12:4,w=1.27
  for(const k of [-1,1]){
    const x=k*a,v=k*d
    for(const z of [-d,d]){
      t.block(x-.046,x+.046,10.667,12.911,z-.046,z+.046,white,WOOD)
      if(detail)t.box(x,12.817,z,.146,.081,.154,white,WOOD)
    }
    for(const h of [11.011,12.428,12.767])t.box(x,h,0,.072,.073,2*d,trim,WOOD)
    if(detail){
      for(const z of [-.103,.103])t.box(x,11.714,z,.042,1.433,.029,white,WOOD)
      for(let j=1;j<=8;j++)t.box(x+.023*k,11.011+j*.156,0,.027,.025,2*d,trim,WOOD)
      for(const z of [-1,1])t.pipe([x,12.59,z*d],[x,12.767,z*.134],.049,white,4)
    }
    for(let j=0;j<n;j++){
      const l=w*(2*j/n-1),r=w*(2*(j+1)/n-1),y=crown(l),h=crown(r)
      const b=v-.04,f=v+.04,l0=underside(l),r0=underside(r)
      g.quad(p(l,l0,f),p(r,r0,f),p(r,h,f),p(l,y,f),white,WOOD)
      g.quad(p(r,r0,b),p(l,l0,b),p(l,y,b),p(r,h,b),white,WOOD)
      g.quad(p(l,y,b),p(l,y,f),p(r,h,f),p(r,h,b),white,WOOD)
      g.quad(p(l,l0,f),p(l,l0,b),p(r,r0,b),p(r,r0,f),ivory,WOOD)
      if(j===0||j===n-1){
        const side=j===0?-1:1
        t.turn(side*w,v,-side*Math.PI/2).face(-.04,.04,underside(w),crown(w),0,white,WOOD)
      }
    }
  }
  for(let j=-3;j<=3;j++){
    const x=.384*j
    t.box(x,crown(x)+.022,0,.073,.109,1.097,white,WOOD)
  }
}

function stems(s:Section){
  for(const [x,z,u,v,,h] of clubHedges){
    if(h<=1.28||h>=2)continue
    const n=Math.ceil(Math.hypot(x-u,z-v)/.92)
    for(let j=0;j<n;j++){
      const f=(j+.5)/n,a=x+(u-x)*f,b=z+(v-z)*f
      const t=s.turn(a,b,j+.318*x)
      t.pipe([0,13.11,0],[.033,15.17,0],.039,'#564438',4,.018)
      for(const k of [-1,1])t.pipe([0,14.038,0],[k*.321,15.114,k*.097],.022,'#635043',4,.008)
    }
  }
}

export function clubGarden(s:Section,detail:boolean){
  if(detail)stems(s)
  const center=s.turn(gazebo.x,gazebo.z,gazebo.angle)
  for(let j=0;j<8;j++){
    const t=center.turn(0,0,j*angle)
    stage(t)
    gazeboRoof(t,detail)
    rail(t.turn(0,postR),j,detail)
  }
  center.post(0,14.871,0,.043,.137,trim,6,.019)
  arbor(s.turn(trellis.x,trellis.z,trellis.angle+Math.PI/2),detail)
}
