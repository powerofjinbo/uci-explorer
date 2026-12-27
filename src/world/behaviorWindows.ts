import {ALUMINUM,BOND,GLASS,SANDED,TIED_PANEL,type Tint} from './mesh'
import type {Section} from './construction'
import {navy,glazing,ivory,pearl,white,zinc,almond,gold,honey,clay,
  sienna,shadow,reveal,rust,head,sills,shoulder,slab} from './behaviorPlan'

export type Opening={a:number,b:number,n:number,light?:boolean}
export const pane=(x:number,w:number,n=1,light=false):Opening=>({a:x-w/2,b:x+w/2,n,light})
// A single / pair / single with projecting buff piers separating the
// ribbons. Side lights line up with the silver spandrels on the next floor.
export function group(a:number,b:number,infill:boolean) {
  const c=(a+b)*.5,r=(b-a)*.5
  return [pane(c-.639*r,r*.382,1,infill),pane(c,r*.588,2),pane(c+.639*r,r*.382,1,infill)]
}
function opening(s:Section,q:Opening,y:number,h:number,detail:boolean,id:number,top=false,deep=.217){
  const {a,b,n}=q
  const c=(a+b)*.5,w=b-a,t=y+h
  const pane=id%5===1?glazing:navy
  if(!detail){
    s.face(a,b,y,t,-.016,pane,GLASS,n)
    return
  }
  // Four independent returns leave an open recess with a sill, front
  // gasket, window pocket and an upper ventilation light.
  const p=s.at,z=-deep
  s.g.quad(p(a,y,z),p(a,t,z),p(a,t,0),p(a,y,0),almond,SANDED)
  s.g.quad(p(b,y,0),p(b,t,0),p(b,t,z),p(b,y,z),almond,SANDED)
  s.g.quad(p(a,t,0),p(a,t,z),p(b,t,z),p(b,t,0),reveal,SANDED)
  s.lid(a,b,z,0,y,pearl,ALUMINUM)
  const mid=y+(top?1.823:1.604)
  s.face(a,b,y,t,z,pane,GLASS,n)
  const trim=top?white:ivory
  s.box(c,y+.018,.0145-.5*deep,w+.038,.048,deep+.109,trim,ALUMINUM)
  s.face(a,b,y-.044,y-.019,.001,shadow)
  s.box(c,t-.042,z+.019,w,.086,.115,trim,ALUMINUM)
  s.box(c,mid,z+.056,w,.081,.139,trim,ALUMINUM)
  for(let j=0;j<=n;j++){
    const u=a+.048+j*(w-.096)/n
    s.box(u,y+h*.5,z+.042,j===0||j===n?.094:.103,h,.117,trim,ALUMINUM)
  }
  if((id+2)%9===0){
    const len=(w-.115)/n
    const m=Math.min(n-1,id%2)
    const pos=a+.058+(m+.5)*len
    for(let k=0;k<12;k++)s.face(pos-len/2+.047,pos+len/2-.042,
      mid-.09-k*.105,mid-.047-k*.105,z+.015,'#c9c5b6',ALUMINUM)
  }
}

// Register each panel joint in a bay to the projected edge of its
// window jamb, even on the stories with a different sill height.
export function plate(s:Section,a:number,b:number,y:number,h:number,col:Tint,rows=1,depth=0){
  if(b-a<.001||h-y<.002)return
  s.face(a,b,y,h,depth,col,TIED_PANEL,Math.max(1,Math.round((b-a)/1.476)),rows)
}
export function level(s:Section,a:number,b:number,k:number,holes:Opening[],
  detail:boolean,colour:Tint=gold,seed=0,from?:number,depth=.217){
  const y=sills[k],end=y+(k===3?2.334:2.087),lo=from??(k?y-2.027:head),hi=k===3?27.181:k===2?shoulder:end
  let x=a
  const finish=k===3?pearl:colour
  const band=k===3&&colour!==pearl?gold:finish
  const joints=(u:number,v:number)=>{
    if(v-u<.001)return
    plate(s,u,v,lo,y,band,2)
    plate(s,u,v,y,end,finish,2)
    if(k===3)plate(s,u,v,end,hi,finish,1)
    if(detail&&k!==3){
      s.face(u,v,y-.045,y-.02,.006,shadow)
      if(k>0)for(const f of [.178,.379])s.face(u,v,y-f-.012,y-f+.012,.004,reveal)
    }
  }
  for(let i=0;i<holes.length;i++){
    const q=holes[i]
    if(q.a<x-.001||q.b>b+.001)throw new RangeError('SBSG window extends past the pier')
    joints(x,q.a)
    if(q.light&&k>0)s.face(q.a,q.b,lo,y,-.008,pearl,ALUMINUM,1,2)
    else plate(s,q.a,q.b,lo,y,band,2)
    opening(s,q,y,end-y,detail,seed+9*k+i,k===3,depth)
    if(k===3)plate(s,q.a,q.b,end,hi,finish)
    x=q.b
  }
  joints(x,b)
}
export function pilaster(s:Section,x:number,detail:boolean,low=true,top=true){
  if(low){
    s.box(x,9.759,.063,1.233,3.421,.157,'#b76a4c',BOND)
    s.box(x,9.771,.183,.202,3.459,.193,sienna,BOND)
    s.box(x,7.997,.139,1.24,.066,.312,clay)
  }
  s.box(x,17.642,.04,.081,12.497,.098,honey,SANDED)
  for(const k of [1,2]){
    const len=k===2?1.464:.653
    s.box(x,sills[k]-.149,.119,.337,len,.177,sienna,BOND)
    if(detail)s.box(x,sills[k]-.149,.018,.42,len+.065,.071,rust)
  }
  if(top){
    s.box(x,25.364,.059,1.459,3.185,.221,clay,BOND)
    s.box(x,26.614,.187,.348,.851,.185,sienna,BOND)
  }
  if(detail){
    for(const d of [-1,1]){
      s.face(x+d*.39-.014,x+d*.39+.014,slab[0]+.833,shoulder,.007,reveal)
      if(low)s.box(x+d*.646,9.733,.072,.041,3.485,.185,zinc,ALUMINUM)
    }
  }
}

