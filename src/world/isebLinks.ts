import {Section} from './construction'
import {GLASS,ALUMINUM,FORMED,LIGHT,TERRAZZO,WOOD,CONCRETE,LOUVER} from './mesh'
import type {Inscriptions} from './craft'
import {levels,slab,links,north,annexFace,steel,stone,bone,terrace,cement,dark,zinc,light,glass} from './isebPlan'
import {curtain,groundGlass} from './isebGlass'
import {staircase} from './isebFlights'
import {emergencyPhone,samueli} from './isebLetters'
import {lounge} from './terraceFurniture'

const half=Math.PI/2
const span=north-annexFace
// The cap, stanchions and slotted bottom channel are independent from
// the glass, so the sky can be seen between both sets of railings.
function rail(a:Section,f:Section|undefined,w:number,y:number){
  a.box(w*.5,y+.074,0,w,.154,.127,steel,ALUMINUM)
  a.box(w*.5,y+1.112,0,w,.052,.043,zinc,ALUMINUM)
  const count=Math.ceil(w/1.527)
  if(!f)return
  f.face(0,w,y+.096,y+1.095,0,glass,GLASS,count)
  for(let i=0;i<=count;i++){
    a.box(w*i/count,y+.55,-.018,.021,1.091,.041,steel)
    a.box(w*i/count,y+.178,.031,.068,.184,.139,steel)
  }
}

function link(s:Section,film:Section|undefined,start:number,end:number,entry:boolean){
  const x=entry?start:end,v=entry?annexFace:north,t=entry?half:-half
  const w=end-start
  const face=s.turn(x,v,t),clear=film?.turn(x,v,t)
  const back=s.turn(entry?end:start,entry?north:annexFace,-t)
  const rear=film?.turn(entry?end:start,entry?north:annexFace,-t)
  const outer=entry?1.676:1.296
  // Glazed foyer at grade, open balconies, and enclosed upper laboratories.
  const lower=entry?-2.548:0
  const lobby=face.turn(0,lower),door=clear?.turn(0,lower)
  groundGlass(lobby,door,span,7,3)
  curtain(face.turn(0,-1.782),clear?.turn(0,-1.782),span,7,1,3,'link')
  curtain(face,clear,span,6,4,6,'link')
  curtain(back,rear,span,6,3,6,'link')
  if(film)for(const y of levels.slice(4,6)){
    const drops=Math.round(w/.195)
    for(let i=0;i<drops;i++){
      const z=-.098-(w-.196)*i/(drops-1)
      face.box(span/2,y+3.889,z,span,.088,.13,'#b09679',WOOD)
    }
    for(let i=0;i<6;i++){
      face.box((i+.5)*span/6,y+3.829,-w/2,.087,.082,2.413,light,LIGHT)
    }
    face.box(span/2,y-.132,-.5*w,span+.173,.28,w+.439,cement,FORMED)
    face.box(span/2,y+.057,-.5*w,span+.126,.171,w+.088,bone)
  }
  for(const u of [.139,span-.193]){
    face.block(u-.196,u+.196,slab-.443,40.094,-w+.053,.189,cement,FORMED)
    if(film)face.box(u,29.244,-w*.5,.529,21.842,.683,cement,FORMED)
  }
  for(let j=1;j<=4;j++){
    const y=levels[j],v=j===2?outer:j===1?1.869:j===3?.253:.138
    face.block(-.126,span+.067,y-.438,y,-w-.14,v,cement,FORMED)
    face.box(span*.5,y-.211,v+.038,span+.131,.424,.194,'#c2bfb4',ALUMINUM)
    if(!film)continue
    if(j<4){
      const begin=j===1&&entry?3.453:.071
      rail(face.turn(begin,v-.042),clear?.turn(begin,v-.042),span-begin-.05,y)
      face.lid(-.043,span+.041,-w,v-.071,y+.016,'#c3bba6',TERRAZZO)
    }
    const n=j===4?9:6
    for(let i=0;i<n;i++){
      const u=(i+.5)*span/n
      face.box(u,y-.454,v-1.279,.131,.074,2.279,dark)
      face.box(u,y-.496,v-1.283,.076,.048,2.153,light,LIGHT)
    }
  }
  const width=entry?w+lower:w
  face.block(0,span,slab-.517,slab-.013,-w,lower,stone,CONCRETE)
  face.box(span*.5,16.443,-w+.1,span,4.281,.194,'#aebebd',GLASS,5,2)
  if(!film)return
  for(const u of [1.782,span-1.803]){
    face.box(u,15.361,-w+.215,1.658,1.986,.166,'#777d80',LOUVER)
    face.box(u,15.441,-w+.307,.033,2.077,.095,steel)
    face.box(u,18.12,lower-width*.5,.078,.091,width*.794,light,LIGHT)
  }
  face.box(span*.5,16.204,-w+.247,1.37,3.661,.137,bone)
  for(const j of [1,2]){
    const h=levels[j]
    face.box(span*.5,h+.683,-2.683,3.243,.108,.852,'#c5996c',WOOD)
    for(let k=0;k<3;k++){
      face.box(2.96+k*1.16,h+.437,-3.273,.453,.88,.512,k%2?'#aeaf67':'#485b67')
    }
  }
}

