import {random} from './campus'
import type {Section} from './construction'
import {ALUMINUM,LOUVER,MEMBRANE,PLINTH_BLOCK,SANDED,shade,type Tint} from './mesh'
import {productionStudioCorner,productionStudioCrest,productionStudioDiagonal,productionStudioFascia,productionStudioHall,
  productionStudioHallY,productionStudioLadder,productionStudioLowRim,productionStudioLowY,productionStudioMansard,productionStudioMid,
  productionStudioMidY,productionStudioRed,productionStudioRedY,productionStudioRoofHeights,productionStudioRoofU,productionStudioRoofV,
  productionStudioStreetEnd,productionStudioStreetV} from './productionStudioPlan'
import {productionStudioBlock,productionStudioFrames,productionStudioRedBlock,productionStudioBand} from './productionStudioShell'
import type {XY} from './surveySites'

const cast='#a69d8c',white='#e4e2dc',coating='#c06a55',worn='#8f7466',pad='#d9bf6f',coping='#cbc7bd',zinc='#a7aaa8',grey='#8d9190'
export const productionStudioParapet=.34

// Concrete fascia, a nearly flat ledge and the steep concave band above it.
function crown(s:Section,detail:boolean){
  const {out,low,high}=productionStudioFascia,rand=random(723)
  productionStudioBand(s,[[.68,low],[out,low]],shade(cast,.7),SANDED)
  const m=productionStudioMansard,last=m.length-1,steps=detail?m.filter((_,i)=>i!==1&&i!==9):[m[0],m[4],m[6],m[8],m[last]]
  // Rain leaves narrow streaks that start at the crest or rise from the
  // ledge. The shaded sides hold more and darker ones than the street side.
  const n=steps.length-1,streaks=[0,1,2,3].map(k=>Array.from({length:130},()=>{
    const wet=rand()<(k===0?.24:.46),reach=2+Math.floor(rand()*(n-1)),falls=rand()<.6
    const dry=shade(cast,(k===0?.94:.82)+.2*rand()),dark=shade(cast,k===0?.62+.2*rand():.42+.24*rand())
    return (part:number)=>wet&&(falls?part>n-reach:part<=reach)?dark:dry
  }))
  const drips=streaks.map(q=>q.map(()=>shade(cast,rand()<.18?.78:.92+.1*rand())))
  productionStudioBand(s,[[out,low],[out,high-.05]],detail?(k,j)=>drips[k][j]:cast,SANDED,false,detail?.4:100)
  productionStudioBand(s,[[out,high-.05],[out,high]],shade(cast,.62),SANDED)
  productionStudioBand(s,steps,detail?(k,j,part)=>streaks[k][j](part):cast,SANDED,true,detail?.3:100)
  const {inner,top}=productionStudioCrest
  productionStudioBand(s,[[m[last][0],top],[inner,top]],'#c4bcab',SANDED)
  productionStudioBand(s,[[inner,top],[inner,6.24]],'#93897a',SANDED)
  if(!detail)return
  // Drip groove and the two outlets of the ledge on the west fascia.
  productionStudioBand(s,[[out+.003,low+.05],[out+.003,low+.066]],'#6d6557',0)
  const t=productionStudioFrames(s).west
  for(const v of [-2.65,-11.4])t.box(v,6.07,out+.03,.13,.09,.08,'#33302b',ALUMINUM)
}

function hallField(s:Section,detail:boolean){
  const U=productionStudioRoofU,V=productionStudioRoofV,H=productionStudioRoofHeights
  for(let i=0;i<U.length-1;i++)for(let j=0;j<V.length-1;j++){
    const p=(a:number,b:number)=>s.at(U[a],H[a][b],V[b]),[a,b,c,d]=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)]
    const edge=i===0||i===U.length-2||(j===0&&i!==2),tone=edge?worn:coating
    const uv=(...q:XY[])=>s.g.mapUV(...q.flatMap(([m,n])=>[V[n],U[m]]))
    if(productionStudioDiagonal(i,j)){
      s.g.tri(a,b,c,tone,MEMBRANE)
      uv([i,j],[i,j+1],[i+1,j+1])
      s.g.tri(a,c,d,tone,MEMBRANE)
      uv([i,j],[i+1,j+1],[i+1,j])
    }else{
      s.g.tri(a,b,d,tone,MEMBRANE)
      uv([i,j],[i,j+1],[i+1,j])
      s.g.tri(b,c,d,tone,MEMBRANE)
      uv([i,j+1],[i+1,j+1],[i+1,j])
    }
  }
  if(!detail)return
  // The two places where the red coating has worn through in both aerials.
  for(const [u,v,w,d,c] of [[-4.1,-6.8,1.45,.72,'#a99a90'],[5.2,-6.75,2.3,.95,'#b3a199']] as const){
    const n=14,at=(k:number)=>{
      const r=.86+.14*Math.sin(k*2.4),a=-k*2*Math.PI/n,x=u+w*r*Math.cos(a),z=v+d*r*Math.sin(a)
      return s.at(x,productionStudioHallY(x,z)+.014,z)
    }
    for(let k=0;k<n;k++)s.g.tri(s.at(u,productionStudioHallY(u,v)+.014,v),at(k),at((k+1)%n),c,MEMBRANE)
  }
}

