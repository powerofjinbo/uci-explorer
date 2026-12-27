import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,SANDED} from './mesh'
import type {XY} from './surveySites'
import {eastMid,eastPod,eastDivider} from './studentMainPlan'

const silver='#b6afa1',sheet='#d5c7ad',blue='#637178',metal='#7e7c77',seal='#716953'
function serviceHouse(t:Section,p:XY[],y:number,detail:boolean){
  const [x,z]=p[0],[u,v]=p[2]
  t.block(x,u,3.724,y-.105,z,v,'#c79e72',SANDED)
  t.block(x,u,y-.105,y,z,v,sheet,MEMBRANE)
  t.edges(p,(e,i,w)=>{
    e.box(w*.5,y+.014,-.062,w+.027,.056,.162,silver,ALUMINUM)
    if(!detail)return
    e.box(w*.5,y-.106,.012,w+.036,.094,.082,metal)
    e.box(w*.5,4.154,.011,w,.277,.067,seal)
    const n=Math.ceil(w/2.42)
    for(let j=1;j<n;j++)e.box(j*w/n,5.207,.016,.023,1.833,.039,metal)
    if(w<4.1||i!==1)return
    for(const a of [1.513,w-1.44]){
      e.box(a,5.203,.047,1.456,1.335,.153,silver,ALUMINUM)
      e.box(a,5.203,.133,1.337,1.204,.047,blue,LOUVER)
      e.box(a,4.539,.164,1.489,.063,.098,metal)
    }
  })
}

function screen(t:Section,detail:boolean){
  for(let j=1;j<eastDivider.length;j++){
    const [x,z]=eastDivider[j-1],[u,v]=eastDivider[j]
    const s=t.turn(x,z,Math.atan2(v-z,u-x)),w=Math.hypot(u-x,v-z)
    const end=w+(j===1?.201:0)
    const h=j===1?6.509:6.543
    s.block(0,end,3.841,4.398,-.262,.268,seal,SANDED)
    s.block(0,end,4.398,h-.119,-.202,.202,silver,LOUVER)
    s.block(0,end,h-.127,h,-.318,.322,sheet,ALUMINUM)
    if(!detail)continue
    const n=j===1?5:2
    for(let i=0;i<=n;i++){
      const a=i*w/n
      s.box(a,5.318,0,.103,2.284,.522,metal,ALUMINUM)
      for(const k of [-1,1])s.box(a,4.233,.281*k,.165,.424,.061,silver)
    }
    for(const k of [-1,1])s.box(end/2,5.117,k*.227,end,.053,.089,silver)
  }
}
function hood(t:Section,detail:boolean){
  const s=t.turn(41.058,.561)
  s.block(-.423,.423,3.764,5.176,-.437,.447,blue,LOUVER)
  s.block(-.496,.496,5.112,5.464,-.483,.485,silver,ALUMINUM)
  s.box(0,5.484,0,1.075,.054,1.036,sheet)
  if(!detail)return
  for(const x of [-.352,.352]){
    s.pipe([x,5.299,-.51],[x,5.299,.961],.026,metal)
    s.pipe([x,5.27,-.528],[x,4.136,-.528],.018,metal)
  }
}

export function eastPlant(t:Section,detail:boolean){
  serviceHouse(t,eastMid,6.414,detail)
  serviceHouse(t,eastPod,6.429,detail)
  screen(t,detail)
  hood(t,detail)
}
