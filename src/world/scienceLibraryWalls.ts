import type {Section} from './construction'
import {ALUMINUM,GLASS,GRANITE,SANDSTONE,type Tint} from './mesh'
import type {XY} from './surveySites'
import {polar} from './arcs'
import {
  drum,heel,heights,ink,ivory,lime,nose,plum,returnEnd,roof,rust,shoulder,shoulderX,slot,span,spine,stack,stone,
} from './sciencePlan'
import {
  bay,bayEdge,bridgeX,drumBays,facet,gate,gatePorts,headLine,ledge,lowerSills,openBay,parapet,perimeter,
  punch,soffitLine,spanPorts,spinePorts,stackPorts,stair,towerPorts,trace,upperSills,
} from './scienceLibraryPlan'

const reglet='#a29a8e',jamb='#aa9b83',scored='#935d49'
const base=1.583,change=15.8,undercroft=10.061,foldHalf=4.235

// The reveal has four faces and a dark pane at the back, so the opening
// keeps its own shadow when the wall is seen along its length.
export function port(s:Section,x:number,y:number,w:number,h:number,detail:boolean,c:Tint=jamb,d=punch.deep){
  const {g,at}=s,a=x-w/2,b=x+w/2,t=y+h
  if(!detail){
    s.face(a,b,y,t,0,ink)
    return
  }
  g.quad(at(a,y,0),at(a,y,-d),at(a,t,-d),at(a,t,0),c,SANDSTONE)
  g.quad(at(b,y,-d),at(b,y,0),at(b,t,0),at(b,t,-d),c,SANDSTONE)
  g.quad(at(a,t,-d),at(b,t,-d),at(b,t,0),at(a,t,0),c,SANDSTONE)
  s.lid(a,b,-d,0,y,c,SANDSTONE)
  s.face(a,b,y,t,-d,'#354652',GLASS)
  s.box(x,y+.021,.006-d*.5,w-.02,.034,d,'#706958',ALUMINUM)
}

type Row={y:number,h:number,w:number,at:number[]}
const row=(y:number,at:number[],h=punch.h,w=punch.w):Row=>({y,h,w,at})
const grid=(sills:number[],at:number[])=>sills.map(y=>row(y,at))

// Divide a finished face around its openings, from the bottom up.
export function pierced(s:Section,w:number,y:number,top:number,rows:Row[],c:Tint,detail:boolean){
  let bottom=y
  for(const r of rows){
    if(!r.at.length)continue
    s.face(0,w,bottom,r.y,0,c,SANDSTONE)
    let x=0
    for(const m of [...r.at].sort((a,b)=>a-b)){
      s.face(x,m-r.w/2,r.y,r.y+r.h,0,c,SANDSTONE)
      port(s,m,r.y,r.w,r.h,detail)
      x=m+r.w/2
    }
    s.face(x,w,r.y,r.y+r.h,0,c,SANDSTONE)
    bottom=r.y+r.h
  }
  s.face(0,w,bottom,top,0,c,SANDSTONE)
}

function lines(s:Section,w:number,levels:number[],c:Tint){
  for(const y of levels)s.face(0,w,y-.01,y+.01,.005,c)
}
function lower(s:Section,w:number,detail:boolean,rows:Row[]=[]){
  pierced(s,w,base,change,rows,stone,detail)
  if(!detail)return
  s.face(0,w,base,4.162,.016,rust,GRANITE)
  lines(s,w,[heights[1],heights[2]],scored)
}
function upper(s:Section,w:number,detail:boolean,rows:Row[]=[]){
  pierced(s,w,change,parapet,rows,lime,detail)
  if(detail)lines(s,w,[heights[4],heights[5]],reglet)
}

function rotunda(s:Section,detail:boolean){
  for(const side of [1,-1])for(const k of drumBays){
    const a=bayEdge(k),b=bayEdge(k+1),m=(k+.5)*bay
    // The middle panel of each near bay is just wide enough for its window.
    const cuts=detail?[a,m-bay/6,m+bay/6,b]:[a,b]
    for(let i=1;i<cuts.length;i++){
      const [p,q]=side>0?[cuts[i-1],cuts[i]]:[-cuts[i],-cuts[i-1]]
      const f=facet(s,polar(drum,p),polar(drum,q))
      const at=!detail||i===2?[f.along(polar(drum,side*m))]:[]
      lower(f.q,f.w,detail,grid(lowerSills,at))
      if(openBay(k))continue
      upper(f.q,f.w,detail,grid(upperSills,at))
      if(detail&&i===1){
        const x=side>0?f.w-.012:0
        f.q.face(x,x+.012,ledge.top,parapet,.004,reglet)
      }
    }
  }
}

