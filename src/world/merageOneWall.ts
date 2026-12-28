import type {Section} from './construction'
import {ALUMINUM,EXPOSED,GLASS,LOUVER,PLINTH_BLOCK,SANDED,shade} from './mesh'
import {arcCentre,arcEnd,arcPiers,arcR,bands,barEast,barWest,cafe,columnLines,coping,cornerSW,court,drumLine,
  eastBlock,eastDeck,floors,grade,groundNorth,lipLine,lipTop,north,northDoor,notchBack,
  notchWest,onArc,roof,shopEnd,southWall,wingCourt,wingWest,stairSW,toSkew,glassEnd,
  type MeragePoint as P} from './merageOnePlan'
import {arcBand,arcRun,facadeRun,lens,mergePalette as c,metalDoor,perforated,plate,reveal,type MerageHole} from './merageOneKit'

// Depths behind the outer face of the precast bands.
export const wallDepth={column:-.07,pier:-.17,panel:-.38,glass:-.52}
const D=wallDepth
export type MergePane={a:number,b:number,y:number,top:number,split?:number,rail?:number}

// Sills, transoms and heads on the straight and curved elevations.
export const northPanes=[
  {y:12.42,top:15.75,rail:13.03},{y:17.24,top:19.93,rail:17.79},{y:21.4,top:23.56,rail:21.95},
  {y:24.72,top:28,rail:25.36},
]
export const westPanes=[
  {y:14.48,top:15.66},{y:17.33,top:19.86,rail:17.72},{y:21.5,top:23.5,rail:21.91},{y:24.84,top:28.18,rail:25.86},
]
// Mechanical rooms sit behind louvres in the middle of the wing.
export const louverBays=[5,6,7]

function pane(t:Section,w:MergePane,detail:boolean){
  const {a,b,y,top,split,rail}=w,v=D.glass
  reveal(t,a,b,y,top,D.panel,v,c.panel,SANDED)
  t.face(a,b,y,top,v,c.pane,GLASS,split?2:1)
  if(!detail)return
  const h=(y+top)/2,m=(a+b)/2,f=v+.045
  for(const x of [a+.03,b-.03,...(split?[split]:[])])t.box(x,h,f,.06,top-y,.1,c.trim,ALUMINUM)
  for(const q of [y+.03,top-.03,...(rail?[rail]:[])])t.box(m,q,f,b-a,.06,.1,c.trim,ALUMINUM)
  t.box(m,y-.015,D.panel+.02,b-a+.04,.045,.13,'#b9bab3',ALUMINUM)
}

function grille(t:Section,w:MergePane,detail:boolean){
  reveal(t,w.a,w.b,w.y,w.top,D.panel,D.glass,c.panel,SANDED)
  t.face(w.a,w.b,w.y,w.top,D.glass,'#6b6e6d',detail?ALUMINUM:LOUVER)
  if(!detail)return
  const n=8,h=(w.top-w.y)/n
  for(let i=0;i<n;i++)t.box((w.a+w.b)/2,w.y+h*(i+.5),D.panel-.05,w.b-w.a-.06,.05,.1,c.louver,ALUMINUM)
  for(const x of [w.a+.025,w.b-.025])t.box(x,(w.y+w.top)/2,D.panel-.02,.05,w.top-w.y,.1,c.louver,ALUMINUM)
}

