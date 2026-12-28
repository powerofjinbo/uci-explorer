import type { Section } from './construction'
import { ALUMINUM, CONCRETE, FORMED, LIGHT, PERFORATED_STEEL } from './mesh'
import { copingY, eastLandings, floors, northLandings, stairDepth, stairwell, terraceY } from './brenHallPlan'

const plate='#565d61',tread='#a5a299',rail='#b4b6af',tube='#7f868a',render='#a4745a',shade='#4b4139'

type Lane={u:number;end:number}
// One flight between two landings. v and y give its lower and upper ends.
function flight(s:Section,{u,end}:Lane,v0:number,y0:number,v1:number,y1:number,detail:boolean,bars=1){
  const p=s.at,m=(u+end)/2
  if(!detail){
    // A sloping slab. Its cut ends are hidden by the landings.
    const [a,b]=v1<v0?[u,end]:[end,u]
    const edge=(c:number)=>[p(c,y0,v0),p(c,y1,v1),p(c,y1-.08,v1),p(c,y0-.08,v0)]
    const [i,j,k,l]=edge(a),[q,r,t,w]=edge(b)
    s.g.quad(i,q,r,j,plate)
    s.g.quad(k,t,w,l,plate)
    s.g.quad(i,j,k,l,plate)
    s.g.quad(q,w,t,r,plate)
    return
  }
  const n=Math.max(2,Math.round((y1-y0)/.172)),run=(v1-v0)/n,rise=(y1-y0)/n
  // Escape flights are folded steel pans. The lobby stair has open risers.
  const thick=bars>1?.06:rise+.02,tone=bars>1?tread:'#777a78'
  for(let k=0;k<n;k++)s.box(m,y0+(k+1)*rise-thick/2,v0+(k+.5)*run,end-u-.09,thick,Math.abs(run)+.025,tone)
  for(const a of [u+.03,end-.03]){
    // Stringers run on into the landings, which hide their cut ends.
    s.pipe([a,y0-.09-.3*rise,v0-.3*run],[a,y1-.09+.3*rise,v1+.3*run],.13,plate,4)
    for(let k=0;k<=3;k++)s.box(a,y0+(y1-y0)*k/3+.5,v0+(v1-v0)*k/3,.04,1,.04,tube)
    for(let k=1;k<=bars;k++)s.pipe([a,y0+.92*k/(bars+1)+.05,v0],[a,y1+.92*k/(bars+1)+.05,v1],.012,tube,4)
    s.pipe([a,y0+1,v0],[a,y1+1,v1],.026,rail,5)
  }
}

// Escape stair in the corner of a wing. The open wall is at v=0, the
// building corner at u=0 and the enclosure continues to negative v.
function escape(s:Section,detail:boolean,o:{grade:number;base:number;mids:number[];tops:number[];roof?:number;back:number}){
  const outer:Lane={u:.42,end:1.87},inner:Lane={u:2.05,end:3.55}
  const {grade,base,mids,tops,back}=o,north=-1.85,south=back+1.3,inside=3.62
  const ceiling=o.roof?31.9:32.2
  // Rendered inner walls close the views through every opening.
  s.turn(inside,0,Math.PI/2).face(back,-.27,grade,ceiling,0,render,FORMED)
  s.face(.28,inside,grade,ceiling,back,render,FORMED)
  s.block(.02,inside,grade-.25,grade,back,-.02,'#8d877c',CONCRETE)
  if(!o.roof)s.block(.02,inside,ceiling,ceiling+.08,back,-.28,shade)
  const landing=(y:number,a:number,b:number)=>{
    s.block(.3,inside,y-.09,y,a,b,'#8f8d86',CONCRETE)
    if(detail)for(const v of [a,b-.09])s.block(.3,inside,y-.3,y-.09,v,v+.09,plate,ALUMINUM)
  }
  for(const [j,y] of mids.entries()){
    landing(y,north,-.3)
    const low=j?tops[j-1]:base,high=tops[j]
    landing(low,back,south)
    flight(s,inner,south,low,north,y,detail)
    if(high===undefined)continue
    flight(s,outer,north,y,o.roof===high?-5.761:south,high,detail)
  }
  flight(s,outer,-.45,grade,south,base,detail)
  if(!o.roof)landing(tops[mids.length-1],back,south)
  if(!detail)return
  // Mesh infill in tube frames, with a doubled post at midspan.
  for(const [j,y] of mids.entries()){
    if(y>28)continue
    const a=.8,b=2.94,w=b-a
    if(j)for(const u of [a+w*.25,a+w*.75])s.box(u,y+.5,-.36,w*.5-.13,.8,.012,'#5d6469',PERFORATED_STEEL)
    else for(let k=1;k<12;k++)s.box(a+w*k/12,y+.5,-.36,.018,.9,.018,tube)
    for(const h of [.05,.98])s.box((a+b)/2,y+h,-.36,w,.045,.045,rail,ALUMINUM)
    for(const u of [a+.02,(a+b)/2-.06,(a+b)/2+.06,b-.02])s.box(u,y+.5,-.36,.04,1,.05,rail,ALUMINUM)
    for(const h of [.05,.5,.98])s.pipe([.38,y+h,-.36],[.38,y+h,north],.02,tube,5)
    s.box(inside-.09,y+2.15,(north+back)/2,.07,.16,1.1,'#fff1d4',LIGHT)
  }
}

export function escapeStairs(s:Section,detail:boolean){
  const north=s.turn(5.871,-29.061,Math.PI)
  escape(north,detail,{grade:10.79,base:12.72,mids:northLandings,tops:[...floors.slice(1,5),terraceY],roof:terraceY,back:-stairDepth})
  const east=s.turn(37.916,.426,Math.PI)
  escape(east,detail,{grade:11.45,base:13.05,mids:eastLandings,tops:floors.slice(1,5),back:-stairDepth})
  if(!detail)return
  // Handrail of the stairwell, a little above the parapet on the terrace.
  const {west,north:a,south:b}=stairwell
  s.box(west-.07,copingY+.04,(a+b)/2,.05,.05,b-a,rail,ALUMINUM)
}

// The show stair climbs beside the north glass and returns at the back.
// Its upper landings lie in the lobbies, behind openings in the wall.
export function lobbyStair(s:Section,detail:boolean){
  const west=5.95,turn=9.45,east=10.2
  const front:Lane={u:2.12,end:3.55},rear:Lane={u:.1,end:1.55}
  // Local u runs north from the court wall and local v runs east.
  const f=s.turn(0,.2,-Math.PI/2)
  for(let j=0;j<5;j++){
    const a=floors[j],b=floors[j+1],mid=b-storey(j)
    flight(f,rear,west,a,turn,mid,detail,6)
    flight(f,front,turn,mid,west,b,detail,6)
    f.block(.05,3.62,mid-.2,mid,turn,east,'#8b8a83',CONCRETE)
    if(!detail)continue
    for(const h of [.18,.33,.48,.63,.78,.98])s.pipe([east-.03,mid+h,.1],[east-.03,mid+h,-3.35],h>.9?.026:.012,h>.9?rail:tube,4)
    s.box((turn+east)/2,mid-.23,-1.6,.18,.05,1.2,'#fff1d4',LIGHT)
  }
}
const storey=(j:number)=>j?(floors[j+1]-floors[j])/2:1.99