// Move a wall line outwards by d, with mitred corners. A closed line repeats
// its first point.
function offset(line:XY[],d:number):XY[]{
  const last=line.length-1,closed=line[0][0]===line[last][0]&&line[0][1]===line[last][1]
  const n=line.slice(1).map(([u,v],i):XY=>{
    const x=u-line[i][0],z=v-line[i][1],l=Math.hypot(x,z)
    return [-z/l,x/l]
  })
  return line.map(([u,v],i)=>{
    const a=n[i?i-1:closed?last-1:0],b=n[i<last?i:closed?0:last-1],k=d/(1+a[0]*b[0]+a[1]*b[1])
    return [u+(a[0]+b[0])*k,v+(a[1]+b[1])*k]
  })
}
// Parapet between two mitred lines, with a thin projecting coping.
function parapet(s:Section,outer:XY[],inner:XY[],foot:(u:number,v:number)=>number,rim:number,c:Tint,m:number,detail:boolean){
  const p=s.at,k=.03,far=offset(outer,k),near=offset(inner,-k)
  for(let i=1;i<outer.length;i++){
    const [a,b,q,r]=[outer[i-1],outer[i],inner[i-1],inner[i]]
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),n:XY=[-dz/l,dx/l]
    s.g.quad(p(q[0],foot(...q)-.03,q[1]),p(q[0],rim,q[1]),p(r[0],rim,r[1]),p(r[0],foot(...r)-.03,r[1]),shade(c,.96),m,l,1)
    const [e,f,g,h]=[far[i-1],far[i],near[i-1],near[i]],lo=rim-.01,hi=rim+.055
    s.g.quad(p(g[0],hi,g[1]),p(e[0],hi,e[1]),p(f[0],hi,f[1]),p(h[0],hi,h[1]),coping,ALUMINUM)
    s.g.quad(p(f[0],lo,f[1]),p(f[0],hi,f[1]),p(e[0],hi,e[1]),p(e[0],lo,e[1]),coping,ALUMINUM)
    s.g.quad(p(g[0],lo,g[1]),p(g[0],hi,g[1]),p(h[0],hi,h[1]),p(h[0],lo,h[1]),coping,ALUMINUM)
    s.g.quad(p(a[0],lo,a[1]),p(b[0],lo,b[1]),p(f[0],lo,f[1]),p(e[0],lo,e[1]),shade(coping,.6))
    if(!detail)continue
    // Expansion joints of the coping, about every ten feet.
    const count=Math.round(l/3.05)
    for(let j=1;j<count;j++){
      const t=j/count,x=a[0]+dx*t,z=a[1]+dz*t,w=productionStudioParapet/2
      s.g.box(...p(x-n[0]*w,rim+.026,z-n[1]*w),.014,.064,productionStudioParapet+.066,'#8f8a7f',s.grid.angle+Math.atan2(dz,dx))
    }
  }
}
// Follow the wall with the outside on the right, as for the shell.
export const productionStudioLowEdge:{outer:XY[],inner:XY[]}=(()=>{
  const {west,south}=productionStudioHall,mid=productionStudioMid,d=productionStudioParapet,v=(u:number)=>productionStudioStreetV(u,d)
  return {
    outer:[[west,south],productionStudioCorner,productionStudioStreetEnd],
    inner:[[west+d,south],[west+d,v(west+d)],[mid.west,v(mid.west)]],
  }
})()

const plane=(s:Section,q:XY[],y:(u:number,v:number)=>number,c:Tint,up=0)=>{
  const [a,b,e,f]=q.map(([u,v])=>s.at(u,y(u,v)+up,v))
  s.g.quad(a,b,e,f,c,MEMBRANE)
  s.g.mapUV(...q.flat())
}
const rect=(a:number,v:number,b:number,z:number):XY[]=>[[a,v],[a,z],[b,z],[b,v]]