// Straight precast grid. Lines are column centres in facade metres. Each
// band breaks for a narrow reveal over the column behind it.
export type MergeGrid={
  lines:number[],levels:number[],top:number,
  parts?:(bay:number,level:number)=>number,
  skip?:(bay:number,level:number)=>boolean,
  ribbon?:(bay:number,level:number)=>boolean,
  foot?:number,column?:number,
}
export function precastGrid(t:Section,o:MergeGrid,detail:boolean){
  const {lines,levels,top}=o,half=(o.column??.8)/2
  for(let i=0;i<lines.length-1;i++){
    const l=lines[i],r=lines[i+1]
    for(const k of levels){
      if(o.skip?.(i,k))continue
      const lo=bands[k][1],hi=k+1<bands.length&&bands[k+1][0]<top?bands[k+1][0]:top
      const panes=northPanes[k],m=o.parts?.(i,k)??3,step=(r-l)/m
      if(o.ribbon?.(i,k)){
        const a=l+half+.012,b=r-half-.012
        perforated(t,l+half,r-half,lo,hi,D.panel,[{a,b,y:panes.y,top:panes.top}],c.panel,PLINTH_BLOCK)
        reveal(t,a,b,panes.y,panes.top,D.panel,D.glass,c.frame,SANDED)
        t.face(a,b,panes.y,panes.top,D.glass,c.pane,GLASS,m*2)
        if(detail){
          const f=D.glass+.045
          for(let j=0;j<m;j++)for(const x of [l+j*step,l+(j+.64)*step])
            t.box(Math.max(a+.03,x),(panes.y+panes.top)/2,f,.065,panes.top-panes.y,.11,c.trim,ALUMINUM)
          t.box(b-.03,(panes.y+panes.top)/2,f,.06,panes.top-panes.y,.11,c.trim,ALUMINUM)
          for(const q of [panes.y+.03,panes.rail,panes.rail+.36,panes.top-.03])t.box((a+b)/2,q,f,b-a,.06,.11,c.trim,ALUMINUM)
        }
        continue
      }
      for(let j=0;j<m;j++){
        const a=l+j*step+(j?.31:half),b=l+(j+1)*step-(j===m-1?half:.31)
        const inset=Math.max(.012,(b-a-2.46)/2)
        const w:MergePane={...panes,a:a+inset,b:b-inset}
        w.split=w.a+(w.b-w.a)*.67
        perforated(t,a,b,lo,hi,D.panel,[w],c.panel,PLINTH_BLOCK)
        pane(t,w,detail)
        if(j)t.block(a-.62,a,lo,hi,D.panel-.1,D.pier,c.frame,SANDED)
      }
    }
    // Precast edge beams between the column centres.
    for(const k of levels){
      if(o.skip?.(i,k)&&!(k>0&&!o.skip?.(i,k-1)))continue
      t.block(l+.17,r-.17,...bands[k],D.glass-.1,0,c.frame,SANDED)
    }
  }
  for(const [i,x] of lines.entries()){
    const y=o.foot??grade-.6
    t.block(x-half,x+half,y,top,-.82,D.column,c.frame,SANDED)
    if(!detail||i===0||i===lines.length-1)continue
    for(const k of levels)if(bands[k][0]<top)t.face(x-.17,x+.17,bands[k][0]-.006,bands[k][0]+.006,D.column+.003,'#6d5a3f')
  }
}

// Cap flashings overhang each face by the width of their own returns.
function parapet(t:Section,a:number,b:number,y:number,top:number,detail:boolean,cap:P=[-.48,.09]){
  t.block(a,b,y+.004,top,-.46,0,c.frame,SANDED)
  if(detail)t.box((a+b)/2,top+.008,(cap[0]+cap[1])/2,b-a+.03,.03,cap[1]-cap[0],'#d9d2c0',ALUMINUM)
}

function northSide(s:Section,detail:boolean){
  const t=s.turn(barEast,north,Math.PI),x=(u:number)=>barEast-u
  // Bays count from the east. The sixth is the recess beside the wing.
  const lines=columnLines.map(x).reverse(),notch=5,terrace=(i:number)=>i>notch
  precastGrid(t,{
    lines,levels:[0,1,2,3],top:28,
    parts:(i)=>i===0?2:3,
    ribbon:(_i,k)=>k===3,
    skip:(i,k)=>k===3&&terrace(i)||k>0&&i===notch,
  },detail)
  // Roof beam of the long bar. The pergola carries its own lighter beam.
  parapet(t,0,x(barWest),28,coping,detail)
  t.block(x(-1.9)+.1,x(-11.09)-.1,bands[1][1],16.72,-.32,-.05,c.frame,SANDED)
  // Exposed end wall, set back at the glazed link.
  const [end,w]=facadeRun(s,[barWest-.006,north],[barWest-.006,notchBack])
  end.face(.1,w,bands[1][1]-.3,coping,0,c.stucco,SANDED,w,12.8)
  if(detail)for(const y of [20.02,24.07])end.face(.1,w,y-.008,y+.008,.003,'#7d6239')
  const [side,d]=facadeRun(s,[notchWest+.006,notchBack],[notchWest+.006,north+.12])
  side.face(0,d,bands[1][1]-.3,24.61,0,c.stucco,SANDED,d,8.5)
  // One glazed bay on the short west return, then a wide pier.
  const [r,length]=facadeRun(s,[wingWest,north],[wingWest,notchBack])
  for(const k of [0,1,2]){
    const lo=bands[k][1],hi=bands[k+1][0],q=northPanes[k],pn={...q,a:.83,b:3.62,split:2.3}
    perforated(r,.76,3.7,lo,hi,D.panel,[pn],c.panel,PLINTH_BLOCK)
    pane(r,pn,detail)
  }
  for(const [i,b] of bands.entries())r.block(.4,3.66,b[0],b[1],D.glass-.1,i===3?-.02:0,c.frame,SANDED)
  r.block(3.62,length+.35,10.6,24.61,-.82,-.03,c.frame,SANDED)
  r.block(3.62,length+.35,24.61,28.22,-.82,-.03,c.frame,SANDED)
  // The curved bands end on this pier with a short square return.
  s.block(-30.62,-29.3,10.62,28.2,notchBack+.27,notchBack+.75,c.frame,SANDED)
  s.block(-30.2,-29.3,28.2,28.56,notchBack+.12,notchBack+.75,c.frame,SANDED)
}

