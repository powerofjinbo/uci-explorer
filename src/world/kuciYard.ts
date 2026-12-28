// The masonry building 305 and the open steel shelter 277 in its shade.
import type {Inscriptions} from './craft'
import type {Section} from './construction'
import {ALUMINUM,CONCRETE,LIGHT,LOUVER,MASONRY,MEMBRANE,SANDED,STANDING_SEAM,WOOD,type Batch,type XYZ} from './mesh'
import {block,blockNorth,shelter,shelterPosts} from './kuciPlan'
import {kuciGround,kuciPipe,kuciSection,kuciSides,kuciStub} from './kuciShell'
import {annexWhite,kuciBar,kuciDoor,kuciHoles,kuciWallLight,kuciWindow,type KuciOpening,type KuciPaint} from './kuciWall'
import {fan} from './roofFan'

const white='#e6e4db',trim='#7b858e',brown='#80675f',red='#a8414a'
const paint:KuciPaint={...annexWhite,wall:white,trim:'#a9afae',door:'#a3aaa8'}
const soffit=block.eave-block.fascia

// A low truncated hip. Its west run stops at the level gateway strip.
const [R,Q]=block.roof,rim=[-R,R,block.strip,Q],crown=[-R+block.inset,R-block.inset,block.strip+block.inset,Q-block.inset]
export function kuciHip(a:number,b:number){
  if(b<block.strip)return block.eave-.035
  const d=Math.min(R-Math.abs(a),Q-b,b-block.strip,block.inset)
  return block.eave+Math.max(0,d)*block.pitch
}

// Photographed on the north wall: the pair of grey doors, a wide white panel
// and the gated recess. Everything on the other three faces is INFERRED.
const {gate,panel,door:pair}=blockNorth
const cuts:Record<'east'|'north'|'west'|'south',KuciOpening[]>={
  north:[{kind:'door',x:pair.x,w:pair.w,low:block.floor,high:pair.high,hinge:1,plain:true},{kind:'vent',x:gate.x,w:gate.w,low:gate.low,high:gate.high}],
  east:[{kind:'door',x:-1.3,w:.96,low:block.floor,high:6.66,hinge:-1,plain:true}],
  south:[{kind:'window',x:-4.6,w:1.2,low:5.65,high:6.6,blind:1},{kind:'window',x:1.9,w:1.2,low:5.65,high:6.6,blind:.4}],
  west:[{kind:'window',x:1.2,w:.9,low:5.8,high:6.6,blind:1}],
}

function recess(t:Section,detail:boolean){
  const {x,w,low,high}=gate,l=x-w/2,r=x+w/2,{at,g}=t,back=-1.35,shade='#a7a59d'
  g.quad(at(l,low,back),at(l,high,back),at(l,high,0),at(l,low,0),shade,MASONRY)
  g.quad(at(r,low,0),at(r,high,0),at(r,high,back),at(r,low,back),shade,MASONRY)
  g.quad(at(l,high,back),at(r,high,back),at(r,high,0),at(l,high,0),shade)
  t.lid(l,r,back,0,low,'#8d897f',CONCRETE)
  t.face(l,r,low,high,back,'#8b8980',MASONRY)
  // Two leaves with timber boards below the rail, an amber band above it
  // and open bars at the head and foot. The alley remains visible behind.
  const frame='#a57d4e',{mesh,rail,amber}=gate,v=-.08,top=high-.03
  for(const u of [l+.03,x-.032,x+.032,r-.03])t.box(u,(low+top)/2+.02,v,.055,top-low-.04,.05,frame)
  for(const y of [low+.07,rail,top-.03])for(const e of [-1,1])t.box(x+e*(w/4),y,v,w/2-.12,.05,.045,frame)
  t.block(l+.057,x-.06,mesh,rail-.025,v-.012,v+.006,'#8f6a3c',WOOD)
  t.block(x+.06,r-.057,mesh,rail-.025,v-.012,v+.006,'#8f6a3c',WOOD)
  t.block(l+.057,x-.06,rail+.025,amber,v-.016,v-.004,'#c08f34')
  t.block(x+.06,r-.057,rail+.025,amber,v-.016,v-.004,'#c08f34')
  const n=detail?9:3
  for(const e of [-1,1])for(let i=1;i<n;i++){
    const u=x+e*(.06+(w/2-.117)*i/n)
    t.box(u,(amber+top)/2-.03,v,.016,top-amber-.06,.016,'#6b5c50',ALUMINUM)
    t.box(u,(low+.095+mesh)/2,v,.016,mesh-low-.095,.016,'#6b5c50',ALUMINUM)
    if(detail)t.face(u-.004,u+.004,mesh+.01,rail-.03,v+.009,'#6a4c2a')
  }
  if(!detail)return
  t.box(x-.17,rail+.2,v+.004,.16,.26,.006,'#d9d9d2')
  for(const y of [low+.35,rail-.05,top-.2])t.box(r-.012,y,v+.03,.04,.16,.05,'#4b433d',ALUMINUM)
  t.box(x+.045,rail-.03,v+.04,.06,.14,.03,'#8f9192',ALUMINUM)
}

