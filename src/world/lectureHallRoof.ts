import {MEMBRANE,SANDED,type Tint} from './mesh'
import type {Section} from './construction'
import {canopy,cope,east,folds,front,jog,low,lowCope,lowDeck,lowFall,lowHeight,lowStrips,
  rear,recess,roofHeight,strips,west,type Pair,type Point} from './lectureHallPlan'
import {stucco} from './lectureHallWalls'

const rose='#a96760',strip='#774848',cap='#ddd3bf'
const parapet=.3,curb=.24

// A membrane follows its falls exactly. Seams and folds share cell edges,
// so the darker walkway strips never float above the sheet or cut it.
function sheet(s:Section,us:number[],vs:number[],height:(u:number,v:number)=>number,colour:(u:number,v:number)=>Tint){
  const {g,at}=s,p=(u:number,v:number)=>at(u,height(u,v),v)
  for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
    const a=us[i-1],b=us[i],c=vs[j-1],d=vs[j]
    if(b-a<1e-4||d-c<1e-4)continue
    g.quad(p(a,c),p(a,d),p(b,d),p(b,c),colour((a+b)/2,(c+d)/2),MEMBRANE,b-a,d-c)
  }
}
const breaks=(ends:Pair,values:number[])=>
  [...new Set([ends[0],...values.filter(x=>x>ends[0]&&x<ends[1]),ends[1]])].sort((a,b)=>a-b)
const bands=(centres:number[],half:number)=>centres.flatMap(x=>[x-half,x+half])

// The rear of a parapet and its projecting coping, along one outer edge.
function coping(s:Section,a:Point,b:Point,deck:number,top:number,width:number,detail:boolean,ends:Pair=[0,0]){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]),e=s.turn(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]))
  const l=-ends[0],r=length+ends[1]
  if(detail)e.block(l,r,top-.012,top+.05,-width-.02,.03,cap,SANDED)
  else e.lid(l,r,-width,0,top,cap)
  e.turn(length,-width,Math.PI).face(-ends[1],length+ends[0],deck,top,0,stucco,SANDED)
}

export function mainRoof(s:Section,detail:boolean){
  const h=strips.half,near=(x:number,list:number[])=>list.some(c=>Math.abs(x-c)<h)
  if(detail)sheet(s,breaks([west+.05,east-.05],bands(strips.u,h)),
    breaks([rear+.02,front-.05],[...bands(strips.v,h),...folds]),roofHeight,
    (u,v)=>near(u,strips.u)||near(v,strips.v)?strip:rose)
  else sheet(s,[west,east],[rear,...folds,front],roofHeight,()=>rose)
  // The rear corner carries a narrow shelf of membrane just below its cope.
  const a:Point=[jog.u+parapet,jog.rear+parapet],b:Point=[jog.east-parapet,jog.rear+parapet],c:Point=[jog.east-parapet,jog.v-parapet]
  const inner:Point[]=[[a[0],rear+.12],[east-.06,rear+.12],[east-.06,c[1]]],high=cope-.03,drop=cope-.15
  const {g,at}=s
  g.quad(at(b[0],high,b[1]),at(a[0],high,a[1]),at(inner[0][0],drop,inner[0][1]),at(inner[1][0],drop,inner[1][1]),strip,MEMBRANE)
  g.quad(at(c[0],high,c[1]),at(b[0],high,b[1]),at(inner[1][0],drop,inner[1][1]),at(inner[2][0],drop,inner[2][1]),strip,MEMBRANE)
  s.face(inner[0][0],inner[1][0],16.95,drop,inner[0][1],stucco,SANDED)
  s.turn(east-.06,0,Math.PI/2).face(inner[1][1],inner[2][1],16.6,drop,0,stucco,SANDED)
  const edges:[Point,Point,Pair?][]=[
    [[east,front],[west,front],[.03,.03]],[[west,front],[west,rear],[-parapet,-parapet]],
    [[west,rear],[jog.u,rear],[.03,-.03]],[[jog.u,rear+parapet],[jog.u,jog.rear],[0,-parapet]],
    [[jog.u,jog.rear],[jog.east,jog.rear],[.03,.03]],[[jog.east,jog.rear],[jog.east,jog.v],[-parapet,.03]],
    [[jog.east,jog.v],[east,jog.v],[-parapet-.02,0]],[[east,jog.v-parapet],[east,front],[0,-parapet]],
  ]
  // Local +v faces outwards when the outline is followed in this order.
  for(const [p,q,ends]of edges)coping(s,q,p,16.6,cope,parapet,detail,ends?[ends[1],ends[0]]:undefined)
  if(!detail)return
  // Four small pipe vents are inherited from the aerial plan. They are
  // narrower than the spacing of the surveyed roof returns.
  for(const [u,v]of [[6.818,34.28],[7.73,34.31],[28.314,41.786],[28.552,47.754]]){
    const y=roofHeight(u,v)
    s.post(u,y-.015,v,.107,.173,'#79736d',7)
    s.post(u,y+.123,v,.157,.066,'#a9a298',7)
  }
}

// One low coping passes around the smaller room, the eave and the canopy.
export const lowOutline:Point[]=[
  [west,low.rear],[low.west,low.rear],[low.west,low.front],[canopy.west,low.front],
  [canopy.west,canopy.front],[canopy.east,canopy.front],[canopy.east,front]]
export const innerOutline:Point[]=[[recess.u,canopy.innerV],[canopy.innerU,canopy.innerV],[canopy.innerU,recess.v]]

export function lowRoof(s:Section,detail:boolean){
  const h=strips.half
  if(detail){
    sheet(s,breaks([low.west+.03,west],[...bands(lowStrips,h),...lowFall.u]),breaks([low.rear+.03,low.front-.03],lowFall.v),
      lowHeight,(u)=>lowStrips.some(c=>Math.abs(u-c)<h)?strip:rose)
  }else sheet(s,lowFall.u,[low.rear,48,low.front],lowHeight,()=>rose)
  s.lid(canopy.west+.03,west,low.front-.03,canopy.front-.03,lowDeck,rose,MEMBRANE)
  s.lid(west,canopy.east-.03,front,canopy.front-.03,lowDeck,rose,MEMBRANE)
  s.lid(west,canopy.innerU-.03,recess.v,front,lowDeck,rose,MEMBRANE)
  s.lid(canopy.innerU-.03,recess.u,canopy.innerV+.03,front,lowDeck,rose,MEMBRANE)
  // Long edges own the outer corners; both runs fill the two inner ones.
  const c=curb,ends:Pair[]=[[0,.03],[-c,-c],[.03,c],[c,-c],[.03,.03],[-c,0]]
  ends.forEach((e,i)=>coping(s,lowOutline[i],lowOutline[i+1],13.65,lowCope,c,detail,e))
  coping(s,innerOutline[0],innerOutline[1],13.65,lowCope,c,detail,[0,c])
  coping(s,innerOutline[1],innerOutline[2],13.65,lowCope,c,detail,[c,0])
}