function innerCourt(s:Section,detailed:boolean){
  const lo=links[1],hi=links[2]
  const y=terrace
  s.block(lo-.06,hi+.06,y-.314,y,annexFace-.16,north+.095,'#c7bda9',TERRAZZO)
  s.block(lo-.04,hi+.038,14.065,slab-.008,annexFace+.065,north-.09,stone,TERRAZZO)
  s.box(17.29,22.787,-13.915,10.788,.278,span,cement,FORMED)
  if(!detailed)return
  // Large outdoor porcelain pavers on the Level 4 roof garden.
  for(let i=0;i<8;i++)for(let j=0;j<6;j++) {
    const u=lo+(hi-lo)*i/8,v=annexFace+span*j/6
    const tile=['#b8afa1','#a9a094','#ddd2bf','#aea8a1','#d7cbb7'][(i*37+j*29+i*j*7)%5]
    s.lid(u+.009,u+(hi-lo)/8-.009,v+.009,v+span/6-.009,y+.027,tile)
  }
  for(const side of [-1,1]){
    const z=-13.716+side*2.338
    for(const x of [14.59,18.28]){
      lounge(s,x,y+.029,z,side<0?0:Math.PI)
      const tx=x+1.437
      s.post(tx,y+.027,z,.269,.517,'#bebaba',9,.192)
      s.post(tx,y+.54,z,.381,.061,'#797977',12)
    }
  }
  for(const x of [13.152,17.832,20.603]){
    s.box(x,y+.394,-17.35,1.487,.779,.742,'#6b7770',LOUVER)
    for(let i=0;i<11;i++){
      const px=x-.657+.13*i
      s.post(px,y+.648,-17.361+Math.sin(i)*.155,.167,.374+.131*Math.sin(i*1.382),'#688347',6,.094)
    }
  }
  // Lower collaboration space. These fittings are visible through the
  // two-storey windows at the west and east ends of the links.
  for(const h of [slab,levels[2]]){
    for(let j=0;j<4;j++){
      const u=13.94+2.056*j
      s.box(u,h+.773,-14.025,.947,.171,2.146,'#b89c78',WOOD)
      s.box(u,h+.43,-14.025,.456,.879,1.8,'#8e9692')
      s.box(u,h+3.917,-14.065,.148,.086,4.529,light,LIGHT)
    }
  }
}

// Stacked escape stairs project to both sides of the office wing. The
// topmost exposed landing is below the crown of the bridge itself.
function escape(s:Section,film:Section|undefined,x:number,z:number,sign:number){
  const t=sign<0?0:Math.PI
  const w=6.994,d=3.472
  const a=s.turn(x,z,t).turn(-w/2,d/2),f=film?.turn(x,z,t).turn(-w/2,d/2)
  // Both office stairs are backed by the same south wall of the
  // office wing. The east stair ascends in the opposite direction.
  const rear=sign<0?-d:0
  const wall=(x:number,y:number,h:number)=>a.block(x,w,y,h,rear-.085,rear+.067,cement,FORMED)
  wall(1.81,18.573,37.012)
  wall(2.938,37.01,37.64)
  wall(w-1.818,37.614,39.126)
  staircase(a,f,w,d,true,sign>0)
}

export function linksAndCourt(s:Section,film?:Section,text?:Inscriptions){
  link(s,film,links[0],links[1],true)
  link(s,film,links[2],links[3],false)
  innerCourt(s,!!film)
  escape(s,film,3.423,-19.905,-1)
  escape(s,film,30.023,-16.744,1)
  if(!text)return
  const front=s.turn(5.096,annexFace,half)
  samueli(front,text,span/2,22.879,7.856)
  emergencyPhone(s.turn(-.073,-20.95,half),text)
}