function flats(s:Section,detail:boolean){
  const {south}=productionStudioHall,mid=productionStudioMid,red=productionStudioRed,d=productionStudioParapet
  const {outer,inner}=productionStudioLowEdge
  plane(s,[inner[0],inner[1],inner[2],[mid.west,south]],productionStudioLowY,white)
  parapet(s,outer,inner,productionStudioLowY,productionStudioLowRim,productionStudioBlock,PLINTH_BLOCK,detail)
  // Short return at the head of the open slot beside the hall.
  parapet(s,[[mid.west,mid.north],[mid.west,south]],[[mid.west-d,mid.north],[mid.west-d,south]],productionStudioLowY,
    productionStudioLowRim,productionStudioBlock,PLINTH_BLOCK,detail)
  s.face(mid.west-d-.03,mid.west,productionStudioLowY(mid.west,mid.north)-.03,productionStudioLowRim+.055,mid.north+.002,productionStudioBlock,PLINTH_BLOCK)
  plane(s,rect(mid.west+d,mid.north+d,mid.east-d,mid.south-d),productionStudioMidY,white)
  const o:XY[]=[[mid.west,mid.north],[mid.west,mid.south],[mid.east,mid.south],[mid.east,mid.north],[mid.west,mid.north]]
  const i:XY[]=[[mid.west+d,mid.north+d],[mid.west+d,mid.south-d],[mid.east-d,mid.south-d],[mid.east-d,mid.north+d],[mid.west+d,mid.north+d]]
  parapet(s,o,i,productionStudioMidY,mid.rim,productionStudioBlock,PLINTH_BLOCK,detail)
  // Red storey below the canopy, with a low rim on its three free sides.
  const t=.2
  plane(s,rect(mid.west+t,mid.south,mid.east-t,red.south-t),productionStudioRedY,'#b7a294')
  parapet(s,[[mid.west,mid.south],[mid.west,red.south],[mid.east,red.south],[mid.east,mid.south]],
    [[mid.west+t,mid.south],[mid.west+t,red.south-t],[mid.east-t,red.south-t],[mid.east-t,mid.south]],productionStudioRedY,
    red.rim,productionStudioRedBlock,PLINTH_BLOCK,false)
}

// Yellow walkway pads and the strainers beside the parapets.
function pads(s:Section){
  const low=(a:number,v:number,b:number,z:number)=>plane(s,rect(a,v,b,z),productionStudioLowY,pad,.014)
  low(-14.9,.3,7.3,1)
  low(-15,1,-14.3,7.1)
  low(-4.45,1,-3.7,8.65)
  low(6.3,1,7.05,7)
  low(7.3,7.2,8.95,7.9)
  low(7.3,7.9,8.1,10.5)
  const high=(a:number,v:number,b:number,z:number)=>plane(s,rect(a,v,b,z),productionStudioMidY,pad,.014)
  high(10.1,7.2,19.6,7.95)
  high(10.1,7.95,10.85,10.7)
  high(18.9,7.95,19.6,10.7)
  const drain=(u:number,v:number,y:number)=>{
    s.post(u,y,v,.21,.03,'#6d6f6c',12,.2,ALUMINUM)
    s.post(u,y+.03,v,.13,.1,'#4a4c4b',10,.07,ALUMINUM)
  }
  for(const [u,v] of [[-16.6,7.1],[-4.85,8.9],[4.7,10.4]])drain(u,v,productionStudioLowY(u,v))
  for(const [u,v] of [[10.45,11.4],[19.3,11.4]])drain(u,v,productionStudioMidY(u,v))
}

