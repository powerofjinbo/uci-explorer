import {ALUMINUM,CONCRETE,WALL,shade,type Tint,type XYZ} from './mesh'
import type {Section} from './construction'
import {cheek,revolve,spot,sweep,tangent} from './reinesArc'
import {columnAt,eave,joint,kerb,markFace,panels,panelTurn,portTop,ports,ring,seamHalf,seams,tankShell} from './chillerTankPlan'
import {markCells,markLayers,type Cell,type Paint} from './chillerTankMark'

export const cream='#d6d0be',groove='#827d70',steel='#8b9091',edge='#4c4f50',fill='#aaa598',stain='#9b9688'
export const paints:Record<Paint,string>={gold:'#edbd2b',navy:'#344a72',key:'#262a33'}

// Sheets differ by less than one percent in even light.
const tone=(k:number)=>{
  const q=Math.sin(k*127.1+11.7)*43758.5453
  return .991+.018*(q-Math.floor(q))
}
const wrap=(k:number)=>((k%panels)+panels)%panels
const portColumns=ports.map(p=>{
  const start=Math.round((p.az-columnAt(0))/panelTurn-p.columns/2)
  return {start:wrap(start),columns:p.columns}
})
export const portRange=portColumns.map(({start,columns}):[number,number]=>[columnAt(start),columnAt(start+columns)])
const inPort=(k:number)=>portColumns.some(({start,columns})=>wrap(k-start)<columns)

// Every sheet is a flat chord with radial normals, so its paint, its seams
// and the neighbouring lettering cells stay in one plane.
function sheet(s:Section,k:number) {
  const middle=columnAt(k+.5),r=tankShell.r-.002,angle=s.grid.angle
  const point=(a:number,y:number,back=0)=>spot(s,(r-back)/Math.cos(a-middle),a,y)
  const normal=(a:number):XYZ=>[Math.cos(a+angle),0,Math.sin(a+angle)]
  const face=(a:number,b:number,low:[number,number],high:[number,number],tint:Tint)=>{
    const u=6+a*r,v=8+low[0]
    s.g.smoothPanel([point(a,low[0]),point(a,high[0]),point(b,high[1]),point(b,low[1])],
      [normal(a),normal(a),normal(b),normal(b)],tint,WALL,u,v,(b-a)*r,Math.max(.01,high[0]-low[0]))
  }
  return {point,face}
}

export function cladding(s:Section,detail:boolean) {
  const layers=markLayers(detail)
  const r=tankShell.r,half=detail?joint.half/r:0
  // x increases to the right as seen from outside, against the azimuth.
  const toX=(a:number)=>{
    let d=(markFace.az-a)%ring
    if(d>Math.PI)d-=ring
    if(d<-Math.PI)d+=ring
    return d*r
  }
  const toA=(x:number)=>markFace.az-x/r
  for(let k=0;k<panels;k++){
    const start=columnAt(k)+half,end=columnAt(k+1)-half
    const body=shade(cream,tone(k)),{face,point}=sheet(s,k)
    const foot=inPort(k)?portTop:tankShell.foot
    const heights:[number,number][]=[]
    let y:number=foot
    if(detail)for(const seam of [...seams[k%2]].sort((a,b)=>a-b)){
      if(seam<y+.3)continue
      heights.push([y,seam-seamHalf])
      y=seam+seamHalf
    }
    heights.push([y,tankShell.top])
    // Measured from the middle: one sheet at the back spans the half turn.
    const x=toX(columnAt(k+.5)),right=x+(end-start)/2*r,left=x-(end-start)/2*r
    const painted=Math.abs((left+right)/2)<markFace.w/2+.7
    for(const [low,high] of heights){
      if(!painted||high<markFace.y-markFace.h/2||low>markFace.y+markFace.h/2){
        face(start,end,[low,low],[high,high],body)
        continue
      }
      const from=toA(right),turn=start-from
      for(const c of markCells(layers,left,right,low,high)){
        const cell:Cell=c
        // The strip runs right to left in azimuth. Swap both ends.
        face(toA(cell.x1)+turn,toA(cell.x0)+turn,[cell.low[1],cell.low[0]],[cell.high[1],cell.high[0]],
          cell.paint?paints[cell.paint]:body)
      }
    }
    if(!detail)continue
    // Folded edges of the sheet, and the dark reveal between neighbours.
    s.g.quad(point(start,foot,joint.depth),point(start,tankShell.top,joint.depth),point(start,tankShell.top),point(start,foot),shade(groove,1.12))
    s.g.quad(point(end,foot),point(end,tankShell.top),point(end,tankShell.top,joint.depth),point(end,foot,joint.depth),shade(groove,1.12))
    s.g.quad(point(start,foot),point(end,foot),point(end,foot,.05),point(start,foot,.05),stain)
    const a=columnAt(k),b=columnAt(k+1)
    s.g.quad(point(a,foot,joint.depth),point(a,tankShell.top,joint.depth),point(b,tankShell.top,joint.depth),point(b,foot,joint.depth),groove)
  }
}

