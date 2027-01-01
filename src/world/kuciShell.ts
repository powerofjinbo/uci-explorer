import {Vector3} from 'three'
import {Section} from './construction'
import {ALUMINUM,MEMBRANE,type Batch,type Tint,type XYZ} from './mesh'
import {kuciCrown,kuciSoffit,type KuciFrame} from './kuciPlan'
import {kuciBar,kuciFoot,kuciOpenings,kuciSiding,kuciStrip,type KuciOpening,type KuciPaint} from './kuciWall'
import {kuciGrid,pivot} from './surveySites'

export type KuciSide='east'|'north'|'west'|'south'
export type KuciSkin={
  paint:KuciPaint
  roof:string,seam:string,edge:string
  walls:Partial<Record<KuciSide,KuciOpening[]>>
  vents?:Partial<Record<KuciSide,number[]>>
}
export const kuciGround=(g:Batch)=>new Section(g,kuciGrid)
export const kuciSection=(g:Batch,f:{u:number,v:number,turn:number})=>new Section(g,pivot(kuciGrid,f.u,f.v,f.turn))

// Four outward frames share the wall planes. Seen from outside, x runs to
// the right: north on the east wall, west on the north wall, and so on.
export function kuciSides(s:Section,[L,W]:[number,number],shift=0){
  return {
    east:{t:s.turn(shift,W),half:L},north:{t:s.turn(shift+L,0,-Math.PI/2),half:W},
    west:{t:s.turn(shift,-W,Math.PI),half:L},south:{t:s.turn(shift-L,0,Math.PI/2),half:W},
  }
}

// A thin solid following any roof surface, open on the concealed face.
export function kuciPad(s:Section,a:number,b:number,v:number,d:number,level:(u:number,v:number)=>number,lift:number,c:Tint,m=0,sink=.03){
  const top=(u:number,z:number)=>s.at(u,level(u,z)+lift,z),low=(u:number,z:number)=>s.at(u,level(u,z)-sink,z)
  s.g.quad(top(a,v),top(a,d),top(b,d),top(b,v),c,m,-1,-1)
  const ring:[number,number][]=[[a,v],[a,d],[b,d],[b,v]]
  ring.forEach((p,i)=>{
    const q=ring[(i+1)%4]
    s.g.quad(low(...p),low(...q),top(...q),top(...p),c,m,-1,-1)
  })
}

// Factory modules under one very shallow crown. The seams between them,
// the bent metal edge and the painted boards all follow both falls.
export function kuciRoof(s:Section,f:KuciFrame,skin:KuciSkin,detail:boolean){
  const [R,Q]=f.roof,level=(a:number)=>kuciCrown(f,a),{g,at}=s
  const width=2*Q/f.modules,inner=R-.12,q=Q-.12,rim=(a:number)=>level(a)-f.drop
  for(const [a,b] of [[-inner,0],[0,inner]]){
    const [l,r]=[a&&-R,b&&R]
    for(let i=0;i<f.modules;i++){
      const v=Math.max(-q,-Q+i*width),d=Math.min(q,-Q+(i+1)*width)
      g.quad(at(a,level(a),d),at(b,level(b),d),at(b,level(b),v),at(a,level(a),v),skin.roof,MEMBRANE,d-v,b-a)
    }
    // A folded metal strip slopes from the membrane to the fascia.
    g.quad(at(l,rim(l),Q),at(r,rim(r),Q),at(b,level(b),q),at(a,level(a),q),skin.edge,ALUMINUM)
    g.quad(at(a,level(a),-q),at(b,level(b),-q),at(r,rim(r),-Q),at(l,rim(l),-Q),skin.edge,ALUMINUM)
    // The soffit is a separate downward surface behind the fascia boards.
    const low=(x:number)=>kuciSoffit(f,x)
    g.quad(at(l,low(l),-Q),at(r,low(r),-Q),at(r,low(r),Q),at(l,low(l),Q),skin.paint.wall)
    for(const side of [-1,1]){
      const v=side*(Q-.024)
      kuciBar(s,[l,rim(l),v],[r,rim(r),v],.048,f.fascia,skin.paint.trim)
      if(detail)kuciBar(s,[l,rim(l)+.001,side*(Q+.006)],[r,rim(r)+.001,side*(Q+.006)],.011,.045,skin.edge,ALUMINUM)
    }
    if(detail)for(let i=1;i<f.modules;i++){
      const v=-Q+i*width
      kuciBar(s,[a,level(a)+.028,v],[b,level(b)+.028,v],.23,.034,skin.seam,MEMBRANE)
    }
  }
  g.quad(at(inner,level(inner),q),at(R,rim(R),Q),at(R,rim(R),-Q),at(inner,level(inner),-q),skin.edge,ALUMINUM)
  g.quad(at(-R,rim(-R),Q),at(-inner,level(-inner),q),at(-inner,level(-inner),-q),at(-R,rim(-R),-Q),skin.edge,ALUMINUM)
  for(const e of [-1,1]){
    const y=rim(e*R)
    s.block(e*R-(e>0?.048:0),e*R+(e>0?0:.048),y-f.fascia,y,-Q+.048,Q-.048,skin.paint.trim)
    if(detail)s.block(e*R-(e>0?0:.011),e*R+(e>0?.011:0),y-.044,y+.001,-Q,Q,skin.edge,ALUMINUM)
  }
}

