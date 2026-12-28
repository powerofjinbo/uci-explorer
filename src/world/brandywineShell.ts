import {Section} from './construction'
import type {Inscriptions} from './craft'
import {
  ALUMINUM,BUFF_BLOCK,FORMED,GLASS,LOUVER,MEMBRANE,MULCH,SANDED,TERRAZZO,
} from './mesh'
import type {XY} from './surveySites'
import {
  bevelA,bevelB,bevelLength,cheek,diningEnd,diningFloor,front,gardenBack,gardenEast,
  gardenFront,gardenStations,gardenY,lip,northAndEast,northRoof,northStudio,onBevel,
  parapet,pierEnd,pillars,shopA,slab,soffit,southStudio,span,terrace,upperRoof,west,westLanding,
} from './brandywinePlan'
import {cap,ceilingLight,cement,charcoal,faceOf,formed,graphite,guard,sheet} from './brandywineDetail'
import {logo} from './brandywineSign'
import {storefront} from './brandywineStorefront'
import {interior} from './brandywineInterior'

// The exposed front is one folded concrete band. Set the glass back on
// its own polygon so that both the canopy return and soffit cast shadows.
function canopy(s:Section,detail:boolean) {
  const band:XY[]=[[west,cheek],bevelA,bevelB,lip]
  for(let i=0;i<3;i++) {
    const a=band[i],b=band[i+1],edge=faceOf(s,a,b),l=span(a,b)
    formed(edge,l,soffit,parapet,[6,3,2][i],detail)
    edge.block(0,l,terrace,parapet,-.206,-.009,cement,FORMED)
    if(detail) {
      edge.face(0,l,soffit,soffit+.026,.003,'#5e5d59')
      const n=[7,4,2][i]
      for(let j=0;j<n;j++)ceilingLight(edge,(j+.5)*l/n,-.734,soffit)
    }
  }
  const end=s.turn(westLanding,cheek,Math.PI)
  formed(end,westLanding-west,soffit,parapet,2,detail)
  end.block(0,westLanding-west,terrace,parapet,-.205,-.008,cement,FORMED)
  end.face(0,westLanding-shopA[0],9.14,soffit,0,cement,FORMED)
  end.face(westLanding-shopA[0],0,9.14,soffit,-.204,'#948d80',FORMED)
  // This vertical return is visible behind the tree by the main doors.
  const recess=s.turn(diningEnd,pierEnd[1],Math.PI/2)
  formed(recess,front-pierEnd[1],9.24,soffit,1,detail,'#84817e',2)
  recess.face(front-pierEnd[1],0,9.24,soffit,-.146,'#8c8984')
  const x=west+.369
  const first=onBevel(.107,-.369),last=onBevel(bevelLength-.106,-.369)
  const edge:XY[]=[[westLanding,cheek+.369],[x,cheek+.369],[x,first[1]],first,last,[last[0],front-.369],[lip[0],front-.369]]
  for(let i=0;i<edge.length-1;i++)if(span(edge[i],edge[i+1])>.008)
    guard(s,edge[i],edge[i+1],parapet-.065,parapet-.065,detail,.789)
  logo(faceOf(s,bevelA,bevelB),detail)
  if(detail)for(let j=0;j<4;j++)ceilingLight(s,pierEnd[0]+1.135+j*2.471,pierEnd[1]+.771,soffit)
}

// Unlike the rectangular upper deck, this landscaped roof falls east by
// more than three metres. Its outer retaining wall continues down to grade.
function fallingRoof(s:Section,detail:boolean) {
  const p=(a:number,y:number,b:number)=>s.at(a,y,b)
  for(let i=1;i<gardenStations.length;i++) {
    const a=gardenStations[i-1],b=gardenStations[i],y=gardenY(a),h=gardenY(b)
    const u=gardenBack(a),v=gardenBack(b),end=gardenFront(a),last=gardenFront(b)
    s.g.quad(p(a,y,u),p(a,y,end),p(b,h,last),p(b,h,v),'#967550',MULCH)
    const start=Math.abs(y-terrace)<.001
    if(start)s.g.tri(p(a,terrace,u),p(b,h,v),p(b,terrace,v),cement,FORMED)
    else s.g.quad(p(a,y,u),p(b,h,v),p(b,terrace,v),p(a,terrace,u),cement,FORMED)
    const base=a<diningEnd?soffit:9.221,level=b<=diningEnd?soffit:9.221
    const edge=faceOf(s,[a,end],[b,last]),l=span([a,end],[b,last])
    s.g.quad(p(a,base,end),p(b,level,last),p(b,h+.246,last),p(a,y+.246,end),cement,FORMED)
    s.g.quad(p(a,y+.246,end-.215),p(a,y+.246,end),p(b,h+.246,last),p(b,h+.246,last-.215),cement,FORMED)
    s.g.quad(p(a,y,end-.215),p(a,y+.246,end-.215),p(b,h+.246,last-.215),p(b,h,last-.215),cement,FORMED)
    guard(s,[a,end-.369],[b,last-.369],y+.184,h+.184,detail,.789)
    if(detail) {
      edge.face(.001,.017,base,y+.24,.004,'#635f5c')
      for(let j=0;j<4;j++)for(const drop of [.665,1.971,3.132]) {
        const k=(j+.5)/4,x=k*l,t=y+(h-y)*k-drop
        if(t>Math.max(base,level))edge.face(x-.019,x+.019,t-.019,t+.019,.004,'#555451')
      }
    }
  }
  const east=s.turn(gardenEast,gardenFront(gardenEast),-Math.PI/2)
  formed(east,gardenFront(gardenEast)-gardenBack(gardenEast),9.22,gardenY(gardenEast)+.246,3,detail)
  for(const a of [-1.648,6.874]) {
    s.box(a,12.21,front+.108,1.922,.37,.26,graphite,LOUVER,12,3)
    s.box(a,12.421,front+.148,2.114,.061,.357,charcoal,ALUMINUM)
    if(detail)for(let k=0;k<4;k++)s.box(a,12.063+k*.092,front+.248,1.873,.035,.052,'#595954',ALUMINUM)
  }
}