type Box={u:number,v:number,w:number,d:number,top:number}
// Plant heights are the upper returns of each cluster.
export const productionStudioPlant={
  vents:[{u:-16.28,v:1.45,w:1.3,d:.88,top:3.86},{u:-11.9,v:3.08,w:.8,d:1.5,top:3.84}] as Box[],
  condensers:[{u:3.52,v:2.15,w:1.1,d:1.3,top:3.62},{u:5.39,v:2.12,w:1,d:1.2,top:3.62}] as Box[],
  unit:{u:5.5,v:7.2,w:.86,d:2.5,top:3.55} as Box,
  hatch:{u:6.8,v:8.24,w:.95,d:.86,top:2.52} as Box,
  corner:{u:19.9,v:11.12,w:1.2,d:.62,top:5.72} as Box,
}
function plant(s:Section,detail:boolean){
  const low=productionStudioLowY
  const curb=({u,v,w,d}:Box,y:number)=>s.box(u,y+.09,v,w-.12,.24,d-.12,'#c9c6bd',MEMBRANE)
  // Smoke and exhaust hoods: a square duct below a larger weather cowl.
  const hood=(q:Box,base:number)=>{
    const lip=q.top-.46
    curb(q,base)
    s.box(q.u,(base+lip)/2,q.v,q.w-.26,lip-base,q.d-.26,zinc,ALUMINUM)
    s.box(q.u,(lip+q.top)/2,q.v,q.w,q.top-lip,q.d,'#b4b7b5',ALUMINUM)
    if(!detail)return
    s.box(q.u,lip+.02,q.v,q.w+.05,.05,q.d+.05,grey,ALUMINUM)
    for(const k of [-1,1])s.box(q.u,(lip+q.top)/2,q.v+k*(q.d/2+.006),q.w*.8,.28,.014,'#6d7170',LOUVER)
  }
  for(const q of productionStudioPlant.vents)hood(q,low(q.u,q.v))
  hood(productionStudioPlant.corner,productionStudioMidY(productionStudioPlant.corner.u,productionStudioPlant.corner.v))
  for(const q of productionStudioPlant.condensers){
    const y=low(q.u,q.v)
    curb(q,y)
    s.box(q.u,(y+.2+q.top)/2,q.v,q.w,q.top-y-.2,q.d,'#a9aaa4',LOUVER)
    s.box(q.u,q.top-.02,q.v,q.w+.03,.05,q.d+.03,'#b9bab5',ALUMINUM)
    if(!detail)continue
    s.post(q.u,q.top,q.v,.39,.035,'#5b5f60',18,.39,ALUMINUM)
    for(const r of [.13,.25,.37])for(let i=0;i<18;i++){
      const at=(k:number):[number,number,number]=>[q.u+r*Math.cos(k*Math.PI/9),q.top+.055,q.v+r*Math.sin(k*Math.PI/9)]
      s.pipe(at(i),at(i+1),.009,'#2f3334',4)
    }
  }
  const e=productionStudioPlant.unit,y=low(e.u,e.v)
  curb(e,y)
  s.box(e.u,(y+.2+e.top)/2,e.v-.2,e.w,e.top-y-.2,e.d-.4,'#bcbfbc',ALUMINUM)
  s.box(e.u,(y+.2+e.top-.18)/2,e.v+e.d/2-.2,e.w-.06,e.top-.18-y-.2,.4,'#a3a7a5',LOUVER)
  const h=productionStudioPlant.hatch,hy=low(h.u,h.v)
  s.box(h.u,(hy+h.top)/2,h.v,h.w,h.top-hy,h.d,'#c2454b',SANDED)
  if(!detail)return
  for(const v of [-.95,-.15,.55])s.box(e.u,e.top+.012,e.v+v,e.w+.02,.03,.04,'#8f9391',ALUMINUM)
  // Cowl at the street end of the packaged unit, and the disconnects.
  const c:[number,number]=[5.68,9.68]
  s.post(c[0],low(...c),c[1],.13,.72,zinc,12,.13,ALUMINUM)
  s.post(c[0],low(...c)+.72,c[1],.23,.16,'#8c908f',12,.1,ALUMINUM)
  s.box(4.46,3,1.85,.34,.62,.24,'#c4c6c2',ALUMINUM)
  // Conduits on sleepers, traced from the 2024 aerial.
  const run=(path:XY[],r:number)=>{
    for(let i=1;i<path.length;i++){
      const [a,b]=[path[i-1],path[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/1.6))
      s.pipe([a[0],low(...a)+.13,a[1]],[b[0],low(...b)+.13,b[1]],r,'#8a857b',7)
      for(let k=0;k<=n;k++){
        const u=a[0]+(b[0]-a[0])*k/n,v=a[1]+(b[1]-a[1])*k/n
        s.box(u,low(u,v)+.045,v,.2,.09,.2,'#6f675b')
      }
    }
  }
  run([[4.07,2.95],[4.07,9.2],[2.6,9.2]],.03)
  run([[6.05,2.15],[8.12,2.15],[8.12,10.4]],.026)
}

// Galvanised ladder from the low roof over the parapet of the middle block.
function ladder(s:Section){
  const {a,b,top}=productionStudioLadder,u=productionStudioMid.west,c='#d6dadb',x=u-.17,rim=productionStudioMid.rim
  const y=productionStudioLowY(u,a)
  for(const v of [a,b]){
    const path:[number,number,number][]=[[x,y,v],[x,top-.22,v],[x+.1,top-.05,v],[x+.3,top,v],[x+.62,top-.05,v],[x+.74,top-.24,v],
      [x+.74,productionStudioMidY(u,v),v]]
    for(let i=1;i<path.length;i++)s.pipe(path[i-1],path[i],.026,c,7)
    for(const h of [y+.6,rim-.3])s.pipe([x,h,v],[u,h,v],.018,c,5)
  }
  for(let h=y+.3;h<rim+.05;h+=.305)s.pipe([x,h,a],[x,h,b],.014,c,6)
}

export function productionStudioRoof(s:Section,detail:boolean){
  crown(s,detail)
  hallField(s,detail)
  flats(s,detail)
  plant(s,detail)
  if(!detail)return
  pads(s)
  ladder(s)
}
