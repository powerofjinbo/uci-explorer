import type {Section} from './construction'
import type {Inscriptions} from './craft'
import {ALUMINUM,FOYER,GLASS,WOOD,type XYZ} from './mesh'
import type {XY} from './surveySites'
import {arch,archAt,band,beam,door,gableBatter,half,lean,oculus,panelFace,plinth,pierFace,pierHalf,pierInner,string,
  studioFourMain,studioFourRoof,studioFourSoffit} from './studioFourPlan'
import {octagon,plate,sheet,strip,studioFourTint as tint} from './studioFourShell'
import {courses,sconce} from './studioFourWalls'

// Everything here uses the outside view of the east gable: +x is the
// visitor's right, and the depth coordinate equals u of the building.
const main=studioFourMain
const jambX=(y:number)=>arch.half-lean(y,.15)
const curveOf=(n:number)=>Array.from({length:n+1},(_,i)=>archAt(Math.PI*i/n))

function gableWall(e:Section,detail:boolean){
  const pier=(y:number)=>pierFace+lean(y,gableBatter),panel=(y:number)=>panelFace+lean(y,gableBatter)
  const inner=(y:number)=>pierInner(band[1])-lean(y,.15),outer=(y:number)=>pierHalf+lean(y,gableBatter)
  const low=-1.5
  for(const d of [-1,1]){
    const between=(a:number|((y:number)=>number),b:number|((y:number)=>number))=>{
      const f=(q:typeof a)=>(y:number)=>d*(typeof q==='number'?q:q(y))
      return d>0?[f(a),f(b)] as const:[f(b),f(a)] as const
    }
    strip(e,...between(inner,outer),low,plinth,pier,tint.base)
    strip(e,...between(jambX,inner),low,plinth,panel,tint.base)
    // Upper pier, including the small step where it widens over the string.
    strip(e,...between(pierInner,pierHalf),plinth,string[0],pierFace,tint.stucco)
    const top=studioFourRoof(main,pierHalf)-.13,turn=(main.ridge-.36-beam.low)/main.fall
    const upper:XY[]=[[pierInner(string[1]),string[1]],[pierHalf,string[1]],[pierHalf,top],[half,studioFourRoof(main,half)-.13],
      [half,studioFourSoffit(main,half)+.07],[turn,beam.low+.07],[pierInner(beam.low+.07),beam.low+.07]]
    plate(e,upper.map(([x,y]):XY=>[d*x,y]),[],pierFace,tint.stucco)
    // Returns between the pier and the recessed centre panel.
    const side=(y0:number,y1:number,x:(y:number)=>number,a:(y:number)=>number,b:(y:number)=>number)=>{
      const p:[XYZ,XYZ,XYZ,XYZ]=[[d*x(y0),y0,b(y0)],[d*x(y1),y1,b(y1)],[d*x(y1),y1,a(y1)],[d*x(y0),y0,a(y0)]]
      if(d>0)sheet(e,...p,tint.trim)
      else sheet(e,p[3],p[2],p[1],p[0],tint.trim)
    }
    side(low,plinth,inner,panel,pier)
    side(plinth,string[0],pierInner,()=>panelFace,()=>pierFace)
    side(string[1],beam.low+.07,pierInner,()=>panelFace,()=>pierFace)
    side(low,plinth,jambX,()=>arch.back,panel)
    side(plinth,arch.spring,()=>arch.half,()=>arch.back,()=>panelFace)
    const ends=(a:number,b:number):[number,number]=>d>0?[a,b]:[-b,-a]
    courses(e,...ends(pierInner(band[1])-.01,pierHalf+.04),pierFace,false)
    e.block(...ends(pierInner(string[1])-.02,pierHalf+.045),...string,pierFace-.12,pierFace+.045,tint.trim)
    courses(e,...ends(arch.half+.005,pierInner(band[1])),panelFace,false)
    e.block(...ends(1.585,pierInner(string[0])),...string,panelFace-.12,panelFace+.045,tint.trim)
  }
  const n=detail?28:14,round=curveOf(n)
  const x0=pierInner(band[1])+.03,x1=pierInner(string[1])+.03
  plate(e,[[arch.half,plinth],[x0,plinth],[x0,string[0]],[x1,string[1]],[x1,beam.low+.05],
    [-x1,beam.low+.05],[-x1,string[1]],[-x0,string[0]],[-x0,plinth],[-arch.half,plinth],
    ...[...round].reverse()],[],panelFace,tint.stucco)
  for(let i=0;i<n;i++){
    const [a,b]=[round[i],round[i+1]]
    sheet(e,[a[0],a[1],panelFace],[b[0],b[1],panelFace],[b[0],b[1],arch.back],[a[0],a[1],arch.back],tint.trim)
  }
  // Pediment above a dark beam with two shallow mouldings.
  const base=(main.ridge-.27-beam.low)/main.fall
  plate(e,[[-base,beam.low],[base,beam.low],[0,main.ridge-.27]],[],pierFace-.06,'#e3bca6')
  e.block(-beam.reach,beam.reach,beam.low,beam.high,pierFace-.12,pierFace+.11,tint.timber,WOOD)
  if(detail){
    e.block(-beam.reach,beam.reach,beam.high-.075,beam.high-.02,pierFace+.1,pierFace+.145,'#4d3831',WOOD)
    e.block(-beam.reach,beam.reach,beam.low+.03,beam.low+.075,pierFace+.1,pierFace+.13,'#4d3831',WOOD)
  }
}