function lowerBlock(s:Section,detail:boolean) {
  const edges:XY[]=[[westLanding,cheek],...northAndEast,[gardenEast,gardenBack(gardenEast)]]
  for(let i=1;i<edges.length;i++) {
    const a=edges[i],b=edges[i-1],l=span(a,b)
    const e=faceOf(s,a,b)
    formed(e,l,9.182,terrace,Math.max(1,Math.round(l/4.371)),detail,i===2||i===3?'#bab19e':cement,3)
    if(!detail||l<9.021)continue
    const x=l*.44,base=(a[0]+b[0])/2>20?12.419:10.246
    if(i===3||i===4||i===11||i===14||i===18) {
      e.box(x,(base+14.916)/2,.061,2.237,14.916-base,.165,graphite,ALUMINUM)
      e.face(x-.984,x+.984,base+.113,14.769,.149,'#726f67',LOUVER,2,13)
      e.box(x,14.962,.312,2.593,.113,.818,'#817e76',ALUMINUM)
    }
  }
}

function studio(s:Section,film:Section|undefined,p:XY[],detail:boolean) {
  cap(s,p,upperRoof,'#b1b0a7',MEMBRANE)
  cap(s,p,upperRoof-.867,'#827d70',ALUMINUM,true)
  s.edges(p,(e,_,l)=>{
    const n=Math.max(1,Math.round(l/1.461))
    e.face(0,l,upperRoof-.867,upperRoof,0,'#595957',ALUMINUM)
    e.box(l/2,upperRoof+.019,0,l,.047,.187,'#8b8a81',ALUMINUM)
    if(!detail) {
      e.face(0,l,terrace,upperRoof-.866,0,'#2d4244',GLASS,n)
      return
    }
    const f=film&&new Section(film.g,e.grid)
    for(let i=0;i<n;i++) {
      const a=i*l/n,b=(i+1)*l/n
      sheet(e,f,a,b,terrace,upperRoof-.866,-.062,1,'#395958')
      e.box(a,(terrace+upperRoof)/2,0,.037,upperRoof-terrace,.113,graphite,ALUMINUM)
      e.face(b-.007,b+.007,upperRoof-.85,upperRoof-.017,.008,'#353835')
    }
    for(const y of [terrace+.073,terrace+.836,terrace+2.449,upperRoof-.841])
      e.box(l/2,y,0,l,.057,.112,graphite,ALUMINUM)
  })
  if(detail) {
    const centre=p.reduce<XY>((r,[x,z])=>[r[0]+x/p.length,r[1]+z/p.length],[0,0])
    s.box(centre[0],terrace+1.315,centre[1],3.552,2.63,1.053,'#97856a',BUFF_BLOCK)
    for(const x of [-1,1])ceilingLight(s,centre[0]+x,centre[1]+1.516,upperRoof-.867)
  }
}
export function podium(s:Section,film:Section|undefined,detail:boolean,text?:Inscriptions) {
  cap(s,slab,terrace,'#b6afa3',TERRAZZO)
  cap(s,slab,soffit,'#928c80',SANDED,true)
  canopy(s,detail)
  fallingRoof(s,detail)
  lowerBlock(s,detail)
  storefront(s,film,detail,text)
  if(detail)interior(s,text)
  else cap(s,slab,diningFloor,'#b9b1a3')
  for(const p of [northStudio,southStudio])studio(s,film,p,detail)
  for(const [x,z] of pillars)s.post(x,terrace,z,.367,upperRoof-terrace,'#c6b399',detail?20:10,.367,FORMED)
  cap(s,northRoof,upperRoof,'#a09977',MULCH)
  s.edges(northRoof,(e,_,l)=>{
    formed(e,l,terrace,upperRoof+.209,Math.max(1,Math.round(l/4)),detail,'#b4ac9a',2)
    e.box(l/2,upperRoof+.206,-.114,l,.046,.25,'#8f8c82',ALUMINUM)
  })
}