function rooms(s:Section,detail:boolean,film?:Batch){
  const sides=kuciSides(s,block.wall),clear=film&&kuciSides(kuciSection(film,block),block.wall)
  const top=soffit
  for(const key of ['east','north','west','south'] as const){
    const {t,half}=sides[key]
    kuciHoles(t,-half,half,block.foot,top,cuts[key],white,MASONRY)
    for(const o of cuts[key]){
      if(o.kind==='window')kuciWindow(t,o,paint,detail,clear?.[key].t,.05)
      else if(o.kind==='door')kuciDoor(t,o,paint,detail,.06)
    }
  }
  const n=sides.north.t
  recess(n,detail)
  // The broad pale panel stands just proud of the block. The conduits rise
  // from the outlet beside the doors to the eave.
  const mid=(block.floor+panel.high)/2,tall=panel.high-block.floor
  n.box(panel.x,mid,.02,panel.w,tall,.04,'#eceae3',ALUMINUM)
  n.box(panel.x,panel.high+.03,.028,panel.w+.12,.06,.056,'#d2d0c8',ALUMINUM)
  blockNorth.conduits.forEach((x,i)=>kuciPipe(n,[[x,i?block.floor:5.72,.03],[x,soffit,.03]],.014,'#cfcdc4'))
  if(detail){
    for(const x of [-1,0,1])n.box(panel.x+x*panel.w/4,mid,.042,.014,tall-.06,.006,'#a9a8a1')
    n.box(pair.x+.52,6.12,-.045,.2,.2,.014,'#2d4465',ALUMINUM)
    n.box(blockNorth.conduits[0],5.66,.035,.13,.13,.07,'#d9d7ce',ALUMINUM)
  }
  kuciWallLight(sides.east.t,-2.15,6.55)
}
// The pale service pipe follows the north eave, crosses above the gate to
// the corner of KUCI and descends there. It is seen in both views.
function pipeRun(o:Section,detail:boolean){
  const x=block.u+R,tint='#dddcd3',y=soffit-.035
  kuciPipe(o,[[x-.03,y,38.6],[x+.02,y,20.86],[1.1,7.15,20.1],[-.02,7.06,18.62],[-.02,4.35,18.62]],.032,tint,detail?8:5)
  if(!detail)return
  for(let v=22;v<38;v+=2.4)o.box(x-.02,y+.02,v,.09,.07,.03,'#b9b8b0',ALUMINUM)
  kuciPipe(o,[[x+.01,y,24.6],[x+.05,y+.17,24.6],[x+.05,y+.3,24.38],[x-.04,y+.3,24.2]],.018,'#e6e5de')
}

function hip(s:Section,detail:boolean){
  const {at,g}=s,[l,r,v,d]=rim,[a,b,c,e]=crown,y=block.eave,h=y+block.inset*block.pitch
  const low=[at(l,y,v),at(l,y,d),at(r,y,d),at(r,y,v)],up=[at(a,h,c),at(a,h,e),at(b,h,e),at(b,h,c)]
  const run=Math.hypot(block.inset,h-y)
  for(let i=0;i<4;i++){
    const j=(i+1)%4,length=i%2===0?d-v:r-l
    g.quad(low[i],low[j],up[j],up[i],brown,MEMBRANE,run,length)
  }
  s.lid(a,b,c,e,h,brown,MEMBRANE)
  s.lid(-R,R,-Q,v,y-.035,'#8b8178',MEMBRANE)
  g.quad(at(-R,soffit,-Q),at(R,soffit,-Q),at(R,soffit,Q),at(-R,soffit,Q),'#b9b8b1')
  // A deep painted fascia under a narrow terracotta-coloured metal edge.
  const clay='#ad8573'
  for(const q of [-1,1]){
    const u=q*R
    s.block(u-(q>0?.045:0),u+(q>0?0:.045),soffit-.01,y-.045,-Q,Q,trim)
    s.block(-R+.045,R-.045,soffit-.01,y-.045,q>0?Q-.045:-Q,q>0?Q:-Q+.045,trim)
    s.block(u-(q>0?.1:.018),u+(q>0?.018:.1),y-.05,y+.004,-Q-.018,Q+.018,clay,ALUMINUM)
    s.block(-R+.1,R-.1,y-.05,y+.004,q>0?Q-.1:-Q-.018,q>0?Q+.018:-Q+.1,clay,ALUMINUM)
  }
  s.block(-R+.02,R-.02,y-.05,y+.018,v-.05,v+.03,'#a5a29c',ALUMINUM)
  if(detail)for(const [i,j] of [[0,0],[1,1],[2,2],[3,3]]){
    const p=[[l,v],[l,d],[r,d],[r,v]][i],q=[[a,c],[a,e],[b,e],[b,c]][j]
    kuciBar(s,[p[0],y+.02,p[1]],[q[0],h+.02,q[1]],.16,.025,'#775f58')
  }
}