export function eaveTrim(s:Section,detail:boolean) {
  const step=detail?panelTurn:ring/70,r=tankShell.r
  revolve(s,[r-.03,eave.soffit],[eave.fascia,eave.soffit],0,ring,shade(cream,.7),WALL,step)
  revolve(s,[eave.fascia,eave.soffit],[eave.fascia,eave.drip],0,ring,shade(cream,1.02),WALL,step)
  revolve(s,[eave.fascia,eave.drip],[eave.r,eave.drip],0,ring,shade(edge,.7),WALL,step)
  revolve(s,[eave.r,eave.drip],[eave.r,eave.y],0,ring,edge,ALUMINUM,step)
}

// The cladding stops above a sloping kerb. The mains enter through two framed
// openings that expose the concrete tank 22 cm behind the outer face.
export function foot(s:Section,detail:boolean) {
  const step=detail?ring/panels:ring/56
  const lift=(a:number,b:number,top:number)=>revolve(s,[kerb.inner,kerb.high],[kerb.inner,top],a,b,'#8f8b81',CONCRETE,step)
  lift(0,ring,tankShell.foot+.12)
  if(detail){
    // Closure behind the cladding, interrupted at both openings.
    const gaps=[...portRange].sort((a,b)=>a[0]-b[0])
    gaps.forEach(([,b],i)=>{
      const next=i+1<gaps.length?gaps[i+1][0]:gaps[0][0]+ring
      revolve(s,[kerb.inner,tankShell.foot+.08],[tankShell.r-.02,tankShell.foot+.08],b,next,stain,WALL,step)
    })
  }
  sweep(s,[[kerb.r,kerb.buried],[kerb.r,kerb.low],[kerb.inner,kerb.high]],0,ring,fill,CONCRETE,step)
  sweep(s,[[kerb.apron,kerb.buried],[kerb.apron,kerb.level],[kerb.r-.02,kerb.shoulder]],0,ring,shade(fill,1.06),CONCRETE,step)
  for(const [a,b] of portRange){
    lift(a,b,portTop+.02)
    const depth=tankShell.r-.004
    // Sides and head of the opening.
    cheek(s,kerb.inner,depth,a,kerb.high,portTop,true,stain)
    cheek(s,kerb.inner,depth,b,kerb.high,portTop,false,stain)
    revolve(s,[kerb.inner,portTop],[depth,portTop],a,b,stain,WALL,step)
    if(!detail)continue
    const middle=(a+b)/2,t=tangent(s,middle),w=2*tankShell.r*Math.sin((b-a)/2)
    const out=tankShell.r*Math.cos((b-a)/2)
    t.block(-w/2-.12,w/2+.12,portTop-.06,portTop+.12,out+.18,out+.42,steel,ALUMINUM)
    for(const x of [-w/2-.03,w/2+.03])t.block(x-.06,x+.06,kerb.low-.1,portTop-.06,out+.2,out+.32,steel,ALUMINUM)
  }
}