function backWall(e:Section,detail:boolean){
  const w=door.half+.06,head=door.head+.06,round=curveOf(detail?28:14)
  plate(e,[[-arch.half-.18,0],[-w,0],[-w,head],[w,head],[w,0],[arch.half+.18,0],[arch.half,1.2],...round,[-arch.half,1.2]],
    [octagon(oculus.y,oculus.flat)],arch.back,tint.stucco)
  // A pale steel frame around both openings.
  for(const d of [-1,1])e.block(d>0?door.half:-w,d>0?w:-door.half,0,head,door.face-.09,arch.back+.035,tint.frame,ALUMINUM)
  e.block(-door.half,door.half,door.head,head,door.face-.09,arch.back+.035,tint.frame,ALUMINUM)
  e.block(-w,w,-.03,door.sill,door.face-.14,arch.back+.02,'#8b8f92',ALUMINUM)
  const outside=octagon(oculus.y,oculus.flat),inside=octagon(oculus.y,oculus.flat,-.06)
  for(let i=0;i<8;i++){
    const j=(i+1)%8,p=outside[i],q=outside[j],a=inside[i],b=inside[j],z=arch.back+.025
    sheet(e,[p[0],p[1],z],[q[0],q[1],z],[b[0],b[1],z],[a[0],a[1],z],tint.frame,ALUMINUM)
    sheet(e,[a[0],a[1],z],[b[0],b[1],z],[b[0],b[1],z-.2],[a[0],a[1],z-.2],tint.frame,ALUMINUM)
    sheet(e,[q[0],q[1],z],[p[0],p[1],z],[p[0],p[1],z-.03],[q[0],q[1],z-.03],tint.frame,ALUMINUM)
  }
  const r=oculus.flat-.03
  for(const [w,h] of [[.05,r*2],[r*2,.045]] as const)e.box(0,oculus.y,arch.back-.055,w,h,.07,tint.frame,ALUMINUM)
}

// Two rows of small panels rest on a wide lock rail, with a tall pair above.
function leaves(e:Section,detail:boolean,text?:Inscriptions){
  const z=door.face
  for(const d of [-1,1]){
    const x=d*door.half/2,width=door.half-(detail?.012:0)
    e.box(x,(door.sill+door.head)/2,z-.028,width,door.head-door.sill-.02,.05,tint.oak,WOOD)
    if(!detail)continue
    for(const k of [-1,1])for(const [a,b] of [[.38,.99],[1.24,1.79],[1.93,2.48]]){
      const u=x+k*.3
      e.box(u,(a+b)/2,z-.001,.47,b-a,.012,tint.oakEdge,WOOD)
      e.box(u,(a+b)/2,z+.006,.4,b-a-.07,.018,'#c08a4d',WOOD)
    }
    e.box(x,.175,z+.001,width-.03,.29,.012,tint.kick,ALUMINUM)
    const h=d*.075
    e.box(h+d*.01,1.48,z+.004,.095,.4,.012,'#8b9298',ALUMINUM)
    e.pipe([h,.99,z+.068],[h,1.23,z+.068],.014,'#6d5a45',8)
    for(const y of [1.02,1.2])e.pipe([h,y,z],[h,y,z+.07],.012,'#6d5a45')
    e.post(h,1.27,z-.01,.024,.02,'#6d5a45',8)
    for(const y of [.32,1.3,2.3])e.box(d*(door.half+.004),y,z+.004,.022,.115,.03,'#7d8388',ALUMINUM)
  }
  if(!text)return
  e.box(0,(door.sill+door.head)/2,z+.004,.022,door.head-.06,.014,tint.oakEdge,WOOD)
}