function monitor(s:Section,detail:boolean){
  const m=block.monitor,h=block.eave+block.inset*block.pitch
  s.block(m.a+.06,m.b-.06,h-.02,m.edge-.05,m.v+.06,m.d-.06,'#bb5158',LOUVER)
  const mid=(m.a+m.b)/2,{at,g}=s
  // Two shallow sheets shed water from the raised centre to either side.
  for(const [a,b,y0,y1] of [[m.a,mid,m.edge,m.top],[mid,m.b,m.top,m.edge]])
    g.quad(at(a,y0,m.d),at(b,y1,m.d),at(b,y1,m.v),at(a,y0,m.v),red,STANDING_SEAM,m.d-m.v,b-a)
  for(const q of [-1,1]){
    const u=q<0?m.a:m.b
    s.block(u-(q>0?.03:0),u+(q>0?0:.03),m.edge-.13,m.edge,m.v,m.d,'#96363f',ALUMINUM)
    const v=q<0?m.v+.015:m.d-.015
    kuciBar(s,[m.a,m.edge,v],[mid,m.top,v],.03,.13,'#96363f',ALUMINUM)
    kuciBar(s,[mid,m.top,v],[m.b,m.edge,v],.03,.13,'#96363f',ALUMINUM)
  }
  if(detail){
    const n=Math.round((m.d-m.v)/.4064)
    for(let i=0;i<=n;i++){
      const v=m.v+.02+(m.d-m.v-.04)*i/n
      kuciBar(s,[m.a,m.edge+.03,v],[mid,m.top+.03,v],.02,.032,'#b54c55',ALUMINUM)
      kuciBar(s,[mid,m.top+.03,v],[m.b,m.edge+.03,v],.02,.032,'#b54c55',ALUMINUM)
    }
  }
  for(const u of [-2.6,-2.1,-1.5]){
    const a=u-block.u,b=27.3-block.v,y=m.top-(m.top-m.edge)*Math.abs(a-mid)/(m.b-mid)
    s.box(a,y+.05,b,.3,.12,.62,'#d8d6cf',ALUMINUM)
    s.box(a,y+.125,b,.36,.03,.7,'#c7c5be',ALUMINUM)
  }
}

export function kuciMasonry(g:Batch,text?:Inscriptions,film?:Batch){
  const s=kuciSection(g,block),o=kuciGround(g),detail=!!text
  rooms(s,detail,film)
  hip(s,detail)
  monitor(s,detail)
  pipeRun(o,detail)
  const [a,b]=[1.7-block.u,31-block.v]
  kuciStub(s,a,kuciHip(a,b),b,.3,.05)
  // Two twin-fan condensing units on the south pad. Their pipe run into
  // the wall is INFERRED from the direction of the pad.
  for(const [v,d] of [[35.95,37.45],[37.85,39.35]]){
    o.block(-10.75,-8.35,4.2,4.42,v-.06,d+.06,'#b9b4a8',CONCRETE)
    o.block(-10.65,-8.45,4.42,5.3,v,d,'#dadad3',ALUMINUM)
    for(const u of [-10.1,-9])fan(o,u,(v+d)/2,5.34,.42,detail)
    if(detail){
      for(const [z,q] of [[v-.004,v],[d,d+.004]])o.block(-10.55,-8.55,4.5,5.15,z,q,'#7d8280',LOUVER)
      kuciPipe(o,[[-8.45,4.62,(v+d)/2],[-7.4,4.62,(v+d)/2],[-7.4,4.62,37.65],[-6.4,4.62,37.65]] as XYZ[],.035,'#51524f')
    }
  }
}