function wings(s:Section,detail:boolean){
  for(const side of [1,-1]){
    const at=(u:number,v:number):XY=>[u,v*side]
    // Panels are listed on the south side and mirrored to the north.
    const run=(a:XY,b:XY)=>side>0?facet(s,at(...a),at(...b)):facet(s,at(...b),at(...a))
    for(const [a,b] of [[[nose,shoulder],[shoulderX,shoulder]],[[-shoulderX,shoulder],[stack,shoulder]],
      [[returnEnd,span],[returnEnd,heel]]] as [XY,XY][]){
      const f=run(a,b)
      lower(f.q,f.w,detail)
      upper(f.q,f.w,detail)
    }
    // Eight bays of the east wall, then a stair with openings between floors.
    const cut=38.1,ward=run([stack,shoulder],[stack,cut]),flight=run([stack,cut],[stack,span])
    const doors=stackPorts.map(v=>ward.along(at(stack,v)))
    lower(ward.q,ward.w,detail,grid(lowerSills,doors))
    upper(ward.q,ward.w,detail,grid(upperSills,doors))
    const landing=[flight.along(at(stack,stair.v))]
    lower(flight.q,flight.w,detail,grid(stair.sills.slice(0,2),landing))
    upper(flight.q,flight.w,detail,grid(stair.sills.slice(2),landing))

    const end=run([stack,span],[returnEnd,span]),lights=spanPorts.map(u=>end.along(at(u,span)))
    lower(end.q,end.w,detail,grid(lowerSills,lights))
    upper(end.q,end.w,detail,grid(upperSills,lights))

    const west=run([spine,heel],[spine,undercroft])
    const outer=spinePorts.filter(v=>v>undercroft).map(v=>west.along(at(spine,v)))
    lower(west.q,west.w,detail,grid(lowerSills,outer))
    upper(west.q,west.w,detail,grid(upperSills,outer))
    // Only the lower wall is cut away over the west undercroft.
    const over=run([spine,undercroft],[spine,foldHalf])
    const inner=spinePorts.filter(v=>v<undercroft).map(v=>over.along(at(spine,v)))
    pierced(over.q,over.w,headLine,change,grid(lowerSills,inner),stone,detail)
    upper(over.q,over.w,detail,grid(upperSills,inner))
    // The masonry base of the bay window beside each end pavilion.
    const sill=run([returnEnd,heel],[spine,heel])
    lower(sill.q,sill.w,detail)
  }
  const middle=facet(s,[spine,foldHalf],[spine,-foldHalf])
  pierced(middle.q,middle.w,headLine,change,grid(lowerSills,[-3.04,0,3.04].map(v=>middle.along([spine,v]))),stone,detail)
}

// Pale walls line the entrance slot. A row of eight openings runs below
// the coping and four more serve the rooms behind the glass on each floor.
function slotWalls(s:Section,detail:boolean){
  for(const side of [1,-1]){
    const a:XY=[bridgeX,side*slot],b:XY=[nose,side*slot]
    const f=side>0?facet(s,a,b):facet(s,b,a)
    const at=(list:number[])=>list.map(u=>f.along([u,side*slot]))
    pierced(f.q,f.w,soffitLine,change,[row(gate.y,at(gatePorts),gate.h,gate.w)],ivory,detail)
    upper(f.q,f.w,detail,grid(upperSills,at(towerPorts)))
    if(detail)lines(f.q,f.w,[heights[2]],reglet)
  }
}

function coping(s:Section,detail:boolean){
  const line=perimeter(detail?48:16),{out,foot,lip,top}=ledge
  trace(s,line,[[0,foot],[out,foot],[out,lip],[0,top]],plum,GRANITE)
  // The upper wall ends in a thin parapet with its own inside face.
  trace(s,line,[[0,parapet],[-.31,parapet],[-.31,roof-.02]],'#d5cbb9',SANDSTONE)
  if(!detail)return
  // A drip runs under the weathered top, over evenly spaced butt joints.
  trace(s,line,[[out-.001,lip-.052],[out+.013,lip-.052],[out+.013,lip],[out-.02,lip+.02]],'#936256',GRANITE)
  for(let i=1;i<line.length;i++){
    const f=facet(s,line[i-1],line[i])
    const n=Math.max(1,Math.round(f.w/.86))
    for(let j=0;j<n;j++){
      const x=j*f.w/n
      f.q.face(x,x+.012,foot,lip-.055,out+.003,'#513b37')
    }
  }
}

export function scienceLibraryWalls(s:Section,detail:boolean){
  rotunda(s,detail)
  wings(s,detail)
  slotWalls(s,detail)
  coping(s,detail)
}