export function kuciShell(s:Section,f:KuciFrame,skin:KuciSkin,detail:boolean,film?:Batch){
  const {paint}=skin,low=f.band[0],top=Math.min(...f.ends)-f.drop-f.fascia
  const sides=kuciSides(s,f.wall,f.shift),clear=film&&kuciSides(new Section(film,s.grid),f.wall,f.shift)
  for(const key of ['east','north','west','south'] as const){
    const {t,half}=sides[key],long=key==='east'||key==='west'
    // Position along the wall, converted to the axis of the crowned roof.
    const along=(x:number)=>key==='east'?f.shift+x:key==='west'?f.shift-x:f.shift+(key==='north'?1:-1)*f.wall[0]
    const head=(x:number)=>kuciSoffit(f,along(x))
    const list=skin.walls[key]??[],crown=key==='east'?-f.shift:f.shift
    kuciSiding(t,-half,half,low,top,list,paint,detail,head)
    const parts=long?[-half,crown,half]:[-half,half]
    for(let i=1;i<parts.length;i++){
      const a=parts[i-1],b=parts[i]
      kuciStrip(t,a,b,[top,top],[head(a),head(b)],0,paint.wall)
    }
    kuciOpenings(t,list,paint,detail,clear?.[key].t)
    // Doors interrupt nothing below the floor, so the band runs through.
    t.box(0,(f.band[0]+f.band[1])/2,.013,2*half+.06,f.band[1]-f.band[0],.034,paint.trim)
    kuciFoot(t,-half,half,f.foot,low,paint,detail)
    for(const e of [-1,1]){
      const x=e*(half-.036)
      t.box(x,(f.band[1]+head(x))/2,.013,.1,head(x)-f.band[1],.026,paint.trim)
      if(detail)t.box(x,(f.foot+low)/2,0,.09,low-f.foot,.022,paint.skirt)
    }
    for(const x of skin.vents?.[key]??[]){
      t.face(x-.22,x+.22,low-.5,low-.06,.004,'#777a79',3)
      if(detail)for(const [u,y,w,h] of [[x,low-.05,.5,.03],[x,low-.51,.5,.03],[x-.235,low-.28,.03,.43],[x+.235,low-.28,.03,.43]])
        t.box(u,y,.006,w,h,.024,paint.skirt)
    }
  }
}

// Tapered plumbing vents, with a lead boot, stop just above the membrane.
export function kuciStub(s:Section,u:number,y:number,v:number,h=.42,r=.045,cap=false){
  s.post(u,y-.03,v,r*2.5,.075,'#a3a49f',12,r*1.25,ALUMINUM)
  s.post(u,y,v,r,h,'#8c8f8c',10)
  if(cap){
    s.post(u,y+h+.025,v,r*2.1,.1,'#999d9a',12,r*.35,ALUMINUM)
    s.post(u,y+h+.013,v,r*2.1,.012,'#777b79',12)
  }
}
// Closed runs of conduit and handrail. The shared rod has no end faces, so
// each length brings its own on the same ring of points as Batch.rod. At a
// bend the two discs meet inside the turn.
export function kuciPipe(s:Section,path:XYZ[],r:number,c:Tint,sides=7){
  for(let i=1;i<path.length;i++){
    s.pipe(path[i-1],path[i],r,c,sides)
    const [a,b]=[path[i-1],path[i]].map(p=>new Vector3(...s.at(...p))),d=b.clone().sub(a).normalize()
    const left=new Vector3(...((Math.abs(d.y)>.95?[1,0,0]:[0,1,0]) as XYZ)).cross(d).normalize()
    const up=left.clone().cross(d)
    const ring=(p:Vector3,k:number):XYZ=>{
      const t=2*Math.PI*k/sides
      return p.clone().addScaledVector(left,r*Math.cos(t)).addScaledVector(up,r*Math.sin(t)).toArray()
    }
    for(let k=1;k<sides-1;k++){
      s.g.tri(ring(a,0),ring(a,k),ring(a,k+1),c)
      s.g.tri(ring(b,0),ring(b,k+1),ring(b,k),c)
    }
  }
}
