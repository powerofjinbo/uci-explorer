import type {Section} from './construction'
import {ALUMINUM, LIGHT, PERFORATED_STEEL, WOOD, type XYZ} from './mesh'
import {light,steel} from './universityClubPlan'
import {counter,deckTables,deckY as floor,stair} from './universityClubSite'

const dark='#272524',wicker='#413733',top='#736156',seat='#b3a79b'

function chair(t:Section,stool=false){
  const y=floor+.684
  t.box(0,y,0,.414,.064,.409,wicker,PERFORATED_STEEL)
  for(const k of [-1,1]){
    const u=k*.18
    t.pipe([u,floor,-.185],[u,y,-.171],.024,dark,4)
    t.pipe([u,floor,.181],[u,stool?y:y+.397,.203],.024,dark,4)
  }
  t.pipe([-.18,floor+.268,-.181],[.18,floor+.268,-.181],.018,dark,4)
  if(!stool)t.box(0,y+.233,.204,.414,.37,.048,wicker,PERFORATED_STEEL)
}

function table(t:Section,detail:boolean){
  const h=floor+1.021
  t.box(0,h,0,1.072,.063,1.072,top,WOOD)
  t.box(0,floor+.49,0,.282,1,.282,dark,ALUMINUM)
  if(!detail)return
  for(let i=0;i<4;i++)chair(t.turn(0,0,i*Math.PI/2).turn(0,.763))
  t.box(0,floor+.024,0,.663,.049,.663,dark,ALUMINUM)
  for(let i=-3;i<=3;i++)t.lid(i*.13-.005,i*.13+.005,-.48,.48,h+.033,dark)
}

function bar(t:Section,detail:boolean){
  t.box(0,floor+.49,0,2.737,.98,.796,wicker,WOOD)
  t.box(0,floor+1.032,0,2.846,.107,.926,dark,WOOD)
  if(!detail)return
  for(const k of [-1,1]){
    const s=t.turn(0,0,k<0?Math.PI:0)
    for(const x of [-.961,0,.961])chair(s.turn(x,.681),true)
  }
}

function lounge(t:Section,detail:boolean){
  for(const k of [0,1]){
    const s=k?t.turn(-1.058,-1.283,Math.PI/2):t
    s.box(0,floor+.166,0,1.979,.332,.798,wicker,WOOD)
    s.box(0,floor+.404,0,1.923,.151,.741,seat)
    s.box(0,floor+.57,.333,1.938,.416,.156,wicker,WOOD)
    if(detail){
      for(const i of [-1,1]){
        s.box(i*.462,floor+.659,.139,.881,.407,.224,seat)
        s.box(i*.953,floor+.406,0,.103,.332,.759,wicker,WOOD)
      }
    }
  }
  t.box(.244,floor+.233,-1.169,.757,.466,.769,wicker,WOOD)
  t.box(.244,floor+.487,-1.169,.836,.055,.832,dark,ALUMINUM)
  if(detail)t.lid(.02,.468,-1.411,-.926,floor+.519,'#665749',ALUMINUM)
}

// A short catenary approximation between the fascia and steel masts. The
// lamp centres follow the cable, including the two spans by the landing.
function festoon(s:Section,a:XYZ,b:XYZ){
  const {g}=s
  const point=(i:number):XYZ=>{
    const f=i/7
    return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f-1.282*f*(1-f),a[2]+(b[2]-a[2])*f]
  }
  for(let i=1;i<=7;i++){
    s.pipe(point(i-1),point(i),.0085,dark,3)
    if(i===7)break
    const [x,h,z]=point(i)
    s.pipe([x,h,z],[x,h-.086,z],.013,dark,4,.024)
    const p=s.turn(x,z).at
    const ring=(j:number)=>p(.035*Math.cos(j*Math.PI/2),h-.129,.035*Math.sin(j*Math.PI/2))
    for(let j=0;j<4;j++){
      g.tri(p(0,h-.076,0),ring(j+1),ring(j),light,LIGHT)
      g.tri(p(0,h-.165,0),ring(j),ring(j+1),light,LIGHT)
    }
  }
}

export function clubPatio(s:Section,detail:boolean){
  for(const [x,z] of deckTables)table(s.turn(x,z),detail)
  bar(s.turn(...counter),detail)
  lounge(s.turn(-16.394,-6.066),detail)
  const z=stair.top+.134
  const masts=[-28.571,-23.477,-18.51,-13.885]
  for(const [i,x] of masts.entries()){
    s.pipe([x,floor,z],[x,17.03,z],.026,steel,detail?6:4)
    if(!detail)continue
    const end:XYZ=[x,17.01,z]
    if(i>0)festoon(s,[masts[i-1],17.01,z],end)
    if(i<3)festoon(s,[x+.178,17.155,-6.842],end)
    else festoon(s,[-12.476,17.696,-5.477],end)
  }
}