function groundWall(s:Section,detail:boolean){
  const low=grade-.5,top=bands[0][0]+.02,wall=c.orange
  // Curved orange enclosure with narrow windows and service doors.
  drumLine.slice(1).forEach((q,i)=>{
    const [t,w]=facadeRun(s,q,drumLine[i]),holes:MerageHole[]=[]
    const mid=w/2,[u,v]=[(q[0]+drumLine[i][0])/2,(q[1]+drumLine[i][1])/2]
    const main=i===2,service=u<-25&&v<-5.4,slits=v<-9?v<-10?[mid+.66]:[mid-.72,mid+.72]:[]
    if(main)holes.push({a:mid-.99,b:mid+.99,y:grade,top:9.42})
    if(service)holes.push({a:mid-.78,b:mid+.78,y:grade,top:9.3})
    for(const x of slits)holes.push({a:x-.29,b:x+.29,y:8.38,top:10.1})
    perforated(t,0,w,low,top,0,holes,wall,SANDED)
    for(const h of holes){
      reveal(t,h.a,h.b,h.y,h.top,0,-.22,shade(wall,.9).getStyle(),SANDED)
      if(h.y===grade){
        t.face(h.a,h.b,8.72,h.top,-.2,'#3a4246',main?GLASS:LOUVER)
        metalDoor(t,h.a+.08,h.b-.08,grade,8.68,-.2,'#40474a',2)
      }else t.face(h.a,h.b,h.y,h.top,-.2,c.pane,GLASS)
    }
  })
  const t=s.turn(41.9,groundNorth,Math.PI),x=(u:number)=>41.9-u
  const vents=[[-13.25,-11.8],[-8.75,-7.3],[1.6,3.05],[12.4,13.85],[21.6,23.05],[30.8,32.25]]
  const holes:MerageHole[]=[{a:x(northDoor[1]),b:x(northDoor[0]),y:low,top:9.95},
    ...vents.map(([a,b])=>({a:x(b),b:x(a),y:8.78,top:10.24}))]
  perforated(t,0,x(-18.7),low,top,0,holes,wall,SANDED)
  s.turn(41.9,north+.06,Math.PI/2).face(0,groundNorth-north-.05,low,top,0,c.panel,SANDED)
  for(const h of holes.slice(1)){
    reveal(t,h.a,h.b,h.y,h.top,0,-.12,wall,SANDED)
    t.face(h.a,h.b,h.y,h.top,-.1,'#aeb2ae',LOUVER)
    if(detail)for(const q of [h.y+.03,h.top-.03])t.box((h.a+h.b)/2,q,.01,h.b-h.a+.08,.07,.06,c.louver,ALUMINUM)
  }
  reveal(t,holes[0].a,holes[0].b,grade,9.95,0,-.35,wall,SANDED)
  if(!detail){t.face(holes[0].a,holes[0].b,low,9.95,-.3,c.pane,GLASS,2,2);return}
  t.box(x(-4.5),10.2,.2,3.1,.1,1.25,c.metal,ALUMINUM)
  for(let u=-27;u<40;u+=9.2)for(const du of [1.6,6.1])
    s.post(u+du,bands[0][0]-.34,-11.45,.08,.34,'#d9d6cb',10,.08,ALUMINUM)
}