function notices(e:Section,text:Inscriptions){
  const z=pierFace,x=2.34
  e.block(x-.245,x+.245,1.4,2.06,panelFace,panelFace+.035,'#6d1a30',ALUMINUM)
  const front=panelFace+.036
  text.put(e.at(x,1.977,front+.004),e.grid.angle,'STUDIO FOUR',.385,.062,'#f1e9e6')
  // The remaining four rows are too small to read in the photograph.
  for(const [i,w] of [.23,.12,.19,.17].entries()){
    const y=1.86-i*.121
    e.face(x-.19,x-.19+w,y-.013,y+.013,front,'#d9c4c4')
    e.face(x+.13,x+.185,y-.027,y-.001,front,'#d9c4c4')
  }
  e.box(3.3,1.72,z+.035,.14,.15,.07,'#262a33',ALUMINUM)
  e.box(3.31,1.77,z+.072,.075,.035,.01,'#a13a48')
  e.box(3.88,1.63,z+.045,.165,.32,.09,'#7f93a8',ALUMINUM)
  e.box(3.88,1.64,z+.093,.05,.23,.012,'#26303f',ALUMINUM)
}

function oculusGlass(e:Section,film?:Section){
  const p=octagon(oculus.y,oculus.flat,-.03),f=film??e,z=arch.back-.07
  // Eight radial fields become three quadrilaterals with parallel heads.
  const [a,b,c,d,g,h,i,j]=p
  for(const q of [[a,b,c,d],[j,a,d,g],[i,j,g,h]] as const){
    const [lr,ur,ul,ll]=q
    f.g.quad(f.at(lr[0],lr[1],z),f.at(ur[0],ur[1],z),f.at(ul[0],ul[1],z),f.at(ll[0],ll[1],z),film?'#8ea9ad':'#4d6873',GLASS)
  }
}
// The rehearsal hall is reduced to its volume, visible through the window.
function hall(s:Section){
  const a=-15.2,b=18.72,v=4.7,ceiling=(q:number)=>studioFourSoffit(main,q)-.12
  s.lid(a,b,-v,v,.015,'#a77f56',WOOD)
  for(const d of [-1,1]){
    const t=d>0?s.turn(0,0,Math.PI):s,[l,r]=d>0?[-b,-a]:[a,b]
    t.face(l,r,0,ceiling(v),-v,'#e4d6c8',FOYER)
    sheet(t,[r,ceiling(v),-v],[r,ceiling(0),0],[l,ceiling(0),0],[l,ceiling(v),-v],'#b99f86',FOYER)
  }
  const e=s.turn(0,0,-Math.PI/2)
  plate(e,[[-v,0],[v,0],[v,ceiling(v)],[0,ceiling(0)],[-v,ceiling(v)]],[],a,'#dccbbb',FOYER)
  for(let u=-12;u<17;u+=4.8){
    e.block(-v,v,6.62,6.86,u-.1,u+.1,'#5c4435',WOOD)
    e.block(-.09,.09,6.86,ceiling(0),u-.08,u+.08,'#5c4435',WOOD)
  }
}

export function studioFourEntrance(s:Section,detail:boolean,text?:Inscriptions,film?:Section){
  const e=s.turn(0,0,-Math.PI/2)
  gableWall(e,detail)
  backWall(e,detail)
  leaves(e,detail,text)
  oculusGlass(e,film?.turn(0,0,-Math.PI/2))
  if(film)hall(s)
  for(const d of [-1,1])sconce(e,d*4.16,2.25,pierFace,detail)
  if(text)notices(e,text)
}
