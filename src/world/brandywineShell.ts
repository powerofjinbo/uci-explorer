import {Section} from './construction'
import type {Inscriptions} from './craft'
import {
  ALUMINUM,BUFF_BLOCK,FORMED,GLASS,LOUVER,MULCH,SANDED,TERRAZZO,WOOD,
} from './mesh'
import type {XY} from './surveySites'
import {
  bevelA,bevelB,bevelLength,cheek,covered,diningEnd,diningFloor,diningRoom,front,gardenBack,gardenEast,
  gardenFront,gardenStations,gardenY,glassEnd,hallPoint,lightOpenings,lip,northRoof,northStudio,onBevel,
  parapet,shopA,slab,soffit,southStudio,span,terrace,upperRoof,west,westLanding,
} from './brandywinePlan'
import {cap,ceilingLight,cement,charcoal,faceOf,formed,graphite,guard,sheet} from './brandywineDetail'
import {gardenExit,pathLift,railRuns} from './brandywineGardenPlan'
import {logo} from './brandywineSign'
import {street} from './brandywineStreet'
import {storefront} from './brandywineStorefront'
import {terraceGlass} from './brandywineTerrace'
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
  const recess=s.turn(diningEnd,glassEnd[1],Math.PI/2)
  formed(recess,front-glassEnd[1],9.24,soffit,1,detail,'#767571',2)
  recess.face(front-glassEnd[1],0,9.24,soffit,-.146,'#8c8984')
  const x=west+.369
  const first=onBevel(.107,-.369),last=onBevel(bevelLength-.106,-.369)
  const edge:XY[]=[[westLanding,cheek+.369],[x,cheek+.369],[x,first[1]],first,last,[last[0],front-.369],[lip[0],front-.369]]
  for(let i=0;i<edge.length-1;i++)if(span(edge[i],edge[i+1])>.008)
    guard(s,edge[i],edge[i+1],parapet-.065,parapet-.065,detail,.789)
  logo(faceOf(s,bevelA,bevelB),detail)
  if(detail)for(let j=0;j<3;j++){
    const [x,z]=hallPoint(.87+j*2.476,.813)
    ceilingLight(s,x,z,soffit)
  }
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
  const exitY=gardenY(gardenEast),entry=gardenBack(gardenEast),end=gardenFront(gardenEast)
  for(const [u,v,h] of [[entry,gardenExit.start,.246],[gardenExit.start,gardenExit.end,pathLift],[gardenExit.end,end,.246]]){
    const east=s.turn(gardenEast,v,-Math.PI/2)
    formed(east,v-u,9.22,exitY+h,Math.ceil((v-u)/3.1),detail)
    if(h>.2)east.block(0,v-u,exitY,exitY+h,-.19,-.004,cement,FORMED)
  }
  for(const rail of railRuns)for(let i=1;i<rail.length;i++)guard(s,rail[i-1],rail[i],terrace,terrace,detail,1.094)
  for(const a of [-1.648,6.874]) {
    s.box(a,12.21,front+.108,1.922,.37,.26,graphite,LOUVER,12,3)
    s.box(a,12.421,front+.148,2.114,.061,.357,charcoal,ALUMINUM)
    if(detail)for(let k=0;k<4;k++)s.box(a,12.063+k*.092,front+.248,1.873,.035,.052,'#595954',ALUMINUM)
  }
}

// The upper lounges tuck against the tower wall. Keep their back edges
// open against that wall and recess the glass beneath each dark fascia.
function studio(s:Section,film:Section|undefined,p:XY[],detail:boolean) {
  const north=p===northStudio,eaves=18.701,rim=19.841
  cap(s,p,upperRoof,north?'#76754c':'#828057',MULCH)
  cap(s,p,eaves,'#827d70',ALUMINUM,true)
  s.edges(p,(e,j,l)=>{
    if(j===2)return
    const n=Math.max(1,Math.round(l/1.461))
    e.block(0,l,eaves,rim,-.156,0,'#494b49',ALUMINUM)
    e.box(l/2,rim+.019,-.083,l,.047,.197,'#696963',ALUMINUM)
    if(!detail) {
      e.face(0,l,terrace,eaves,-.073,'#2d4244',GLASS,n)
      return
    }
    const f=film&&new Section(film.g,e.grid)
    for(let i=0;i<n;i++) {
      const a=i*l/n,b=(i+1)*l/n
      sheet(e,f,a,b,terrace,eaves,-.106,1,'#355356')
      e.box(a,(terrace+eaves)/2,-.062,.047,eaves-terrace,.116,graphite,ALUMINUM)
      e.face(b-.007,b+.007,eaves+.021,rim-.017,.008,'#353835')
    }
    for(const y of [terrace+.073,terrace+.836,terrace+2.449,eaves-.031])
      e.box(l/2,y,-.062,l,.057,.112,graphite,ALUMINUM)
    if(north||j!==3)return
    // West-facing pair next to the oval planter.
    const t=2*l/n
    for(const d of [-1,1]){
      for(const x of [t+d*.034,t+d*.932])e.box(x,terrace+1.219,-.042,.063,2.435,.089,graphite,ALUMINUM)
      e.box(t+d*.481,terrace+.133,-.044,.903,.204,.091,graphite,ALUMINUM)
      e.pipe([t+d*.14,terrace+.802,.091],[t+d*.14,terrace+1.423,.091],.02,'#9e9e96',8)
      for(const y of [.834,1.39])e.pipe([t+d*.14,terrace+y,.076],[t+d*.14,terrace+y,-.086],.014,'#9e9e96')
    }
  })
  if(!detail)return
  const r=north?s.turn(-7.412,-9.956,-.35):s.turn(-18.511,8.177,0)
  r.box(1.46,terrace+.473,-.151,3.959,.925,.621,'#ad865f',WOOD)
  r.box(1.46,terrace+.962,-.151,4.186,.053,.763,'#d5c2a6',BUFF_BLOCK)
  for(let i=0;i<4;i++){
    const x=i*1.013
    r.box(x,terrace+.239,.734,.254,.474,.282,graphite,ALUMINUM)
    r.box(x,terrace+.509,.734,.537,.093,.49,i%2?'#968b4f':'#99724d')
    r.box(x,terrace+.703,.957,.537,.341,.076,'#a59369')
    ceilingLight(r,x,.446,eaves)
  }
}
export function podium(s:Section,film:Section|undefined,detail:boolean,text?:Inscriptions) {
  cap(s,slab,terrace,'#98928a',TERRAZZO,false,lightOpenings)
  terraceGlass(s,film,detail)
  cap(s,covered,soffit,'#777169',SANDED,true)
  canopy(s,detail)
  fallingRoof(s,detail)
  street(s,film,detail)
  storefront(s,film,detail,text)
  if(detail)interior(s,text)
  else cap(s,diningRoom,diningFloor,'#b9b1a3')
  for(const p of [northStudio,southStudio])studio(s,film,p,detail)
  cap(s,northRoof,upperRoof,'#a09977',MULCH)
  s.edges(northRoof,(e,_,l)=>{
    formed(e,l,terrace,upperRoof+.209,Math.max(1,Math.round(l/4)),detail,'#b4ac9a',2)
    e.box(l/2,upperRoof+.206,-.114,l,.046,.25,'#8f8c82',ALUMINUM)
  })
}
