import {Section} from './construction'
import {GLASS,RAIL_GLASS,ALUMINUM,FORMED,LIGHT,TERRAZZO,WOOD,CONCRETE,LOUVER} from './mesh'
import type {Inscriptions} from './craft'
import {levels,slab,links,eastExit,north,annexFace,steel,stone,bone,terrace,cement,dark,zinc,light} from './isebPlan'
import {curtain,groundGlass} from './isebGlass'
import {staircase} from './isebFlights'
import {emergencyPhone,samueli} from './isebLetters'
import {lounge} from './terraceFurniture'
import {pane} from './isebPanes'
import {entryGallery} from './isebEntry'
import {eastStair} from './isebEast'

const half=Math.PI/2
const span=north-annexFace
// The cap, stanchions and slotted bottom channel are independent from
// the glass, so the sky can be seen between both sets of railings.
function rail(a:Section,f:Section|undefined,w:number,y:number){
  a.box(w*.5,y+.074,0,w,.154,.127,steel,ALUMINUM)
  a.box(w*.5,y+1.112,0,w,.052,.043,zinc,ALUMINUM)
  const count=Math.ceil(w/1.527)
  if(!f)return
  pane(a,f,0,w,y+.096,y+1.095,0,'#94b3b2',RAIL_GLASS,count)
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
  const outer=entry?1.676:.269
  // Glazed foyer at grade, open balconies, and enclosed upper laboratories.
  if(!entry)groundGlass(face,clear,span,7,3)
  curtain(face.turn(0,-1.782),clear?.turn(0,-1.782),span,7,1,3,'link')
  curtain(face,clear,span,6,4,6,'link')
  // On level four both links are open from the terrace through
  // to their outer railings. Levels five and six are glazed.
  curtain(back,rear,span,6,4,6,'link')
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
  for(let j=entry?2:1;j<=4;j++){
    const y=levels[j],v=j===2?outer:j===1?1.869:j===3?.253:.138
    face.block(-.126,span+.067,y-.438,y,-w-.14,v,cement,FORMED)
    face.box(span*.5,y-.211,v+.038,span+.131,.424,.194,'#c2bfb4',ALUMINUM)
    if(j<4){
      const part=(lo:number,hi:number)=>rail(face.turn(lo,v-.042),clear?.turn(lo,v-.042),hi-lo,y)
      if(j===1&&!entry){
        part(.071,north-eastExit.inner)
      }else part(.071,span-.05)
    }
    if(!film)continue
    if(j<4){
      face.lid(-.043,span+.041,-w,v-.071,y+.003,'#c3bba6',TERRAZZO)
    }
    const n=j===4?9:6
    for(let i=0;i<n;i++){
      const u=(i+.5)*span/n
      face.box(u,y-.454,v-1.279,.131,.074,2.279,dark)
      face.box(u,y-.496,v-1.283,.076,.048,2.153,light,LIGHT)
    }
  }
  if(!entry){
    face.block(0,span,slab-.517,slab-.013,-w,0,stone,CONCRETE)
    face.box(span*.5,16.443,-w+.1,span,4.281,.194,'#aebebd',GLASS,5,2)
    if(film){
      for(const u of [1.782,span-1.803]){
        face.box(u,15.361,-w+.215,1.658,1.986,.166,'#777d80',LOUVER)
        face.box(u,15.441,-w+.307,.033,2.077,.095,steel)
        face.box(u,18.12,-w*.5,.078,.091,w*.794,light,LIGHT)
      }
      face.box(span*.5,16.204,-w+.247,1.37,3.661,.137,bone)
    }
  }
  if(!film)return
  // Paired aluminum doors at the head of the gallery, with an
  // independently glazed transom, threshold, push and pull fittings.
  for(const j of [1,2]){
    const base=levels[j],a=face.turn(span*.5,-1.741)
    a.box(0,base+2.708,.019,2.146,.084,.104,zinc,ALUMINUM)
    for(const u of [-1.037,0,1.037])a.box(u,base+1.354,.019,.074,2.708,.108,zinc,ALUMINUM)
    for(const sign of [-1,1]){
      a.box(.516*sign,base+.129,.027,1.02,.258,.079,steel,ALUMINUM)
      a.box(.516*sign,base+1.02,-.125,1.011,.067,.047,zinc,ALUMINUM)
      a.post(sign*.132,base+.804,.146,.019,.841,zinc,6)
      for(const dh of [.921,1.493])a.box(sign*.132,base+dh,.079,.034,.028,.14,steel)
    }
  }
  for(const i of [0,1]){
    const h=levels[4],x=i===0?1.72:span-1.72
    face.box(x,h+.813,-.572,1.972,.079,.566,'#b49268',WOOD)
    for(const sign of [-1,1]){
      const p=x+sign*.496
      face.post(p,h+.103,-1.282,.062,.403,steel,6)
      face.box(p,h+.48,-1.282,.497,.114,.482,i?'#5d8a82':'#536983')
      face.box(p,h+.723,-1.498,.481,.482,.091,i?'#53857a':'#465c76')
    }
  }
  for(const j of [1,2]){
    const h=levels[j]
    face.box(1.516,h+.683,-2.92,2.074,.108,.852,'#c5996c',WOOD)
    for(let k=0;k<2;k++){
      face.box(1.126+k*.933,h+.437,-3.623,.453,.88,.512,k%2?'#aeaf67':'#485b67')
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
  for(let i=0;i<16;i++)for(let j=0;j<12;j++) {
    const u=lo+(hi-lo)*i/16,v=annexFace+span*j/12
    const tile=['#ba9e88','#988e84','#c5ae99','#9d908a','#b7a391'][(i*37+j*29+i*j*7)%5]
    s.lid(u+.006,u+(hi-lo)/16-.006,v+.006,v+span/12-.006,y+.027,tile)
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
  entryGallery(s,film)
  eastStair(s,!!film)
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