// Twelve bays between slender piers on the curved west elevation.
function westWing(s:Section,detail:boolean){
  const pier=.328,n=detail?12:6
  for(const b of bands)arcBand(s,0,arcEnd,b[0],b[1],arcR-.62,arcR,c.frame,SANDED,n)
  arcBand(s,0,arcEnd,28.18,28.34,arcR-.62,arcR-.06,c.frame,SANDED,n,{})
  for(const q of arcPiers){
    const [t,w]=arcRun(s,q-pier,q+pier)
    t.block(0,w,bands[0][1],28.2,-.62,-.05,c.frame,SANDED)
  }
  const [corner,cw]=arcRun(s,0,.42)
  corner.block(0,cw,bands[0][1],28.2,-.62,-.05,c.frame,SANDED)
  for(let k=0;k<12;k++){
    const lo=k?arcPiers[k-1]+pier:.42,hi=arcPiers[k]-pier,[t,w]=arcRun(s,lo,hi)
    for(let f=0;f<4;f++){
      const y=bands[f][1],top=f<3?bands[f+1][0]:28.2,q=westPanes[f]
      const vent=f===0&&louverBays.includes(k)
      const pn:MergePane={...q,a:.015,b:f===3?w-.015:1.62}
      if(f===3)pn.split=1.66
      if(vent){pn.a=.06;pn.b=1.58}
      perforated(t,0,w,y,top,D.panel,[pn],f===3?c.frame:c.panel,f===3?SANDED:PLINTH_BLOCK)
      if(vent){grille(t,pn,detail);continue}
      pane(t,pn,detail)
      // One vertical blade shades each window from the south-west sun.
      const x=f===3?1.66:1.655,h=(pn.y+pn.top)/2
      t.box(x,h,D.glass+.4,.055,pn.top-pn.y+.07,.6,c.fin,ALUMINUM)
      if(f===3)continue
      t.box((pn.a+x)/2,pn.top+.035,D.panel+.3,x-pn.a+.06,.045,.62,c.fin,ALUMINUM)
      if(detail)t.box((pn.a+x)/2,pn.top-.01,D.panel+.6,x-pn.a+.06,.05,.03,c.metal,ALUMINUM)
    }
  }
  // Colonnade: the corner pier and every third pier reach the ground.
  for(const q of [.37,...[2,5,8,11].map(i=>arcPiers[i])]){
    const [t,w]=arcRun(s,q-.36,q+.36)
    t.block(0,w,grade-.6,bands[0][0]+.02,-.78,-.06,c.frame,SANDED)
  }
  roofLip(s,detail)
}

// Broad cantilevered eave. Its soffit falls slightly towards the wall.
export const eaveInner=(q:P):P=>{
  const [u,v]=arcCentre,a=Math.atan2(q[1]-v,u-q[0])
  return [u-(arcR-.55)*Math.cos(a),v+(arcR-.55)*Math.sin(a)]
}
function roofLip(s:Section,detail:boolean){
  const p=s.at,g=s.g,wallHead=28.2,edge=28.27,inner=eaveInner
  const line=detail?lipLine:lipLine.filter((_,i)=>i%4===0)
  for(let i=0;i<line.length-1;i++){
    const a=line[i],b=line[i+1],m=inner(a),n=inner(b)
    const w=Math.hypot(b[0]-a[0],b[1]-a[1])
    g.quad(p(a[0],edge,a[1]),p(a[0],lipTop,a[1]),p(b[0],lipTop,b[1]),p(b[0],edge,b[1]),c.lip,SANDED,w,.28)
    g.quad(p(n[0],roof+.02,n[1]),p(b[0],lipTop,b[1]),p(a[0],lipTop,a[1]),p(m[0],roof+.02,m[1]),c.lip,SANDED,w,1.8)
    g.quad(p(m[0],wallHead,m[1]),p(a[0],edge,a[1]),p(b[0],edge,b[1]),p(n[0],wallHead,n[1]),shade(c.lip,.92),SANDED,w,1.8)
  }
  // Short returns at both ends of the eave.
  const n0=line[line.length-1],n1=inner(n0),e=line[0],e1=inner(e)
  g.quad(p(n0[0],edge,n0[1]),p(n0[0],lipTop,n0[1]),p(n1[0],roof+.02,n1[1]),p(n1[0],wallHead,n1[1]),c.lip,SANDED,2.3,.4)
  // The south edge starts as thin as the lip and rises to the roof coping.
  const [u,l]=facadeRun(s,e,[wingCourt,southWall(wingCourt)+.18]),q=u.at,rise=2.1,high=coping-.08
  g.quad(q(rise,edge,0),q(rise,high,0),q(0,lipTop,0),q(0,edge,0),c.lip,SANDED,rise,.5)
  g.quad(q(0,lipTop,0),q(rise,high,0),q(rise,high,-.3),q(.25,lipTop,-.3),c.lip,SANDED,rise,.3)
  g.quad(q(.25,edge,-.3),q(.25,lipTop,-.3),q(rise,high,-.3),q(rise,edge,-.3),c.lip,SANDED,rise,.5)
  u.block(rise,l,edge,high,-.3,0,c.lip,SANDED)
  plate(s,[e,[wingCourt,southWall(wingCourt)+.18],[wingCourt,southWall(wingCourt)-.35],e1],edge+.003,shade(c.lip,.9).getStyle(),SANDED,true)
}

