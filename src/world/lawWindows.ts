import type {Section} from './construction'
import {ALUMINUM,COATED_GLASS,FOYER,GLASS,LIGHT,LOUVER,WOOD} from './mesh'
import {head,levels,sill} from './lawPlan'
import {channelLetters} from './studentLetters'

// The gallery and plaza photographs show thin light stops just inside
// the deep blue office lights. Only the broad lower lights have transoms.
export const stucco='#e0d9cc',metal='#dfded1',edge='#a9a9a1',ink='#292b3c'
const recess=.164,frame=.049,joint='#c1baae'
export type Span=[number,number]

export function sign(s:Section,x:number,y:number,title:string,w:number,h:number,z=.006){
  channelLetters(s.turn(x),title,w,y,h,z,ink,'#363749','#242129',.045,0,false,8)
}

function interior(s:Section,l:number,r:number,k:number,depth:number,seed:number){
  const p=s.at,lo=levels[k],hi=head[k]+.275,lit=seed%5<3?FOYER:0
  s.face(l,r,lo,hi,-depth,seed%2?'#b3ad9e':'#cbc9b9',lit)
  s.g.quad(p(l,lo,-depth),p(l,hi,-depth),p(l,hi,-recess),p(l,lo,-recess),'#b1afa5',lit)
  s.g.quad(p(r,lo,-recess),p(r,hi,-recess),p(r,hi,-depth),p(r,lo,-depth),'#bab9ad',lit)
  s.lid(l,r,-depth,-recess,lo,'#68615a')
  s.lid(r,l,-depth,-recess,hi,'#ded6c5',lit)
  const m=(l+r)/2
  if(lit)s.lid(m+.415,m-.415,-depth*.81,-depth*.53,hi-.011,'#fff1d7',LIGHT)
  // Individual shade heights and furniture are illustrative.
  if(k&&seed%4){
    const y=head[k]-[0,.34,1.13,1.7][seed%4]
    s.face(l,r,y,head[k],-.254,'#b2afa6',LOUVER,1,(head[k]-y)*23)
    s.face(l,r,y-.02,y,-.25,edge,ALUMINUM)
  }else if(!k&&depth>1.7){
    s.box(m,lo+.79,-1.18,(r-l)*.71,.066,.736,'#ad8d68',WOOD)
    s.face(m-.28,m+.28,lo+.9,lo+1.235,-1.174,'#383738')
    s.face(m-.05,m+.05,lo+.82,lo+.905,-1.175,'#434443')
  }
}

function light(s:Section,glass:Section|undefined,k:number,l:number,r:number,depth:number,detail:boolean){
  const lo=sill[k],hi=head[k],p=s.at
  const panes=k?(r-l>2.68?2:1):Math.max(2,Math.round((r-l)/1.204))
  if(detail){
    const ring=(f:number,z:number)=>[p(l+f,lo+f,z),p(r-f,lo+f,z),p(r-f,hi-f,z),p(l+f,hi-f,z)]
    const outer=ring(0,0),inside=ring(0,-recess+.035),stop=ring(frame,-recess)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      s.g.quad(outer[i],outer[j],inside[j],inside[i],i===2?'#bcb6ad':stucco)
      s.g.quad(inside[i],inside[j],stop[j],stop[i],metal,ALUMINUM)
    }
    for(let i=1;i<panes;i++){
      const x=l+i*(r-l)/panes
      s.face(x-.023,x+.023,lo+frame,hi-frame,-recess+.023,metal,ALUMINUM)
    }
    if(!k){
      s.face(l+frame,r-frame,hi-.686,hi-.633,-recess+.025,metal,ALUMINUM)
      s.lid(r-frame,l+frame,-recess,-recess+.025,hi-.686,edge)
    }
  }
  if(glass){
    interior(s,l,r,k,depth,Math.abs(Math.floor(s.grid.x*9+s.grid.z*7+l*37+k*19)))
    glass.face(l+frame,r-frame,lo+frame,hi-frame,-recess,'#55788c',k?COATED_GLASS:GLASS,panes)
  }else s.face(l,r,lo,hi,detail?-recess:0,'#416075',GLASS,panes)
}

export function row(x:number,n:number,pitch=3.048,width=2.134):Span[]{
  return Array.from({length:n},(_,i)=>[x+pitch*i-width/2,x+pitch*i+width/2])
}

export function facade(s:Section,glass:Section|undefined,detail:boolean,
  a:number,b:number,h:number,count:number,upper:Span[],lower:Span[]){
  const wall=(x:number,end:number,y:number,top:number)=>{
    if(end-x>.0001)s.face(x,end,y,top,0,stucco)
  }
  let y=1.1
  for(let k=0;k<count;k++){
    const bays=k?upper:lower,lo=sill[k],hi=head[k]
    if(!bays.length)continue
    wall(a,b,y,lo)
    let left=a
    for(const [l,r] of bays){
      if(l<left-1e-5||r>b+1e-5||l>=r)throw RangeError('Window outside its wall')
      wall(left,l,lo,hi)
      if(detail&&k&&l-left>.6&&left>a){
        const u=(left+l)*.5
        s.face(u-.007,u+.007,levels[k]-.112,levels[k]+4.148,.003,joint)
      }
      const margin=Math.min(l-a,b-r)
      const depth=b-a<3.29?1.173:Math.min(k?1.85:2.08,Math.max(.46,margin-.036))
      light(s,glass,k,l,r,depth,detail)
      left=r
    }
    wall(left,b,lo,hi)
    y=hi
  }
  wall(a,b,y,h)
  if(detail)for(const level of levels.slice(1,count))
    s.face(a,b,level-.132,level-.112,.004,joint)
}
