import type {Section} from './construction'
import type {XY} from './surveySites'
import {ALUMINUM,GLASS,SANDED,STANDING_SEAM,WOOD,type Tint,type XYZ} from './mesh'

export const stucco='#ce9d88',baseCoat='#af7865',ivory='#f1e7cd',fascia='#b8a486'
export const timber='#75513d',dark='#453930',flashing='#96534a',oxide='#aa5c51'
export const windowTint='#385359',reveal='#776151'
const soffit='#cbb59d'

// A pitch is one plane y = ax + bz + c. Keep a continuous rib coordinate
// even when an irregular slope has to be cut into several convex pieces.
export type Pitch=[a:number,b:number,c:number]
export const level=([a,b,c]:Pitch,u:number,v:number)=>a*u+b*v+c
export function pitch(s:Section,ring:XY[],slope:Pitch,tint:Tint=oxide,depth=.137,edge:Tint=fascia){
  const {g,at}=s
  const [a,b]=slope,scale=Math.hypot(a,b)||1
  const order=ring.reduce((n,[x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length]
    return n+x*v-z*u
  },0)<0?ring:[...ring].reverse()
  const high=order.map(([u,v])=>at(u,level(slope,u,v),v))
  const low=high.map(([x,y,z]):XYZ=>[x,y-depth,z])
  const uv=order.map(([u,v])=>[(u*b-v*a)/scale,(u*a+v*b)/scale])
  for(let j=1;j<high.length-1;j++){
    g.tri(high[0],high[j],high[j+1],tint,STANDING_SEAM)
    g.mapUV(...uv[0],...uv[j],...uv[j+1])
    g.tri(low[0],low[j+1],low[j],soffit)
  }
  for(let i=0;i<high.length;i++){
    const j=(i+1)%high.length
    g.quad(high[i],low[i],low[j],high[j],edge,ALUMINUM)
  }
}

// Exposed end of a wall beneath a rake or hip. The two upper corners
// can lie at different heights or on two separate roof levels.
export function rake(s:Section,start:XY,end:XY,base:number,left:number,right:number,c:Tint=stucco){
  const q=(a:XY,h:number)=>s.at(a[0],h,a[1])
  s.g.quad(q(start,base),q(end,base),q(end,right),q(start,left),c,SANDED)
}

export function cap(s:Section,start:XY,end:XY,top:number,finish:number,width=.093){
  const v=(a:XY,h:number)=>s.at(a[0],h+.012,a[1])
  s.g.rod(v(start,top),v(end,finish),width*.5,flashing,5)
}

// Stucco dado under the narrow ivory band seen round the court. The
// foundations extend through the falling grade on the outer elevations.
export function wall(s:Section,l:number,r:number,grade:number,top:number,near:boolean,base=grade-2.25){
  s.face(l,r,base,grade+.986,0,baseCoat,SANDED)
  s.face(l,r,grade+.986,top,0,stucco,SANDED)
  if(near){
    s.block(l,r,grade+.893,grade+1.021,-.011,.049,ivory)
    s.face(l,r,grade+.866,grade+.893,.005,reveal)
  }else s.face(l,r,grade+.893,grade+1.021,.017,ivory)
}

export function shell(s:Section,outline:XY[],floor:number,top:number,near:boolean){
  s.edges(outline,(e,_i,w)=>wall(e,0,w,floor,top,near))
}

// Flush glazing retained at both viewing distances. A return on each
// jamb, a projecting sill and the meeting rail give depth at walking speed.
export function windowBay(s:Section,x:number,width:number,floor:number,near:boolean,bottom=.24,top=2.185){
  const l=x-width/2,r=x+width/2,b=floor+bottom,t=floor+top
  s.face(l-.068,r+.068,b-.065,t+.069,.06,ivory)
  s.face(l,r,b,t,.072,windowTint,GLASS)
  if(!near)return
  for(const a of [l,r])s.box(a,(b+t)/2,.091,.038,t-b+.044,.092,ivory,ALUMINUM)
  s.block(l-.084,r+.084,b-.078,b-.003,.023,.163,ivory)
  s.face(l,r,b+.485*(t-b),b+.485*(t-b)+.046,.093,ivory,ALUMINUM)
  s.face(l,r,t-.039,t,.09,reveal)
}

export function post(s:Section,x:number,v:number,floor:number,top:number,near:boolean){
  s.box(x,(floor+top)*.5,v,.143,top-floor,.143,timber,WOOD)
  if(!near)return
  s.box(x,floor+.104,v,.188,.208,.188,fascia)
  s.box(x,top-.063,v,.217,.126,.215,timber,WOOD)
  s.box(x,top-.012,v,.289,.047,.229,timber,WOOD)
  s.box(x,top-.132,v,.203,.022,.198,dark)
}