// Precast end wall behind the open south-west stair. Its doors are fixed
// by the landings; no photograph shows this wall square on.
function southEnd(s:Section,detail:boolean){
  const end:P=[wingCourt,southWall(wingCourt)],[t,w]=facadeRun(s,cornerSW,end)
  const at=(along:number)=>along-toSkew(cornerSW)[0]
  const a=at(stairSW.run[1])+.55,doors=floors.slice(1).map(y=>({a,b:a+1.02,y:y+.01,top:y+2.2}))
  const shop:MerageHole={a:.9,b:3.95,y:grade,top:10.3}
  perforated(t,0,w,grade-.6,28.27,-.03,[...doors,shop],c.panel,SANDED)
  for(const d of doors){
    reveal(t,d.a,d.b,d.y,d.top,-.03,-.2,c.panel)
    metalDoor(t,d.a+.05,d.b-.05,d.y,d.top-.06,-.2,'#6f6a60')
  }
  for(const b of bands){
    const cut=doors.filter(d=>d.y<b[1]&&d.top>b[0]),stops=[0,...cut.flatMap(d=>[d.a,d.b]),w]
    for(let i=0;i<stops.length;i+=2)t.block(stops[i],stops[i+1],b[0]+.004,b[1],-.4,0,c.frame,SANDED)
  }
  t.block(0,.42,grade-.6,28.2,-.6,.01,c.frame,SANDED)
  t.block(w-.3,w+.02,floors[1],28.27,-.32,.02,c.frame,SANDED)
  reveal(t,shop.a,shop.b,shop.y,shop.top,-.03,-.3,c.concrete,EXPOSED)
  t.face(shop.a,shop.b,shop.y,shop.top,-.28,c.pane,GLASS,2,2)
  t.turn(shop.b,-.3,Math.PI).face(0,shop.b-shop.a,shop.y,shop.top,0,c.pane,GLASS,2,2)
  if(!detail)return
  for(const x of [shop.a+.03,(shop.a+shop.b)/2,shop.b-.03])t.box(x,(shop.y+shop.top)/2,-.24,.06,shop.top-shop.y,.1,c.metal,ALUMINUM)
  t.box((shop.a+shop.b)/2,9.4,-.24,shop.b-shop.a,.06,.1,c.metal,ALUMINUM)
}