export function kuciCanopy(g:Batch,text?:Inscriptions){
  const s=kuciSection(g,shelter),detail=!!text,[R,Q]=shelter.roof,{at}=s
  const y=(b:number)=>shelter.west+(shelter.east-shelter.west)*(b+Q)/(2*Q)
  const top='#d6d2c0',under='#a9aea4',steel='#e0dfd9',w=shelter.post
  // Box-rib sheet, drawn as one folded section with a true underside.
  const crest=.019,valley=-.023
  const line:[number,number][]=[]
  if(detail){
    const n=52,p=2*R/n
    for(let i=0;i<n;i++){
      const u=-R+i*p
      line.push([u,valley],[u+p*.36,valley],[u+p*.5,crest],[u+p*.86,crest])
    }
    line.push([R,valley])
  }else line.push([-R,0],[R,0])
  for(let i=1;i<line.length;i++){
    const [a,h]=line[i-1],[b,k]=line[i]
    g.quad(at(a,y(Q)+h,Q),at(b,y(Q)+k,Q),at(b,y(-Q)+k,-Q),at(a,y(-Q)+h,-Q),top,SANDED)
    g.quad(at(a,y(-Q)+h-.006,-Q),at(b,y(-Q)+k-.006,-Q),at(b,y(Q)+k-.006,Q),at(a,y(Q)+h-.006,Q),under,SANDED)
    // The cut edge closes the 6 mm between both faces.
    g.quad(at(a,y(Q)+h-.006,Q),at(b,y(Q)+k-.006,Q),at(b,y(Q)+k,Q),at(a,y(Q)+h,Q),top,SANDED)
    g.quad(at(b,y(-Q)+k-.006,-Q),at(a,y(-Q)+h-.006,-Q),at(a,y(-Q)+h,-Q),at(b,y(-Q)+k,-Q),top,SANDED)
  }
  for(const [a,h,q] of [[...line[0],-1],[...line[line.length-1],1]])
    g.quad(at(a,y(q*Q)+h-.006,q*Q),at(a,y(-q*Q)+h-.006,-q*Q),at(a,y(-q*Q)+h,-q*Q),at(a,y(q*Q)+h,q*Q),top,SANDED)
  // Purlins cross the ribs. Two inner frames carry them. The north frame
  // is the tall white channel that closes the open side of the sheet.
  const purlin=(b:number)=>y(b)+valley-.008,deep=.1,beam=.17,[south,middle,north]=shelter.frames
  const [west,centre,east]=shelter.rows,rust='#c9bcab'
  for(const b of [west,(west+centre)/2,centre,(centre+east)/2,east])
    s.block(-R+.02,north-.05,purlin(b)-deep,purlin(b),b-.035,b+.035,rust)
  for(const e of [-1,1])s.block(-R,north-.05,purlin(e*Q)-.075,purlin(e*Q),e>0?Q-.05:-Q,e>0?Q:-Q+.05,steel)
  const head=(b:number)=>purlin(b)-deep,far=shelter.outer+w/2+.01
  for(const a of [south,middle])kuciBar(s,[a,head(-Q+.02),-Q+.02],[a,head(Q-.02),Q-.02],.09,beam,steel)
  const channel=(b:number)=>y(b)+.035,tall=.24
  kuciBar(s,[north+.03,channel(-Q-.01),-Q-.01],[north+.03,channel(far),far],.1,tall,steel)
  s.block(-R-.02,-R+.02,purlin(-Q)-.1,purlin(-Q)+.03,-Q,Q,steel)
  for(const [a,b] of shelterPosts){
    const edge=a===north,h=edge?channel(b)-tall:head(b)-beam
    s.block(a-w/2,a+w/2,shelter.foot,h+.02,b-w/2,b+w/2,steel)
    s.box(a,shelter.grade+.012,b,.26,.024,.26,'#b9b9b3',ALUMINUM)
    // Knee braces open towards each member that has a length to carry.
    const arms:[number,number][]=[[0,-1],[0,1]]
    if(b!==shelter.outer)arms.push([-1,0],[1,0])
    for(const [du,dv] of arms){
      const limit=dv?(dv<0?b+Q:(edge?far:Q)-b)-.05:(du<0?a+R:north-a)-.05,arm=Math.min(.68,limit)
      if(arm<.3)continue
      const v=b+dv*arm,top=dv?(edge?channel(v)-tall:head(v)-beam):head(b)
      kuciBar(s,[a+du*w*.4,h-.6,b+dv*w*.4],[a+du*arm,top+.02,v],.075,.09,steel)
    }
  }
  // Slim fluorescent fittings follow the ribs, between the purlins.
  for(const [a,b] of [[-2.4,-.88],[2.65,-.88],[-2.4,2.17],[2.65,2.17]]){
    const h=purlin(b)-deep+.02
    s.box(a,h-.03,b,.13,.06,1.22,'#e6e6e0',ALUMINUM)
    if(detail)s.box(a,h-.068,b,.1,.016,1.16,'#f4f2e6',LIGHT)
  }
}
