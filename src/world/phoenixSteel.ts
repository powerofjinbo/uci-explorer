import type {Section} from './construction'
import {ALUMINUM,PLINTH_BLOCK,STANDING_SEAM} from './mesh'
import {beamAngle,beamEnd,beamLine,beamTop,bladeEnd,bladeStart,bladeTop,buff,
  eave,girders,metal,paint,rear,shed,steel,wallDepth} from './phoenixPlan'

// A rectangular section with a different elevation at each end.
// The two bearing faces stay plumb even on the sloping rafters.
export function raked(s:Section,l:number,r:number,y:number,h:number,
  v:number,w:number,depth:number,tint:string,finish=ALUMINUM){
  const {at,g}=s
  const a=at(l,y,v-w/2),b=at(l,y,v+w/2),c=at(r,h,v+w/2),d=at(r,h,v-w/2)
  const e=at(l,y-depth,v-w/2),f=at(l,y-depth,v+w/2),j=at(r,h-depth,v+w/2),k=at(r,h-depth,v-w/2)
  g.quad(a,b,c,d,tint,finish)
  g.quad(e,k,j,f,tint,finish)
  g.quad(e,f,b,a,tint,finish)
  g.quad(f,j,c,b,tint,finish)
  g.quad(j,k,d,c,tint,finish)
  g.quad(k,e,a,d,tint,finish)
}

function joist(s:Section,l:number,r:number,y:number,h:number,w:number,d:number,detail:boolean){
  if(!detail)return raked(s,l,r,y,h,0,w,d,steel)
  raked(s,l,r,y,h,0,w,.036,metal)
  raked(s,l,r,y-.036,h-.036,0,.039,d-.072,steel)
  raked(s,l,r,y-d+.036,h-d+.036,0,w,.036,metal)
}

// The high end of the metal deck is cut diagonally, a little short
// of three exposed beam tails. Map the roof seams parallel to them.
export function phoenixShed(s:Section,detail:boolean){
  const {at,g}=s
  const [left,,right]=girders
  const a=left-.116,b=right+.116
  const p=(x:number,v:number,d=0)=>at(x,shed(v)-d,v)
  const outline=[[a,rear],[a,eave(a)],[b,eave(b)],[b,rear]]
  const top=outline.map(([x,v])=>p(x,v))
  const under=outline.map(([x,v])=>p(x,v,.153))
  g.quad(top[0],top[1],top[2],top[3],'#8b9fac',STANDING_SEAM)
  g.mapUV(...outline.flatMap(([x,v])=>[x-a+.114,v-rear]))
  g.quad(under[3],under[2],under[1],under[0],paint)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    g.quad(under[i],under[j],top[j],top[i],metal,ALUMINUM)
  }
  const cross=s.turn(0,beamLine(0),beamAngle)
  const along=(u:number)=>u/Math.cos(beamAngle)
  joist(cross,along(-24.092),along(-.632),beamTop,beamTop,.278,beamTop-bladeTop,detail)
  cross.block(along(bladeStart),along(bladeEnd),2.946,bladeTop,-wallDepth/2,wallDepth/2,buff,PLINTH_BLOCK)
  cross.block(along(-6.84),along(-3.643),4.22,bladeTop,-.294,.294,buff,PLINTH_BLOCK)
  for(const u of girders){
    const rafter=s.turn(u,0,Math.PI/2)
    const end=beamEnd(u),v=beamLine(u)
    joist(rafter,rear,end,shed(rear)-.154,shed(end)-.154,.253,.465,detail)
    const h=shed(v)-.604
    rafter.block(v-.143,v+.143,beamTop,h,-.107,.107,steel,ALUMINUM)
    if(detail){
      for(const side of [-1,1]){
        rafter.box(v,h+.224,side*.069,.021,.406,.102,metal,ALUMINUM)
        cross.box(along(u),beamTop-.297,side*.073,.018,.548,.101,metal,ALUMINUM)
      }
      rafter.box(v,beamTop+.017,0,.331,.034,.275,metal,ALUMINUM)
    }
  }
  if(!detail)return
  // Rib ends and the returned fascia are visible from below the canopy.
  for(let j=1;j<=24;j++){
    const u=a+(b-a)*j/25
    if(Math.abs(u-girders[1])<.15)continue
    const start=u< -15.36?rear:1.672,end=eave(u)-.034
    raked(s.turn(u,0,Math.PI/2),start,end,shed(start)-.15,shed(end)-.15,0,.037,.098,paint)
    s.turn(u,end-.089).box(0,shed(end)-.237,0,.073,.029,.174,paint)
  }
  for(const v of [-7.903,-5.434,-2.965,-.496,1.646]){
    joist(s.turn(0,v),left,right,shed(v)-.162,shed(v)-.162,.131,.224,true)
  }
}