function eastEnd(s:Section,detail:boolean){
  // Only the south wall of the bar is visible in the courtyard photos.
  // The other east openings continue its bay rhythm.
  const [a,b,d,e]=eastBlock
  const [face,w]=facadeRun(s,[barEast,court],[barEast,north])
  precastGrid(face,{lines:[.4,5.37,10.74,w-.4],levels:[2,3],top:28,foot:eastDeck-.3,parts:()=>2,ribbon:(_i,k)=>k===3},detail)
  parapet(face,0,w,28,coping,detail,[-.48,.25])
  for(const [p,q,m] of [[b,a,6],[d,b,4]] as [P,P,number][]){
    const [t,l]=facadeRun(s,p,q),n=m/2,lines=Array.from({length:n+1},(_,i)=>.4+(l-.8)*i/n)
    precastGrid(t,{lines,levels:[0,1],top:20,parts:()=>2},detail)
    parapet(t,0,l,20,eastDeck+.33,detail)
    const low:MerageHole[]=lines.slice(1).flatMap((x,i)=>[.27,.73].map(f=>{
      const u=lines[i]+(x-lines[i])*f
      return {a:u-.78,b:u+.78,y:7.45,top:9.75}
    }))
    perforated(t,.8,l-.8,grade-.6,10.62,D.panel,low,c.panel,PLINTH_BLOCK)
    for(const h of low)pane(t,{...h,split:h.a+1.05},detail)
  }
  // Plain inner wall behind the open stair.
  const [inner,k]=facadeRun(s,e,d)
  inner.face(0,k-.09,grade-.6,eastDeck-.2,0,c.stucco,SANDED,k,14.5)
  inner.block(0,k-.09,eastDeck-.2,eastDeck+.33,-.34,0,c.stucco,SANDED)
  inner.box(k/2,eastDeck+.345,-.17,k,.05,.4,'#d9d2c0',ALUMINUM)
  if(detail)for(const y of [11.6,16.35])inner.face(0,k,y-.008,y+.008,.003,'#83673c')
}

// South wall of the bar between the curtain wall and the east end.
function southReturn(s:Section,detail:boolean){
  const t=s.turn(glassEnd,court),w=barEast-glassEnd,x=(u:number)=>u-glassEnd
  const cols=[[36.62,37.98],[38.86,40.22],[40.92,42.04]],doors=[2,3,4,1].map(i=>({a:.95,b:1.97,y:floors[i]+.01,top:floors[i]+2.2}))
  const windows=[2,3].flatMap(k=>cols.map(([a,b])=>({a:x(a),b:x(b),y:northPanes[k].y,top:northPanes[k].top,rail:northPanes[k].rail,split:x(a)+.88})))
  perforated(t,0,w,bands[0][0]-.05,28,-.01,[...doors,...windows],c.stucco,SANDED)
  // Below the soffit it carries on as the wall beside the cafe.
  t.face(x(cafe.u[1]),w,grade-.6,bands[0][0]-.05,-.01,c.stucco,SANDED)
  for(const q of windows)pane(t.turn(0,-.01-D.panel),q,detail)
  for(const d of doors){
    reveal(t,d.a,d.b,d.y,d.top,-.01,-.16,c.stucco)
    metalDoor(t,d.a+.05,d.b-.05,d.y,d.top-.05,-.16,'#a5814d')
  }
  parapet(t,0,w,28,coping,detail,[-.5,.2])
  t.block(w-.45,w-.004,eastDeck-.2,28,-.5,.004,c.frame,SANDED)
  for(const b of [bands[2],bands[3]])t.block(x(35.75),w,...b,-.3,.04,c.frame,SANDED)
}

// Undersides of the upper floor above the west and north colonnades.
function soffits(s:Section,detail:boolean){
  const y=bands[0][0]+.012,tint='#c5bfae'
  const line=[0,shopEnd,19,28,arcEnd].map(q=>onArc(q,arcR-.05))
  // The hall ceiling is separate, so these stop at the ground-floor wall.
  const v=groundNorth+.35
  plate(s,[...line,[-30,notchBack],[-30,north+.03],[-9.3,north+.03],[-9.3,v],[wingCourt,v],[wingCourt,southWall(wingCourt)]],y,tint,SANDED,true)
  plate(s,[[-9.3,v],[-9.3,north+.03],[barEast-.03,north+.03],[barEast-.03,v]],y,tint,SANDED,true)
  if(!detail)return
  for(const q of [4.2,7.1,12.9,16.3,22.4,25.6,31.4,34.6]){
    const [u,v]=onArc(q,arcR-1.7)
    s.post(u,y-.3,v,.08,.3,'#d9d6cb',10,.08,ALUMINUM)
    lens(s,u,y-.303,v,.07,'#fff0d2',10)
  }
  for(let u=-27;u<40;u+=9.2)for(const du of [1.6,6.1])lens(s,u+du,bands[0][0]-.343,-11.45,.07,'#fff0d2',10)
}

export function merageOneWall(s:Section,detail:boolean){
  northSide(s,detail)
  groundWall(s,detail)
  westWing(s,detail)
  southEnd(s,detail)
  eastEnd(s,detail)
  southReturn(s,detail)
  soffits(s,detail)
}
